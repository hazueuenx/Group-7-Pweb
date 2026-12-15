const params = new URLSearchParams(location.search);
const editId = params.get("id") ? Number(params.get("id")) : null;

async function getCurrentUser() {
  let user = null;
  try {
    user = JSON.parse(sessionStorage.getItem("jp-user") || "null");
  } catch (e) {
    user = null;
  }

  if (!user && typeof request === "function") {
    try {
      const meRes = await request("/auth/me.php");
      user = meRes?.user || meRes || null;
      if (user) {
        sessionStorage.setItem("jp-user", JSON.stringify(user));
      }
    } catch (e) {}
  }

  return user;
}

function isCompanyRole(user) {
  return (user?.role || "").toLowerCase() === "perusahaan";
}

function fillCompanies(companies, lockForCompany = false) {
  const select = $("jobCompany");
  if (!select) return;

  if (!Array.isArray(companies) || companies.length === 0) {
    if (lockForCompany) {
      select.innerHTML =
        '<option value="">Perusahaan untuk email akun ini belum terdaftar</option>';
      select.value = "";
      select.disabled = true;
      return;
    }
    select.innerHTML = '<option value="">-- Pilih Perusahaan --</option>';
    select.disabled = false;
    return;
  }

  select.innerHTML =
    (lockForCompany ? "" : '<option value="">-- Pilih Perusahaan --</option>') +
    companies
      .map(
        (c) => `<option value="${Number(c.id)}">${escapeHtml(c.name)}</option>`,
      )
      .join("");

  if (lockForCompany) {
    select.value = String(Number(companies[0].id));
    select.disabled = true;
  } else {
    select.disabled = false;
  }
}

function populateForm(job) {
  $("jobId").value = job.id;
  $("jobTitle").value = job.title || "";
  if (job.company_id) {
    const select = $("jobCompany");
    const exists = Array.from(select.options).some(
      (opt) => Number(opt.value) === Number(job.company_id),
    );
    if (!exists) {
      const opt = document.createElement("option");
      opt.value = String(Number(job.company_id));
      opt.textContent = job.company || `Perusahaan #${Number(job.company_id)}`;
      select.appendChild(opt);
    }
    select.value = String(Number(job.company_id));
  }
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
  const user = await getCurrentUser();
  const companyUser = isCompanyRole(user);

  if (editId) {
    $("formPageTitle").textContent = "Edit Lowongan";
    $("formPageSub").textContent =
      "Perbarui informasi lowongan yang sudah ada.";
    document.title = "Edit Lowongan - JobPortal Admin";
  } else if (companyUser) {
    $("formPageSub").textContent = "Buat lowongan baru untuk perusahaan Anda.";
  }

  try {
    const compRes = await request("/admin/companies/list.php");
    const companies = Array.isArray(compRes)
      ? compRes
      : compRes?.companies || [];

    fillCompanies(companies, companyUser);

    if (editId) {
      const jobRes = await request(`/admin/jobs/detail.php?id=${editId}`);
      if (jobRes?.job) populateForm(jobRes.job);
    }
  } catch (err) {
    showAlert(err.message, "danger");
  }
}

$("jobForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const user = await getCurrentUser();
  const companyUser = isCompanyRole(user);
  const rawCompanyVal = $("jobCompany").value;

  const payload = {
    id: editId,
    title: $("jobTitle").value.trim(),
    company_id: rawCompanyVal ? Number(rawCompanyVal) : null,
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
      companyUser && !payload.company_id
        ? "Akun perusahaan belum terhubung ke data perusahaan (email tidak cocok di tabel companies)."
        : "Harap lengkapi judul posisi, perusahaan, lokasi, dan batas waktu.",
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
    await post("/admin/jobs/save.php", payload);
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
