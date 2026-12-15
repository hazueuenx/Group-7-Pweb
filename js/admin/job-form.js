const params = new URLSearchParams(location.search);
const editId = params.get("id") ? Number(params.get("id")) : null;

function fillCompanies(companies) {
  $("jobCompany").innerHTML =
    '<option value="">-- Pilih Perusahaan --</option>' +
    companies
      .map(
        (c) => `<option value="${Number(c.id)}">${escapeHtml(c.name)}</option>`,
      )
      .join("");
}

function populateForm(job) {
  $("jobId").value = job.id;
  $("jobTitle").value = job.title || "";
  $("jobCompany").value = job.company_id || "";
  $("jobType").value = job.type || "Full-time";
  $("jobLocation").value = job.location || "";
  $("jobDeadline").value = job.deadline || "";
  $("jobSalaryMin").value = job.salary_min ?? "";
  $("jobSalaryMax").value = job.salary_max ?? "";
  $("jobStatus").value = job.status || "aktif";
  $("jobDescription").value = job.description || "";
  $("jobRequirements").value = job.qualifications ?? job.requirements ?? "";
}

async function initJobForm() {
  if (editId) {
    $("formPageTitle").textContent = "Edit Lowongan";
    $("formPageSub").textContent =
      "Perbarui informasi lowongan yang sudah ada.";
    document.title = "Edit Lowongan - JobPortal Admin";
  }

  try {
    if (USE_DUMMY) {
      fillCompanies([
        { id: 1, name: "PT Nusantara Digital" },
        { id: 2, name: "Kopi Kita Group" },
      ]);
      if (editId) {
        const job = DUMMY_JOBS.find((j) => Number(j.id) === editId);
        if (!job) return showAlert("Data lowongan tidak ditemukan.", "danger");
        populateForm(job);
      }
    } else {
      const compRes = await request("/admin/companies/list.php");
      fillCompanies(
        Array.isArray(compRes) ? compRes : compRes?.companies || [],
      );
      if (editId) {
        const jobRes = await request(`/admin/jobs/detail.php?id=${editId}`);
        populateForm(jobRes.job);
      }
    }
  } catch (err) {
    showAlert(err.message, "danger");
  }
}

$("jobForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const payload = {
    id: editId,
    title: $("jobTitle").value.trim(),
    company_id: $("jobCompany").value ? Number($("jobCompany").value) : null,
    type: $("jobType").value,
    location: $("jobLocation").value.trim(),
    deadline: $("jobDeadline").value,
    salary_min:
      $("jobSalaryMin").value !== "" ? Number($("jobSalaryMin").value) : null,
    salary_max:
      $("jobSalaryMax").value !== "" ? Number($("jobSalaryMax").value) : null,
    status: $("jobStatus").value,
    description: $("jobDescription").value.trim(),
    requirements: $("jobRequirements").value.trim(),
  };

  if (
    !payload.title ||
    !payload.company_id ||
    !payload.location ||
    !payload.deadline
  ) {
    return showAlert(
      "Harap lengkapi judul posisi, perusahaan, lokasi, dan batas waktu.",
      "danger",
    );
  }
  if (
    payload.salary_min !== null &&
    payload.salary_max !== null &&
    payload.salary_min > payload.salary_max
  ) {
    return showAlert(
      "Gaji minimum tidak boleh lebih besar dari gaji maksimum.",
      "danger",
    );
  }
  if (!payload.description || !payload.requirements) {
    return showAlert(
      "Deskripsi pekerjaan dan kualifikasi wajib diisi.",
      "danger",
    );
  }

  const btn = $("btnSaveJob");
  btn.disabled = true;

  try {
    if (!USE_DUMMY) {
      await post("/admin/jobs/save.php", payload);
    }
    showAlert(
      editId
        ? "Perubahan lowongan berhasil disimpan. Mengalihkan..."
        : "Lowongan baru berhasil ditambahkan. Mengalihkan...",
    );
    setTimeout(() => {
      location.href = "jobs-manage.html";
    }, 800);
  } catch (err) {
    showAlert(err.message, "danger");
    btn.disabled = false;
  }
});

initJobForm();
