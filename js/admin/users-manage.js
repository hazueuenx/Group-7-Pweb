// Membutuhkan common.js (USE_DUMMY, $, escapeHtml, request, post, askConfirm, dll.)

let users = [
  { id: 1, name: 'Rina Kartika', email: 'rina.kartika@mail.com', role: 'pelamar', joined: '2026-09-12', status: 'aktif' },
  { id: 2, name: 'Bagas Pratama', email: 'bagas.p@mail.com', role: 'pelamar', joined: '2026-10-03', status: 'aktif' },
  { id: 3, name: 'Dewi Lestari', email: 'dewi@nusantaradigital.id', role: 'perusahaan', joined: '2026-08-21', status: 'aktif' },
  { id: 4, name: 'Admin Utama', email: 'admin@jobportal.id', role: 'admin', joined: '2026-01-05', status: 'aktif' },
  { id: 5, name: 'Yoga Wijaya', email: 'yoga.w@mail.com', role: 'pelamar', joined: '2026-11-02', status: 'diblokir' },
  { id: 6, name: 'Sinta Maharani', email: 'hrd@kopikita.co.id', role: 'perusahaan', joined: '2026-07-14', status: 'aktif' },
  { id: 7, name: 'Fajar Nugroho', email: 'fajar.n@mail.com', role: 'pelamar', joined: '2026-11-28', status: 'aktif' },
  { id: 8, name: 'Maya Anggraini', email: 'maya.a@mail.com', role: 'pelamar', joined: '2026-12-01', status: 'aktif' }
];

let companies = [
  { id: 1, name: 'PT Nusantara Digital', industry: 'Teknologi', city: 'Surabaya', email: 'hrd@nusantaradigital.id', jobs: 2, status: 'terverifikasi' },
  { id: 2, name: 'Kopi Kita Group', industry: 'Makanan & Minuman', city: 'Malang', email: 'hrd@kopikita.co.id', jobs: 2, status: 'terverifikasi' },
  { id: 3, name: 'Sinar Retail', industry: 'Ritel', city: 'Sidoarjo', email: 'karir@sinarretail.com', jobs: 2, status: 'terverifikasi' },
  { id: 4, name: 'Bank Mitra Usaha', industry: 'Keuangan', city: 'Jakarta', email: 'recruitment@mitrausaha.co.id', jobs: 2, status: 'terverifikasi' },
  { id: 5, name: 'CV Karya Mandiri', industry: 'Konstruksi', city: 'Gresik', email: 'info@karyamandiri.id', jobs: 0, status: 'menunggu' },
  { id: 6, name: 'Toko Berkah Jaya', industry: 'Perdagangan', city: 'Surabaya', email: 'berkah@tokoberkah.id', jobs: 0, status: 'menunggu' },
  { id: 7, name: 'PT Cipta Solusi', industry: 'Konsultan', city: 'Bandung', email: 'hello@ciptasolusi.id', jobs: 0, status: 'ditolak' }
];

const roleLabel = { pelamar: 'Pelamar', perusahaan: 'Perusahaan', admin: 'Admin' };
const userStatusLabel = { aktif: 'Aktif', diblokir: 'Diblokir' };
const verifyLabel = { terverifikasi: 'Terverifikasi', menunggu: 'Menunggu', ditolak: 'Ditolak' };

const companyModal = new bootstrap.Modal($('companyModal'));

/* ---------- Render ---------- */
function renderStats() {
  $('statUsers').textContent = users.length;
  $('statApplicants').textContent = users.filter((u) => u.role === 'pelamar').length;
  $('statCompanies').textContent = companies.length;
  $('statPending').textContent = companies.filter((c) => c.status === 'menunggu').length;
  $('countUsers').textContent = users.length;
  $('countCompanies').textContent = companies.length;
}

function renderUsers() {
  const keyword = $('userSearch').value.trim().toLowerCase();
  const role = $('roleFilter').value;
  const status = $('userStatusFilter').value;

  const list = users.filter((u) =>
    (role === 'all' || u.role === role) &&
    (status === 'all' || u.status === status) &&
    (!keyword || `${u.name} ${u.email}`.toLowerCase().includes(keyword))
  );

  $('userInfo').textContent = `Menampilkan ${list.length} dari ${users.length} pengguna`;

  if (!list.length) {
    $('userTable').innerHTML = `
      <tr><td colspan="5">
        <div class="empty-state"><i class="bi bi-person-x"></i>Tidak ada pengguna yang cocok dengan pencarian.</div>
      </td></tr>`;
    return;
  }

  $('userTable').innerHTML = list.map((u) => {
    const isAdmin = u.role === 'admin';
    const blocked = u.status === 'diblokir';
    return `
    <tr>
      <td>
        <div class="d-flex align-items-center gap-3">
          <span class="avatar">${escapeHtml(initials(u.name))}</span>
          <div>
            <div class="job-title">${escapeHtml(u.name)}</div>
            <div class="job-company">${escapeHtml(u.email)}</div>
          </div>
        </div>
      </td>
      <td><span class="badge-status badge-role role-${escapeHtml(u.role)}">${roleLabel[u.role]}</span></td>
      <td>${formatDate(u.joined)}</td>
      <td><span class="badge-status badge-${blocked ? 'diblokir' : 'aktif'}">${userStatusLabel[u.status]}</span></td>
      <td class="text-end">
        <button class="btn-icon ${blocked ? 'text-success' : 'text-dark'}" data-action="block" data-id="${Number(u.id)}"
                ${isAdmin ? 'disabled' : ''} aria-label="${blocked ? 'Aktifkan akun' : 'Blokir akun'}"
                title="${isAdmin ? 'Akun admin tidak bisa diblokir' : (blocked ? 'Aktifkan akun' : 'Blokir akun')}">
          <i class="bi ${blocked ? 'bi-unlock' : 'bi-slash-circle'}"></i>
        </button>
        <button class="btn-icon text-danger ms-1" data-action="delete-user" data-id="${Number(u.id)}"
                ${isAdmin ? 'disabled' : ''} aria-label="Hapus pengguna"
                title="${isAdmin ? 'Akun admin tidak bisa dihapus' : 'Hapus pengguna'}">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`;
  }).join('');
}

function renderCompanies() {
  const keyword = $('companySearch').value.trim().toLowerCase();
  const verify = $('verifyFilter').value;

  const list = companies.filter((c) =>
    (verify === 'all' || c.status === verify) &&
    (!keyword || `${c.name} ${c.industry} ${c.city}`.toLowerCase().includes(keyword))
  );

  $('companyInfo').textContent = `Menampilkan ${list.length} dari ${companies.length} perusahaan`;

  if (!list.length) {
    $('companyTable').innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state"><i class="bi bi-building-x"></i>Tidak ada perusahaan yang cocok dengan pencarian.</div>
      </td></tr>`;
    return;
  }

  $('companyTable').innerHTML = list.map((c) => `
    <tr>
      <td>
        <div class="d-flex align-items-center gap-3">
          <span class="avatar company">${escapeHtml(initials(c.name))}</span>
          <div>
            <div class="job-title">${escapeHtml(c.name)}</div>
            <div class="job-company">${escapeHtml(c.email)}</div>
          </div>
        </div>
      </td>
      <td>${escapeHtml(c.industry)}</td>
      <td>${escapeHtml(c.city)}</td>
      <td class="text-end fw-bold">${Number(c.jobs)}</td>
      <td>
        <div class="dropdown">
          <button class="badge-status badge-${escapeHtml(c.status)} dropdown-toggle" data-bs-toggle="dropdown"
                  data-bs-popper-config='{"strategy":"fixed"}' title="Ubah status verifikasi">${verifyLabel[c.status]}</button>
          <ul class="dropdown-menu">
            ${Object.keys(verifyLabel).filter((s) => s !== c.status).map((s) => `
              <li><button class="dropdown-item" data-action="verify" data-status="${s}" data-id="${Number(c.id)}">
                Ubah ke ${verifyLabel[s]}
              </button></li>`).join('')}
          </ul>
        </div>
      </td>
      <td class="text-end">
        <button class="btn-icon text-dark" data-action="edit-company" data-id="${Number(c.id)}" aria-label="Edit perusahaan" title="Edit">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn-icon text-danger ms-1" data-action="delete-company" data-id="${Number(c.id)}" aria-label="Hapus perusahaan" title="Hapus">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`).join('');
}

function renderAll() {
  renderStats();
  renderUsers();
  renderCompanies();
}

async function loadData() {
  try {
    if (!USE_DUMMY) {
      // Format respons: { users: [...], companies: [...] }
      const data = await request('/admin/users/list.php');
      users = data.users;
      companies = data.companies;
    }
    renderAll();
  } catch (err) {
    showAlert(err.message, 'danger');
    const fail = (cols) => `<tr><td colspan="${cols}" class="text-center text-secondary py-4">Gagal memuat data.</td></tr>`;
    $('userTable').innerHTML = fail(5);
    $('companyTable').innerHTML = fail(6);
  }
}

const reload = () => (USE_DUMMY ? renderAll() : loadData());

/* ---------- Aksi pengguna ---------- */
$('userTable').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn || btn.disabled) return;

  const id = Number(btn.dataset.id);
  const user = users.find((u) => Number(u.id) === id);
  if (!user) return;

  if (btn.dataset.action === 'block') {
    const blocked = user.status === 'diblokir';
    const next = blocked ? 'aktif' : 'diblokir';
    const message = blocked
      ? `Aktifkan kembali akun "${user.name}"?`
      : `Blokir akun "${user.name}"? Pengguna tidak bisa masuk sampai akunnya diaktifkan lagi.`;
    askConfirm(message, async () => {
      if (!USE_DUMMY) await post('/admin/users/status.php', { id, status: next });
      user.status = next;
      showAlert(blocked ? 'Akun diaktifkan kembali.' : 'Akun berhasil diblokir.');
      await reload();
    });
  } else if (btn.dataset.action === 'delete-user') {
    askConfirm(`Hapus pengguna "${user.name}"? Tindakan ini tidak bisa dibatalkan.`, async () => {
      if (!USE_DUMMY) await post('/admin/users/delete.php', { id });
      users = users.filter((u) => Number(u.id) !== id);
      showAlert('Pengguna berhasil dihapus.');
      await reload();
    });
  }
});

/* ---------- Aksi perusahaan ---------- */
function showFormError(message) {
  const box = $('formError');
  box.textContent = message;
  box.classList.toggle('d-none', !message);
}

function openCompanyForm(c) {
  showFormError('');
  $('companyModalTitle').textContent = c ? 'Ubah perusahaan' : 'Tambah perusahaan';
  $('cId').value = c ? c.id : '';
  $('cName').value = c ? c.name : '';
  $('cIndustry').value = c ? c.industry : '';
  $('cCity').value = c ? c.city : '';
  $('cEmail').value = c ? c.email : '';
  $('cStatus').value = c ? c.status : 'menunggu';
  companyModal.show();
}

$('btnAddCompany').addEventListener('click', () => openCompanyForm(null));
$('companyModal').addEventListener('shown.bs.modal', () => $('cName').focus());

$('companyForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    id: $('cId').value ? Number($('cId').value) : null,
    name: $('cName').value.trim(),
    industry: $('cIndustry').value.trim(),
    city: $('cCity').value.trim(),
    email: $('cEmail').value.trim(),
    status: $('cStatus').value
  };

  if (!payload.name) return showFormError('Nama perusahaan wajib diisi.');
  if (!payload.industry || !payload.city) return showFormError('Industri dan kota wajib diisi.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) return showFormError('Format email belum benar.');

  const btn = $('btnSaveCompany');
  btn.disabled = true;
  try {
    if (!USE_DUMMY) {
      const saved = await post('/admin/companies/save.php', payload);
      payload.id = saved.id ?? payload.id;
    } else if (payload.id === null) {
      payload.id = nextId(companies);
    }

    const index = companies.findIndex((c) => Number(c.id) === payload.id);
    if (index >= 0) {
      companies[index] = { ...companies[index], ...payload };
    } else {
      companies.push({ ...payload, jobs: 0 });
    }

    companyModal.hide();
    showAlert('Perusahaan berhasil disimpan.');
    await reload();
  } catch (err) {
    showFormError(err.message);
  } finally {
    btn.disabled = false;
  }
});

$('companyTable').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const company = companies.find((c) => Number(c.id) === id);
  if (!company) return;

  if (btn.dataset.action === 'edit-company') {
    openCompanyForm(company);
  } else if (btn.dataset.action === 'verify') {
    const status = btn.dataset.status;
    askConfirm(`Ubah status verifikasi "${company.name}" menjadi ${verifyLabel[status]}?`, async () => {
      if (!USE_DUMMY) await post('/admin/companies/verify.php', { id, status });
      company.status = status;
      showAlert('Status verifikasi diperbarui.');
      await reload();
    });
  } else if (btn.dataset.action === 'delete-company') {
    askConfirm(`Hapus perusahaan "${company.name}"? Semua lowongannya ikut terhapus.`, async () => {
      if (!USE_DUMMY) await post('/admin/companies/delete.php', { id });
      companies = companies.filter((c) => Number(c.id) !== id);
      showAlert('Perusahaan berhasil dihapus.');
      await reload();
    });
  }
});

/* ---------- Filter dan tab ---------- */
$('userSearch').addEventListener('input', renderUsers);
$('roleFilter').addEventListener('change', renderUsers);
$('userStatusFilter').addEventListener('change', renderUsers);
$('companySearch').addEventListener('input', renderCompanies);
$('verifyFilter').addEventListener('change', renderCompanies);

// Tombol "Tambah Perusahaan" hanya muncul di tab Perusahaan
$('tabCompanies').addEventListener('shown.bs.tab', () => $('btnAddCompany').classList.remove('d-none'));
$('tabUsers').addEventListener('shown.bs.tab', () => $('btnAddCompany').classList.add('d-none'));

loadData();
