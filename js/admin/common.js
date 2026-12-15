// Helper bersama untuk halaman admin (Lowongan, Kuesioner, Pengguna & Perusahaan).
// Ubah ke false setelah backend PHP siap
const USE_DUMMY = true;
const API = '../../api';

const $ = (id) => document.getElementById(id);

// Cegah XSS saat data dimasukkan ke innerHTML
function escapeHtml(value) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value).replace(/[&<>"']/g, (c) => map[c]);
}

function formatDate(iso) {
  return new Date(iso + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function initials(name) {
  return String(name).trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
}

// ID baru untuk data dummy
function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
}

function showAlert(message, type = 'success') {
  $('alertBox').innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show">
      ${escapeHtml(message)}
      <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Tutup"></button>
    </div>`;
}

async function request(path, options = {}) {
  const res = await fetch(API + path, { credentials: 'same-origin', ...options });
  if (res.status === 401 || res.status === 403) {
    location.href = '../login.html';
    throw new Error('Silakan login sebagai admin.');
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Permintaan gagal.');
  return data;
}

const post = (path, body) => request(path, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

// Modal konfirmasi tunggal yang dipakai ulang
const confirmModal = new bootstrap.Modal($('confirmModal'));
let pendingAction = null;

function askConfirm(message, action) {
  $('confirmBody').textContent = message;
  pendingAction = action;
  confirmModal.show();
}

$('confirmOk').addEventListener('click', async () => {
  const action = pendingAction;
  pendingAction = null;
  confirmModal.hide();
  if (!action) return;
  try {
    await action();
  } catch (err) {
    showAlert(err.message, 'danger');
  }
});

$('btnLogout').addEventListener('click', async () => {
  try {
    if (!USE_DUMMY) await post('/auth/logout.php', {});
    location.href = '../login.html';
  } catch (err) {
    showAlert(err.message, 'danger');
  }
});
