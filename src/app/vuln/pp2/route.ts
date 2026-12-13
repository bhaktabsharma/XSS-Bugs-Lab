import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Dashboard</h3>
  <div id="notification-banner"></div>

  <section style="margin-top:16px;">
    <h4 style="font-size:14px;margin-bottom:6px;">Theme Customizer</h4>
    <p style="font-size:12px;color:#8a8f98;">Configure via bracket-notation query parameters, e.g. ?theme[color]=blue</p>
  </section>

  <script>
    // --- Feature 1: Theme Customizer (the pollution point) ---
    function deepMerge(target, source) {
      for (var key in source) {
        if (typeof source[key] === 'object' && source[key] !== null) {
          if (typeof target[key] !== 'object' || target[key] === null) target[key] = {};
          deepMerge(target[key], source[key]);
        } else {
          target[key] = source[key];
        }
      }
      return target;
    }

    function parseBracketParams() {
      var result = {};
      new URLSearchParams(location.search).forEach(function (value, key) {
        var parts = key.split('[').map(function (p) { return p.replace(']', ''); });
        var cursor = result;
        for (var i = 0; i < parts.length - 1; i++) {
          if (typeof cursor[parts[i]] !== 'object' || cursor[parts[i]] === null) cursor[parts[i]] = {};
          cursor = cursor[parts[i]];
        }
        cursor[parts[parts.length - 1]] = value;
      });
      return result;
    }

    var themeSettings = {};
    deepMerge(themeSettings, parseBracketParams());
    // (themeSettings would normally be applied to CSS custom properties here)

    // --- Feature 2: Notification Banner (the unrelated gadget) ---
    // Written independently of the theme customizer above — this developer
    // has no idea that object literal below can end up with properties it
    // never explicitly set.
    var notificationOptions = {};
    if (notificationOptions.bannerHtml) {
      document.getElementById('notification-banner').innerHTML = notificationOptions.bannerHtml;
    }
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "PP2",
    "Static page served — theme customizer (pollution) and notification banner (gadget) both run entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Dashboard", bodyHtml }));
}
