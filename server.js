const fs = require("fs");
const http = require("http");
const path = require("path");
const { handleEstimate } = require("./lib/estimate");

const root = __dirname;
const publicDir = fs.existsSync(path.join(root, "public", "index.html"))
  ? path.join(root, "public")
  : root;
const port = Number(process.env.PORT || 4173);
const host = process.env.HOST || "0.0.0.0";

const routes = {
  "/": "index.html",
  "/services": "services/index.html",
  "/about": "about/index.html",
  "/service-area": "service-area/index.html",
  "/faq": "faq/index.html",
  "/estimate": "estimate/index.html",
};

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, headers);
  res.end(body);
}

function safeFile(urlPath) {
  const decoded = decodeURIComponent(urlPath.split("?")[0]);
  const relative = decoded.replace(/^\/+/, "");
  const resolved = path.resolve(publicDir, relative);
  if (resolved !== publicDir && !resolved.startsWith(publicDir + path.sep)) {
    return null;
  }
  return resolved;
}

function serveFile(res, filePath, status = 200) {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      const notFound = path.join(publicDir, "404.html");
      if (status === 200 && fs.existsSync(notFound)) {
        serveFile(res, notFound, 404);
        return;
      }
      send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
      return;
    }
    const type = types[path.extname(filePath).toLowerCase()] || "application/octet-stream";
    send(res, status, data, { "Content-Type": type });
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);

  if (url.pathname === "/api/estimate") {
    try {
      const result = await handleEstimate(req);
      send(res, result.status, JSON.stringify(result.body), {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      });
    } catch {
      send(res, 500, JSON.stringify({ ok: false, error: "The estimate request could not be processed." }), {
        "Content-Type": "application/json; charset=utf-8",
      });
    }
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, "Method not allowed", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  const routeFile = routes[url.pathname.replace(/\/+$/, "") || "/"] || routes[url.pathname];
  if (routeFile) {
    const candidate = path.join(publicDir, routeFile);
    if (fs.existsSync(candidate)) {
      serveFile(res, candidate);
      return;
    }
    serveFile(res, path.join(publicDir, "index.html"));
    return;
  }

  const filePath = safeFile(url.pathname);
  if (!filePath) {
    send(res, 400, "Bad request", { "Content-Type": "text/plain; charset=utf-8" });
    return;
  }

  fs.stat(filePath, (error, stats) => {
    if (!error && stats.isFile()) {
      serveFile(res, filePath);
      return;
    }
    if (!error && stats.isDirectory()) {
      const indexFile = path.join(filePath, "index.html");
      if (fs.existsSync(indexFile)) {
        serveFile(res, indexFile);
        return;
      }
    }
    const directoryIndex = path.join(filePath, "index.html");
    if (fs.existsSync(directoryIndex)) {
      serveFile(res, directoryIndex);
      return;
    }
    const notFound = path.join(publicDir, "404.html");
    if (fs.existsSync(notFound)) {
      serveFile(res, notFound, 404);
      return;
    }
    send(res, 404, "Not found", { "Content-Type": "text/plain; charset=utf-8" });
  });
});

server.listen(port, host, () => {
  console.log(`Croatan Land Services listening on http://127.0.0.1:${port}`);
});
