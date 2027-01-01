const { readFileSync, existsSync, statSync, readdirSync } = require("node:fs");
const assert = require("node:assert/strict");
const {root,workers} = require("./monaco-paths.cjs");
const html=readFileSync("dist/index.html","utf8");
assert(!existsSync("dist/env-config.js"));
assert(html.includes("/env-config.js") && html.includes("/"+root+"/editor.css"));
assert(html.includes("session-screen"), "Missing session cover");
for (const file of ["editor.js","editor.css",...Object.keys(workers).map(k=>k+".worker.js")]) {
  assert(statSync("dist/"+root+"/"+file).size>0);
}
const scripts=readdirSync("dist").filter(name=>name.endsWith(".js")).map(name=>readFileSync("dist/"+name,"utf8"));
for(const marker of ["/"+root+"/editor.js","Allow PowerShell writeback","Sign out and sign in with TRMM 2FA","Quick override","/accounts/session/","dashboard_deadline","fleet-nav"]) {
  assert(scripts.some(source=>source.includes(marker)), "Missing "+marker);
}
console.log("Dashboard, session guard, mobile navigation, Overview and five editor workers verified.");
