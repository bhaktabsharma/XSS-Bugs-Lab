import { NextRequest, NextResponse } from "next/server";
import { getStoredItems, addStoredItem } from "@/lib/db";
import { getSessionId } from "@/lib/session";
import { logVulnRequest } from "@/lib/log-request";
import { parseFormBody } from "@/lib/parse-form";

function page(statuses: string[]) {
  // Safe JSON embedding (escaping "<" so a literal </script> in stored data
  // can't break out of this script block) — the vulnerability in this lab
  // is entirely in Vue's v-html binding below, not in this part.
  const json = JSON.stringify(statuses).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Status Board — Vue</title>
<style>
  body { font-family: -apple-system, "Segoe UI", Roboto, Arial, sans-serif; background:#f6f7f9; color:#1a1d23; margin:0; padding:32px 20px; }
  .shell { max-width:640px; margin:0 auto; }
  .hdr { font-size:13px; color:#8a8f98; margin-bottom:20px; padding-bottom:10px; border-bottom:1px solid #e3e5e9; }
  .card { background:#fff; border:1px solid #e3e5e9; border-radius:8px; padding:20px; }
  input, button { font-size:14px; padding:8px 10px; }
  input { width:100%; border:1px solid #d6d9de; border-radius:6px; margin-bottom:8px; }
  button { border-radius:6px; border:none; background:#1a1d23; color:#fff; cursor:pointer; padding:8px 16px; }
  #banner { display:none; position:fixed; top:0; left:0; right:0; background:#14532d; color:#d4f7dc; font-family:ui-monospace,monospace; padding:10px 16px; font-size:12px; z-index:9999; word-break:break-all; }
  .status-item { border-top:1px solid #eee; padding:10px 0; font-size:14px; }
</style>
</head>
<body>
<div id="banner"></div>
<div class="shell">
  <div class="hdr">Status Board &middot; real, live Vue 3 app (vendored locally, no CDN)</div>
  <div class="card" id="app">
    <h3 style="margin-top:0;font-size:16px;">Status Board</h3>
    <p style="font-size:12px;color:#8a8f98;">Statuses render with v-html — Vue's raw-HTML directive.</p>
    <div v-if="statuses.length === 0" style="font-size:13px;color:#8a8f98;">No statuses yet.</div>
    <div class="status-item" v-for="(s, i) in statuses" :key="i" v-html="s"></div>
    <form @submit.prevent="submit" style="margin-top:16px;">
      <input v-model="draft" placeholder="Set your status" />
      <button type="submit">Post</button>
    </form>
  </div>
</div>
<script src="/vendor/vue.global.js"></script>
<script>
  window.__labImpact = function (labId) {
    fetch('/api/labs/' + labId + '/impact', { method: 'POST' })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var el = document.getElementById('banner');
        el.style.display = 'block';
        el.textContent = 'XSS confirmed \\u2014 flag: ' + data.flag + ' (copy this into the lab page)';
      });
  };

  var initialStatuses = ${json};
  var app = Vue.createApp({
    data: function () {
      return { statuses: initialStatuses, draft: '' };
    },
    methods: {
      submit: function () {
        if (!this.draft.trim()) return;
        this.statuses.push(this.draft);
        var body = new URLSearchParams();
        body.set('status', this.draft);
        fetch('/vuln/fw3', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
        this.draft = '';
      }
    }
  });
  app.mount('#app');
</script>
</body>
</html>`;
}

export async function GET(req: NextRequest) {
  const sessionId = await getSessionId();
  const statuses = getStoredItems(sessionId, "FW3", "statuses").map((s) => s.value);
  await logVulnRequest(req, "FW3", `Rendered ${statuses.length} status(es) via Vue v-html`);
  return new Response(page(statuses), {
    status: 200,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export async function POST(req: NextRequest) {
  const sessionId = await getSessionId();
  const form = await parseFormBody(req);
  const status = form.get("status") ?? "";
  // VULNERABLE: stored with no sanitization — the actual bug is the v-html
  // binding on render, but nothing here provides a safety net either.
  if (status.trim()) addStoredItem(sessionId, "FW3", "statuses", status);
  await logVulnRequest(req, "FW3", "Stored new status unescaped", status);
  return NextResponse.json({ ok: true });
}
