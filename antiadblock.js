/* ============================================================
   AURELIA — Ad-block detection + polite gate
   ------------------------------------------------------------
   How it works
   1. A hidden "bait" element is added with the class names that
      ad blockers are known to hide.
   2. After the page settles we check whether the bait is still
      visible.
   3. If it was hidden, the visitor sees a themed panel asking
      them to allow ads, with a way to continue anyway.
   4. The choice is remembered for the session, so it never
      nags twice in a row.

   Adsterra also ships its own official Anti-Adblock snippet by
   email. If you have that code, drop it in at the bottom of the
   <body> of index.html — it can live alongside this one; this
   file only handles the on-page message.
   ============================================================ */
(() => {
  "use strict";

  const SHOW_AFTER_MS = 1400;        // let the page paint first
  const COOLDOWN_KEY = "aurelia-adgate";
  const COOLDOWN_MS = 1000 * 60 * 60 * 3; // don't nag again for 3h

  /* ---------- 1. bait ---------- */
  const bait = document.createElement("div");
  bait.className = "adsbox ad-banner adsbygoogle sponsored-ad";
  bait.setAttribute("aria-hidden", "true");
  bait.style.cssText =
    "position:absolute;left:-9999px;top:0;width:300px;height:250px;";
  bait.textContent = " ";
  document.body.appendChild(bait);

  /* ---------- 2. detection ---------- */
  const isBlocked = () => {
    const s = getComputedStyle(bait);
    const hidden =
      bait.offsetHeight === 0 ||
      bait.offsetWidth === 0 ||
      bait.clientHeight === 0 ||
      s.display === "none" ||
      s.visibility === "hidden" ||
      s.opacity === "0";
    return hidden;
  };

  /* ---------- 3. gate UI ---------- */
  const buildGate = () => {
    const wrap = document.createElement("div");
    wrap.className = "adgate";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-labelledby", "adgateTitle");
    wrap.innerHTML = `
      <div class="adgate__card">
        <span class="adgate__spark" aria-hidden="true">✦</span>
        <h2 id="adgateTitle">Keep Aurelia <em>free</em>.</h2>
        <p>This site runs on advertising. We noticed an ad blocker is on, so the ads
           that pay for the templates aren't loading.</p>
        <p class="adgate__small">Allow ads for this site and everything stays free — no account, no paywall.</p>
        <div class="adgate__actions">
          <button class="btn btn--gold" type="button" data-adgate="reload">I whitelisted it — reload</button>
          <button class="adgate__skip" type="button" data-adgate="skip">Continue without ads</button>
        </div>
      </div>`;
    return wrap;
  };

  const open = () => {
    if (document.querySelector(".adgate")) return;
    const gate = buildGate();
    document.body.appendChild(gate);
    document.body.classList.add("adgate-open");
    requestAnimationFrame(() => gate.classList.add("is-show"));

    const close = () => {
      gate.classList.remove("is-show");
      document.body.classList.remove("adgate-open");
      setTimeout(() => gate.remove(), 400);
      try {
        sessionStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch (e) {}
    };

    gate.addEventListener("click", (e) => {
      const act = e.target.closest("[data-adgate]");
      if (act) {
        if (act.dataset.adgate === "reload") {
          try { sessionStorage.removeItem(COOLDOWN_KEY); } catch (err) {}
          location.reload();
          return;
        }
        close();
        return;
      }
      if (e.target === gate) close();
    });

    document.addEventListener("keydown", function onEsc(ev) {
      if (ev.key === "Escape") { close(); document.removeEventListener("keydown", onEsc); }
    });

    const firstBtn = gate.querySelector(".btn");
    if (firstBtn) firstBtn.focus();
  };

  /* ---------- 4. run ---------- */
  const recentlySeen = () => {
    try {
      const t = Number(sessionStorage.getItem(COOLDOWN_KEY) || 0);
      return t && Date.now() - t < COOLDOWN_MS;
    } catch (e) { return false; }
  };

  const check = () => {
    if (!isBlocked()) return;
    if (recentlySeen()) return;
    open();
  };

  /* the bait is appended already; wait for layout + ad scripts */
  setTimeout(check, SHOW_AFTER_MS);
  window.addEventListener("load", () => setTimeout(check, 600));
})();
