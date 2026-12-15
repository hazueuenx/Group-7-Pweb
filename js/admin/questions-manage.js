// Membutuhkan common.js (USE_DUMMY, $, escapeHtml, request, post, askConfirm, dll.)

const typeLabel = {
  text: 'Teks singkat',
  paragraph: 'Paragraf',
  choice: 'Pilihan ganda',
  yesno: 'Ya / Tidak',
  number: 'Angka'
};

// Daftar lowongan untuk dropdown "Berlaku untuk" (backend: ambil dari /admin/jobs/list.php)
let jobOptions = [
  { id: 1, title: 'Frontend Developer' },
  { id: 2, title: 'UI/UX Designer' },
  { id: 3, title: 'Admin Gudang' },
  { id: 4, title: 'Staf Akuntansi' }
];

// job_id null = berlaku untuk semua lowongan
let questions = [
  { id: 1, text: 'Berapa gaji yang Anda harapkan per bulan?', type: 'number', options: [], job_id: null, required: true, active: true },
  { id: 2, text: 'Kapan Anda bisa mulai bekerja?', type: 'choice', options: ['Segera', '1 bulan lagi', 'Lebih dari 1 bulan'], job_id: null, required: true, active: true },
  { id: 3, text: 'Ceritakan pengalaman Anda dengan React atau framework JavaScript lain.', type: 'paragraph', options: [], job_id: 1, required: true, active: true },
  { id: 4, text: 'Tautkan portofolio desain Anda (Behance, Dribbble, atau situs pribadi).', type: 'text', options: [], job_id: 2, required: true, active: true },
  { id: 5, text: 'Apakah Anda bersedia bekerja dengan sistem shift?', type: 'yesno', options: [], job_id: 3, required: false, active: true },
  { id: 6, text: 'Apakah Anda memiliki sertifikat brevet pajak?', type: 'yesno', options: [], job_id: 4, required: false, active: false }
];

const jobName = (id) => (jobOptions.find((j) => Number(j.id) === Number(id)) || {}).title || 'Lowongan dihapus';

const questionModal = new bootstrap.Modal($('questionModal'));

/* ---------- Isi dropdown ---------- */
function fillSelects() {
  $('typeFilter').innerHTML = '<option value="all">Semua</option>' +
    Object.entries(typeLabel).map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

  $('qType').innerHTML = Object.entries(typeLabel).map(([v, l]) => `<option value="${v}">${l}</option>`).join('');

  const jobs = jobOptions.map((j) => `<option value="${Number(j.id)}">${escapeHtml(j.title)}</option>`).join('');
  $('jobFilter').innerHTML = '<option value="all">Semua</option><option value="general">Semua lowongan</option>' + jobs;
  $('qJob').innerHTML = '<option value="">Semua lowongan</option>' + jobs;
}

/* ---------- Render ---------- */
function renderStats() {
  $('statTotal').textContent = questions.length;
  $('statRequired').textContent = questions.filter((q) => q.required).length;
  $('statActive').textContent = questions.filter((q) => q.active).length;
  $('statInactive').textContent = questions.filter((q) => !q.active).length;
}

function renderQuestions() {
  renderStats();

  const keyword = $('searchInput').value.trim().toLowerCase();
  const jobF = $('jobFilter').value;
  const typeF = $('typeFilter').value;

  const list = questions.filter((q) =>
    (typeF === 'all' || q.type === typeF) &&
    (jobF === 'all' || (jobF === 'general' ? q.job_id === null : Number(q.job_id) === Number(jobF))) &&
    (!keyword || q.text.toLowerCase().includes(keyword))
  );

  $('resultInfo').textContent = `Menampilkan ${list.length} dari ${questions.length} pertanyaan`;

  if (!list.length) {
    $('questionTable').innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state"><i class="bi bi-ui-checks"></i>Belum ada pertanyaan yang cocok. Klik "Tambah Pertanyaan" untuk membuat yang baru.</div>
      </td></tr>`;
    return;
  }

  $('questionTable').innerHTML = list.map((q) => `
    <tr>
      <td class="cell-wrap">
        <div class="job-title">${escapeHtml(q.text)}</div>
        ${q.type === 'choice' ? `<div class="cell-hint">${q.options.map(escapeHtml).join(', ')}</div>` : ''}
      </td>
      <td>${typeLabel[q.type]}</td>
      <td>${q.job_id === null ? 'Semua lowongan' : escapeHtml(jobName(q.job_id))}</td>
      <td>
        <span class="badge-status ${q.required ? 'badge-ya' : 'badge-tidak'}">${q.required ? 'Wajib' : 'Opsional'}</span>
      </td>
      <td>
        <div class="form-check form-switch mb-0">
          <input class="form-check-input" type="checkbox" role="switch" data-action="toggle" data-id="${Number(q.id)}"
                 ${q.active ? 'checked' : ''} aria-label="Aktifkan pertanyaan">
        </div>
      </td>
      <td class="text-end">
        <button class="btn-icon text-dark" data-action="edit" data-id="${Number(q.id)}" aria-label="Edit pertanyaan" title="Edit">
          <i class="bi bi-pencil"></i>
        </button>
        <button class="btn-icon text-danger ms-1" data-action="delete" data-id="${Number(q.id)}" aria-label="Hapus pertanyaan" title="Hapus">
          <i class="bi bi-trash"></i>
        </button>
      </td>
    </tr>`).join('');
}

async function loadQuestions() {
  try {
    if (!USE_DUMMY) {
      // Format respons: { questions: [...], jobs: [{id, title}] }
      const data = await request('/admin/questions/list.php');
      questions = data.questions;
      jobOptions = data.jobs;
    }
    fillSelects();
    renderQuestions();
  } catch (err) {
    showAlert(err.message, 'danger');
    $('questionTable').innerHTML = '<tr><td colspan="6" class="text-center text-secondary py-4">Gagal memuat data.</td></tr>';
  }
}

const reload = () => (USE_DUMMY ? renderQuestions() : loadQuestions());

/* ---------- Form tambah / ubah ---------- */
function toggleOptionsField() {
  $('qOptionsWrap').classList.toggle('d-none', $('qType').value !== 'choice');
}

function showFormError(message) {
  const box = $('formError');
  box.textContent = message;
  box.classList.toggle('d-none', !message);
}

function openForm(q) {
  showFormError('');
  $('questionModalTitle').textContent = q ? 'Ubah pertanyaan' : 'Tambah pertanyaan';
  $('qId').value = q ? q.id : '';
  $('qText').value = q ? q.text : '';
  $('qType').value = q ? q.type : 'text';
  $('qJob').value = q && q.job_id !== null ? q.job_id : '';
  $('qOptions').value = q ? q.options.join('\n') : '';
  $('qRequired').checked = q ? q.required : true;
  $('qActive').checked = q ? q.active : true;
  toggleOptionsField();
  questionModal.show();
}

$('btnAddQuestion').addEventListener('click', () => openForm(null));
$('qType').addEventListener('change', toggleOptionsField);
$('questionModal').addEventListener('shown.bs.modal', () => $('qText').focus());

$('questionForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const type = $('qType').value;
  const payload = {
    id: $('qId').value ? Number($('qId').value) : null,
    text: $('qText').value.trim(),
    type,
    options: type === 'choice' ? $('qOptions').value.split('\n').map((o) => o.trim()).filter(Boolean) : [],
    job_id: $('qJob').value ? Number($('qJob').value) : null,
    required: $('qRequired').checked,
    active: $('qActive').checked
  };

  if (!payload.text) return showFormError('Pertanyaan wajib diisi.');
  if (type === 'choice' && payload.options.length < 2) return showFormError('Pilihan ganda butuh minimal 2 pilihan jawaban.');

  const btn = $('btnSaveQuestion');
  btn.disabled = true;
  try {
    if (!USE_DUMMY) {
      const saved = await post('/admin/questions/save.php', payload);
      payload.id = saved.id ?? payload.id;
    } else if (payload.id === null) {
      payload.id = nextId(questions);
    }

    const index = questions.findIndex((q) => Number(q.id) === payload.id);
    if (index >= 0) questions[index] = payload; else questions.push(payload);

    questionModal.hide();
    showAlert('Pertanyaan berhasil disimpan.');
    await reload();
  } catch (err) {
    showFormError(err.message);
  } finally {
    btn.disabled = false;
  }
});

/* ---------- Aksi di tabel ---------- */
$('questionTable').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;

  const id = Number(btn.dataset.id);
  const q = questions.find((item) => Number(item.id) === id);
  if (!q) return;

  if (btn.dataset.action === 'edit') {
    openForm(q);
  } else if (btn.dataset.action === 'delete') {
    askConfirm(`Hapus pertanyaan "${q.text}"? Jawaban pelamar sebelumnya ikut terhapus.`, async () => {
      if (!USE_DUMMY) await post('/admin/questions/delete.php', { id });
      questions = questions.filter((item) => Number(item.id) !== id);
      showAlert('Pertanyaan berhasil dihapus.');
      await reload();
    });
  }
});

// Switch aktif / nonaktif langsung tersimpan tanpa konfirmasi
$('questionTable').addEventListener('change', async (e) => {
  const input = e.target.closest('input[data-action="toggle"]');
  if (!input) return;

  const id = Number(input.dataset.id);
  const q = questions.find((item) => Number(item.id) === id);
  if (!q) return;

  const active = input.checked;
  try {
    if (!USE_DUMMY) await post('/admin/questions/toggle.php', { id, active });
    q.active = active;
    showAlert(active ? 'Pertanyaan diaktifkan.' : 'Pertanyaan dinonaktifkan.');
    await reload();
  } catch (err) {
    input.checked = !active;
    showAlert(err.message, 'danger');
  }
});

$('searchInput').addEventListener('input', renderQuestions);
$('jobFilter').addEventListener('change', renderQuestions);
$('typeFilter').addEventListener('change', renderQuestions);

loadQuestions();
