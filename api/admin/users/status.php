<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
$status = (string)($in['status'] ?? '');
if ($id <= 0 || !in_array($status, ['aktif', 'diblokir'], true)) {
    fail('Parameter tidak valid.', 422);
}

$check = db()->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
$check->execute([$id]);
$target = $check->fetch();
if (!$target) {
    fail('Pengguna tidak ditemukan.', 404);
}
if ($target['role'] === 'admin') {
    fail('Akun admin tidak dapat diubah statusnya.', 403);
}

$stmt = db()->prepare('UPDATE users SET status = ? WHERE id = ?');
$stmt->execute([$status, $id]);
respond(['message' => 'Status akun diperbarui.']);