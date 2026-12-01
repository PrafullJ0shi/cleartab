# Where a Pi Server API Key goes

cleartab's public page and its tests run without a key. A live sandbox payment needs a Server API Key from the Pi Developer Web Console.

1. Create a Pi account and open Pi Browser. Register for Pi Next under the Hackathon tab in the Developer Web Console (https://develop.pinet.com in Pi Browser, or follow the official console instructions).
2. Create the app **cleartab**, set a development URL, and copy the Server API Key. If the console asks you to stake Pi, pay a fee, or enter a card, stop. Do not turn on mainnet payments.
3. Put the key in **one** of these places, never in git and never in the frontend:
   - `/workspace/secrets/pi_server_api_key` — mode 600, one line, no quotes
   - or the environment variable `PI_SERVER_API_KEY`
4. Run `node scripts/serve.js` and use the official sandbox at https://sandbox.minepi.com after the development URL is set.

The server never prints the key. Frontend code only ever sends an access token from `Pi.authenticate` to `/api/me`.
