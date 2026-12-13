// Shared impact-confirmation helper for CSP/Trusted-Types labs, served as a
// same-origin external file so it works even under a strict CSP with no
// 'unsafe-inline' (an inline <script> defining this would itself be blocked
// by the very policies these labs are testing).
window.__labImpact = function (labId) {
  fetch('/api/labs/' + labId + '/impact', { method: 'POST' })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      var el = document.getElementById('__lab_impact_banner');
      if (!el) {
        el = document.createElement('div');
        el.id = '__lab_impact_banner';
        el.style.cssText = 'display:block;position:fixed;top:0;left:0;right:0;background:#14532d;color:#d4f7dc;font-family:ui-monospace,monospace;padding:10px 16px;font-size:12px;z-index:9999;word-break:break-all;';
        document.body.insertBefore(el, document.body.firstChild);
      }
      el.style.display = 'block';
      el.textContent = 'XSS confirmed \u2014 flag: ' + data.flag + ' (copy this into the lab page)';
    })
    .catch(function () {});
};
