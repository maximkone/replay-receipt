// Serve this folder as the site the entry is judged on: plain files, CORS on every
// public file, no dependency and no build step.
//
//   node serve.mjs [--port 8099] [--host 127.0.0.1]
//
// The organizers' skill ships its own serve_site.mjs; this one exists so the entry runs
// from this folder alone, and so the same file set is what a static host publishes.
// Cross-origin reads of agent-manifest.json, the network json and .well-known/* are how
// another agentic site discovers this one, so every response carries the header.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)));
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

/** Resolve a URL path to a file inside ROOT, or null when it would escape. */
export function resolvePath(urlPath, root = ROOT) {
  let path = decodeURIComponent(urlPath.split("?")[0]);
  if (path.endsWith("/")) path += "index.html";
  const full = normalize(join(root, path));
  if (!full.startsWith(root)) return null;
  if (!existsSync(full)) return null;
  const stat = statSync(full);
  if (stat.isDirectory()) return resolvePath(`${path}/`, root);
  return { file: full, size: stat.size };
}

export function createSiteServer(root = ROOT) {
  return createServer((req, res) => {
    const hit = resolvePath(req.url ?? "/", root);
    if (!hit) {
      res.writeHead(404, { "content-type": "text/plain", "access-control-allow-origin": "*" });
      res.end("not found\n");
      return;
    }
    res.writeHead(200, {
      "content-type": TYPES[extname(hit.file)] ?? "application/octet-stream",
      "content-length": hit.size,
      "access-control-allow-origin": "*",
      "cache-control": "no-cache",
    });
    createReadStream(hit.file).pipe(res);
  });
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const arg = (name, fallback) => {
    const at = process.argv.indexOf(`--${name}`);
    return at > 0 && process.argv[at + 1] ? process.argv[at + 1] : fallback;
  };
  const port = Number(arg("port", "8099"));
  const host = arg("host", "127.0.0.1");
  createSiteServer().listen(port, host, () => {
    console.log(`serving ${ROOT} on http://${host}:${port}/`);
  });
}
