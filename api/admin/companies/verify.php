<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
$status = (string)($in['status'] ?? '');
if ($id <= 0 || !in_array($status, ['terverifikasi', 'menunggu', 'ditolak'], true)) {
    fail('Status verifikasi tidak valid.', 422);
}

$stmt = db()->prepare('UPDATE companies SET status = ? WHERE id = ?');
$stmt->execute([$status, $id]);
respond(['message' => 'Status verifikasi diperbarui.']);