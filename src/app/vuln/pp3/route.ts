import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Widget Board</h3>
  <p style="font-size:12px;color:#8a8f98;">Configure via bracket-notation query parameters, e.g. ?prefs[layout]=grid — this page uses the shared /utils.js deepMerge() helper.</p>
  <div id="widget-area"></div>
  <script src="/utils.js"></script>
  <script>
    // Safely builds a nested object from "a[b]=c" style query keys using
    // Object.fromEntries at every level (which creates properties directly,
    // bypassing the special __proto__ accessor) — so parsing itself does
    // NOT cause pollution. Whatever nested structure comes out, including a
    // genuine "__proto__" key if present, is just inert data at this point.
    function parseBracketParams() {
      var pairs = [];
      new URLSearchParams(location.search).forEach(function (value, key) {
        var parts = key.split('[').map(function (p) { return p.replace(']', ''); });
        var nested = value;
        for (var i = parts.length - 1; i > 0; i--) {
          nested = Object.fromEntries([[parts[i], nested]]);
        }
        pairs.push([parts[0], nested]);
      });
      return Object.fromEntries(pairs);
    }

    // Uses the SHARED utility from /utils.js — the same function every
    // other feature in a real version of this app would also import. THIS
    // is where the actual pollution happens: deepMerge's own traversal is
    // what reaches into the real Object.prototype.
    var userPrefs = {};
    deepMerge(userPrefs, parseBracketParams());

    // A separate widget-rendering feature, with no direct relationship to
    // the preferences code above beyond both existing on the same page.
    var widgetDefaults = {};
    if (widgetDefaults.widgetHtml) {
      document.getElementById('widget-area').innerHTML = widgetDefaults.widgetHtml;
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PP3",
    "Static page served — uses the shared /utils.js deepMerge(), which runs entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Widget Board", bodyHtml }));
}
