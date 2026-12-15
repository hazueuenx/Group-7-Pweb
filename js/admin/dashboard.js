// Ubah ke false setelah backend PHP siap
const USE_DUMMY = true;
const API = "../../api";

let jobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "PT Nusantara Digital",
    type: "Full-time",
    applicants: 38,
    deadline: "2026-12-31",
    status: "aktif",
  },
  {
    id: 2,
    title: "UI/UX Designer",
    company: "Kopi Kita Group",
    type: "Remote",
    applicants: 51,
    deadline: "2027-01-15",
    status: "aktif",
  },
  {
    id: 3,
    title: "Admin Gudang",
    company: "Sinar Retail",
    type: "Part-time",
    applicants: 17,
    deadline: "2026-12-20",
    status: "nonaktif",
  },
  {
    id: 4,
    title: "Staf Akuntansi",
    company: "Bank Mitra Usaha",
    type: "Full-time",
    applicants: 80,
    deadline: "2026-11-30",
    status: "ditutup",
  },
];

const dummyStats = {
  active_jobs: 24,
  applications: 186,
  pending: 42,
  companies: 12,
};

const $ = (id) => document.getElementById(id);
const confirmModal = new bootstrap.Modal($("confirmModal"));
let pendingAction = null;

// Cegah XSS saat data dimasukkan ke innerHTML
function escapeHtml(value) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };
  return String(value).replace(/[&<>"']/g, (c) => map[c]);
}

function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function showAlert(message, type = "success") {
  $("alertBox").innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>`;
}

async function request(path, options = {}) {
  const res = await fetch(API + path, {
    credentials: "same-origin",
    ...options,
  });
  if (res.status === 401 || res.status === 403) {
    location.href = "../login.html";
    throw new Error("Silakan login sebagai admin.");
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Permintaan gagal.");
  return data;
}

const post = (path, body) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

function renderStats(s) {
  $("statActive").textContent = s.active_jobs;
  $("statApplications").textContent = s.applications;
  $("statPending").textContent = s.pending;
  $("statCompanies").textContent = s.companies;
}

function renderJobs() {
  const filter = $("statusFilter").value;
  const list = jobs.filter((j) => filter === "all" || j.status === filter);

  if (!list.length) {
    $("jobTable").innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">Tidak ada lowongan.</td></tr>';
    return;
  }

  const label = { aktif: "Aktif", nonaktif: "Nonaktif", ditutup: "Ditutup" };

  $("jobTable").innerHTML = list
    .map(
      (j) => `
    <tr>
      <td>
        <div class="job-title">${escapeHtml(j.title)}</div>
        <div class="job-company">${escapeHtml(j.company)}</div>
      </td>
      <td>${escapeHtml(j.type)}</td>
      <td class="text-end fw-bold">${Number(j.applicants)}</td>
      <td>${formatDate(j.deadline)}</td>
      <td>
        <div class="dropdown">
          <button class="badge-status badge-${escapeHtml(j.status)} dropdown-toggle" data-bs-toggle="dropdown"
                  data-bs-popper-config='{"strategy":"fixed"}' title="Ubah status">${label[j.status]}</button>
          <ul class="dropdown-menu">
            ${Object.keys(label)
              .filter((s) => s !== j.status)
              .map(
                (s) => `
              <li><button class="dropdown-item" data-action="status" data-status="${s}" data-id="${Number(j.id)}">
                Ubah ke ${label[s]}
              </button></li>`,
              )
              .join("")}
          </ul>
        </div>
      </td>
      <td class="text-end">
        <a class="btn-icon text-dark" href="job-form.html?id=${Number(j.id)}" aria-label="Edit lowongan">
          <i class="bi bi-pencil"></i>
        </a>
        <button class="btn-icon text-danger ms-1" data-action="delete" data-id="${Number(j.id)}" aria-label="Hapus lowongan">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`,
    )
    .join("");
}

async function loadDashboard() {
  try {
    if (USE_DUMMY) {
      renderStats(dummyStats);
    } else {
      // Format respons: { stats: {...}, jobs: [...] }
      const data = await request("/admin/stats.php");
      jobs = data.jobs;
      renderStats(data.stats);
    }
    renderJobs();
  } catch (err) {
    showAlert(err.message, "danger");
    $("jobTable").innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">Gagal memuat data.</td></tr>';
  }
}

function askConfirm(message, action) {
  $("confirmBody").textContent = message;
  pendingAction = action;
  confirmModal.show();
}

$("jobTable").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const job = jobs.find((j) => Number(j.id) === id);

  if (btn.dataset.action === "delete") {
    askConfirm(
      `Hapus lowongan "${job.title}"? Tindakan ini tidak bisa dibatalkan.`,
      async () => {
        if (!USE_DUMMY) await post("/admin/jobs/delete.php", { id });
        jobs = jobs.filter((j) => Number(j.id) !== id);
        showAlert("Lowongan berhasil dihapus.");
      },
    );
  } else {
    const status = btn.dataset.status;
    askConfirm(`Ubah status "${job.title}" menjadi ${status}?`, async () => {
      if (!USE_DUMMY) await post("/admin/jobs/toggle.php", { id, status });
      job.status = status;
      showAlert("Status lowongan diperbarui.");
    });
  }
});

$("confirmOk").addEventListener("click", async () => {
  const action = pendingAction;
  pendingAction = null;
  confirmModal.hide();
  if (!action) return;
  try {
    await action();
    // Muat ulang agar kartu statistik ikut terbarui
    if (USE_DUMMY) renderJobs();
    else await loadDashboard();
  } catch (err) {
    showAlert(err.message, "danger");
  }
});

$("statusFilter").addEventListener("change", renderJobs);

$("btnLogout").addEventListener("click", async () => {
  try {
    if (!USE_DUMMY) await post("/auth/logout.php", {});
    location.href = "../login.html";
  } catch (err) {
    showAlert(err.message, "danger");
  }
});

loadDashboard();
