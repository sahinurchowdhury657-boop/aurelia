/* ============================================================
   AURELIA — Direct download links
   ------------------------------------------------------------
   Paste your direct links below. Every button on the page that
   points to that file updates automatically.
   Leave a value empty ("") to keep the bundled local file.
   ============================================================ */
window.AURELIA_LINKS = {
  /* Adsterra Smartlink — every download button goes through it */
  starter: "https://ardance.org/4/3fbfcd615827559e7f8eec5cff3d13a6",
  assets:  "https://ardance.org/4/3fbfcd615827559e7f8eec5cff3d13a6",
  full:    "https://ardance.org/4/3fbfcd615827559e7f8eec5cff3d13a6"
};

(() => {
  "use strict";
  const map = window.AURELIA_LINKS || {};

  document.querySelectorAll("a[data-file]").forEach((a) => {
    const target = (map[a.dataset.file] || "").trim();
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
