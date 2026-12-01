# cleartab — design

## What it is

cleartab is a small shared-tab app for Pi Network. A group records expenses, sees who owes whom, and may settle a share with a sandbox Pi payment. Sign-in uses Pi Authentication when the app is running in Pi Browser or the official sandbox. On a ordinary web browser the same ledger works in a local demo mode, which is the PiNet-style public path.

This is the entry for Pi Next. Official submission is through the Developer Web Console, not GitHub Pages alone.

## Colour and type

- Paper `#F6F2EA`, ink `#1A1916`, muted `#5E5A52`, line `#D9D3C7`.
- One accent: `#3A2718`, with a darker companion `#C4A882` on the dark banner only.
- Display: Gabarito. Body: Atkinson Hyperlegible. IBM Plex Mono only for commands.
- No gradients, no glows, no emoji.
- The logo is a typographic mark for the name cleartab. It does not use the Pi Network trademark.

## Honesty

- Settlement maths and the ledger are unit-tested without a network.
- A live Pi sandbox payment needs a Server API Key from the Developer Web Console, stored at `/workspace/secrets/pi_server_api_key` or in `PI_SERVER_API_KEY`. If that console asks for a stake, a card, or a paid plan, stop. Do not enable mainnet payments, and do not spend personal Pi or personal funds.
- The public demo is a local ledger. It does not claim Mainnet listing, user traction, or completed sandbox payments until those exist.
