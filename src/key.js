"use strict";

const fs = require("node:fs");
const KEY_FILE = "/workspace/secrets/pi_server_api_key";

function loadPiKey() {
  const env = (process.env.PI_SERVER_API_KEY || process.env.PI_API_KEY || "").trim();
  if (env) return env;
  if (fs.existsSync(KEY_FILE)) {
    const line = fs.readFileSync(KEY_FILE, "utf8").trim().split(/\r?\n/)[0].trim();
    return line || null;
  }
  return null;
}

function keyPresent() {
  return Boolean(loadPiKey());
}

module.exports = { loadPiKey, keyPresent, KEY_FILE };
