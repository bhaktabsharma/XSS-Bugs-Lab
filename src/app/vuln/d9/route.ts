import { NextRequest } from "next/server";
import { vulnPage, htmlResponse } from "@/lib/vuln-template";
import { logVulnRequest } from "@/lib/log-request";

const bodyHtml = `
  <h3 style="margin-top:0;font-size:16px;">Search Sample Text</h3>
  <input type="text" id="q" placeholder="Search term..." />
  <button id="searchBtn" style="margin-left:6px;">Highlight</button>
  <div id="results" style="margin-top:14px;font-size:14px;line-height:1.6;">
    The quick brown fox jumps over the lazy dog. Cross-site scripting happens when untrusted data is rendered without encoding.
  </div>
  <script>
    var sampleText = 'The quick brown fox jumps over the lazy dog. Cross-site scripting happens when untrusted data is rendered without encoding.';

    function highlight(text, term) {
      if (!term) return text;
      // "Processing" step: wraps matches in <mark> tags. This transform
      // does NOT encode the term or the surrounding text — it just does a
      // plain string replace.
      return text.split(term).join('<mark>' + term + '</mark>');
    }

    document.getElementById('searchBtn').addEventListener('click', function () {
      var term = document.getElementById('q').value;
      var highlighted = highlight(sampleText, term);
      // VULNERABLE: the search term is always echoed in the heading (even
      // if it doesn't match anything in the sample text) AND the
      // highlighted result is inserted — both via innerHTML, both
      // unescaped.
      document.getElementById('results').innerHTML =
        '<p style="font-size:12px;color:#8a8f98;">Results for: ' + term + '</p>' + highlighted;
    });
  </script>
`;

export async function GET(req: NextRequest) {
  await logVulnRequest(
    req,
    "D9",
    "Static page served — search highlighting and rendering happen entirely client-side"
  );
  return htmlResponse(vulnPage({ title: "Sample Text Search", bodyHtml }));
}
