# That time I got swarmed with Final Project so I got transported into another world where the AI Quota is unlimited and I use claude for all of my work — JobPortal

Website lowongan kerja (HTML, CSS, Bootstrap, JavaScript, PHP, MySQL).

## Kebutuhan

- XAMPP dengan **PHP 8** atau lebih baru (Apache + MySQL)

## Cara menjalankan dengan XAMPP

1. **Salin folder proyek** ke `C:\xampp\htdocs\`, sehingga menjadi `C:\xampp\htdocs\Group-7-Pweb`.
2. **Nyalakan server:** buka XAMPP Control Panel, lalu klik **Start** pada **Apache** dan **MySQL**.
3. **Buat database:**
   - Buka `http://localhost/phpmyadmin`.
   - Pilih tab **Import**, pilih file `database/schema.sql`, lalu klik **Import**.
   - Database `jobportal` beserta tabelnya akan dibuat otomatis.
4. **Buka website** di `http://localhost/Group-7-Pweb/`.

## Akun admin

1. Daftar akun baru lewat halaman Daftar.
2. Di phpMyAdmin, buka database `jobportal` › tab **SQL**, lalu jalankan:
   ```sql
   UPDATE users SET role = 'admin' WHERE email = 'email-kamu@contoh.com';
   ```
3. Logout, lalu login lagi. Nanti akan diarahkan ke dashboard admin.

Database masih kosong setelah diimpor. Tambahkan lowongan dari panel admin supaya ada yang tampil di halaman Daftar Lowongan.

## Pengaturan

Koneksi database ada di `api/config.php`. Bawaannya sudah cocok dengan XAMPP: user `root`, tanpa password, database `jobportal`. Ubah bagian ini kalau MySQL memakai password.
