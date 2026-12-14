const grid = document.getElementById("jobGrid");
const form = document.getElementById("filterForm");
const q = document.getElementById("q");
const loc = document.getElementById("location");
const type = document.getElementById("type");

[...new Set(JOBS.map(j => j.location))].forEach(v => loc.add(new Option(v, v)));
[...new Set(JOBS.map(j => j.type))].forEach(v => type.add(new Option(v, v)));

function render() {
  const keyword = q.value.trim().toLowerCase();
  const jobs = JOBS.filter(j =>
    (j.title + " " + j.company).toLowerCase().includes(keyword) &&
    (!loc.value || j.location === loc.value) &&
    (!type.value || j.type === type.value));

  grid.innerHTML = jobs.map(j => `
    <div class="col-md-6 col-lg-4">
      <a class="jp-panel job-card" href="detail.html?id=${j.id}">
        <img src="img/${j.image}.svg" alt="">
        <div class="p-3 d-flex flex-column gap-2 flex-grow-1">
          <div class="job-meta"><span class="job-company">${j.company}</span><time datetime="${j.posted}">${formatDate(j.posted)}</time></div>
          <h3 class="mb-0">${j.title}</h3>
          <p class="job-summary mb-1">${j.summary}</p>
          <div class="d-flex gap-2 flex-wrap mt-auto"><span class="jp-tag">${j.location}</span><span class="jp-tag">${j.type}</span></div>
        </div>
      </a>
    </div>`).join("");

  document.getElementById("count").textContent = `${jobs.length} lowongan`;
  document.getElementById("empty").classList.toggle("d-none", jobs.length > 0);
}

form.addEventListener("input", render);
form.addEventListener("submit", e => { e.preventDefault(); render(); });
document.getElementById("reset").addEventListener("click", () => { form.reset(); render(); });
render();
