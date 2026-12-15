<?php
require_once __DIR__ . '/../../config.php';

$user = $_SESSION['user'] ?? null;
if (!$user || !in_array($user['role'] ?? '', ['admin', 'perusahaan'], true)) {
    fail('Akses ditolak.', 403);
}

$role = $user['role'];
if ($role === 'admin') {
    $companies = db()->query('SELECT id, name, industry, city, email, status FROM companies ORDER BY name ASC')->fetchAll();
} else {
    $email = trim((string)($user['email'] ?? ''));
    if ($email === '') {
        fail('Sesi email pengguna tidak valid.', 401);
    }
    $stmt = db()->prepare('SELECT id, name, industry, city, email, status FROM companies WHERE LOWER(email) = LOWER(?) ORDER BY name ASC');
    $stmt->execute([$email]);
    $companies = $stmt->fetchAll();
}

foreach ($companies as &$c) {
    $c['id'] = (int)$c['id'];
}
respond(['companies' => $companies]);