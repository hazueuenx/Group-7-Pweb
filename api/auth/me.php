<?php
require_once __DIR__ . '/../config.php';

$userId = (int)($_SESSION['user_id'] ?? $_SESSION['user']['id'] ?? 0);
if ($userId <= 0) {
    fail('Belum login.', 401);
}

$stmt = db()->prepare('SELECT id, name, email, role, status FROM users WHERE id = ? LIMIT 1');
$stmt->execute([$userId]);
$user = $stmt->fetch();

if (!$user || $user['status'] !== 'aktif') {
    session_unset();
    session_destroy();
    fail('Sesi tidak valid.', 401);
}

$user['id'] = (int)$user['id'];
$role = (string)($user['role'] ?? 'pelamar');

if ($role === 'admin') {
    $redirect = 'pages/admin_dashboard.html';
} elseif ($role === 'perusahaan') {
    $redirect = 'pages/jobs-manage.html';
} else {
    $redirect = 'pages/fyp.html';
}

$_SESSION['user_id'] = $user['id'];
$_SESSION['user'] = [
    'id' => $user['id'],
    'name' => $user['name'],
    'email' => $user['email'],
    'role' => $role,
];

respond([
    'user' => $user,
    'redirect' => $redirect,
]);