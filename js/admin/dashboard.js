let jobs = [];
const dummyStats = {
  active_jobs: 2,
  applications: 0,
  pending: 0,
  companies: 2,
};
const label = { aktif: "Aktif", nonaktif: "Nonaktif", ditutup: "Ditutup" };

function renderStats(s) {
  $("statActive").textContent = s.active_jobs ?? 0;
  $("statApplications").textContent = s.applications ?? 0;
  $("statPending").textContent = s.pending ?? 0;
  $("statCompanies").textContent = s.companies ?? 0;
}

function renderJobs() {
  const filter = $("statusFilter").value;
  const list = jobs.filter((j) => filter === "all" || j.status === filter);

  if (!list.length) {
    $("jobTable").innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">Tidak ada lowongan.</td></tr>';
    return;
  }

  $("jobTable").innerHTML = list
    .map(
      (j) => `
    <tr>
      <td>
        <div class="job-title">${escapeHtml(j.title)}</div>
        <div class="job-company">${escapeHtml(j.company)}</div>
      </td>
      <td>${escapeHtml(j.type)}</td>
      <td class="text-end fw-bold">${Number(j.applicants || 0)}</td>
      <td>${formatDate(j.deadline)}</td>
      <td>
        <div class="dropdown">
          <button class="badge-status badge-${escapeHtml(j.status)} dropdown-toggle" data-bs-toggle="dropdown"
                  data-bs-popper-config='{"strategy":"fixed"}' title="Ubah status">${label[j.status] || escapeHtml(j.status)}</button>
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
      jobs = [...DUMMY_JOBS];
      renderStats(dummyStats);
    } else {
      const data = await request("/admin/stats.php");
      jobs = data.jobs || [];
      renderStats(data.stats || {});
    }
    renderJobs();
  } catch (err) {
    showAlert(err.message, "danger");
    $("jobTable").innerHTML =
      '<tr><td colspan="6" class="text-center text-secondary py-4">Gagal memuat data.</td></tr>';
  }
}

$("jobTable").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const job = jobs.find((j) => Number(j.id) === id);
  if (!job) return;

  if (btn.dataset.action === "delete") {
    askConfirm(
      `Hapus lowongan "${job.title}"? Tindakan ini tidak bisa dibatalkan.`,
      async () => {
        if (!USE_DUMMY) await post("/admin/jobs/delete.php", { id });
        jobs = jobs.filter((j) => Number(j.id) !== id);
        showAlert("Lowongan berhasil dihapus.");
        if (USE_DUMMY) renderJobs();
        else await loadDashboard();
      },
    );
  } else {
    const status = btn.dataset.status;
    askConfirm(
      `Ubah status "${job.title}" menjadi ${label[status] || status}?`,
      async () => {
        if (!USE_DUMMY) await post("/admin/jobs/toggle.php", { id, status });
        job.status = status;
        showAlert("Status lowongan diperbarui.");
        if (USE_DUMMY) renderJobs();
        else await loadDashboard();
      },
    );
  }
});

$("statusFilter").addEventListener("change", renderJobs);
loadDashboard();
