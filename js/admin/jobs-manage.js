let jobs = [];
const label = { aktif: "Aktif", nonaktif: "Nonaktif", ditutup: "Ditutup" };

function renderStats() {
  $("statTotal").textContent = jobs.length;
  $("statActive").textContent = jobs.filter((j) => j.status === "aktif").length;
  $("statInactive").textContent = jobs.filter(
    (j) => j.status === "nonaktif",
  ).length;
  $("statClosed").textContent = jobs.filter(
    (j) => j.status === "ditutup",
  ).length;
}

function renderJobs() {
  renderStats();

  const keyword = $("searchInput").value.trim().toLowerCase();
  const status = $("statusFilter").value;
  const type = $("typeFilter").value;

  const list = jobs.filter(
    (j) =>
      (status === "all" || j.status === status) &&
      (type === "all" || j.type === type) &&
      (!keyword || `${j.title} ${j.company}`.toLowerCase().includes(keyword)),
  );

  $("resultInfo").textContent =
    `Menampilkan ${list.length} dari ${jobs.length} lowongan`;

  if (!list.length) {
    $("jobTable").innerHTML = `
      <tr><td colspan="7">
        <div class="empty-state"><i class="bi bi-search"></i>Tidak ada lowongan yang cocok. Coba ubah kata kunci atau filter.</div>
      </td></tr>`;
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
      <td>${escapeHtml(j.location)}</td>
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
        <a class="btn-icon text-dark ms-1" href="job-form.html?id=${Number(j.id)}" aria-label="Edit lowongan" title="Edit">
          <i class="bi bi-pencil"></i>
        </a>
        <button class="btn-icon text-danger ms-1" data-action="delete" data-id="${Number(j.id)}" aria-label="Hapus lowongan" title="Hapus">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`,
    )
    .join("");
}

async function loadJobs() {
  try {
    if (USE_DUMMY) {
      jobs = [...DUMMY_JOBS];
    } else {
      const data = await request("/admin/jobs/list.php");
      jobs = data.jobs || [];
    }
    renderJobs();
  } catch (err) {
    showAlert(err.message, "danger");
    $("jobTable").innerHTML =
      '<tr><td colspan="7" class="text-center text-secondary py-4">Gagal memuat data.</td></tr>';
  }
}

const reload = () => (USE_DUMMY ? renderJobs() : loadJobs());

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
        await reload();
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
        await reload();
      },
    );
  }
});

["searchInput", "statusFilter", "typeFilter"].forEach((id) => {
  $(id).addEventListener(id === "searchInput" ? "input" : "change", renderJobs);
});

loadJobs();
