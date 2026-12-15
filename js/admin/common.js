const USE_DUMMY = false;
const API = "../../api";

const $ = (id) => document.getElementById(id);

function escapeHtml(value) {
  const entities = {
    "&": String.fromCharCode(38) + "amp;",
    "<": String.fromCharCode(38) + "lt;",
    ">": String.fromCharCode(38) + "gt;",
    '"': String.fromCharCode(38) + "quot;",
    "'": String.fromCharCode(38) + "#39;",
  };
  return String(value ?? "").replace(/[&<>"']/g, (c) => entities[c]);
}

function formatDate(iso) {
  if (!iso) return "-";
  return new Date(iso + "T00:00:00").toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function initials(name) {
  return String(name ?? "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();
}

function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1;
}

function showAlert(message, type = "success") {
  const box = $("alertBox");
  if (!box) return;
  box.innerHTML = `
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
    location.href = "../index.html";
    throw new Error("Silakan login sebagai admin.");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Permintaan gagal.");
  return data;
}

const post = (path, body) =>
  request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const confirmEl = $("confirmModal");
const confirmModal = confirmEl ? new bootstrap.Modal(confirmEl) : null;
let pendingAction = null;

function askConfirm(message, action) {
  if (!confirmModal) {
    action?.();
    return;
  }
  $("confirmBody").textContent = message;
  pendingAction = action;
  confirmModal.show();
}

$("confirmOk")?.addEventListener("click", async () => {
  const action = pendingAction;
  pendingAction = null;
  confirmModal?.hide();
  if (!action) return;
  try {
    await action();
  } catch (err) {
    showAlert(err.message, "danger");
  }
});

$("btnLogout")?.addEventListener("click", async () => {
  try {
    if (!USE_DUMMY) await post("/auth/logout.php", {});
    location.href = "../index.html";
  } catch (err) {
    showAlert(err.message, "danger");
  }
});
