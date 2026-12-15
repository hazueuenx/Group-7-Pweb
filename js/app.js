const CONFIG = {
  USE_BACKEND: true,
  API_BASE: document.currentScript?.src.includes("/js/")
    ? new URL("..", document.currentScript.src).pathname.replace(/\/$/, "") +
      "/api"
    : "./api",
  CV_MAX_MB: 5,
  CV_EXTENSIONS: ["pdf", "docx"],
};

(function () {
  "use strict";

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  const store = (area) => ({
    get(key) {
      try {
        return JSON.parse(window[area].getItem(key));
      } catch (e) {
        return null;
      }
    },
    set(key, val) {
      try {
        window[area].setItem(key, JSON.stringify(val));
      } catch (e) {}
    },
    remove(key) {
      try {
        window[area].removeItem(key);
      } catch (e) {}
    },
  });

  const local = store("localStorage");
  const session = store("sessionStorage");

  const formToObject = (form) => {
    const out = {};
    new FormData(form).forEach((val, key) => {
      out[key] = val instanceof File ? val.name || null : val;
    });
    return out;
  };

  const setLoading = (btn, on) => {
    if (!btn) return;
    if (on) {
      btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>' +
        '<span role="status">' +
        (btn.dataset.loadingText || "Memproses…") +
        "</span>";
    } else if (btn.dataset.originalHtml) {
      btn.innerHTML = btn.dataset.originalHtml;
      btn.disabled = false;
    }
  };

  async function postJson(endpointPath, payload) {
    const res = await fetch(`${CONFIG.API_BASE}${endpointPath}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Permintaan gagal.");
    return data;
  }

  function getRedirectByRole(user) {
    const role = String(user?.role || "").toLowerCase();
    if (role === "admin") return "pages/admin_dashboard.html";
    if (role === "perusahaan") return "pages/jobs-manage.html";
    return "pages/fyp.html";
  }

  async function syncSessionUser() {
    if (!CONFIG.USE_BACKEND) {
      const cached = session.get("jp-user");
      return cached
        ? { user: cached, redirect: getRedirectByRole(cached) }
        : null;
    }
    try {
      const res = await fetch(`${CONFIG.API_BASE}/auth/me.php`, {
        credentials: "same-origin",
      });
      if (!res.ok) {
        if (res.status === 401) session.remove("jp-user");
        return null;
      }
      const data = await res.json().catch(() => ({}));
      const user = data.user || null;
      if (user && (user.id || user.email)) {
        session.set("jp-user", user);
        return {
          user,
          redirect: data.redirect || getRedirectByRole(user),
        };
      }
      session.remove("jp-user");
      return null;
    } catch (e) {
      const cached = session.get("jp-user");
      return cached
        ? { user: cached, redirect: getRedirectByRole(cached) }
        : null;
    }
  }

  // Password confirmation check
  const pass = $("#reg-password");
  const pass2 = $("#reg-password-confirm");
  if (pass && pass2) {
    const check = () => {
      pass2.setCustomValidity(
        pass2.value && pass.value !== pass2.value
          ? "Kata sandi belum sama."
          : "",
      );
    };
    pass.addEventListener("input", check);
    pass2.addEventListener("input", check);
  }

  // Tab switcher
  $$("[data-open-tab]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const trigger = $(link.dataset.openTab);
      if (trigger && window.bootstrap) {
        bootstrap.Tab.getOrCreateInstance(trigger).show();
      }
    });
  });
  if (location.hash === "#daftar") {
    const t = $("#tab-register");
    if (t && window.bootstrap) bootstrap.Tab.getOrCreateInstance(t).show();
  }

  // Login & Register forms
  $$("form.needs-validation[data-endpoint]").forEach((form) => {
    const errBox =
      form.id === "login-form" ? $("#login-error") : $("#register-error");
    const showErr = (msg) => {
      if (!errBox) return;
      errBox.textContent = msg;
      errBox.classList.toggle("d-none", !msg);
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      showErr("");
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        $(":invalid", form)?.focus();
        return;
      }

      const submitBtn = $('[type="submit"]', form);
      const data = formToObject(form);
      setLoading(submitBtn, true);

      try {
        if (!CONFIG.USE_BACKEND) {
          await wait(500);
          const name =
            data.full_name || (local.get("jp-profile") || {}).full_name || "";
          session.set("jp-user", { email: data.email, full_name: name });
          if (data.full_name) {
            local.set("jp-profile", {
              email: data.email,
              full_name: data.full_name,
            });
          }
          window.location.href = form.dataset.next || "pages/fyp.html";
          return;
        }

        const path =
          form.dataset.endpoint === "register"
            ? "/auth/register.php"
            : "/auth/login.php";
        const resp = await postJson(path, data);
        session.set("jp-user", resp.user);
        window.location.href =
          resp.redirect || form.dataset.next || "pages/fyp.html";
      } catch (err) {
        showErr(err.message);
        setLoading(submitBtn, false);
      }
    });
  });

  // Multi-step application wizard
  const wizard = $("#apply-form");
  if (wizard) {
    const steps = $$(".wizard-step", wizard);
    const indicators = $$(".stepper li");
    const btnNext = $("#btn-next");
    const btnBack = $("#btn-back");
    const agree = $("#agree");
    const jobInput = $('[name="job_id"]', wizard);
    const urlJobId = new URLSearchParams(location.search).get("job_id");
    if (urlJobId && jobInput) jobInput.value = String(Number(urlJobId) || 1);
    const jobId = jobInput?.value || "1";
    const KEY = "jp-apply-" + jobId;
    const questionsList = wizard.querySelector("#questions-list");
    let current = 0;

    const fields = () =>
      $$("input, select, textarea", wizard).filter(
        (el) => el.name && el.type !== "file" && el.type !== "hidden",
      );

    const save = () => {
      const data = { step: current, values: {} };
      fields().forEach((el) => {
        data.values[el.name] = el.type === "checkbox" ? el.checked : el.value;
      });
      local.set(KEY, data);
    };

    const restore = () => {
      const data = local.get(KEY);
      if (data) {
        fields().forEach((el) => {
          if (!(el.name in data.values)) return;
          if (el.type === "checkbox") el.checked = !!data.values[el.name];
          else el.value = data.values[el.name];
        });
        current = Math.min(data.step || 0, steps.length - 1);
        return;
      }
      const user = session.get("jp-user");
      const displayName = user?.full_name || user?.name || "";
      if (displayName && $("#first_name")) {
        const parts = String(displayName).trim().split(/\s+/);
        $("#first_name").value = parts.shift() || "";
        if ($("#last_name")) $("#last_name").value = parts.join(" ");
      }
    };

    const render = () => {
      steps.forEach((s, i) => s.classList.toggle("d-none", i !== current));
      indicators.forEach((li, i) => {
        li.classList.toggle("is-active", i === current);
        li.classList.toggle("is-done", i < current);
        $(".dot", li).innerHTML =
          i < current
            ? '<i class="bi bi-check-lg" aria-hidden="true"></i>'
            : String(i + 1);
        if (i === current) li.setAttribute("aria-current", "step");
        else li.removeAttribute("aria-current");
      });
      btnBack.disabled = current === 0;
      const last = current === steps.length - 1;
      btnNext.textContent = last ? "Kirim Lamaran" : "Lanjut";
      btnNext.type = last ? "submit" : "button";
      btnNext.disabled = current === 0 && agree && !agree.checked;
    };

    const validStep = () => {
      const inputs = $$("input, select, textarea", steps[current]);
      steps[current].classList.add("was-validated");
      const bad = inputs.find((el) => !el.checkValidity());
      if (bad) bad.focus();
      return !bad;
    };

    btnNext.addEventListener("click", (e) => {
      if (btnNext.type === "submit") return;
      e.preventDefault();
      if (!validStep()) return;
      current++;
      save();
      render();
      wizard.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    btnBack.addEventListener("click", () => {
      if (current > 0) {
        current--;
        save();
        render();
      }
    });

    agree?.addEventListener("change", render);
    wizard.addEventListener("input", save);
    wizard.addEventListener("change", save);

    const cv = $("#cv");
    const cvName = $("#cv-name");
    const cvHint = cvName?.textContent || "";
    const cvFeedback = $("#cv-feedback");
    cv?.addEventListener("change", () => {
      const file = cv.files[0];
      let msg = "";
      if (file) {
        const ext = file.name.split(".").pop().toLowerCase();
        if (!CONFIG.CV_EXTENSIONS.includes(ext))
          msg = "Format harus PDF atau DOCX.";
        else if (file.size > CONFIG.CV_MAX_MB * 1024 * 1024) {
          msg = "Ukuran file maksimal " + CONFIG.CV_MAX_MB + " MB.";
        }
      }
      cv.setCustomValidity(msg);
      if (cvName) cvName.textContent = file ? file.name : cvHint;
      if (cvFeedback)
        cvFeedback.textContent = msg || "Unggah CV dalam format PDF atau DOCX.";
    });

    wizard.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!validStep()) return;

      setLoading(btnNext, true);
      try {
        if (!CONFIG.USE_BACKEND) {
          await wait(700);
          local.set("jp-last-application", {
            submitted_at: new Date().toISOString(),
            ...formToObject(wizard),
          });
        } else {
          const res = await fetch(
            `${CONFIG.API_BASE}/applications/create.php`,
            {
              method: "POST",
              credentials: "same-origin",
              body: new FormData(wizard),
            },
          );
          const data = await res.json().catch(() => ({}));
          if (!res.ok)
            throw new Error(data.message || "Gagal mengirim lamaran.");
        }
        local.remove(KEY);
        $("#wizard-body")?.classList.add("d-none");
        const done = $("#apply-success");
        done?.classList.remove("d-none");
        done?.focus();
      } catch (err) {
        alert(err.message);
        setLoading(btnNext, false);
      }
    });

    restore();
    render();

    if (questionsList && CONFIG.USE_BACKEND) {
      fetch(
        `${CONFIG.API_BASE}/jobs/questions.php?job_id=${encodeURIComponent(jobId)}`,
        { credentials: "same-origin" },
      )
        .then((res) => (res.ok ? res.json() : { questions: [] }))
        .then((data) => {
          const items = Array.isArray(data.questions) ? data.questions : [];
          questionsList.innerHTML = items
            .map((q) => {
              const req = Number(q.is_required) === 1 ? "required" : "";
              const label = `${q.text}${req ? " *" : ""}`;
              const id = `q_${q.id}`;
              const name = `answers[${q.id}]`;
              if (q.type === "select" || q.type === "radio") {
                const options = q.options || [];
                const optionHtml = options
                  .map(
                    (opt) => `
                    <option value="${opt}" ${opt === "" ? "selected" : ""}>${opt}</option>`,
                  )
                  .join("");
                return q.type === "select"
                  ? `
                    <div>
                      <label for="${id}" class="form-label">${label}</label>
                      <select class="form-select" id="${id}" name="${name}" ${req}>
                        <option value="">Pilih opsi...</option>
                        ${optionHtml}
                      </select>
                      ${req ? '<div class="invalid-feedback">Wajib diisi.</div>' : ""}
                    </div>`
                  : `
                    <div>
                      <label for="${id}" class="form-label">${label}</label>
                      ${options
                        .map(
                          (opt) => `
                        <div class="form-check">
                          <input class="form-check-input" type="radio" name="${name}" value="${opt}" id="${id}_${opt}" ${opt === "" ? "checked" : ""} ${req ? "required" : ""} />
                          <label class="form-check-label" for="${id}_${opt}">${opt}</label>
                        </div>`,
                        )
                      .join("")}
                      ${req ? '<div class="invalid-feedback">Wajib diisi.</div>' : ""}
                    </div>`;
              } else if (q.type === "textarea") {
                return `
                  <div>
                    <label for="${id}" class="form-label">${label}</label>
                    <textarea class="form-control" id="${id}" name="${name}" ${req} rows="3"></textarea>
                    ${req ? '<div class="invalid-feedback">Wajib diisi.</div>' : ""}
                  </div>`;
              }
              // Default to text input
              return `
                <div>
                  <label for="${id}" class="form-label">${label}</label>
                  <input type="text" class="form-control" id="${id}" name="${name}" ${req} />
                  ${req ? '<div class="invalid-feedback">Wajib diisi.</div>' : ""}
                </div>
              `;
            })
            .join("");
          restore();
        })
        .catch(() => {});
    }
  }

  (async function initAutoSession() {
    const sessionData = await syncSessionUser();
    const user = sessionData?.user;
    if (!user) return;

    const loginForm = $("#login-form");
    if (loginForm) {
      const nextUrl =
        sessionData.redirect ||
        getRedirectByRole(user) ||
        loginForm.dataset.next ||
        "pages/fyp.html";
      window.location.replace(nextUrl);
      return;
    }

    const displayName = user.full_name || user.name || "";
    if (wizard && $("#first_name") && !$("#first_name").value && displayName) {
      const parts = String(displayName).trim().split(/\s+/);
      $("#first_name").value = parts.shift() || "";
      if ($("#last_name") && !$("#last_name").value) {
        $("#last_name").value = parts.join(" ");
      }
    }
  })();
})();
