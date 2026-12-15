<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$id = (int)($_GET['id'] ?? 0);
if ($id <= 0) {
    fail('ID lowongan tidak valid.', 422);
}

$stmt = db()->prepare("SELECT id, company_id, title, image, type, location, salary,
                             salary_min, salary_max, deadline, summary, description, qualifications, status
                      FROM jobs WHERE id = ? LIMIT 1");
$stmt->execute([$id]);
$job = $stmt->fetch();
if (!$job) {
    fail('Lowongan tidak ditemukan.', 404);
}

$job['id'] = (int)$job['id'];
$job['company_id'] = (int)$job['company_id'];
$job['salary_min'] = $job['salary_min'] !== null ? (int)$job['salary_min'] : null;
$job['salary_max'] = $job['salary_max'] !== null ? (int)$job['salary_max'] : null;

respond(['job' => $job]);