import http from "node:http";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 5173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

function safeJoin(root, reqPath) {
  const clean = decodeURIComponent(reqPath.split("?")[0] || "/");
  const normalized = path.posix.normalize(clean);
  const rel = normalized.replace(/^(\.\.(\/|\\|$))+/, "");
  return path.join(root, rel);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = req.url || "/";
    const filePath = safeJoin(__dirname, url === "/" ? "/index.html" : url);
    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME[ext] || "application/octet-stream";

    const data = await fs.readFile(filePath);

    // For Service Worker: avoid aggressive caching during local dev.
    res.setHeader("Cache-Control", ext === ".html" ? "no-cache" : "no-cache");
    res.setHeader("Content-Type", contentType);
    res.statusCode = 200;
    res.end(data);
  } catch {
    res.statusCode = 404;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("Not found");
  }
});

server.listen(PORT, "localhost", () => {
  // eslint-disable-next-line no-console
  console.log(`Server running at http://localhost:${PORT}/`);
});

