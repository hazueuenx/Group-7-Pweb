CREATE DATABASE IF NOT EXISTS jobportal CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE jobportal;

CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('pelamar', 'perusahaan', 'admin') NOT NULL DEFAULT 'pelamar',
  status ENUM('aktif', 'diblokir') NOT NULL DEFAULT 'aktif',
  joined DATE NOT NULL DEFAULT (CURRENT_DATE),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE companies (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  industry VARCHAR(80) NOT NULL,
  city VARCHAR(80) NOT NULL,
  email VARCHAR(150) NOT NULL,
  status ENUM('menunggu', 'terverifikasi', 'ditolak') NOT NULL DEFAULT 'menunggu',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE jobs (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  company_id INT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  image VARCHAR(50) NOT NULL DEFAULT 'frontend',
  type VARCHAR(40) NOT NULL DEFAULT 'Full-time',
  location VARCHAR(80) NOT NULL,
  salary VARCHAR(80) NOT NULL DEFAULT '',
  salary_min BIGINT UNSIGNED NULL,
  salary_max BIGINT UNSIGNED NULL,
  posted DATE NOT NULL DEFAULT (CURRENT_DATE),
  deadline DATE NOT NULL,
  summary TEXT NOT NULL,
  description TEXT NOT NULL,
  qualifications TEXT NOT NULL,
  status ENUM('aktif', 'nonaktif', 'ditutup') NOT NULL DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_jobs_company FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

CREATE TABLE questions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_id INT UNSIGNED NULL,
  text VARCHAR(250) NOT NULL,
  type ENUM('text', 'paragraph', 'choice', 'yesno', 'number') NOT NULL DEFAULT 'text',
  options_json JSON NULL,
  is_required TINYINT(1) NOT NULL DEFAULT 1,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_questions_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE
);

CREATE TABLE applications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  job_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  first_name VARCHAR(80) NOT NULL,
  last_name VARCHAR(80) NOT NULL DEFAULT '',
  birth_date DATE NOT NULL,
  city VARCHAR(80) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  education VARCHAR(40) NOT NULL,
  experience TEXT NULL,
  skills VARCHAR(255) NOT NULL,
  motivation TEXT NOT NULL,
  expected_salary BIGINT UNSIGNED NOT NULL DEFAULT 0,
  availability VARCHAR(40) NOT NULL DEFAULT 'segera',
  cv_path VARCHAR(255) NOT NULL,
  status ENUM('menunggu', 'ditinjau', 'diterima', 'ditolak') NOT NULL DEFAULT 'menunggu',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_app_job FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
  CONSTRAINT fk_app_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);