<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
if ($id <= 0) {
    fail('ID perusahaan tidak valid.', 422);
}

$stmt = db()->prepare('DELETE FROM companies WHERE id = ?');
$stmt->execute([$id]);
respond(['message' => 'Perusahaan dihapus.']);