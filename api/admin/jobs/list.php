<?php
require_once __DIR__ . '/../../config.php';

$user = $_SESSION['user'] ?? null;
if (!$user || !in_array($user['role'] ?? '', ['admin', 'perusahaan'], true)) {
    fail('Akses ditolak.', 403);
}

$role = $user['role'];
$userEmail = trim((string)($user['email'] ?? ''));

if ($role === 'perusahaan' && $userEmail === '') {
    fail('Sesi email pengguna tidak valid.', 401);
}

$sql = "SELECT j.id, j.company_id, c.name AS company, j.title, j.type, j.location,
               j.deadline, j.status, COUNT(a.id) AS applicants
        FROM jobs j
        JOIN companies c ON c.id = j.company_id
        LEFT JOIN applications a ON a.job_id = j.id";

$params = [];
if ($role === 'perusahaan') {
    $sql .= " WHERE LOWER(c.email) = LOWER(?)";
    $params[] = $userEmail;
}

$sql .= " GROUP BY j.id ORDER BY j.id DESC";

$stmt = db()->prepare($sql);
$stmt->execute($params);
$jobs = $stmt->fetchAll();

foreach ($jobs as &$j) {
    $j['id'] = (int)$j['id'];
    $j['company_id'] = (int)$j['company_id'];
    $j['applicants'] = (int)$j['applicants'];
}

respond(['jobs' => $jobs]);