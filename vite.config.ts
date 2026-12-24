import { defineConfig, type Connect } from "vite";
import { existsSync } from "node:fs";
import tailwindcss from "@tailwindcss/vite";
const local = { host: "localhost", port: 8080, strictPort: true, cors: false };
const required = [
  "agent-manifest.json",
  "links.json",
  "site-actions.js",
  "runtime/index.js",
  "runtime/sandbox-worker.js",
  "agent-mcp.json",
  "bridge/action-bridge.html",
];
const ready = [
  "vowrivet.network.json",
  "peer/printdesk.network.json",
  "peer/index.html",
  ...required.flatMap((f) => [f, "peer/" + f]),
].every((f) => existsSync("public/" + f));
const publicFiles: Connect.NextHandleFunction = (req, res, next) => {
  const path = req.url?.split("?")[0] ?? "";
  if (path === "/__dev/recording" || path.startsWith("/__dev/")) {
    res.statusCode = 404;
    res.end();
    return;
  }
  if (
    /^\/(?:peer\/)?(?:agent-manifest\.json$|agent-mcp\.json$|links\.json$|(?:vowrivet|printdesk)\.network\.json$|(?:runtime|\.well-known)\/)/.test(
      path,
    ) &&
    !path.includes("..") &&
    !path.includes("%") &&
    !path.includes("\\")
  ) {
    if (!existsSync("dist" + path)) {
      res.statusCode = 404;
      res.end();
      return;
    }
    res.setHeader("Access-Control-Allow-Origin", "*");
  }
  next();
};
export default defineConfig({
  define: {
    "import.meta.env.VITE_AGENT_RUNTIME_READY": JSON.stringify(String(ready)),
  },
  plugins: [
    tailwindcss(),
    {
      name: "static-public-resources",
      configurePreviewServer(server) {
        server.middlewares.use(publicFiles);
      },
    },
  ],
  server: local,
  preview: { ...local, port: 4180 },
});
