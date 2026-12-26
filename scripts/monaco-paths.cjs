const { createHash } = require("node:crypto");
const { readFileSync } = require("node:fs");
const hash = createHash("sha256");
for (const path of [
  "../package-lock.json",
  "./monaco.cjs",
  "./monaco-paths.cjs",
]) {
  hash.update(
    readFileSync(require.resolve(path), "utf8").replaceAll("\r\n", "\n"),
  );
}
module.exports = {
  root: "onyst-editor-" + hash.digest("hex").slice(0, 16),
  workers: {
    editor: "editor/editor",
    css: "language/css/css",
    html: "language/html/html",
    json: "language/json/json",
    js: "language/typescript/ts",
  },
};
