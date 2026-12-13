import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Settings</h3>
  <p style="font-size:12px;color:#8a8f98;">Configure this page using bracket-notation query parameters, e.g. ?settings[theme]=dark</p>
  <div id="debug-area"></div>
  <script>
    // VULNERABLE: recursively sets a nested path with no check for special
    // property names along the way.
    function setNestedProperty(obj, pathParts, value) {
      var current = obj;
      for (var i = 0; i < pathParts.length - 1; i++) {
        var key = pathParts[i];
        if (typeof current[key] !== 'object' || current[key] === null) current[key] = {};
        current = current[key];
      }
      current[pathParts[pathParts.length - 1]] = value;
    }

    function parseBracketParam(key) {
      // "settings[theme]" -> ["settings", "theme"]; "__proto__[debugHtml]" -> ["__proto__", "debugHtml"]
      return key.split('[').map(function (p) { return p.replace(']', ''); });
    }

    var params = new URLSearchParams(location.search);
    var appSettings = {};
    params.forEach(function (value, key) {
      setNestedProperty(appSettings, parseBracketParam(key), value);
    });

    // Somewhere else in the same code path: an object with NO explicit
    // debugHtml property of its own is checked for one.
    var pageState = {};
    if (pageState.debugHtml) {
      document.getElementById('debug-area').innerHTML = pageState.debugHtml;
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PP1",
    "Static page served — query-string parsing and the debugHtml gadget both run entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Settings", bodyHtml }));
}
