/* ============================================================
   AURELIA — Download links
   ------------------------------------------------------------
   All download buttons are pointed at the rotating Smartlink pool.
   Set starter / assets / full to a fixed URL to override the pool
   for one button group.
   ============================================================ */
window.AURELIA_LINKS = {
  /* Rotating Smartlink pool — Adsterra. Each click picks the next
     one so no single lander gets hammered. Add or remove freely. */
  pool: [
    "https://ardance.org/4/3fbfcd615827559e7f8eec5cff3d13a6",
    "https://full-measure.org/4/e024410808bc5a388a9b466cfa109c97",
    "https://asiafilm.org/4/afbf4f4d72997ab903030d0039970c58",
    "https://full-measure.org/4/2798f8262ffc04d5ce4ba52ac4e77c99",
    "https://asiafilm.org/4/c14c5ca7cf40c08b4823c7855be77e99",
    "https://asiafilm.org/4/a5e23231e7fcb3799ac38ab120744550",
    "https://asiafilm.org/4/ea0bdd05224de5e58407a54a3f0b2176"
  ],

  /* leave empty to use the rotating pool */
  starter: "",
  assets:  "",
  full:    ""
};

(() => {
  "use strict";
  const map = window.AURELIA_LINKS || {};

  const pool = (map.pool || []).filter(Boolean);
  let turn = 0;
  const nextFromPool = () => {
    if (!pool.length) return "";
    const url = pool[turn % pool.length];
    turn += 1;
    return url;
  };

  document.querySelectorAll("a[data-file]").forEach((a) => {
    const target = ((map[a.dataset.file] || "").trim() || nextFromPool());
    if (!target) return;

    a.setAttribute("href", target);

    /* external links must not try to download a remote file locally */
    if (!target.startsWith("downloads/")) {
      a.removeAttribute("download");
      a.setAttribute("rel", "noopener noreferrer");
      /* open in a new tab for link-shortener landers */
      if (/^https?:/i.test(target)) a.setAttribute("target", "_blank");
    }

    /* mark for analytics / styling if needed */
    a.dataset.direct = "1";
  });
})();
