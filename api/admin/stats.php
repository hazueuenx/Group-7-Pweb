<?php
require_once __DIR__ . '/../config.php';
require_admin();

$pdo = db();
$activeJobs = (int)$pdo->query("SELECT COUNT(*) FROM jobs WHERE status = 'aktif'")->fetchColumn();
$applications = (int)$pdo->query("SELECT COUNT(*) FROM applications")->fetchColumn();
$pending = (int)$pdo->query("SELECT COUNT(*) FROM applications WHERE status = 'menunggu'")->fetchColumn();
$companies = (int)$pdo->query("SELECT COUNT(*) FROM companies")->fetchColumn();

$jobs = $pdo->query("SELECT j.id, j.company_id, c.name AS company, j.title, j.type, j.location,
                            j.deadline, j.status, COUNT(a.id) AS applicants
                     FROM jobs j
                     JOIN companies c ON c.id = j.company_id
                     LEFT JOIN applications a ON a.job_id = j.id
                     GROUP BY j.id
                     ORDER BY j.id DESC")->fetchAll();

foreach ($jobs as &$j) {
    $j['id'] = (int)$j['id'];
    $j['company_id'] = (int)$j['company_id'];
    $j['applicants'] = (int)$j['applicants'];
}

respond([
    'stats' => [
        'active_jobs' => $activeJobs,
        'applications' => $applications,
        'pending' => $pending,
        'companies' => $companies,
    ],
    'jobs' => $jobs,
]);