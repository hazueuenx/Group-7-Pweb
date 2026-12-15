<?php
require_once __DIR__ . '/../config.php';

$sql = "SELECT j.id, j.company_id, c.name AS company, j.title, j.image, j.type, j.location,
               j.salary, j.salary_min, j.salary_max, j.posted, j.deadline,
               j.summary, j.description, j.qualifications
        FROM jobs j
        JOIN companies c ON c.id = j.company_id
        WHERE j.status = 'aktif'
        ORDER BY j.posted DESC, j.id DESC";
$rows = db()->query($sql)->fetchAll();

foreach ($rows as &$r) {
    $r['id'] = (int)$r['id'];
    $r['company_id'] = (int)$r['company_id'];
    $lines = preg_split('/\r\n|\r|\n/', (string)$r['qualifications']);
    $r['qualifications'] = array_values(array_filter(array_map('trim', $lines)));
    if ($r['salary'] === '') {
        $r['salary'] = ($r['salary_min'] || $r['salary_max'])
            ? 'Rp ' . number_format((int)$r['salary_min'], 0, ',', '.') . ' – ' . number_format((int)$r['salary_max'], 0, ',', '.')
            : 'Dirahasiakan';
    }
}

respond(['jobs' => $rows]);