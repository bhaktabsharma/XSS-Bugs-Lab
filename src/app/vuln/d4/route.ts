import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <div id="banner" style="margin-bottom:14px;"></div>
  <h3 style="margin-top:0;font-size:16px;">Settings</h3>
  <form id="nameform">
    <label style="font-size:13px;color:#555;">Display name</label>
    <input type="text" id="namefield" placeholder="Your name" />
    <button type="submit">Save</button>
  </form>
  <p style="font-size:12px;color:#8a8f98;margin-top:12px;">Saved names persist across reloads — reload the page after saving to see the banner update.</p>
  <script>
    function renderBanner() {
      var saved = localStorage.getItem('d4_display_name');
      var banner = document.getElementById('banner');
      // VULNERABLE: a value read from localStorage is inserted via
      // innerHTML with no encoding.
      banner.innerHTML = saved
        ? '<div style="padding:10px;background:#ecfdf3;border-radius:6px;font-size:14px;">Welcome back, ' + saved + '!</div>'
        : '';
    }

    document.getElementById('nameform').addEventListener('submit', function (e) {
      e.preventDefault();
      var val = document.getElementById('namefield').value;
      localStorage.setItem('d4_display_name', val);
      document.getElementById('namefield').value = '';
      var note = document.createElement('p');
      note.style.cssText = 'font-size:12px;color:#14532d;margin-top:8px;';
      note.textContent = 'Saved. Reload the page to see it take effect.';
      document.getElementById('nameform').appendChild(note);
    });

    renderBanner();
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D4",
    "Static page served — reads/writes localStorage entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Settings", bodyHtml }));
}
