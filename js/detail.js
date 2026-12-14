const id = Number(new URLSearchParams(location.search).get("id") || 1);
const job = JOBS.find(j => j.id === id);
const $ = i => document.getElementById(i);

if (!job) {
  $("detail").classList.add("d-none");
  $("notFound").classList.remove("d-none");
} else {
  document.title = `${job.title} – JobPortal`;
  $("cover").src = `img/${job.image}.svg`;
  $("title").textContent = job.title;
  $("company").textContent = job.company;
  $("tags").innerHTML = [job.location, job.type].map(t => `<span class="jp-tag">${t}</span>`).join("");
  $("description").textContent = job.description;
  $("qualifications").innerHTML = job.qualifications.map(x => `<li>${x}</li>`).join("");
  $("salary").textContent = job.salary;
  $("posted").textContent = formatDate(job.posted);
  $("deadline").textContent = formatDate(job.deadline);

  // Kuesioner lamaran belum dibuat: tampilkan pemberitahuan.
  const toast = new bootstrap.Toast($("applyToast"));
  document.querySelectorAll(".btn-apply").forEach(b => b.addEventListener("click", () => toast.show()));
}
