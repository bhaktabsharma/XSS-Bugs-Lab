import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Task Manager</h3>
  <div id="task-list" style="margin-bottom:14px;"></div>
  <form id="newtask">
    <input type="text" id="taskname" placeholder="New task name" />
    <button type="submit">Add task</button>
  </form>
  <div id="task-detail" style="margin-top:16px;"></div>
  <script>
    var tasks = [
      { id: 1, title: 'Write quarterly report' },
      { id: 2, title: 'Review pull requests' }
    ];
    var nextId = 3;

    function esc(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

    function renderList() {
      var list = document.getElementById('task-list');
      list.innerHTML = tasks.map(function (t) {
        return '<div style="padding:6px 0;"><a href="#/task/' + t.id + '">' + esc(t.title) + '</a></div>';
      }).join('');
    }

    function renderDetailFromHash() {
      var match = location.hash.match(/^#\\/task\\/(.+)$/);
      var detail = document.getElementById('task-detail');
      if (!match) { detail.innerHTML = ''; return; }
      var idOrTitle = decodeURIComponent(match[1]);
      var task = tasks.find(function (t) { return String(t.id) === idOrTitle; });
      // VULNERABLE: if no task matches by id, the raw hash value itself is
      // shown as a "not found" message via innerHTML with no encoding.
      detail.innerHTML = task
        ? '<h4>' + esc(task.title) + '</h4><p style="font-size:12px;color:#8a8f98;">Task #' + task.id + '</p>'
        : '<p style="font-size:13px;color:#8a8f98;">No task found matching "' + idOrTitle + '".</p>';
    }

    document.getElementById('newtask').addEventListener('submit', function (e) {
      e.preventDefault();
      var input = document.getElementById('taskname');
      if (input.value.trim()) {
        tasks.push({ id: nextId++, title: input.value });
        input.value = '';
        renderList();
      }
    });

    window.addEventListener('hashchange', renderDetailFromHash);
    renderList();
    renderDetailFromHash();
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(req, "BB3", "Static SPA shell served — routing and rendering happen entirely client-side");
  return htmlResponse(vulnPage({ title: "Task Manager", bodyHtml }));
}
