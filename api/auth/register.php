<?php
require_once __DIR__ . '/../config.php';

$in = json_input();
$name = trim((string)($in['full_name'] ?? $in['name'] ?? ''));
$email = trim((string)($in['email'] ?? ''));
$password = (string)($in['password'] ?? '');
$confirm = (string)($in['password_confirm'] ?? $password);
$role = (($in['role'] ?? 'pelamar') === 'perusahaan') ? 'perusahaan' : 'pelamar';

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 8) {
    fail('Lengkapi nama, email valid, dan kata sandi minimal 8 karakter.', 422);
}
if ($password !== $confirm) {
    fail('Konfirmasi kata sandi tidak sama.', 422);
}

$check = db()->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
$check->execute([$email]);
if ($check->fetch()) {
    fail('Email sudah terdaftar.', 409);
}

$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = db()->prepare("INSERT INTO users (name, email, password_hash, role, status, joined) VALUES (?, ?, ?, ?, 'aktif', CURDATE())");
$stmt->execute([$name, $email, $hash, $role]);
$id = (int)db()->lastInsertId();

if ($role === 'perusahaan') {
    $checkComp = db()->prepare('SELECT id FROM companies WHERE LOWER(email) = LOWER(?) LIMIT 1');
    $checkComp->execute([$email]);
    if (!$checkComp->fetch()) {
        $insComp = db()->prepare("INSERT INTO companies (name, email, industry, city, status) VALUES (?, ?, '-', '-', 'terverifikasi')");
        $insComp->execute([$name, $email]);
    }
}

session_regenerate_id(true);
$_SESSION['user'] = ['id' => $id, 'name' => $name, 'email' => $email, 'role' => $role];
$_SESSION['user_id'] = $id;

$redirect = ($role === 'perusahaan') ? 'pages/jobs-manage.html' : 'pages/fyp.html';
respond(['user' => $_SESSION['user'], 'redirect' => $redirect], 201);