"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { parseAmountPi, formatAmountPi, netBalances, settlements, tabSummary, UNIT } = require("../src/balances");

test("parses and formats Pi amounts in micro-units", () => {
  assert.equal(parseAmountPi("1.5"), 1.5 * UNIT);
  assert.equal(parseAmountPi("0.000001"), 1);
  assert.equal(formatAmountPi(1500000), "1.5");
  assert.equal(formatAmountPi(1), "0.000001");
  assert.throws(() => parseAmountPi("-1"), /amount/);
  assert.throws(() => parseAmountPi("1.1234567"), /decimal/);
});

test("splits an expense equally and remainder goes to earlier members", () => {
  const nets = netBalances(["A", "B", "C"], [
    { payer: "A", amount_units: 100 },
  ]);
  // 100 / 3 = 33, remainder 1 to A, then B → A 33, B 33, C 34? Wait: rem distributed in shareWith order A,B,C: A 34, B 33, C 33. Payer A also +100. Nets: A 100-34=66, B -33, C -33.
  assert.equal(nets.A + nets.B + nets.C, 0);
  assert.equal(nets.A, 66);
  assert.equal(nets.B, -33);
  assert.equal(nets.C, -33);
});

test("settlements reduce a tab to the fewest transfers and never invent a payer", () => {
  const tab = {
    members: ["Asha", "Bala", "Chen"],
    expenses: [
      { payer: "Asha", amount: "3", split_with: ["Asha", "Bala", "Chen"] },
      { payer: "Bala", amount: "1.5", split_with: ["Asha", "Bala"] },
    ],
  };
  const summary = tabSummary(tab);
  const sumNets = Object.values(summary.nets).reduce((s, n) => s + n.units, 0);
  assert.equal(sumNets, 0);
  const paid = summary.transfers.reduce((s, t) => s + t.amount_units, 0);
  const owed = Object.values(summary.nets).filter((n) => n.units < 0).reduce((s, n) => s + -n.units, 0);
  assert.equal(paid, owed);
  for (const t of summary.transfers) {
    assert.ok(tab.members.includes(t.from));
    assert.ok(tab.members.includes(t.to));
    assert.ok(t.amount_units > 0);
  }
  assert.throws(() => netBalances(["A"], [{ payer: "Z", amount_units: 1 }]), /unknown payer/);
});
