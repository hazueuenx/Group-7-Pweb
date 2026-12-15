<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = (int)($in['id'] ?? 0);
$active = !empty($in['active']) ? 1 : 0;
if ($id <= 0) {
    fail('ID pertanyaan tidak valid.', 422);
}

$stmt = db()->prepare('UPDATE questions SET is_active = ? WHERE id = ?');
$stmt->execute([$active, $id]);
respond(['message' => 'Status pertanyaan diperbarui.']);