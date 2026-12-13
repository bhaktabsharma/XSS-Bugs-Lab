import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">My Workspace</h3>
  <div id="tabbar" style="display:flex;gap:8px;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:12px;flex-wrap:wrap;"></div>
  <div id="tabcontent" style="font-size:14px;color:#333;">Select a tab.</div>
  <form id="newtab" style="margin-top:16px;">
    <label style="font-size:13px;color:#555;">New tab name</label>
    <input type="text" id="tabname" placeholder="e.g. Sprint Notes" />
    <button type="submit">Add tab</button>
  </form>
  <script>
    // Client-side-only state — nothing here ever touches the server.
    var tabs = [{ id: 0, name: 'Overview' }, { id: 1, name: 'Tasks' }];
    var nextId = 2;

    function renderTabs() {
      var bar = document.getElementById('tabbar');
      // VULNERABLE: tab names come from client-side state (typed by the
      // user) and are inserted into the tab bar via innerHTML.
      bar.innerHTML = tabs.map(function (t) {
        return '<button data-tab="' + t.id + '" style="padding:6px 12px;border:1px solid #d6d9de;border-radius:6px;background:#fff;">' + t.name + '</button>';
      }).join('');

      Array.prototype.forEach.call(bar.querySelectorAll('button'), function (btn) {
        btn.addEventListener('click', function () {
          document.getElementById('tabcontent').textContent = 'Viewing: ' + btn.getAttribute('data-tab');
        });
      });
    }

    document.getElementById('newtab').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('tabname');
      if (input.value.trim()) {
        tabs.push({ id: nextId++, name: input.value });
        input.value = '';
        renderTabs();
      }
    });

    renderTabs();
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D3",
    "Static page served — tabs live entirely in client-side JS state, never sent to the server"
  );
  return htmlResponse(vulnPage({ title: "My Workspace", bodyHtml }));
}
