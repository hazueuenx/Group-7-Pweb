<?php
require_once __DIR__ . '/../../config.php';

$user = $_SESSION['user'] ?? null;
if (!$user || !in_array($user['role'] ?? '', ['admin', 'perusahaan'], true)) {
    fail('Akses ditolak.', 403);
}

$role = $user['role'];
$in = json_input();
$id = !empty($in['id']) ? (int)$in['id'] : null;
$companyId = (int)($in['company_id'] ?? 0);
$title = trim((string)($in['title'] ?? ''));
$type = trim((string)($in['type'] ?? 'Full-time'));
$location = trim((string)($in['location'] ?? ''));
$deadline = trim((string)($in['deadline'] ?? ''));
$salaryMin = isset($in['salary_min']) && $in['salary_min'] !== '' ? (int)$in['salary_min'] : null;
$salaryMax = isset($in['salary_max']) && $in['salary_max'] !== '' ? (int)$in['salary_max'] : null;
$status = in_array($in['status'] ?? 'aktif', ['aktif', 'nonaktif', 'ditutup'], true) ? $in['status'] : 'aktif';
$description = trim((string)($in['description'] ?? ''));
$requirements = trim((string)($in['requirements'] ?? ''));
$summary = trim((string)($in['summary'] ?? mb_substr($description, 0, 140)));

$pdo = db();

if ($role === 'perusahaan') {
    $email = trim((string)($user['email'] ?? ''));
    if ($email === '') {
        fail('Sesi email pengguna tidak valid.', 401);
    }
    $compStmt = $pdo->prepare('SELECT id FROM companies WHERE LOWER(email) = LOWER(?) LIMIT 1');
    $compStmt->execute([$email]);
    $comp = $compStmt->fetch();
    if (!$comp) {
        fail('Data perusahaan untuk email akun ini belum ditemukan.', 403);
    }
    $companyId = (int)$comp['id'];
}

if ($title === '' || $companyId <= 0 || $location === '' || $deadline === '' || $description === '' || $requirements === '') {
    fail('Data lowongan belum lengkap.', 422);
}
if ($salaryMin !== null && $salaryMax !== null && $salaryMin > $salaryMax) {
    fail('Gaji minimum tidak boleh melebihi gaji maksimum.', 422);
}

if ($id) {
    if ($role === 'perusahaan') {
        $ownStmt = $pdo->prepare('SELECT company_id FROM jobs WHERE id = ? LIMIT 1');
        $ownStmt->execute([$id]);
        $existingJob = $ownStmt->fetch();
        if (!$existingJob) {
            fail('Lowongan tidak ditemukan.', 404);
        }
        if ((int)$existingJob['company_id'] !== $companyId) {
            fail('Anda tidak berhak mengubah lowongan milik perusahaan lain.', 403);
        }
    }

    $stmt = $pdo->prepare("UPDATE jobs
                          SET company_id = ?, title = ?, type = ?, location = ?, deadline = ?,
                              salary_min = ?, salary_max = ?, status = ?, summary = ?,
                              description = ?, qualifications = ?
                          WHERE id = ?");
    $stmt->execute([$companyId, $title, $type, $location, $deadline, $salaryMin, $salaryMax, $status, $summary, $description, $requirements, $id]);
    respond(['id' => $id, 'message' => 'Lowongan diperbarui.']);
}

$stmt = $pdo->prepare("INSERT INTO jobs
  (company_id, title, type, location, posted, deadline, salary_min, salary_max, status, summary, description, qualifications)
  VALUES (?, ?, ?, ?, CURDATE(), ?, ?, ?, ?, ?, ?, ?)");
$stmt->execute([$companyId, $title, $type, $location, $deadline, $salaryMin, $salaryMax, $status, $summary, $description, $requirements]);
respond(['id' => (int)$pdo->lastInsertId(), 'message' => 'Lowongan ditambahkan.'], 201);