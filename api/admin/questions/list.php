<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$pdo = db();
$jobs = $pdo->query('SELECT id, title FROM jobs ORDER BY title ASC')->fetchAll();
foreach ($jobs as &$j) {
    $j['id'] = (int)$j['id'];
}

$qRows = $pdo->query('SELECT id, job_id, text, type, options_json, is_required, is_active FROM questions ORDER BY id DESC')->fetchAll();
$questions = array_map(static function (array $r): array {
    $opts = $r['options_json'] ? json_decode((string)$r['options_json'], true) : [];
    return [
        'id' => (int)$r['id'],
        'job_id' => $r['job_id'] !== null ? (int)$r['job_id'] : null,
        'text' => $r['text'],
        'type' => $r['type'],
        'options' => is_array($opts) ? $opts : [],
        'required' => (bool)$r['is_required'],
        'active' => (bool)$r['is_active'],
    ];
}, $qRows);

respond(['questions' => $questions, 'jobs' => $jobs]);