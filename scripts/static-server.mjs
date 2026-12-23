import { createServer } from "http";
import { readFileSync, existsSync } from "fs";
import path from "path";

const __dirname = path.resolve();
const distDir = path.join(__dirname, "dist");

const mimeTypes = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".webmanifest": "application/manifest+json",
};

const server = createServer((req, res) => {
  let urlPath = req.url === "/" ? "/index.html" : req.url;
  urlPath = urlPath.split("?")[0];
  const filePath = path.join(distDir, urlPath);

  // SPA fallback
  if (!existsSync(filePath)) {
    try {
      const content = readFileSync(path.join(distDir, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(content);
      return;
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
      return;
    }
  }

  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || "application/octet-stream";

  try {
    const content = readFileSync(filePath);
    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  } catch {
    try {
      const content = readFileSync(path.join(distDir, "index.html"));
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(content);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not found");
    }
  }
});

server.listen(4174, "0.0.0.0", () => {
  console.log("Server running on http://localhost:4174");
});
