<?php
require_once __DIR__ . '/../../../config.php';
require_admin();

$companies = db()->query('SELECT id, name, industry, city, email, status FROM companies ORDER BY name ASC')->fetchAll();
foreach ($companies as &$c) {
    $c['id'] = (int)$c['id'];
}
respond(['companies' => $companies]);