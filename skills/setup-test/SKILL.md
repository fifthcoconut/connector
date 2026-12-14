---
name: setup-test
description: Set up a test environment for this project once - a private copy of the website on the project's own hosting, next to production, with its own data - and register it with The Fifth Coconut. Use when the user runs /fifthcoconut:setup-test, or agrees to set one up after The Fifth Coconut asked for it.
---

# Set up a test environment (once)

A test environment is a private copy of this project's website or app, on the project's **own** hosting, where the
brand can try anything without touching real customers or real data. After this setup, a new version goes to test
with one command, and The Fifth Coconut shows which version is on test and whether its main pages work.

The Fifth Coconut never reads this project's code and never deploys it. Everything here happens in this project,
with the user. Only `.fifthcoconut/test.json` (a short description, no secrets) is sent.

## Rules (never break these)

- **Production stays as it is.** Do not change the production deploy command, production settings, production
  domains, production secrets or production data. Add the test target next to them.
- **No real data in test.** Never copy the production database, customers, orders, emails or uploads into test. Use
  a separate database (or a separate project/branch of it) filled with made-up sample data.
- **No real side effects.** In test, payments use the provider's test mode, emails go only to the brand owner or a
  test inbox, and webhooks and outside APIs use their sandbox or are switched off.
- **Not public.** The test site asks for a password (or the host's login), sends `X-Robots-Tag: noindex` on every
  page, and shows a visible "TEST" banner.
- **Secrets are never written to files, chat or test.json.** The user enters them with the host's tools (for example
  `npx wrangler secret put NAME --env test`, or the Vercel dashboard).
- **Ask before changing anything,** and stop and ask when something cannot be safely separated (for example an
  outside service without a test mode).

## Steps

1. **Check the connection.** `.fifthcoconut/config.json` and `.fifthcoconut/key` must exist. If not, tell the user
   to connect first with the command from the dashboard (the brand → Settings) and stop.

2. **Find out how the project is built and hosted.** Read the project's own configuration: `package.json` scripts,
   `wrangler.toml`/`wrangler.jsonc`, `vercel.json`, `netlify.toml`, framework config, database and auth setup,
   payment, email and other outside services, environment variable names (never their values; do not open `.env*`
   or `.dev.vars` files). If `.fifthcoconut/test.json` already exists, start from it.

3. **Show the plan and wait for the user's yes.** In plain words, list:
   - the test address (for example `test.<domain>`, or the host's preview domain);
   - the files you will change, and that production stays as it is;
   - how the data is kept apart (which database, which sample data, how to reset it);
   - each outside service and what it does in test;
   - how the site is protected, and the noindex header and TEST banner;
   - the steps only the user can do (accounts, domains, secrets), with exact instructions.

4. **Make the changes** the user approved. Typical by host:
   - **Cloudflare Workers (Wrangler):** an `env.test` section in the Wrangler config with its own name, route or
     custom domain, variables and bindings (its own KV/D1/R2/Queues, never production's), plus
     `"deploy:test": "wrangler deploy --env test"` in `package.json`. Secrets: `npx wrangler secret put NAME --env test`.
   - **Cloudflare Pages:** a separate Pages project or a fixed preview branch, with its own environment variables.
   - **Vercel:** a fixed test domain on preview deployments, preview-only environment variables, and Vercel
     Authentication (Deployment Protection) on previews. Script: `"deploy:test": "vercel deploy"` (never `--prod`).
   - **Anything else:** the closest equivalent; ask when unsure.

   In the app itself, only when it runs as test (for example an `APP_ENV=test` variable): the TEST banner, the
   `X-Robots-Tag: noindex` header, the password check if the host has no login of its own, and the test settings of
   outside services. Add a seed script for the sample data and a way to reset it. Name the deploy command
   `deploy:test` (or `deploy:staging`) so the connector recognises test deploys.

5. **Write `.fifthcoconut/test.json`** (committed; no secrets):

   ```json
   {
     "url": "https://test.example.com",
     "hosting": "Cloudflare Worker (wrangler, env test)",
     "deploy_command": "npm run deploy:test",
     "check_paths": ["/", "/login"],
     "protection": "Password (HTTP Basic), shared with the team",
     "data": "Separate Supabase project 'example-test' with sample data; reset with npm run seed:test",
     "services": ["Stripe: test keys", "Email: sent to the owner only", "Analytics: off"],
     "open_steps": ["Create the Supabase project 'example-test'", "Set the secrets with npx wrangler secret put … --env test"]
   }
   ```

   `check_paths` are a few public pages that must answer after every test deploy (at most 20). `open_steps` lists
   only what the user still has to do; keep it up to date.

   If the site is password-protected and the user wants the checks to see behind the password, they can put
   `user:password` in `.fifthcoconut/test-auth`. Add `.fifthcoconut/test-auth` to `.gitignore` in any case, and never
   print or commit it.

6. **Register it** with The Fifth Coconut. From the project root, run:

   ```
   node "<this skill's base directory>/register.mjs"
   ```

7. **First test deploy,** once the user has done the open steps (or now, if nothing blocks it): run the
   `/fifthcoconut:test` skill and follow it.

8. **Add a note to `CLAUDE.md`** (create it if missing; keep the rest; replace an older section with the same title):

   ```markdown
   ## Test environment
   New versions go to test first: `npm run deploy:test` (or /fifthcoconut:test), never straight to production unless
   the user asks. The test site uses its own data and test mode for every outside service; never point it at
   production data. Setup: `.fifthcoconut/test.json`. Never print or commit `.fifthcoconut/test-auth`.
   ```

9. **Finish** with a short message: the test address, what changed in the project, what the user still has to do,
   and that The Fifth Coconut now shows the test environment and each test deploy.
