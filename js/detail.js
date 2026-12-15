const id = Number(new URLSearchParams(location.search).get("id") || 1);
const $ = (i) => document.getElementById(i);

(async () => {
  const job = await loadJobById(id);
  if (!job) {
    $("detail").classList.add("d-none");
    $("notFound").classList.remove("d-none");
    return;
  }

  document.title = `${job.title} – JobPortal`;
  $("cover").src = `img/${encodeURIComponent(job.image || "frontend")}.svg`;
  $("title").textContent = job.title;
  $("company").textContent = job.company;
  $("tags").innerHTML = [job.location, job.type]
    .filter(Boolean)
    .map((t) => `<span class="jp-tag">${t}</span>`)
    .join("");
  $("description").textContent = job.description;
  $("qualifications").innerHTML = (job.qualifications || [])
    .map((x) => `<li>${x}</li>`)
    .join("");
  $("salary").textContent = job.salary;
  $("posted").textContent = formatDate(job.posted);
  $("deadline").textContent = formatDate(job.deadline);

  document.querySelectorAll(".btn-apply").forEach((el) => {
    if (el.tagName === "A") {
      el.href = `lamar.html?job_id=${Number(job.id)}`;
    } else {
      el.addEventListener("click", () => {
        location.href = `lamar.html?job_id=${Number(job.id)}`;
      });
    }
  });
})();
