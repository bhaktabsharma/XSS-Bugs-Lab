/**
 * Full HTML-entity encoding — used for the parts of each vulnerable app that
 * are NOT the intentional vulnerability, so the only injection point in each
 * lab is the one the lab is meant to teach.
 */
export function safeEncode(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function vulnPage(opts: { title: string; bodyHtml: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeEncode(opts.title)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    background: #f6f7f9;
    color: #1a1d23;
    margin: 0;
    padding: 32px 20px;
  }
  .app-shell { max-width: 640px; margin: 0 auto; }
  .app-header {
    font-size: 13px;
    color: #8a8f98;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e3e5e9;
  }
  .app-card {
    background: #fff;
    border: 1px solid #e3e5e9;
    border-radius: 8px;
    padding: 20px;
  }
  input, textarea, button, select {
    font-family: inherit;
    font-size: 14px;
  }
  input[type="text"], textarea {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #d6d9de;
    border-radius: 6px;
    margin-bottom: 10px;
  }
  button {
    padding: 8px 16px;
    border-radius: 6px;
    border: none;
    background: #1a1d23;
    color: #fff;
    cursor: pointer;
  }
  a { color: #2563eb; }
  #__lab_impact_banner {
    display: none;
    position: fixed;
    top: 0; left: 0; right: 0;
    background: #14532d;
    color: #d4f7dc;
    font-family: ui-monospace, monospace;
    padding: 10px 16px;
    font-size: 12px;
    z-index: 9999;
    word-break: break-all;
  }
</style>
</head>
<body>
<div id="__lab_impact_banner"></div>
<div class="app-shell">
  <div class="app-header">${safeEncode(opts.title)}</div>
  <div class="app-card">
    ${opts.bodyHtml}
  </div>
</div>
<script>
  window.__labImpact = function(labId) {
    fetch('/api/labs/' + labId + '/impact', { method: 'POST' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var el = document.getElementById('__lab_impact_banner');
        el.style.display = 'block';
        el.textContent = 'XSS confirmed \\u2014 flag: ' + data.flag + ' (copy this into the lab page)';
      })
      .catch(function () {});
  };
</script>
</body>
</html>`;
}

export function cspVulnPage(opts: { title: string; bodyHtml: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${safeEncode(opts.title)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    background: #f6f7f9;
    color: #1a1d23;
    margin: 0;
    padding: 32px 20px;
  }
  .app-shell { max-width: 640px; margin: 0 auto; }
  .app-header {
    font-size: 13px;
    color: #8a8f98;
    margin-bottom: 20px;
    padding-bottom: 10px;
    border-bottom: 1px solid #e3e5e9;
  }
  .app-card {
    background: #fff;
    border: 1px solid #e3e5e9;
    border-radius: 8px;
    padding: 20px;
  }
  input, textarea, button, select {
    font-family: inherit;
    font-size: 14px;
  }
  input[type="text"], textarea {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid #d6d9de;
    border-radius: 6px;
    margin-bottom: 10px;
  }
  button {
    padding: 8px 16px;
    border-radius: 6px;
    border: none;
    background: #1a1d23;
    color: #fff;
    cursor: pointer;
  }
  a { color: #2563eb; }
  pre { white-space: pre-wrap; word-break: break-all; }
</style>
</head>
<body>
<div class="app-shell">
  <div class="app-header">${safeEncode(opts.title)} &middot; this page sends a real Content-Security-Policy header — check devtools</div>
  <div class="app-card">
    ${opts.bodyHtml}
  </div>
</div>
<script src="/impact-helper.js"></script>
</body>
</html>`;
}

export function htmlResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export function htmlResponseWithCsp(
  html: string,
  csp: string,
  status = 200
): Response {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "content-security-policy": csp,
    },
  });
}
