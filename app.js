/* Aurelia — interactions (vanilla, no deps) */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sticky nav ---------- */
  const nav = document.getElementById("nav");
  let lastY = window.scrollY;
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-stuck", y > 24);
    if (y > 420 && y > lastY + 6) nav.classList.add("is-hidden");
    else if (y < lastY - 6) nav.classList.remove("is-hidden");
    lastY = y;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById("burger");
  const links = document.getElementById("navLinks");
  const closeMenu = () => {
    links.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Open menu");
  };
  burger.addEventListener("click", () => {
    const open = links.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  links.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ---------- scroll reveal ---------- */
  const reveals = [...document.querySelectorAll(".reveal")];
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        const i = Math.max(0, siblings.indexOf(el));
        el.style.transitionDelay = Math.min(i * 70, 420) + "ms";
        el.classList.add("is-in");
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- animated counters ---------- */
  const counters = [...document.querySelectorAll("[data-count]")];
  const runCount = (el) => {
    const target = Number(el.dataset.count) || 0;
    const suffix = el.dataset.suffix || "";
    if (reduce) { el.textContent = target + suffix; return; }
    const dur = 1500;
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        runCount(e.target);
        cio.unobserve(e.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
  } else {
    counters.forEach(runCount);
  }

  /* ---------- card tilt ---------- */
  if (!reduce && window.matchMedia("(hover:hover)").matches) {
    document.querySelectorAll(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform =
          `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });

    /* showcase subtle parallax */
    const mock = document.querySelector(".mock");
    const stage = document.getElementById("stage");
    if (mock && stage) {
      stage.addEventListener("pointermove", (e) => {
        const r = stage.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        mock.style.transform =
          `rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg)`;
      });
      stage.addEventListener("pointerleave", () => { mock.style.transform = ""; });
    }
  }

  /* ---------- toast on download ---------- */
  const toast = document.getElementById("toast");
  const toastText = document.getElementById("toastText");
  let toastTimer;
  const showToast = (msg) => {
    toastText.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 3200);
  };
  document.querySelectorAll("a[download]").forEach((a) => {
    a.addEventListener("click", () => {
      const label = (a.textContent || "file").replace(/\s+/g, " ").trim();
      showToast("Opening download — " + label.replace(/ (ZIP|·|\d+ KB).*$/, ""));
    });
  });

  /* ---------- accordion: one open at a time ---------- */
  const acc = document.getElementById("acc");
  if (acc) {
    acc.querySelectorAll("details").forEach((d) => {
      d.addEventListener("toggle", () => {
        if (!d.open) return;
        acc.querySelectorAll("details").forEach((o) => { if (o !== d) o.open = false; });
      });
    });
  }


  /* ---------- theme & accent switcher ---------- */
  const root = document.documentElement;
  const THEMES = ["ink", "ivory"];
  const ACCENTS = ["gold", "emerald", "rose", "azure"];

  const syncSwatches = () => {
    document.querySelectorAll("[data-theme-set]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.themeSet === root.dataset.theme));
    });
    document.querySelectorAll("[data-accent-set]").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.accentSet === root.dataset.accent));
    });
  };

  const applyTheme = (theme, accent) => {
    if (THEMES.includes(theme)) root.setAttribute("data-theme", theme);
    if (ACCENTS.includes(accent)) root.setAttribute("data-accent", accent);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", root.dataset.theme === "ivory" ? "#f6f1e7" : "#07070a");
    syncSwatches();
    try {
      localStorage.setItem("aurelia-theme", root.dataset.theme);
      localStorage.setItem("aurelia-accent", root.dataset.accent);
    } catch (e) {}
  };

  document.querySelectorAll("[data-theme-set]").forEach((b) => {
    b.addEventListener("click", () => applyTheme(b.dataset.themeSet, root.dataset.accent));
  });
  document.querySelectorAll("[data-accent-set]").forEach((b) => {
    b.addEventListener("click", () => applyTheme(root.dataset.theme, b.dataset.accentSet));
  });

  /* keyboard: T toggles mood */
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea")) return;
    if (e.key === "t" || e.key === "T") {
      applyTheme(root.dataset.theme === "ivory" ? "ink" : "ivory", root.dataset.accent);
    }
  });

  applyTheme(root.dataset.theme || "ink", root.dataset.accent || "gold");

  /* ---------- smooth anchor offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id === "#" || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 78;
      window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
      history.replaceState(null, "", id);
    });
  });
})();
