<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
if ($id <= 0) {
    fail('ID pengguna tidak valid.', 422);
}

$check = db()->prepare('SELECT role FROM users WHERE id = ? LIMIT 1');
$check->execute([$id]);
$target = $check->fetch();
if (!$target) {
    fail('Pengguna tidak ditemukan.', 404);
}
if ($target['role'] === 'admin') {
    fail('Akun admin tidak dapat dihapus.', 403);
}

$stmt = db()->prepare('DELETE FROM users WHERE id = ?');
$stmt->execute([$id]);
respond(['message' => 'Pengguna dihapus.']);