// Data contoh. Ganti dengan data dari backend nanti.
const JOBS = [
  { id:1, image:"frontend", title:"Frontend Developer", company:"Nusa Digital", location:"Jakarta", type:"Full-time", salary:"Rp8 – 12 juta", posted:"2026-12-12", deadline:"2027-01-15",
    summary:"Bangun antarmuka web yang cepat dan mudah dipakai bersama tim produk.",
    description:"Kamu akan mengembangkan fitur web dari desain sampai rilis, bekerja bersama desainer dan tim backend untuk menghasilkan antarmuka yang rapi, cepat, dan mudah diakses.",
    qualifications:["Menguasai HTML, CSS, dan JavaScript","Terbiasa memakai Bootstrap atau framework CSS lain","Paham desain responsif","Pernah memakai Git","Pengalaman minimal 1 tahun"] },
  { id:2, image:"uiux", title:"UI/UX Designer", company:"Kreasi Studio", location:"Bandung", type:"Full-time", salary:"Rp7 – 10 juta", posted:"2026-12-11", deadline:"2027-01-10",
    summary:"Rancang pengalaman pengguna untuk aplikasi web dan mobile klien kami.",
    description:"Kamu akan melakukan riset pengguna, membuat wireframe dan prototipe, lalu menyempurnakan desain berdasarkan hasil uji coba.",
    qualifications:["Mahir menggunakan Figma","Memiliki portofolio desain","Mampu membuat prototipe interaktif","Komunikasi yang baik"] },
  { id:3, image:"data", title:"Data Analyst", company:"Data Prima", location:"Surabaya", type:"Kontrak", salary:"Rp8 – 11 juta", posted:"2026-12-09", deadline:"2027-01-05",
    summary:"Olah data bisnis menjadi laporan yang membantu pengambilan keputusan.",
    description:"Kamu akan mengumpulkan dan membersihkan data, membuat dashboard, serta menyampaikan temuan kepada tim bisnis.",
    qualifications:["Menguasai SQL dan spreadsheet","Memahami dasar statistik","Teliti dan analitis","Nilai tambah: Python"] },
  { id:4, image:"marketing", title:"Digital Marketing Intern", company:"Bumi Kreatif", location:"Yogyakarta", type:"Magang", salary:"Rp2,5 juta", posted:"2026-12-08", deadline:"2026-12-31",
    summary:"Bantu menjalankan kampanye media sosial dan menulis konten.",
    description:"Selama magang kamu akan menyusun kalender konten, menulis materi promosi, dan memantau performa kampanye.",
    qualifications:["Mahasiswa aktif atau lulusan baru","Suka menulis dan mengikuti tren media sosial","Mampu bekerja dalam tim"] },
  { id:5, image:"support", title:"Customer Support", company:"Layanan Kita", location:"Remote", type:"Part-time", salary:"Rp4 – 5 juta", posted:"2026-12-05", deadline:"2027-01-20",
    summary:"Jawab pertanyaan pelanggan lewat chat dan email dengan ramah.",
    description:"Kamu akan menjadi kontak pertama pelanggan, mencatat keluhan, dan meneruskannya ke tim terkait sampai selesai.",
    qualifications:["Sabar dan komunikatif","Mampu mengetik dengan cepat","Punya koneksi internet stabil","Bersedia bekerja dengan sistem shift"] },
  { id:6, image:"finance", title:"Staff Akuntansi", company:"Sentosa Group", location:"Jakarta", type:"Full-time", salary:"Rp6 – 8 juta", posted:"2026-12-02", deadline:"2027-01-08",
    summary:"Kelola pencatatan transaksi dan bantu menyusun laporan keuangan.",
    description:"Kamu akan mencatat transaksi harian, melakukan rekonsiliasi, dan menyiapkan laporan bulanan.",
    qualifications:["Pendidikan minimal D3 Akuntansi","Menguasai Excel","Teliti dan jujur","Memahami dasar perpajakan"] }
];

const formatDate = iso => new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day:"numeric", month:"short", year:"numeric" });
