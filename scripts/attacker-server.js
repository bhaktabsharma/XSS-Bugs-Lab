// Minimal static file server for the "attacker" origin used by the
// postMessage labs (PM1-PM3). Deliberately zero-dependency (just Node's
// built-in http/fs) so it adds no npm install weight.
//
// This exists so event.origin in the postMessage labs is a REAL, different
// origin (http://localhost:3001) rather than a same-origin simulation —
// without it, weak-origin-check bypasses (PM2) can't be genuinely
// demonstrated.

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = process.env.ATTACKER_PORT || 3001;
const ROOT = path.join(__dirname, "..", "attacker-site");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const reqUrl = new URL(req.url || "/", `http://localhost:${PORT}`);

  // A simulated "trusted partner" JSONP endpoint. Reflects the callback
  // parameter directly as executable JavaScript with no validation — used
  // by the CSP3 lab to demonstrate that a CSP-allowlisted origin is only as
  // safe as everything it's willing to serve.
  if (reqUrl.pathname === "/jsonp") {
    const callback = reqUrl.searchParams.get("callback") || "";
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(`${callback}({"status":"ok"});`);
    return;
  }

  let urlPath = decodeURIComponent(reqUrl.pathname);
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(ROOT, urlPath);

  // Basic path traversal guard.
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "content-type": "text/plain" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "content-type": MIME[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(PORT, () => {
  console.log(`[attacker-origin] serving attacker-site/ at http://localhost:${PORT}`);
});
