<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$in = json_input();
$id = !empty($in['id']) ? (int)$in['id'] : null;
$text = trim((string)($in['text'] ?? ''));
$type = (string)($in['type'] ?? 'text');
$jobId = !empty($in['job_id']) ? (int)$in['job_id'] : null;
$required = !empty($in['required']) ? 1 : 0;
$active = isset($in['active']) ? (!empty($in['active']) ? 1 : 0) : 1;
$options = is_array($in['options'] ?? null)
    ? array_values(array_filter(array_map('trim', array_map('strval', $in['options']))))
    : [];

if ($text === '' || mb_strlen($text) > 250) {
    fail('Teks pertanyaan wajib diisi (maksimal 250 karakter).', 422);
}
if (!in_array($type, ['text', 'paragraph', 'choice', 'yesno', 'number'], true)) {
    fail('Jenis jawaban tidak valid.', 422);
}
if ($type === 'choice' && count($options) < 2) {
    fail('Pilihan ganda membutuhkan minimal 2 pilihan.', 422);
}

$optionsJson = $type === 'choice' ? json_encode($options, JSON_UNESCAPED_UNICODE) : null;
$pdo = db();

if ($id) {
    $stmt = $pdo->prepare('UPDATE questions SET job_id = ?, text = ?, type = ?, options_json = ?, is_required = ?, is_active = ? WHERE id = ?');
    $stmt->execute([$jobId, $text, $type, $optionsJson, $required, $active, $id]);
    respond(['id' => $id, 'message' => 'Pertanyaan diperbarui.']);
}

$stmt = $pdo->prepare('INSERT INTO questions (job_id, text, type, options_json, is_required, is_active) VALUES (?, ?, ?, ?, ?, ?)');
$stmt->execute([$jobId, $text, $type, $optionsJson, $required, $active]);
respond(['id' => (int)$pdo->lastInsertId(), 'message' => 'Pertanyaan disimpan.'], 201);