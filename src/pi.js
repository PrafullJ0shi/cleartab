"use strict";

/**
 * Pi Platform helpers. Live calls use the official API at https://api.minepi.com/v2
 * with a Server API Key. Never put the key in the frontend.
 */

const { loadPiKey, keyPresent } = require("./key");

const API_BASE = process.env.PI_API_BASE || "https://api.minepi.com/v2";

async function verifyAccessToken(accessToken) {
  if (!accessToken) throw new Error("access token is required");
  if (!keyPresent()) {
    return { source: "mock", uid: "mock-uid", username: "demo-user" };
  }
  const res = await fetch(`${API_BASE}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Pi /me failed");
  const body = await res.json();
  return { source: "live", uid: body.uid, username: body.username };
}

async function approvePayment(paymentId) {
  const key = loadPiKey();
  if (!key) return { source: "mock", paymentId, approved: true };
  const res = await fetch(`${API_BASE}/payments/${encodeURIComponent(paymentId)}/approve`, {
    method: "POST",
    headers: { Authorization: `Key ${key}` },
  });
  if (!res.ok) throw new Error("Pi approve failed");
  return { source: "live", paymentId, approved: true };
}

async function completePayment(paymentId, txid) {
  const key = loadPiKey();
  if (!key) return { source: "mock", paymentId, txid: txid || "mock-txid", completed: true };
  const res = await fetch(`${API_BASE}/payments/${encodeURIComponent(paymentId)}/complete`, {
    method: "POST",
    headers: { Authorization: `Key ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ txid }),
  });
  if (!res.ok) throw new Error("Pi complete failed");
  return { source: "live", paymentId, txid, completed: true };
}

module.exports = { verifyAccessToken, approvePayment, completePayment, API_BASE };
