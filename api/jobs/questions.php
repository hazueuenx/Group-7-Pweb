<?php
require_once __DIR__ . '/../config.php';

$jobId = (int)($_GET['job_id'] ?? 0);
if ($jobId <= 0) {
    fail('Parameter job_id tidak valid.', 422);
}

$stmt = db()->prepare(
    'SELECT id, job_id, text, type, options_json, is_required
     FROM questions
     WHERE job_id = ? AND is_active = 1
     ORDER BY id ASC'
);
$stmt->execute([$jobId]);
$rows = $stmt->fetchAll();

$questions = array_map(function ($row) {
    $options = null;
    if (!empty($row['options_json'])) {
        $decoded = json_decode($row['options_json'], true);
        if (is_array($decoded)) {
            $options = $decoded;
        }
    }
    return [
        'id' => (int)$row['id'],
        'job_id' => (int)$row['job_id'],
        'text' => $row['text'],
        'type' => $row['type'] ?: 'text',
        'options' => $options,
        'is_required' => (int)$row['is_required'] === 1,
    ];
}, $rows);

respond(['questions' => $questions]);