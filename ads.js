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
    leaderboard728: { key: "87aab0859f217bcbccbe700ac50a0a78", width: 728, height: 90 },   // 728×90
    banner468:      { key: "f749e9ee4830fd37a70065cc3a6a684d", width: 468, height: 60 },   // 468×60
    rectangle300:   { key: "02058dc2423e277b49806656ee389978", width: 300, height: 250 },  // 300×250
    halfPage160:    { key: "c55e92bfca8f4eb894dbf6650734259b", width: 160, height: 600 },  // 160×600
    sky160:         { key: "66b9b71699ade2aab2a544480170180e", width: 160, height: 300 },  // 160×300
    mobile320:      { key: "f018ba2cab0b9b902d457adc50b71fae", width: 320, height: 50 }    // 320×50
  },

  /* ---------- 2. slots: which sizes go where ---------- */
  slots: {
    /* ---- every slot uses the widest banner that fits ---- */
    L: { variants: [{ unit: "leaderboard728", min: 1000 },
                    { unit: "banner468",      min: 520 },
                    { unit: "mobile320",      min: 0 }] },

    /* ---- rectangle, good on every screen ---- */
    R: { variants: [{ unit: "rectangle300",   min: 0 }] },

    /* ---- sidebar rail ---- */
    S: { variants: [{ unit: "halfPage160",    min: 1240 },
                    { unit: "sky160",         min: 980 }] },

    /* ---- tall half-page ---- */
    T: { variants: [{ unit: "halfPage160",    min: 0 }] },

    /* ---- named slots ---- */
    a0:  { variants: "L" }, a1: { variants: "L" }, a2: { variants: "L" },
    a3:  { variants: "L" }, a4: { variants: "L" }, a5: { variants: "L" },
    a6:  { variants: "L" }, a7: { variants: "R" }, a8: { variants: "L" },
    a9:  { variants: "R" }, a10:{ variants: "L" }, a11:{ variants: "L" },
    a12: { variants: "R" }, a13:{ variants: "L" },

    /* in-content placements */
    heroTop:      { variants: "L" },
    inCards:      { variants: "R" },
    afterPricing: { variants: "L" },
    beforeStack:  { variants: "L" },
    legal:        { variants: "L" },

    top:    { variants: "L" },
    mid:    { variants: "R" },
    bottom: { variants: "L" },
    rail:   { variants: "S" },
    afterWork:      { variants: "L" },
    afterProcess:   { variants: "R" },
    afterEditorial: { variants: "L" },
    tall:           { variants: "T" },

    /* sticky: social bar already sits here on mobile */
    sticky: { enabled: false, variants: [{ unit: "mobile320", min: 0 }], mobileOnly: true }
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
  /* Adsterra script host — copied from your dashboard snippet.
     If a future unit uses a different domain, add `src:` to that
     unit above and it wins over this default. */
  const SCRIPT_BASE = "https://bellnewyork.org/22/";
  const scriptFor = (unit) => unit.src || (SCRIPT_BASE + unit.key);

  const buildDoc = (u, unit) => {
    const scriptUrl = scriptFor(unit);
    return `<!DOCTYPE html>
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
<script data-cfasync="false"
  src="${scriptUrl}"></script>
</body></html>`;
  };

  /* ---------- pick the best variant for this viewport ---------- */
  /* allow slot.variants to be a shorthand referencing another slot */
  const resolve = (slotCfg) => {
    if (Array.isArray(slotCfg.variants)) return slotCfg;
    const ref = cfg.slots[slotCfg.variants];
    return ref && Array.isArray(ref.variants) ? ref : slotCfg;
  };

  const pick = (slotCfg) => {
    const w = window.innerWidth;
    return slotCfg.variants.find((v) => w >= v.min) || slotCfg.variants[slotCfg.variants.length - 1];
  };

  const render = (slot) => {
    let slotCfg = cfg.slots[slot.dataset.ad];
    if (!slotCfg || slotCfg.enabled === false) return;
    slotCfg = resolve(slotCfg);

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


  /* ---------- native banner: hide skeleton once the ad injects ---------- */
  const nativeWrap = document.querySelector(".native-wrap");
  const nativeBox = document.getElementById("container-2da700ba127a7ebd344141beb3decff5");
  if (nativeWrap && nativeBox) {
    let done = false;
    const settle = () => {
      if (done) return;
      done = true;
      const filled = nativeBox.children.length > 0;
      nativeWrap.classList.remove("is-loading");
      if (!filled) nativeWrap.hidden = true;
    };
    const mo = new MutationObserver(() => {
      if (nativeBox.children.length) { settle(); mo.disconnect(); }
    });
    mo.observe(nativeBox, { childList: true });
    /* give the network up to 6s, then collapse quietly */
    setTimeout(settle, 15000);
  }

  /* ---------- sticky mobile bar ---------- */
  const sticky = document.querySelector('[data-ad="sticky"]');
  if (sticky && cfg.slots.sticky && cfg.slots.sticky.enabled === false) {
    sticky.hidden = true;
    sticky.remove();
  } else if (sticky) {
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
    if (slotCfg.enabled === false) { slot.hidden = true; return; }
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
        const want = pick(resolve(slotCfg)).unit;
        if (slot.dataset.variant !== want) {
          mounted.delete(slot);
          render(slot);
        }
      });
    }, 300);
  });
})();
