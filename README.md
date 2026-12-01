<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.png">
    <img alt="cleartab: a shared group tab for Pi Network" src="docs/assets/banner-light.png" width="100%">
  </picture>
</p>

<p align="center">
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-3A2718"></a>
  <img alt="Node.js 18+" src="https://img.shields.io/badge/node-18%2B-3A2718">
  <img alt="Pi Network: sandbox wiring" src="https://img.shields.io/badge/Pi%20Network-sandbox%20wiring-3A2718">
  <img alt="Tests: 3 passed" src="https://img.shields.io/badge/node%20--test-3%20passed-3A2718">
  <img alt="Mainnet payments: off" src="https://img.shields.io/badge/mainnet%20payments-off-3A2718">
</p>

# cleartab: a group expense splitter and shared tab app for Pi Network

**cleartab** is a web app for splitting shared costs in a group and settling them in Pi on
[Pi Network](https://minepi.com). Record who paid for what, see who owes whom, and settle a
share. The public page works without an account and keeps the ledger in your browser. Pi
Authentication and Pi sandbox payments are wired through a small Node.js server, with the Pi
Server API Key kept on the server, never in the page.

**Live demo:** [prafullj0shi.github.io/cleartab](https://prafullj0shi.github.io/cleartab/) ·
**Privacy policy:** [privacy.html](https://prafullj0shi.github.io/cleartab/privacy.html)

![The cleartab page: a weekend food tab for three people](docs/assets/demo.png)

## What it does

- Records expenses with a payer and the people sharing them; splits equally in integer
  micro-units (1 Pi = 1,000,000), with any remainder going to earlier members.
- Shows each member's net balance and a settle-up list of transfers.
- Signs in with Pi Authentication and settles a share with a Pi sandbox payment when the app is
  opened in Pi Browser with a server key set. Otherwise both are clearly labelled mock.

## Why it matters

Shared trips and meals end with a messy "who owes what". A tab that settles in the same app the
group already uses for payments removes the spreadsheet and the bank details.

## Status

Version 0.1.0. What is true today ([full results](docs/RESULTS.md)):

- `npm test` reports **3 passed, 0 failed**: amount parsing, equal splits with remainders, and
  settlement transfers that never invent a payer.
- The public demo is a local ledger with a mock Pi sign-in. **No sandbox payment has been
  recorded**, and the app is not yet registered in the Pi Developer Portal or listed on Mainnet.

## Quick start (Windows)

You need [Node.js 18+](https://nodejs.org) and [Git](https://git-scm.com). In PowerShell:

```powershell
git clone https://github.com/PrafullJ0shi/cleartab
cd cleartab
npm start
```

Open http://localhost:8027. The page loads a sample weekend-food tab (Asha, Bala and Chen). The
same commands work on macOS and Linux.

## Usage

1. Add members, then add an expense with the amount, who paid and who shares it.
2. Read the balances and the settle-up list.
3. In Pi Browser with a server key set, sign in with Pi and settle a share as a sandbox payment.

For the Pi sandbox, create the app in the Pi Developer Portal, set its development URL and keep
the Server API Key in the environment:

```powershell
$env:PI_SERVER_API_KEY = "your-server-key"
npm start
```

Then open the official sandbox at https://sandbox.minepi.com. The page calls
`Pi.init({ version: "2.0", sandbox: true })`. Full steps: [docs/KEY.md](docs/KEY.md).

## How it works

```mermaid
flowchart LR
  P["Page (Pi Browser)"] -->|"expenses"| B["balances.js<br/>net balances + transfers"]
  P -->|"Pi.authenticate"| S["serve.js<br/>/api/me"]
  P -->|"Pi.createPayment"| S2["serve.js<br/>/api/payments/approve, /complete"]
  S --> A["api.minepi.com/v2<br/>(Server API Key)"]
  S2 --> A
```

Without a server key the `/api` routes return a labelled mock. The same `balances.js` runs in
the page and in the tests. Details: [docs/METHOD.md](docs/METHOD.md).

## Tests

```powershell
npm test
```

Result on 1 December 2026: 3 passed, 0 failed.

## Project structure

```text
src/balances.js    splitting and settlement maths
src/pi.js          Pi Platform API calls (approve, complete, me)
src/key.js         server key loading
scripts/serve.js   static page and /api routes
docs/index.html    the app (app.js, balances.js, style.css)
docs/privacy.html  privacy policy
tests/             Node test runner suite
```

## Documentation

[Method](docs/METHOD.md) · [Results](docs/RESULTS.md) · [Roadmap](docs/ROADMAP.md) ·
[Key setup](docs/KEY.md) · [Changelog](CHANGELOG.md) · [Design notes](DESIGN.md)

## Roadmap

- Register the app in the Pi Developer Portal, set the development URL, and record a sandbox
  sign-in and one sandbox settlement.
- Shared tabs across devices, with a small server store.
- Uneven splits (by share or by amount).

## Limits

- Sign-in and payments are mock on the public page; nothing has been paid in the Pi sandbox yet.
- The ledger lives in one browser's local storage, so a tab is not shared between phones yet.
- Settlement uses a greedy match of the largest debtor with the largest creditor. It needs at
  most one fewer transfer than there are people, but it is not always the minimum.
- Mainnet payments are off.

## Credits

Fonts: Gabarito and Atkinson Hyperlegible (SIL Open Font License). The typographic logo does not
use the Pi Network trademark. This project was built with AI-assisted coding. Every figure in
this README comes from a script in this repository and can be re-run.

## Licence

MIT. See [LICENSE](LICENSE).
