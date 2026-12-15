<?php
declare(strict_types=1);

if (session_status() === PHP_SESSION_NONE) {
    $lifetime = 60 * 60 * 24 * 7;
    session_set_cookie_params([
        'lifetime' => $lifetime,
        'path'     => '/',
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const DB_HOST = '127.0.0.1';
const DB_NAME = 'jobportal';
const DB_USER = 'root';
const DB_PASS = '';
const UPLOAD_DIR = __DIR__ . '/../assets/uploads/cv';
const MAX_CV_BYTES = 5 * 1024 * 1024;

function db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = 'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=utf8mb4';
    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        fail('Koneksi database gagal. Pastikan MySQL XAMPP aktif dan database "' . DB_NAME . '" sudah dibuat.', 500);
    }

    return $pdo;
}

function json_input(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return $_POST;
    }

    $contentType = $_SERVER['CONTENT_TYPE'] ?? '';
    if (stripos($contentType, 'application/json') !== false || str_starts_with(ltrim($raw), '{') || str_starts_with(ltrim($raw), '[')) {
        $decoded = json_decode($raw, true);
        if (json_last_error() !== JSON_ERROR_NONE || !is_array($decoded)) {
            fail('Format JSON tidak valid.', 400);
        }
        return $decoded;
    }

    return $_POST;
}

function respond(array $data, int $code = 200): void {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_UNICODE);
    exit;
}

function fail(string $message, int $code = 400): void {
    respond(['message' => $message], $code);
}

function require_login(): array {
    if (empty($_SESSION['user']) || !is_array($_SESSION['user'])) {
        fail('Silakan masuk terlebih dahulu.', 401);
    }
    return $_SESSION['user'];
}

function require_admin(): array {
    $user = require_login();
    if (($user['role'] ?? '') !== 'admin') {
        fail('Akses khusus admin.', 403);
    }
    return $user;
}