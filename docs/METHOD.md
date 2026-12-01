# Method

1. Keep settlement maths in `src/balances.js` with integer micro-units (1 Pi = 1,000,000).
2. The public page stores a tab in `localStorage` so the PiNet-style web path works without a backend.
3. Pi Authentication and payments are wired through `/api/me`, `/api/payments/approve`, and `/api/payments/complete`. Without a Server API Key those routes return a clearly labelled mock. With a key they call `https://api.minepi.com/v2`.
4. Mainnet payments stay off. If a faucet, stake, or console step asks for a card or personal Pi, stop.
