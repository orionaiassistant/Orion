# Orion on Cloudflare

One Cloudflare Worker serves everything: the website, the app's API, the admin API, the Claude/ChatGPT connector, and a background job every 5 minutes. Data lives in D1 (Cloudflare's SQLite database). Orion thinks with its own models on Workers AI, so nobody needs a Claude or ChatGPT account and nobody has to bring an API key.

No Render, Railway or Neon is needed.

## What it costs

| Piece | Free allowance | After that |
|---|---|---|
| Workers (site + API) | 100,000 requests/day | Workers Paid plan ($5/month to Cloudflare), includes 10M requests |
| D1 database | 5 GB, 5M reads/day | Included in Workers Paid up to generous limits |
| Workers AI (Orion's brain) | Daily free allowance | Pay per use (Llama 4 Scout is about $0.27 per million input tokens) |
| Vectorize, R2 (optional) | Free tiers | Pay per use |

Prices change. Check developers.cloudflare.com before you launch.

## Deploy (about 15 minutes)

You need Node.js 20 or newer and a free Cloudflare account.

```sh
npm install
npx wrangler login
npx wrangler d1 create orion            # copy the database_id it prints into wrangler.jsonc
npm run db:migrate                      # creates the tables (0001 to 0005)
npx wrangler secret put SESSION_SALT    # any long random string, at least 24 characters
npx wrangler secret put ENCRYPTION_KEY  # 64 hex characters (openssl rand -hex 32); lets people connect their own AI keys safely
npm run deploy
```

Wrangler prints your address, for example `https://orion.your-name.workers.dev`. Put that in `APP_URL` in `wrangler.jsonc` and deploy again.

Create your admin account (the password is hashed on your computer and never stored in plain text):

```sh
npm run admin -- you@example.com
# then run the wrangler d1 execute command it prints
```

The website is in `public/`. When it is served from the same address as the API, leave `window.ORION_API` empty in `public/index.html`. The site finds the server by itself and switches from preview mode to online mode.

## Orion's brain

| Choice | Needs | When it is used |
|---|---|---|
| **Orion** (default) | The `AI` binding (already in `wrangler.jsonc`) | Always, unless the person picks another one |
| Claude, OpenAI, Gemini (each person's own key) | `ENCRYPTION_KEY` secret (64 hex characters), so keys can be stored encrypted | Only when that person connects a key in Settings → Connected Intelligence and picks Orion Enhanced or Custom |
| Operator backup models (optional) | `ANTHROPIC_API_KEY` / `OPENAI_API_KEY`, set as default/backup in the admin dashboard | Only if Orion's own models fail |
| None at all | Nothing | If no model can be reached, the app's on-device engine answers. Orion still works. |

How a model gets picked (`src/ai.js`, `src/providers.js`):

- **Orion only** (default for everyone): Orion's Workers AI models, then the operator's backup chain. Nothing goes to a person's connected providers.
- **Orion Enhanced**: quick messages stay with Orion; bigger asks (writing, planning, research, long text) go to the connected provider best suited for them, with Orion as the fallback.
- **Custom**: the person's allowed providers, their first choice first, then Orion. Optional "second opinion" has a different model check the answer.

Keys are tested with a real request before they are saved (a key with no credit is not saved), stored AES-GCM encrypted, never returned to the browser, and scrubbed from logs. Memories go to an outside provider only if the person turns on "Share my memories with providers". Identity, memory, history and tools stay in Orion's database, so they are the same whichever model answers.

Optional: create an AI Gateway in the Cloudflare dashboard and set `AI_GATEWAY_ID` and `CF_ACCOUNT_ID`. Model calls then go through the gateway, which gives you logs, caching and spending limits.

## Memory and learning

What Orion does:

- **Memories.** Facts, preferences, projects and corrections, stored per person and optionally per agent. People can read, correct, pin, export and delete them.
- **Retrieval.** For each request Orion looks up the memories and library notes that matter and gives them to the model. It uses keywords by default, and semantic search when Vectorize is set up.
- **Workflow learning.** A finished mission's plan is saved as a workflow. A similar goal later reuses it. Failures and thumbs-down ratings retire it.
- **Feedback.** A thumbs-down with a note becomes a correction that Orion sees every time.

What Orion does not do: retrain or fine-tune a model. The app and the export file both say so.

People can turn learning off. Orion then saves nothing new.

Optional add-ons. Uncomment their blocks in `wrangler.jsonc` after creating them:

```sh
npx wrangler vectorize create orion-memory --dimensions=768 --metric=cosine   # semantic memory search
npx wrangler r2 bucket create orion-files                                     # file uploads for the library
```

## Everything that needs a credential or a service

| Feature | What to set | Without it |
|---|---|---|
| Accounts (required) | `SESSION_SALT` | Won't start |
| Orion's brain | `AI` binding | On-device engine only |
| Claude / ChatGPT (optional) | `ANTHROPIC_API_KEY` / `OPENAI_API_KEY` | Not offered |
| Sign-in links by email | `RESEND_API_KEY` and a verified sender domain | Orion works without sign-in. Cross-device sync needs it. |
| Voices | `ELEVENLABS_API_KEY` | The browser's built-in voices |
| Web search | `BRAVE_API_KEY` | Orion can still read pages you give it |
| Gmail and Calendar | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `ENCRYPTION_KEY` (64 hex characters) | Shown as not connected |
| Orion Plus ($9.99/month) | `STRIPE_SECRET_KEY`, `STRIPE_PRICE_ID` (a $9.99 monthly price), `STRIPE_WEBHOOK_SECRET` | The upgrade screen says payments aren't on yet; nothing is charged and Plus is never turned on |
| Phone calls and texts | Not built yet (needs Twilio or similar) | Simulated in the browser and labeled as simulated |

## What runs where

| Need | Cloudflare piece | Status |
|---|---|---|
| Website and API | Workers + Static Assets | Done |
| Database | D1 | Done (2 migrations) |
| Orion's models | Workers AI | Done |
| Semantic memory | Vectorize | Done, optional |
| Files | R2 | Done, optional |
| Optional model routing | AI Gateway | Done, optional |
| Background tasks and retries | Cron Trigger every 5 minutes | Done |
| Live sessions and WebSockets | Durable Objects | Not yet. Nothing needs a live socket today: devices poll every 30 seconds. Add it when live voice calls are built. |
| Long-running resumable missions | Queues / Workflows | Not yet. Missions are step lists in D1 that the cron job resumes, which is enough at this size and costs nothing extra. Move to Workflows when a single mission needs minutes of unattended work. |

## Tests

```sh
node tests/run.mjs
```

This runs 154 end-to-end checks against a real SQLite database standing in for D1, with stubbed model providers. It covers:

- no-sign-in accounts
- permissions and approvals
- devices and the emergency stop
- the connector
- admin auth
- the cron engine
- the model loop and fallback
- the Workers AI default
- memory controls, retrieval and learning
- workflow learning
- Claude only when picked
- the two-agent supervisor and collaborator modes
- Orion Plus: Stripe checkout, signed webhooks, entitlements enforced on the server, failed payments, cancel and restore
- Connected Intelligence: bad keys, keys with no credit, encryption, Enhanced and Custom routing, Gemini tools, provider outages and disconnecting
- Streaks: usernames, check-ins, shared streaks and invites, the opt-in leaderboard

Before launch, also test against real Cloudflare with `npx wrangler dev --remote`.

## Orion Plus ($9.99/month)

Orion Plus is the only paid upgrade. It unlocks a second, independent Orion.

1. In Stripe, create a product "Orion Plus" with a recurring price of $9.99/month, and copy its price ID.
2. `npx wrangler secret put STRIPE_SECRET_KEY`, then `STRIPE_PRICE_ID`.
3. In Stripe → Developers → Webhooks, add `https://YOUR-ADDRESS/api/billing/webhook` with the events `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid` and `invoice.payment_failed`. Copy the signing secret into `npx wrangler secret put STRIPE_WEBHOOK_SECRET`.
4. Turn on Stripe's customer portal (Settings → Billing → Customer portal) so people can update their card or cancel.

How access works:

- **Only the webhook turns Plus on.** It must carry a valid Stripe signature that is less than 5 minutes old. Returning from checkout does nothing by itself.
- **The server enforces it.** Creating, editing or chatting with the second Orion is refused unless Plus is active.
- **Failed payment:** Plus keeps working while Stripe retries the card.
- **Canceled:** the second Orion is locked, and its conversations and settings are kept.
- **Subscribing again** unlocks it as it was.
- **Not yet supported:** its own phone number. It is labeled "coming soon" until a phone service is connected.

## Signature modes

POLARIS (executive assistant), NOVA (innovator), ATLAS (strategist) and AURA (life guide) are four ways for the same Orion to work. They are not separate models or plans: every mode keeps every capability, and they're free for everyone.

- **What a mode changes:** the accent color, the workspace home, suggestions, which areas sit at the top of the menu, and how Orion answers (`MODE_GUIDE` in `src/ai.js`).
- **AURA safeguards:** general guidance only, never medical, financial or legal advice; it suggests professionals for serious matters and labels spiritual interpretations as interpretations.
- **What's saved:** the current mode and the startup mode, in the person's preferences on the server (`PUT /api/prefs {mode, modeDefault}`) and in the browser.

## Streaks (migration 0006)

Apply `migrations/0006_streaks.sql`. It adds an optional `username` (unique, case-insensitive) and an `on_board` flag to `users`, plus `streaks` and `streak_members`.

- 8 categories: fitness, reading, learning, mindful, health, money, creative, gratitude.
- One check-in per day. The app sends its local date, and the server accepts it only within one day of server time. A missed day starts the count over; the best is kept.
- Shared streaks: invite friends by username. They must accept, and each person keeps their own count. Invites are rate-limited.
- Leaderboard: `GET /api/streaks/leaderboard?category=` lists only people who chose a username and left "Show me on the leaderboard" on. It shows username, category and live count, nothing else.
- Endpoints: `GET/POST /api/streaks`, `PUT /api/streaks/profile`, `POST /api/streaks/:id/{checkin|invite|accept|decline|leave}`, `GET /api/streaks/leaderboard`.

## Going live on orionaiassistant.com (December 2026)
1. Double-click **Deploy Orion.command** (Mac) or **Deploy Orion (Windows).bat**. It logs in to Cloudflare, updates the database, publishes Orion and stamps the version. Run it again for every new version: the live site updates in about a minute and open copies of Orion refresh themselves.
2. Domain: once orionaiassistant.com is registered in this Cloudflare account, attach it in Cloudflare: Workers & Pages > orion > Settings > Domains & Routes > Add > Custom domain (add `orionaiassistant.com` and `www.orionaiassistant.com`).
3. Payments: Workers & Pages > orion > Settings > Variables and Secrets > Add > Secret, name `STRIPE_SECRET_KEY`, value = your **secret** key (sk_live_…) from Stripe > Developers > API keys. That's all: Orion creates its own Stripe webhook the first time someone pays. (The publishable key, pk_live_…, isn't needed.)
4. Email (free): add a `RESEND_API_KEY` secret (resend.com, 3,000 emails a month free) after verifying orionaiassistant.com there; or turn on Cloudflare Email Service for the domain and uncomment `send_email` in wrangler.jsonc.
5. Notifications to phones are free and need no setup. Texts are optional: add `TELNYX_API_KEY` and `TELNYX_FROM` (or Twilio) secrets later.

## Connect payments, email, texts and voice (2 minutes each)

After the first deploy, double-click **Connect services.command** (Mac) or **Connect services (Windows).bat**.
Pick a service, follow the one-line hint, and paste the key into the hidden prompt. It is stored encrypted in
Cloudflare and works right away; nothing is saved in these files.

| Service | What you need | Cost |
|---|---|---|
| Payments | Stripe secret key | Stripe's per-payment fee |
| Email | Resend API key, after verifying orionaiassistant.com at resend.com | Free up to 3,000 emails a month |
| Texts | Telnyx or Twilio number with SMS, registered for US texting (10DLC) | Per text plus a small monthly number fee |
| Voice | ElevenLabs API key. Orion picks the most natural voice on your account automatically (Eleven v4 Turbo) | ElevenLabs plan |
| Telegram | A bot token from @BotFather in Telegram. Each person then connects in one tap from Settings | Free |

Phone notifications (web push) are free and need no setup. People can also text from their own Twilio or Telnyx number (they pay about a cent a text to their provider); Settings walks them through it. Without ElevenLabs, Orion speaks with Inworld TTS-2 on
Workers AI, then Deepgram Aura-2, both included with Cloudflare.

## Ads and tracking
Use links like `https://orionaiassistant.com/?utm_source=holo&utm_campaign=launch`. Orion remembers the tags for
each new visitor, and the admin Analytics view shows visitors and sign-ups by source and campaign.
