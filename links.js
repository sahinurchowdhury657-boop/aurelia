/* ============================================================
   AURELIA — Direct download links
   ------------------------------------------------------------
   Paste your direct links below. Every button on the page that
   points to that file updates automatically.
   Leave a value empty ("") to keep the bundled local file.
   ============================================================ */
window.AURELIA_LINKS = {
  starter: "",   // Free Template  → e.g. "https://gplinks.co/xxxx"
  assets:  "",   // Assets Pack    → e.g. "https://link-hub.net/xxxx"
  full:    ""    // Full Bundle    → e.g. "https://direct-link.net/xxxx"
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
