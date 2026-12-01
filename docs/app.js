"use strict";

const SAMPLE = {
  name: "Weekend food",
  members: ["Asha", "Bala", "Chen"],
  expenses: [
    { payer: "Asha", amount: "3", note: "Groceries" },
    { payer: "Bala", amount: "1.5", note: "Bread and fruit", split_with: ["Asha", "Bala"] },
  ],
};

const math = window.ClearTabMath;
const storeKey = "cleartab:v1";

function loadTab() {
  const raw = localStorage.getItem(storeKey);
  if (!raw) return { ...SAMPLE, expenses: SAMPLE.expenses.map((e) => ({ ...e })) };
  try {
    return JSON.parse(raw);
  } catch {
    return { ...SAMPLE, expenses: SAMPLE.expenses.map((e) => ({ ...e })) };
  }
}

function saveTab(tab) {
  localStorage.setItem(storeKey, JSON.stringify(tab));
}

const state = {
  tab: loadTab(),
  user: null,
  lastSettlement: null,
};

function $(id) { return document.getElementById(id); }

function render() {
  $("tab-name").value = state.tab.name || "";
  $("members").innerHTML = "";
  state.tab.members.forEach((name, idx) => {
    const li = document.createElement("li");
    li.textContent = name;
    const rm = document.createElement("button");
    rm.type = "button";
    rm.textContent = "Remove";
    rm.style.marginLeft = "0.6rem";
    rm.addEventListener("click", () => {
      state.tab.members = state.tab.members.filter((_, i) => i !== idx);
      state.tab.expenses = state.tab.expenses.filter((e) => e.payer !== name);
      saveTab(state.tab);
      render();
    });
    li.append(rm);
    $("members").append(li);
  });

  const payer = $("payer");
  payer.innerHTML = "";
  for (const name of state.tab.members) {
    const opt = document.createElement("option");
    opt.value = name;
    opt.textContent = name;
    payer.append(opt);
  }

  $("expenses").innerHTML = "";
  state.tab.expenses.forEach((exp, idx) => {
    const li = document.createElement("li");
    const split = exp.split_with ? ` (split: ${exp.split_with.join(", ")})` : "";
    li.textContent = `${exp.payer} paid ${exp.amount} Pi${exp.note ? " — " + exp.note : ""}${split}`;
    const rm = document.createElement("button");
    rm.type = "button";
    rm.textContent = "Remove";
    rm.style.marginLeft = "0.6rem";
    rm.addEventListener("click", () => {
      state.tab.expenses.splice(idx, 1);
      saveTab(state.tab);
      render();
    });
    li.append(rm);
    $("expenses").append(li);
  });

  const box = $("summary");
  box.innerHTML = "";
  try {
    const summary = math.tabSummary(state.tab);
    const table = document.createElement("table");
    table.innerHTML = "<thead><tr><th>Member</th><th>Net (Pi)</th></tr></thead>";
    const tb = document.createElement("tbody");
    for (const [name, net] of Object.entries(summary.nets)) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td>${name}</td><td class="pos">${net.amount}</td>`;
      tb.append(tr);
    }
    table.append(tb);
    box.append(table);
    const list = document.createElement("ul");
    list.className = "list";
    if (summary.transfers.length === 0) {
      const li = document.createElement("li");
      li.textContent = "The tab is settled.";
      list.append(li);
    } else {
      for (const t of summary.transfers) {
        const li = document.createElement("li");
        li.textContent = `${t.from} pays ${t.to} ${t.amount} Pi`;
        list.append(li);
      }
    }
    box.append(list);
    $("settle").disabled = !state.user || summary.transfers.length === 0;
    state.summary = summary;
  } catch (err) {
    box.textContent = String(err.message || err);
    $("settle").disabled = true;
  }

  $("auth-status").textContent = state.user
    ? `Signed in as ${state.user.username} (${state.user.source}).`
    : "Not signed in. On this page, sign-in is a local demo identity, not a live Pi session.";
}

$("tab-name").addEventListener("change", () => {
  state.tab.name = $("tab-name").value.trim() || "Untitled tab";
  saveTab(state.tab);
});

$("add-member").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = new FormData(event.target).get("member").toString().trim();
  if (!name) return;
  if (state.tab.members.includes(name)) return;
  state.tab.members.push(name);
  event.target.reset();
  saveTab(state.tab);
  render();
});

$("add-expense").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  const payer = data.get("payer").toString();
  const amount = data.get("amount").toString().trim();
  const note = data.get("note").toString().trim();
  try {
    math.parseAmountPi(amount);
  } catch (err) {
    $("summary").textContent = String(err.message || err);
    return;
  }
  const exp = { payer, amount };
  if (note) exp.note = note;
  state.tab.expenses.push(exp);
  event.target.reset();
  saveTab(state.tab);
  render();
});

$("sign-in").addEventListener("click", async () => {
  if (window.Pi && typeof window.Pi.authenticate === "function") {
    try {
      const result = await window.Pi.authenticate(["username", "payments"], () => {});
      const res = await fetch("/api/me", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ accessToken: result.accessToken }),
      });
      const body = await res.json();
      state.user = { username: body.username || result.user.username, source: body.source || "pi-sdk" };
    } catch (err) {
      $("settle-status").textContent = String(err.message || err);
      return;
    }
  } else {
    state.user = { username: "demo-user", source: "local-demo" };
  }
  render();
});

$("settle").addEventListener("click", async () => {
  const first = state.summary && state.summary.transfers[0];
  if (!first || !state.user) return;
  const memo = `cleartab settle ${first.from} to ${first.to}`;
  if (window.Pi && typeof window.Pi.createPayment === "function") {
    window.Pi.createPayment(
      { amount: Number(first.amount), memo, metadata: { from: first.from, to: first.to } },
      {
        onReadyForServerApproval: async (paymentId) => {
          await fetch("/api/payments/approve", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ paymentId }),
          });
        },
        onReadyForServerCompletion: async (paymentId, txid) => {
          const res = await fetch("/api/payments/complete", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ paymentId, txid }),
          });
          const body = await res.json();
          $("settle-status").textContent = body.completed
            ? `Sandbox settlement recorded for ${first.amount} Pi (${body.source}).`
            : JSON.stringify(body);
        },
        onCancel: () => { $("settle-status").textContent = "Payment cancelled."; },
        onError: (error) => { $("settle-status").textContent = String(error && error.message || error); },
      }
    );
    return;
  }
  state.lastSettlement = { ...first, source: "mock", at: new Date().toISOString() };
  $("settle-status").textContent = `Mock settlement recorded: ${first.from} pays ${first.to} ${first.amount} Pi. This is not a Pi blockchain payment.`;
});

// Official Pi SDK, only inside Pi Browser or the official sandbox.
// The public GitHub Pages path stays a local ledger and does not load the SDK.
(function loadPiSdk() {
  if (window.Pi) return;
  const host = String(location.hostname || "");
  const inSandbox = host === "sandbox.minepi.com" || host.endsWith(".pinet.com") || host === "develop.pinet.com";
  const inPiBrowser = /PiBrowser/i.test(navigator.userAgent || "");
  if (!inSandbox && !inPiBrowser) return;
  const s = document.createElement("script");
  s.src = "https://sdk.minepi.com/pi-sdk.js";
  s.onload = async () => {
    try {
      if (window.Pi && window.Pi.init) await window.Pi.init({ version: "2.0", sandbox: true });
    } catch {
      // Stay on the demo path if init is refused.
    }
  };
  document.head.append(s);
})();

render();
