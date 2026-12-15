<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = !empty($in['id']) ? (int)$in['id'] : null;
$name = trim((string)($in['name'] ?? ''));
$industry = trim((string)($in['industry'] ?? ''));
$city = trim((string)($in['city'] ?? ''));
$email = trim((string)($in['email'] ?? ''));
$status = in_array($in['status'] ?? 'menunggu', ['menunggu', 'terverifikasi', 'ditolak'], true) ? $in['status'] : 'menunggu';

if ($name === '' || $industry === '' || $city === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    fail('Lengkapi data perusahaan dan email valid.', 422);
}

$pdo = db();
if ($id) {
    $stmt = $pdo->prepare('UPDATE companies SET name = ?, industry = ?, city = ?, email = ?, status = ? WHERE id = ?');
    $stmt->execute([$name, $industry, $city, $email, $status, $id]);
    respond(['id' => $id, 'message' => 'Perusahaan diperbarui.']);
}

$stmt = $pdo->prepare('INSERT INTO companies (name, industry, city, email, status) VALUES (?, ?, ?, ?, ?)');
$stmt->execute([$name, $industry, $city, $email, $status]);
respond(['id' => (int)$pdo->lastInsertId(), 'message' => 'Perusahaan ditambahkan.'], 201);