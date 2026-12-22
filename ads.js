/* ============================================================
   AURELIA — Ad slots (Adsterra) — 6 sizes, responsive
   ------------------------------------------------------------
   PASTE YOUR KEYS BELOW → everything else is automatic.

   Each slot picks the best size for the visitor's screen:
     < 520px  → 320×50
     520–999  → 468×60
     ≥ 1000   → 728×90
   Rail picks 160×600 on wide screens, 160×300 on medium.
   ============================================================ */
window.AURELIA_ADS = {
  enabled: true,

  /* preview:true shows labelled placeholders while keys are empty */
  preview: false,

  /* ---------- 1. ad units: paste a key for each size ---------- */
  units: {
    leaderboard728: { key: "", width: 728, height: 90 },   // 728×90
    banner468:      { key: "", width: 468, height: 60 },   // 468×60
    rectangle300:   { key: "", width: 300, height: 250 },  // 300×250
    halfPage160:    { key: "", width: 160, height: 600 },  // 160×600
    sky160:         { key: "", width: 160, height: 300 },  // 160×300
    mobile320:      { key: "", width: 320, height: 50 }    // 320×50
  },

  /* ---------- 2. slots: which sizes go where ---------- */
  slots: {
    /* hero → stats */
    top:    { variants: [{ unit: "leaderboard728", min: 1000 },
                         { unit: "banner468",      min: 520 },
                         { unit: "mobile320",      min: 0 }] },

    /* mid article */
    mid:    { variants: [{ unit: "rectangle300", min: 0 }] },

    /* sidebar rail next to the gallery */
    rail:   { variants: [{ unit: "halfPage160", min: 1240 },
                         { unit: "sky160",      min: 980 }] },

    /* before the final CTA */
    bottom: { variants: [{ unit: "leaderboard728", min: 1000 },
                         { unit: "banner468",      min: 520 },
                         { unit: "mobile320",      min: 0 }] },

    /* sticky bar — mobile only, dismissible */
    sticky: { variants: [{ unit: "mobile320", min: 0 }], mobileOnly: true }
  }
};

/* ============================================================
   Loader — no need to edit below
   ============================================================ */
(() => {
  "use strict";

  const cfg = window.AURELIA_ADS;
  if (!cfg || !cfg.enabled) return;

  const hasKey = (u) => !!(cfg.units[u] && cfg.units[u].key && cfg.units[u].key.trim());
  const enabled = (u) => hasKey(u) || cfg.preview;

  /* ---------- build one sandboxed ad document ---------- */
  const buildDoc = (u, unit) => `<!DOCTYPE html>
<html><head><meta charset="utf-8">
<style>
  html,body{margin:0;padding:0;background:transparent;overflow:hidden;
    display:flex;align-items:center;justify-content:center;height:100%}
  #c{max-width:100%}
</style></head>
<body>
<script type="text/javascript">
  atOptions = {
    'key':'${unit.key}','format':'iframe',
    'height':${unit.height},'width':${unit.width},'params':{}
  };
</script>
<script type="text/javascript"
  src="//www.highperformanceformat.com/${unit.key}/invoke.js"></script>
</body></html>`;

  /* ---------- pick the best variant for this viewport ---------- */
  const pick = (slotCfg) => {
    const w = window.innerWidth;
    return slotCfg.variants.find((v) => w >= v.min) || slotCfg.variants[slotCfg.variants.length - 1];
  };

  const render = (slot) => {
    const slotCfg = cfg.slots[slot.dataset.ad];
    if (!slotCfg) return;

    /* slots that only exist on certain breakpoints */
    if (slotCfg.mobileOnly && window.innerWidth > 768) {
      slot.hidden = true;
      return;
    }
    if (slot.dataset.ad === "rail" && window.innerWidth < 980) {
      slot.hidden = true;
      return;
    }

    const v = pick(slotCfg);
    const unit = cfg.units[v.unit];
    if (!unit) return;

    /* nothing to show */
    if (!enabled(v.unit)) {
      slot.hidden = true;
      return;
    }

    slot.hidden = false;
    slot.dataset.variant = v.unit;
    slot.classList.add("ad-slot--active");

    /* size the box to match the unit exactly → zero layout shift */
    slot.style.setProperty("--ad-w", unit.width + "px");
    slot.style.setProperty("--ad-h", unit.height + "px");

    const body = slot.querySelector(".ad-slot__body");
    body.innerHTML = "";

    if (!hasKey(v.unit)) {
      slot.classList.add("ad-slot--preview");
      const ph = document.createElement("span");
      ph.className = "ad-slot__ph";
      ph.textContent = unit.width + " × " + unit.height + " — Adsterra banner";
      body.appendChild(ph);
      return;
    }

    slot.classList.remove("ad-slot--preview");

    const frame = document.createElement("iframe");
    frame.className = "ad-slot__frame";
    frame.title = "Advertisement";
    frame.loading = "lazy";
    frame.scrolling = "no";
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox");
    frame.style.width = unit.width + "px";
    frame.style.height = unit.height + "px";
    frame.srcdoc = buildDoc(v.unit, unit);
    body.appendChild(frame);
  };

  /* ---------- lazy mount near viewport ---------- */
  const mounted = new WeakSet();
  const observe = (slot) => {
    if (!("IntersectionObserver" in window)) { render(slot); mounted.add(slot); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting || mounted.has(slot)) return;
        mounted.add(slot);
        render(slot);
        io.disconnect();
      });
    }, { rootMargin: "500px 0px" });
    io.observe(slot);
  };

  /* ---------- sticky mobile bar ---------- */
  const sticky = document.querySelector('[data-ad="sticky"]');
  if (sticky) {
    const closeBtn = sticky.querySelector(".ad-sticky__close");
    const cfgS = cfg.slots.sticky;

    if (window.innerWidth > 768 || !enabled(cfgS.variants[0].unit)) {
      sticky.hidden = true;
    } else {
      const io = new IntersectionObserver(() => {}, {});
      window.addEventListener("scroll", () => {
        const show = window.scrollY > 700;
        sticky.classList.toggle("is-show", show);
        document.body.classList.toggle("has-sticky-ad", show);
      }, { passive: true });
      io.disconnect();
      render(sticky);
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        sticky.classList.remove("is-show");
        document.body.classList.remove("has-sticky-ad");
        sticky.hidden = true;
      });
    }
  }

  /* ---------- init all non-sticky slots ---------- */
  document.querySelectorAll(".ad-slot[data-ad]").forEach((slot) => {
    if (slot.dataset.ad === "sticky") return;
    const slotCfg = cfg.slots[slot.dataset.ad];
    if (!slotCfg) return;
    /* hide instantly if this slot can never fill on this viewport */
    if (slotCfg.mobileOnly && window.innerWidth > 768) { slot.hidden = true; return; }
    observe(slot);
  });

  /* ---------- re-pick size on resize (only swaps, never stacks) ---------- */
  let rt;
  window.addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      document.querySelectorAll(".ad-slot[data-ad]").forEach((slot) => {
        const slotCfg = cfg.slots[slot.dataset.ad];
        if (!slotCfg || slot.dataset.ad === "sticky") return;
        const want = pick(slotCfg).unit;
        if (slot.dataset.variant !== want) {
          mounted.delete(slot);
          render(slot);
        }
      });
    }, 300);
  });
})();
