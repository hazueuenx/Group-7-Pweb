const grid = document.getElementById("jobGrid");
const form = document.getElementById("filterForm");
const q = document.getElementById("q");
const loc = document.getElementById("location");
const type = document.getElementById("type");

function populateFilters() {
  const curLoc = loc.value;
  const curType = type.value;
  loc.innerHTML = '<option value="">Semua lokasi</option>';
  type.innerHTML = '<option value="">Semua tipe kerja</option>';

  [...new Set(JOBS.map((j) => j.location).filter(Boolean))].forEach((v) =>
    loc.add(new Option(v, v)),
  );
  [...new Set(JOBS.map((j) => j.type).filter(Boolean))].forEach((v) =>
    type.add(new Option(v, v)),
  );

  if (curLoc) loc.value = curLoc;
  if (curType) type.value = curType;
}

function render() {
  const keyword = q.value.trim().toLowerCase();
  const filtered = JOBS.filter(
    (j) =>
      `${j.title} ${j.company}`.toLowerCase().includes(keyword) &&
      (!loc.value || j.location === loc.value) &&
      (!type.value || j.type === type.value),
  );

  grid.innerHTML = filtered
    .map(
      (j) => `
    <div class="col-md-6 col-lg-4">
      <a class="jp-panel job-card" href="detail.html?id=${Number(j.id)}">
        <img src="img/${encodeURIComponent(j.image || "frontend")}.svg" alt="">
        <div class="p-3 d-flex flex-column gap-2 flex-grow-1">
          <div class="job-meta"><span class="job-company">${j.company}</span><time datetime="${j.posted}">${formatDate(j.posted)}</time></div>
          <h3 class="mb-0">${j.title}</h3>
          <p class="job-summary mb-1">${j.summary}</p>
          <div class="d-flex gap-2 flex-wrap mt-auto"><span class="jp-tag">${j.location}</span><span class="jp-tag">${j.type}</span></div>
        </div>
      </a>
    </div>`,
    )
    .join("");

  document.getElementById("count").textContent = `${filtered.length} lowongan`;
  document
    .getElementById("empty")
    .classList.toggle("d-none", filtered.length > 0);
}

form.addEventListener("input", render);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  render();
});
document.getElementById("reset").addEventListener("click", () => {
  form.reset();
  render();
});

(async () => {
  await loadJobsCatalog();
  populateFilters();
  render();
})();
