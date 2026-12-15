<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
if ($id <= 0) {
    fail('ID pertanyaan tidak valid.', 422);
}

$stmt = db()->prepare('DELETE FROM questions WHERE id = ?');
$stmt->execute([$id]);
respond(['message' => 'Pertanyaan dihapus.']);