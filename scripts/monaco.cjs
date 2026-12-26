// Separate, sequential builds keep peak memory down. Use only the locked local packages.
const esbuild = require("esbuild");
const { mkdirSync, statSync } = require("node:fs");
const { root, workers } = require("./monaco-paths.cjs");
const out = "public/" + root;
mkdirSync(out, { recursive: true });
const build = (entry, file, format) =>
  esbuild.buildSync({
    entryPoints: ["node_modules/monaco-editor/esm/vs/" + entry + ".js"],
    bundle: true,
    format,
    minify: true,
    loader: { ".ttf": "file" },
    outfile: out + "/" + file + ".js",
  });
build("editor/editor.main", "editor", "esm");
for (const [file, entry] of Object.entries(workers))
  build(entry + ".worker", file + ".worker", "iife");
if (!statSync(out + "/editor.css").size) throw Error("Missing editor styles");
