const CONFIG = {
  USE_BACKEND: false,
  ENDPOINTS: {
    login: "",
    register: "",
    apply: "",
  },

  CV_MAX_MB: 5,
  CV_EXTENSIONS: ["pdf", "docx"],
};

(function () {
  "use strict";

  /* ---------- Util ---------- */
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
      } catch (e) {
        /* abaikan */
      }
    },
    remove(key) {
      try {
        window[area].removeItem(key);
      } catch (e) {
        /* abaikan */
      }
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
        '<span class="spinner-border spinner-border-sm" aria-hidden="true"></span>' +
        '<span role="status">' +
        (btn.dataset.loadingText || "Memproses…") +
        "</span>";
    } else if (btn.dataset.originalHtml) {
      btn.innerHTML = btn.dataset.originalHtml;
      btn.disabled = false;
    }
  };

  if (CONFIG.USE_BACKEND) {
    $$("form[data-endpoint]").forEach((form) => {
      const url = CONFIG.ENDPOINTS[form.dataset.endpoint];
      if (url) form.action = url;
    });
  }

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

  $$("[data-open-tab]").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const trigger = $(link.dataset.openTab);
      if (trigger && window.bootstrap)
        bootstrap.Tab.getOrCreateInstance(trigger).show();
    });
  });
  if (location.hash === "#daftar") {
    const t = $("#tab-register");
    if (t && window.bootstrap) bootstrap.Tab.getOrCreateInstance(t).show();
  }

  $$("form.needs-validation[data-endpoint]").forEach((form) => {
    form.addEventListener("submit", async (e) => {
      form.classList.add("was-validated");
      if (!form.checkValidity()) {
        e.preventDefault();
        const bad = $(":invalid", form);
        if (bad) bad.focus();
        return;
      }
      if (CONFIG.USE_BACKEND) return;

      // ---- Mode frontend ----
      e.preventDefault();
      const data = formToObject(form);
      setLoading($('[type="submit"]', form), true);
      await wait(600);

      const name =
        data.full_name || (local.get("jp-profile") || {}).full_name || "";
      session.set("jp-user", { email: data.email, full_name: name });
      if (data.full_name)
        local.set("jp-profile", {
          email: data.email,
          full_name: data.full_name,
        });

      window.location.href = form.dataset.next || "fyp.html";
    });
  });

  const wizard = $("#apply-form");
  if (wizard) {
    const steps = $$(".wizard-step", wizard);
    const indicators = $$(".stepper li");
    const btnNext = $("#btn-next");
    const btnBack = $("#btn-back");
    const agree = $("#agree");
    const jobId = $('[name="job_id"]', wizard).value;
    const KEY = "jp-apply-" + jobId;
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
      if (user && user.full_name) {
        const parts = user.full_name.trim().split(/\s+/);
        $("#first_name").value = parts.shift() || "";
        $("#last_name").value = parts.join(" ");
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
      btnNext.disabled = current === 0 && !agree.checked;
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
    agree.addEventListener("change", render);
    wizard.addEventListener("input", save);
    wizard.addEventListener("change", save);

    const cv = $("#cv");
    const cvName = $("#cv-name");
    const cvHint = cvName.textContent;
    const cvFeedback = $("#cv-feedback");
    cv.addEventListener("change", () => {
      const file = cv.files[0];
      let msg = "";
      if (file) {
        const ext = file.name.split(".").pop().toLowerCase();
        if (!CONFIG.CV_EXTENSIONS.includes(ext))
          msg = "Format harus PDF atau DOCX.";
        else if (file.size > CONFIG.CV_MAX_MB * 1024 * 1024)
          msg = "Ukuran file maksimal " + CONFIG.CV_MAX_MB + " MB.";
      }
      cv.setCustomValidity(msg);
      cvName.textContent = file ? file.name : cvHint;
      cvFeedback.textContent = msg || "Unggah CV dalam format PDF atau DOCX.";
    });

    // --- Kirim lamaran ---
    wizard.addEventListener("submit", async (e) => {
      if (!validStep()) {
        e.preventDefault();
        return;
      }
      if (CONFIG.USE_BACKEND) {
        local.remove(KEY);
        return;
      }

      e.preventDefault();
      setLoading(btnNext, true);
      await wait(800);
      local.set("jp-last-application", {
        submitted_at: new Date().toISOString(),
        ...formToObject(wizard),
      });
      local.remove(KEY);
      $("#wizard-body").classList.add("d-none");
      $("#apply-success").classList.remove("d-none");
      $("#apply-success").focus();
    });

    restore();
    render();
  }
})();
