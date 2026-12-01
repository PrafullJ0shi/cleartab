#!/usr/bin/env node
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { keyPresent } = require("../src/key");
const { verifyAccessToken, approvePayment, completePayment } = require("../src/pi");

const root = path.join(__dirname, "..", "docs");
const port = Number(process.env.PORT || 8027);
const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
};

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch (err) {
        reject(err);
      }
    });
    req.on("error", reject);
  });
}

function send(res, code, data) {
  res.writeHead(code, { "content-type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data) + "\n");
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (req.method === "GET" && url.pathname === "/api/status") {
    send(res, 200, {
      key_present: keyPresent(),
      payments: keyPresent() ? "live-sandbox-ready" : "mock-only",
      note: keyPresent()
        ? "A Server API Key is present. This server will call api.minepi.com. Do not enable mainnet."
        : "No Server API Key. Sign-in and payments stay mock.",
    });
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/me") {
    try {
      const body = await readBody(req);
      send(res, 200, await verifyAccessToken(body.accessToken || "mock"));
    } catch (err) {
      send(res, 400, { error: String(err.message || err) });
    }
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/payments/approve") {
    try {
      const body = await readBody(req);
      send(res, 200, await approvePayment(body.paymentId));
    } catch (err) {
      send(res, 400, { error: String(err.message || err) });
    }
    return;
  }
  if (req.method === "POST" && url.pathname === "/api/payments/complete") {
    try {
      const body = await readBody(req);
      send(res, 200, await completePayment(body.paymentId, body.txid));
    } catch (err) {
      send(res, 400, { error: String(err.message || err) });
    }
    return;
  }

  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const file = path.normalize(path.join(root, rel));
  if (!file.startsWith(root)) { res.writeHead(403); res.end("forbidden"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { "content-type": "text/plain" }); res.end("not found"); return; }
    res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(port, "127.0.0.1", () => process.stdout.write("cleartab on http://localhost:" + port + "\n"));
