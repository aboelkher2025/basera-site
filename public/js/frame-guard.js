/* Clickjacking guard for the signed-in pages. GitHub Pages cannot send X-Frame-Options and a <meta> CSP cannot
   set frame-ancestors, so if this page is shown inside another site's frame, hide it and open it on its own. */
(function(){
  if (window.top === window.self) return;
  document.documentElement.style.display = "none";
  try { window.top.location = window.self.location.href; } catch (e) {}
})();
