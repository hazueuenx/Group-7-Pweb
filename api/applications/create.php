<?php
require_once __DIR__ . '/../config.php';

$jobId = (int)($_POST['job_id'] ?? 0);
$firstName = trim((string)($_POST['first_name'] ?? ''));
$lastName = trim((string)($_POST['last_name'] ?? ''));
$birthDate = trim((string)($_POST['birth_date'] ?? ''));
$city = trim((string)($_POST['city'] ?? ''));
$phone = trim((string)($_POST['phone'] ?? ''));
$education = trim((string)($_POST['education'] ?? ''));
$experience = trim((string)($_POST['experience'] ?? ''));
$skills = trim((string)($_POST['skills'] ?? ''));
$motivation = trim((string)($_POST['motivation'] ?? ''));
$expectedSalary = max(0, (int)($_POST['expected_salary'] ?? 0));
$availability = trim((string)($_POST['availability'] ?? 'segera'));

if ($jobId <= 0 || $firstName === '' || $birthDate === '' || $city === '' || $phone === '' || $education === '' || $skills === '' || $motivation === '') {
    fail('Harap lengkapi semua kolom wajib.', 422);
}
if (!preg_match('/^(\+62|0)[0-9]{8,13}$/', $phone)) {
    fail('Format nomor telepon tidak valid.', 422);
}
if (empty($_FILES['cv']) || $_FILES['cv']['error'] !== UPLOAD_ERR_OK) {
    fail('File CV wajib diunggah.', 422);
}
if ($_FILES['cv']['size'] > MAX_CV_BYTES) {
    fail('Ukuran CV maksimal 5 MB.', 422);
}

$ext = strtolower(pathinfo((string)$_FILES['cv']['name'], PATHINFO_EXTENSION));
if (!in_array($ext, ['pdf', 'docx'], true)) {
    fail('CV harus berformat PDF atau DOCX.', 422);
}

if (!is_dir(UPLOAD_DIR)) {
    mkdir(UPLOAD_DIR, 0775, true);
}
$storedName = 'cv_' . time() . '_' . bin2hex(random_bytes(6)) . '.' . $ext;
$destPath = UPLOAD_DIR . '/' . $storedName;
if (!move_uploaded_file($_FILES['cv']['tmp_name'], $destPath)) {
    fail('Gagal menyimpan file CV.', 500);
}

$userId = $_SESSION['user']['id'] ?? null;
$stmt = db()->prepare("INSERT INTO applications
  (job_id, user_id, first_name, last_name, birth_date, city, phone, education, experience, skills, motivation, expected_salary, availability, cv_path, status)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu')");
$stmt->execute([
    $jobId, $userId, $firstName, $lastName, $birthDate, $city, $phone,
    $education, $experience, $skills, $motivation, $expectedSalary, $availability,
    'assets/uploads/cv/' . $storedName
]);

respond(['id' => (int)db()->lastInsertId(), 'message' => 'Lamaran berhasil dikirim.'], 201);