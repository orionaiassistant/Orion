# Moving Orion from Render / Railway / Neon to Cloudflare

## 1. What exists today

| Item | Finding |
|---|---|
| Hosting | The earlier Node/Express server (`orion-server`) was written for Render or Railway. Its README has the deploy steps. As far as this project's files show, it was never deployed: there is no service ID, deploy hook or production URL anywhere. |
| Database | PostgreSQL (Neon), 24 tables. It uses `uuid`, `timestamptz`, `jsonb` and `citext` columns. |
| Passwords | bcrypt (via `bcryptjs`, cost 12). |
| Environment variables | `DATABASE_URL`, `PGSSL`, `APP_URL`, `API_URL`, `ORION_ADMIN_EMAIL`, `ORION_ADMIN_PASSWORD`, `FORCE_CHANGE` |
| Runtime | Node 20 with Express and `pg`. Neither runs on Workers as is, so the Cloudflare version is a port, not a copy. |
| External services | Anthropic, OpenAI, ElevenLabs, Brave, Google OAuth, Stripe, Resend. All are reached over HTTPS, and all work the same from Workers. |

## 2. Decision

Moving is the right call while Orion is a website with few users:

- One Worker plus D1 costs $0 to start, and $5/month at most once it grows.
- It removes three accounts: the app host, the database host and the database driver.

These stay outside Cloudflare because they are services, not hosting: Stripe, Resend, ElevenLabs, Google OAuth, and optionally Anthropic and OpenAI. A phone provider (Twilio or similar) will also be external when calling is built.

## 3. Schema conversion (PostgreSQL → D1/SQLite)

`migrations/0001_init.sql` and `0002_memory.sql` are the converted schema. They are already written and tested:

| PostgreSQL | D1 |
|---|---|
| `uuid` with `gen_random_uuid()` | `TEXT`, ids made in code (`u_…`, `t_…`) |
| `timestamptz` | ISO-8601 `TEXT` in UTC |
| `jsonb` | `TEXT` holding JSON, parsed in code |
| `citext` (emails) | `TEXT` lower-cased before saving |
| `BIGSERIAL` | `INTEGER PRIMARY KEY AUTOINCREMENT` |
| Row-level checks | `CHECK` constraints, same rules |

## 4. If the Postgres database has real data

Only follow these steps if Neon holds people's data. If it is empty, skip to section 5.

1. **Freeze writes.** Put the old app in maintenance mode, or do the move at a quiet hour.
2. **Back up.** Run `pg_dump --data-only --column-inserts "$DATABASE_URL" > backup.sql` and keep the file somewhere safe.
3. **Convert.** Export each table to CSV with `\copy (SELECT …) TO 'x.csv' CSV HEADER`, in this order: users, then agents, then everything else.
   - Change `timestamptz` values to ISO text.
   - Keep `jsonb` as text.
   - Lower-case emails.
4. **Load.** Turn each CSV into `INSERT` statements and run `npx wrangler d1 execute orion --remote --file=data.sql`. D1 limits the size of one statement, so load in chunks of about 1,000 rows.
5. **Check.** Compare row counts per table between Neon and D1. Spot-check 10 users end to end.
6. **Passwords.**
   - Customer accounts: none to move. They use cookies and optional magic links.
   - Admin accounts: the old server used bcrypt; the new one uses PBKDF2 because Workers has no native bcrypt. Admins reset their password through "Forgot password". Alternatively, run `npm run admin` again for each admin.
7. **Sessions** are not moved. People will see the site fresh once, which is fine because no sign-in is required.

## 5. Cutover

1. Deploy to `orion.<you>.workers.dev` and run the checks in `README.md` against it.
2. When the domain is bought, add it in Cloudflare and attach it to the Worker (Workers → orion → Settings → Domains).
3. Point people to the new address.

## 6. Rollback

- **Keep the old stack.** Do not delete the Render/Railway service or the Neon project until Cloudflare has run cleanly for at least 2 weeks. Stopping them is enough to save cost; Neon free projects pause on their own.
- **Switching back.** Point the domain back at the old host. Data written to D1 after the switch can be exported with `npx wrangler d1 export orion --remote --output=d1.sql` and loaded back into Postgres with the reverse of the conversion above.
- **Each Cloudflare deploy is versioned.** `npx wrangler rollback` returns to the previous version in seconds.
