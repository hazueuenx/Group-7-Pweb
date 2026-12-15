const USE_BACKEND_JOBS = true;
const PUBLIC_API = "../../api";

const DUMMY_JOBS = [
  {
    id: 1,
    company_id: 1,
    image: "frontend",
    title: "Frontend Developer",
    company: "PT Nusantara Digital",
    location: "Surabaya",
    type: "Full-time",
    salary: "Rp8 – 12 juta",
    posted: "2026-12-12",
    deadline: "2027-01-15",
    summary:
      "Bangun antarmuka web yang cepat dan mudah dipakai bersama tim produk.",
    description:
      "Kamu akan mengembangkan fitur web dari desain sampai rilis bersama tim produk dan backend.",
    qualifications: [
      "Menguasai HTML, CSS, dan JavaScript",
      "Terbiasa memakai Bootstrap",
      "Paham desain responsif",
    ],
  },
  {
    id: 2,
    company_id: 2,
    image: "uiux",
    title: "UI/UX Designer",
    company: "Kopi Kita Group",
    location: "Remote",
    type: "Remote",
    salary: "Rp7 – 10 juta",
    posted: "2026-12-11",
    deadline: "2027-01-10",
    summary: "Rancang pengalaman pengguna untuk aplikasi web dan mobile.",
    description:
      "Melakukan riset pengguna, wireframe, dan prototipe interaktif.",
    qualifications: [
      "Mahir Figma",
      "Memiliki portofolio desain",
      "Komunikasi baik",
    ],
  },
];

let JOBS = [...DUMMY_JOBS];

const formatDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

async function loadJobsCatalog() {
  if (!USE_BACKEND_JOBS) {
    JOBS = [...DUMMY_JOBS];
    return JOBS;
  }
  try {
    const res = await fetch(`${PUBLIC_API}/jobs/list.php`, {
      credentials: "same-origin",
    });
    if (!res.ok) throw new Error("Gagal memuat lowongan.");
    const data = await res.json();
    JOBS = Array.isArray(data.jobs) ? data.jobs : [];
  } catch (e) {
    JOBS = [...DUMMY_JOBS];
  }
  return JOBS;
}

async function loadJobById(id) {
  const numId = Number(id);
  if (USE_BACKEND_JOBS) {
    try {
      const res = await fetch(`${PUBLIC_API}/jobs/detail.php?id=${numId}`, {
        credentials: "same-origin",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.job) return data.job;
      }
    } catch (e) {}
  }
  await loadJobsCatalog();
  return JOBS.find((j) => Number(j.id) === numId) || null;
}
