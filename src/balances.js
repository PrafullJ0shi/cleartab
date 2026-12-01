"use strict";

/**
 * Shared-tab maths. Amounts are integer micro-units (1 Pi = 1_000_000 units)
 * so tests stay exact.
 */

const UNIT = 1_000_000;

function parseAmountPi(raw) {
  if (typeof raw === "number") {
    if (!Number.isFinite(raw) || raw < 0) throw new Error("amount must be a non-negative number");
    return Math.round(raw * UNIT);
  }
  if (typeof raw !== "string" || !/^\d+(\.\d{1,6})?$/.test(raw)) {
    throw new Error("amount must be a number with at most 6 decimal places");
  }
  const [w, f = ""] = raw.split(".");
  const frac = (f + "000000").slice(0, 6);
  return Number(w) * UNIT + Number(frac);
}

function formatAmountPi(units) {
  if (!Number.isInteger(units)) throw new Error("units must be an integer");
  const sign = units < 0 ? "-" : "";
  const abs = Math.abs(units);
  const w = Math.floor(abs / UNIT);
  const f = String(abs % UNIT).padStart(6, "0").replace(/0+$/, "");
  return sign + (f ? `${w}.${f}` : String(w));
}

function netBalances(members, expenses) {
  if (!Array.isArray(members) || members.length === 0) throw new Error("need at least one member");
  const unique = [];
  const seen = new Set();
  for (const m of members) {
    if (typeof m !== "string" || !m.trim()) throw new Error("member names must be non-empty");
    const name = m.trim();
    if (seen.has(name)) throw new Error(`duplicate member: ${name}`);
    seen.add(name);
    unique.push(name);
  }
  const nets = Object.fromEntries(unique.map((m) => [m, 0]));
  for (const exp of expenses || []) {
    if (!seen.has(exp.payer)) throw new Error(`unknown payer: ${exp.payer}`);
    const amount = Number.isInteger(exp.amount_units) ? exp.amount_units : parseAmountPi(exp.amount);
    if (!Number.isInteger(amount) || amount <= 0) throw new Error("expense amount must be positive");
    const shareWith = exp.split_with && exp.split_with.length ? exp.split_with : unique;
    for (const n of shareWith) {
      if (!seen.has(n)) throw new Error(`unknown member in split: ${n}`);
    }
    if (shareWith.length === 0) throw new Error("split_with cannot be empty");
    const each = Math.floor(amount / shareWith.length);
    let rem = amount - each * shareWith.length;
    nets[exp.payer] += amount;
    for (const n of shareWith) {
      let share = each;
      if (rem > 0) {
        share += 1;
        rem -= 1;
      }
      nets[n] -= share;
    }
  }
  return nets;
}

function settlements(nets) {
  const debtors = [];
  const creditors = [];
  for (const [name, net] of Object.entries(nets)) {
    if (net < 0) debtors.push({ name, remain: -net });
    else if (net > 0) creditors.push({ name, remain: net });
  }
  debtors.sort((a, b) => b.remain - a.remain);
  creditors.sort((a, b) => b.remain - a.remain);
  const transfers = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].remain, creditors[j].remain);
    transfers.push({ from: debtors[i].name, to: creditors[j].name, amount_units: pay, amount: formatAmountPi(pay) });
    debtors[i].remain -= pay;
    creditors[j].remain -= pay;
    if (debtors[i].remain === 0) i += 1;
    if (creditors[j].remain === 0) j += 1;
  }
  return transfers;
}

function tabSummary(tab) {
  const nets = netBalances(tab.members, tab.expenses);
  const transfers = settlements(nets);
  return {
    members: tab.members,
    nets: Object.fromEntries(Object.entries(nets).map(([k, v]) => [k, { units: v, amount: formatAmountPi(v) }])),
    transfers,
  };
}

module.exports = { UNIT, parseAmountPi, formatAmountPi, netBalances, settlements, tabSummary };
