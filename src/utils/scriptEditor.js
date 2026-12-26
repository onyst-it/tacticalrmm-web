import * as monaco from "monaco-editor";

const workers = {
  json: "json",
  css: "css",
  scss: "css",
  less: "css",
  html: "html",
  handlebars: "html",
  razor: "html",
  typescript: "js",
  javascript: "js",
};

self.MonacoEnvironment = {
  getWorker(_id, label) {
    const worker = Object.hasOwn(workers, label) ? workers[label] : "editor";
    return new Worker(
      "/" + process.env.EDITOR_ROOT + "/" + worker + ".worker.js",
    );
  },
};

export default monaco;
