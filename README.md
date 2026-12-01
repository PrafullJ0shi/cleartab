# cleartab

A shared tab for a group on [Pi Network](https://minepi.com/pi-next/). Record expenses, see who owes whom, and settle a share. On the public page the ledger stays in the browser. Pi Authentication and sandbox payments are wired for Pi Browser and the official sandbox, behind a Server API Key that is never placed in the frontend.

This is the entry for [Pi Next](https://minepi.com/pi-next/). Official submission is through the Developer Web Console, not this repository alone.

![cleartab](docs/assets/banner-light.png)

**Demo (PiNet-style web path):** https://prafullj0shi.github.io/cleartab/
**Privacy policy:** https://prafullj0shi.github.io/cleartab/privacy.html

## How to run

```bash
npm test
npm start   # http://localhost:8027
```

`npm test` reports 3 passed, 0 failed.

The public demo loads a sample weekend-food tab (Asha, Bala, Chen) in local storage. Sign-in and settlement on that page are labelled mock unless the official Pi SDK and a Server API Key are present.

## Live sandbox (optional, key-gated)

1. Create a Pi account, open Pi Browser, and register for Pi Next under the Hackathon tab in the Developer Web Console.
2. Create the app **cleartab**, set a development URL, and store the Server API Key at `/workspace/secrets/pi_server_api_key` or in `PI_SERVER_API_KEY`. See [docs/KEY.md](docs/KEY.md).
3. Open the official sandbox (https://sandbox.minepi.com) after that URL is set. Use `Pi.init({ version: "2.0", sandbox: true })`, already in `docs/app.js`.

If the console asks for a stake, a card, a deposit, or mainnet Pi, stop. This project will not enable mainnet payments or spend personal funds.

## Submission gap

The app is not yet registered in the Developer Web Console, and it is not listed on Mainnet. Official rules also require a demo video of 3 minutes or less, posted publicly, that shows what the app is, a walkthrough, who it is for, the problem it addresses, and how Pi is part of the experience. That video is recorded from this demo; live Pi Sign-in still needs the console step above.

This project was built with AI-assisted coding. Every figure in this README comes from a script in the repository and can be re-run. The typographic logo does not use the Pi Network trademark.

## Licence

MIT. See [LICENSE](LICENSE).
