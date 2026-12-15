<?php
require_once __DIR__ . '/../../config.php';
require_admin();

$pdo = db();
$users = $pdo->query('SELECT id, name, email, role, joined, status FROM users ORDER BY id DESC')->fetchAll();
foreach ($users as &$u) {
    $u['id'] = (int)$u['id'];
}

$companies = $pdo->query("SELECT c.id, c.name, c.industry, c.city, c.email, c.status, COUNT(j.id) AS jobs
                          FROM companies c
                          LEFT JOIN jobs j ON j.company_id = c.id
                          GROUP BY c.id
                          ORDER BY c.id DESC")->fetchAll();
foreach ($companies as &$c) {
    $c['id'] = (int)$c['id'];
    $c['jobs'] = (int)$c['jobs'];
}

respond(['users' => $users, 'companies' => $companies]);