const USE_DUMMY = false;
const API = "../api";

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
  const cleanBase = String(API || "../../api").replace(/\/+$/, "");
  const cleanPath = String(path || "").replace(/^\/+/, "");
  const url = `${cleanBase}/${cleanPath}`;

  const res = await fetch(url, {
    credentials: "same-origin",
    ...options,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error(data?.message || `Request gagal (${res.status})`);
  }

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
