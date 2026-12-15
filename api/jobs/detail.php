<?php
require_once __DIR__ . '/../config.php';

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) {
    fail('ID lowongan tidak valid.', 422);
}

$stmt = db()->prepare("SELECT j.id, j.company_id, c.name AS company, j.title, j.image, j.type, j.location,
                             j.salary, j.salary_min, j.salary_max, j.posted, j.deadline,
                             j.summary, j.description, j.qualifications
                      FROM jobs j
                      JOIN companies c ON c.id = j.company_id
                      WHERE j.id = ? AND j.status = 'aktif' LIMIT 1");
$stmt->execute([$id]);
$job = $stmt->fetch();
if (!$job) {
    fail('Lowongan tidak ditemukan.', 404);
}

$job['id'] = (int)$job['id'];
$job['company_id'] = (int)$job['company_id'];
$lines = preg_split('/\r\n|\r|\n/', (string)$job['qualifications']);
$job['qualifications'] = array_values(array_filter(array_map('trim', $lines)));
if ($job['salary'] === '') {
    $job['salary'] = ($job['salary_min'] || $job['salary_max'])
        ? 'Rp ' . number_format((int)$job['salary_min'], 0, ',', '.') . ' – ' . number_format((int)$job['salary_max'], 0, ',', '.')
        : 'Dirahasiakan';
}

respond(['job' => $job]);