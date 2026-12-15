// Membutuhkan common.js (USE_DUMMY, $, escapeHtml, request, post, showAlert)

const typeLabel = {
  text: "Teks singkat",
  paragraph: "Paragraf",
  choice: "Pilihan ganda",
  yesno: "Ya / Tidak",
  number: "Angka",
};

const dummyJobOptions = [
  { id: 1, title: "Frontend Developer" },
  { id: 2, title: "UI/UX Designer" },
  { id: 3, title: "Admin Gudang" },
  { id: 4, title: "Staf Akuntansi" },
];

const dummyQuestions = [
  {
    id: 1,
    text: "Berapa gaji yang Anda harapkan per bulan?",
    type: "number",
    options: [],
    job_id: null,
    required: true,
    active: true,
  },
  {
    id: 2,
    text: "Kapan Anda bisa mulai bekerja?",
    type: "choice",
    options: ["Segera", "1 bulan lagi", "Lebih dari 1 bulan"],
    job_id: null,
    required: true,
    active: true,
  },
];

const params = new URLSearchParams(location.search);
const editId = params.get("id") ? Number(params.get("id")) : null;

function fillDropdowns(jobs) {
  $("qType").innerHTML = Object.entries(typeLabel)
    .map(([val, label]) => `<option value="${val}">${label}</option>`)
    .join("");

  $("qJob").innerHTML =
    '<option value="">Semua lowongan (Umum)</option>' +
    jobs
      .map(
        (j) =>
          `<option value="${Number(j.id)}">${escapeHtml(j.title)}</option>`,
      )
      .join("");
}

function toggleOptionsField() {
  const isChoice = $("qType").value === "choice";
  $("qOptionsWrap").classList.toggle("d-none", !isChoice);
}

function updateCharCount() {
  $("charCount").textContent = $("qText").value.length;
}

function populateForm(q) {
  $("qId").value = q.id;
  $("qText").value = q.text || "";
  $("qType").value = q.type || "text";
  $("qJob").value = q.job_id !== null ? q.job_id : "";
  $("qOptions").value = Array.isArray(q.options) ? q.options.join("\n") : "";
  $("qRequired").checked = Boolean(q.required);
  $("qActive").checked = Boolean(q.active);
  toggleOptionsField();
  updateCharCount();
}

async function initQuestionForm() {
  if (editId) {
    $("formPageTitle").textContent = "Ubah Pertanyaan";
    $("formPageSub").textContent =
      "Perbarui isi atau pengaturan pertanyaan kuesioner.";
    document.title = "Ubah Pertanyaan - JobPortal Admin";
  }

  try {
    if (USE_DUMMY) {
      fillDropdowns(dummyJobOptions);
      if (editId) {
        const q = dummyQuestions.find((item) => Number(item.id) === editId);
        if (!q) return showAlert("Pertanyaan tidak ditemukan.", "danger");
        populateForm(q);
      }
    } else {
      const data = await request("/admin/questions/list.php");
      fillDropdowns(data.jobs);
      if (editId) {
        const q = data.questions.find((item) => Number(item.id) === editId);
        if (!q) return showAlert("Pertanyaan tidak ditemukan.", "danger");
        populateForm(q);
      }
    }
  } catch (err) {
    showAlert(err.message, "danger");
  }
}

$("qType").addEventListener("change", toggleOptionsField);
$("qText").addEventListener("input", updateCharCount);

$("questionPageForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const type = $("qType").value;
  const payload = {
    id: editId,
    text: $("qText").value.trim(),
    type,
    options:
      type === "choice"
        ? $("qOptions")
            .value.split("\n")
            .map((o) => o.trim())
            .filter(Boolean)
        : [],
    job_id: $("qJob").value ? Number($("qJob").value) : null,
    required: $("qRequired").checked,
    active: $("qActive").checked,
  };

  if (!payload.text) {
    return showAlert("Teks pertanyaan wajib diisi.", "danger");
  }
  if (type === "choice" && payload.options.length < 2) {
    return showAlert(
      "Pilihan ganda membutuhkan minimal 2 pilihan jawaban.",
      "danger",
    );
  }

  const btn = $("btnSaveQuestion");
  btn.disabled = true;

  try {
    if (!USE_DUMMY) {
      await post("/admin/questions/save.php", payload);
    }
    showAlert(
      editId
        ? "Pertanyaan berhasil diperbarui. Mengalihkan..."
        : "Pertanyaan baru berhasil disimpan. Mengalihkan...",
    );
    setTimeout(() => {
      location.href = "questions-manage.html";
    }, 900);
  } catch (err) {
    showAlert(err.message, "danger");
    btn.disabled = false;
  }
});

initQuestionForm();
