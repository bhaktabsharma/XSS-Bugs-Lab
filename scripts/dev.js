// Runs the main app and the small attacker-origin static server together,
// so `npm run dev` still boots the whole lab with one command and the main
// app still runs on port 3000 exactly as before.

const { spawn } = require("node:child_process");
const path = require("node:path");

function run(command, args, name) {
  const child = spawn(command, args, {
    stdio: "inherit",
    shell: process.platform === "win32",
    cwd: path.join(__dirname, ".."),
  });
  child.on("exit", (code) => {
    console.log(`[${name}] exited with code ${code}`);
  });
  return child;
}

const nextDev = run("npx", ["next", "dev"], "next");
const attackerServer = run("node", ["scripts/attacker-server.js"], "attacker-origin");

function shutdown() {
  nextDev.kill();
  attackerServer.kill();
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
