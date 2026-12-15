<?php
require_once __DIR__ . '/../config.php';

$in = json_input();
$email = trim((string)($in['email'] ?? ''));
$password = (string)($in['password'] ?? '');

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    fail('Email atau kata sandi tidak valid.', 422);
}

$stmt = db()->prepare('SELECT id, name, email, password_hash, role, status FROM users WHERE email = ? LIMIT 1');
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
    fail('Email atau kata sandi salah.', 401);
}
if ($user['status'] !== 'aktif') {
    fail('Akun Anda diblokir.', 403);
}

session_regenerate_id(true);
$_SESSION['user'] = [
    'id' => (int)$user['id'],
    'name' => $user['name'],
    'email' => $user['email'],
    'role' => $user['role'],
];
$_SESSION['user_id'] = (int)$user['id'];

if ($user['role'] === 'admin') {
    $redirect = 'pages/admin_dashboard.html';
} elseif ($user['role'] === 'perusahaan') {
    $redirect = 'pages/jobs-manage.html';
} else {
    $redirect = 'pages/fyp.html';
}
respond(['user' => $_SESSION['user'], 'redirect' => $redirect]);