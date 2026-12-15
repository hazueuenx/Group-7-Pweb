const USE_BACKEND_JOBS = true;
const PUBLIC_API = "../api";

let JOBS = [];

const formatDate = (iso) =>
  new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

async function loadJobsCatalog() {
  if (!USE_BACKEND_JOBS) {
    JOBS = [];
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
    JOBS = [];
  }
  return JOBS;
}

async function loadJobById(id) {
  const numId = Number(id);
  if (!USE_BACKEND_JOBS || !numId) return null;

  try {
    const res = await fetch(`${PUBLIC_API}/jobs/detail.php?id=${numId}`, {
      credentials: "same-origin",
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.job || null;
  } catch (e) {
    return null;
  }
}
