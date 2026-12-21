# The Fifth Coconut connector

A Claude Code plugin that connects a brand's project to [The Fifth Coconut](https://fifthcoconut.com), the owner's
private knowledge dashboard for their brands.

The Fifth Coconut never reads a brand's code. The brand's own Claude sends a **report**: a JSON list of facts the
brand chooses to share (what it offers, to whom, tone, high-level architecture), each with a short quote from the
file it came from. The owner reviews every fact before it becomes knowledge.

## Install (in the brand's Claude Code)

**VS Code extension:** type `/plugins` in the Claude panel to open *Manage plugins*. On the **Marketplaces** tab add
`fifthcoconut/connector`, then on the **Plugins** tab find **fifthcoconut**, click **Install** and choose
*Install for this project*.

**Terminal (`claude`):**

```
/plugin marketplace add fifthcoconut/connector
/plugin install fifthcoconut@fifthcoconut
/reload-plugins
```

## Connect a brand (once)

In the dashboard: the brand → **Settings** → **Create connect command**, then run the command it shows in the
brand's project:

```
/fifthcoconut:onboard <brand> <one-time-code> <dashboard-url>
```

This exchanges the one-time code for the brand's report key, writes a share policy with you
(`.fifthcoconut/share-policy.md`), adds a note to the project's `CLAUDE.md`, and sends the first (full) report.

## Updates: only when requested, only what changed

Nothing is sent on a normal deploy. An update is sent only when one is requested:

- by the owner, in the dashboard (the brand → **Settings** → **Request update** or **Request full report**), or
- from the brand's Claude: `/fifthcoconut:sync` (or `/fifthcoconut:sync full`).

After each deploy made from Claude Code (`wrangler deploy`, `npm run deploy`, …) the plugin asks the dashboard whether
an update is requested. If not, it stays silent and the deploy costs no Claude usage. If so, Claude sends it.

An update covers **only what changed** since the last report: the changed files and the facts that quote them. Facts
it leaves out stay as they are; facts the changes made untrue are listed as removed. Changed files are found with git
(the last report's commit, plus uncommitted and new files) or, in projects without git, by comparing fingerprints
(SHA-256 hashes) of the project's files with the ones recorded at the last report. A full report rereads everything:
the first time, and when asked for.

`/fifthcoconut:report` sends one right away (`/fifthcoconut:report full` for a full one).

## Test environment (set up once)

A test environment is a private copy of the brand's website or app on the brand's **own** hosting, next to
production, with its own data, where anything can be tried without touching real customers.

```
/fifthcoconut:setup-test
```

Run it once in the brand's project (or say yes when Claude mentions that the owner asked for one: the plugin checks
when a session starts). Claude looks at how the project is built and hosted, shows a plan and waits for a yes, then
adds a test target next to production: its own address, its own database with sample data, outside services in test
mode, a password, a "TEST" banner and no search indexing. Production and how it deploys stay as they are. Steps that
need an account or a secret are listed for the user; secrets are never written to files. The setup is described in
`.fifthcoconut/test.json` and registered with The Fifth Coconut.

After that, a new version goes to test with `npm run deploy:test` from Claude Code, or `/fifthcoconut:test`. After
each test deploy the plugin checks the test site's main pages (`check_paths`) and reports the commit, the branch,
whether there were uncommitted changes and each page's answer. Test deploys never send a knowledge update.
`/fifthcoconut:test check` only checks and reports.

## Blog Writer (set up once)

Article ideas, drafts and publishing for the brand's blog. The owner decides in the dashboard (**Tools → Blog
Writer**), or the brand in its own admin panel, what gets written and published; the brand's Claude does the work in the brand's project.

```
/fifthcoconut:setup-blog-writer
```

Run it once. Claude finds out how articles are published in the project (where they live, how one is added and
listed), shows a plan and waits for a yes, writes `.fifthcoconut/blog.json` and registers it. Writing rules the project
documents (authors, voice, what never to say, search phrases, article format) are sent as a normal report, so the owner
approves them before anything is written from them.

```
/fifthcoconut:blog
```

Does whatever is waiting: research for new ideas, the draft of an accepted idea, an edit round with the owner's
comments, or publishing an approved article. The plugin says when a session starts if something is waiting, and Claude
asks before it begins.

### Start work at once (optional)

With a cloud task in the brand's **own Claude account**, a click on the Blog page or in the dashboard starts the work
right away, with no computer on. The setup guides the user through creating it on claude.ai (it needs a paid Claude plan
and the project on GitHub) and connects it. The task reads its instructions from `.fifthcoconut/task/` in the repository.
It never deploys or merges: an approved article is prepared on its own branch, and a person puts it live. The Fifth Coconut looks at
the article's public address every few minutes and marks it live when it is there.

Two secrets make it work. The task's start token can only start that one task; The Fifth Coconut keeps it encrypted. The
key the task answers with is a network secret of its cloud environment, so the task itself never sees it; it reaches only
Blog Writer work, not reports or decisions.

Articles state only facts from the brand's **approved** knowledge. Drafts are reviewed in the dashboard and change
nothing in the project. Publishing adds the article to the project; it is deployed only with the user's yes.

### The Blog page in the brand's own admin panel

The setup also adds a **Blog** menu item to the brand's admin panel, so the brand handles its articles there: accept
or reject ideas, review and comment on drafts, ask for changes, publish. It uses the admin panel's own buttons,
cards, colours and fonts, and simple ones in the same colours where the panel has none.

It is a plugin, apart from the project's code: one folder (`panel.js`, `panel.css`, `server.mjs`, and the project's
`theme.css` and `brand.js`), plus one route and one menu item marked `tfc-blog`. No dependencies. To remove it, delete
those. Ideas, drafts and comments are kept by The Fifth Coconut, so nothing is lost.

The browser only talks to the brand's own server, which lets signed-in admins through and adds the page's key
(the secret `TFC_BLOG_KEY`). That key reaches only this brand's ideas, drafts and comments, and the owner can turn it
off in the dashboard. A project without an admin panel uses the dashboard instead.

### Updates

The Blog page and the cloud task's files are copies in the brand's project, so a new version of this plugin doesn't
change them. Each copy tells The Fifth Coconut its version when it is used; when a newer one exists, the dashboard says
so, the Blog page shows a note, and Claude offers the update at the start of a session. **`/fifthcoconut:update-blog-writer`**
updates them: it replaces only the plugin's own files, keeps the brand's colours, words, key and articles, translates new
words, and asks before committing and deploying. Nothing is set up again, and no knowledge is sent.

## What is stored in the project

| File | What | Commit it? |
| --- | --- | --- |
| `.fifthcoconut/config.json` | brand id and report address | yes |
| `.fifthcoconut/share-policy.md` | what may and may not be shared | yes |
| `.fifthcoconut/report.json` | the last report written (no secrets) | optional |
| `.fifthcoconut/sent-facts.json` | everything this project has sent (used to write the next update) | optional |
| `.fifthcoconut/state.json` | the commit the last report described | optional |
| `.fifthcoconut/files.json` | fingerprints (hashes) of the project's files at the last report; no contents | optional |
| `.fifthcoconut/test.json` | the test environment: address, hosting, deploy command, pages to check (no secrets) | yes |
| `.fifthcoconut/blog.json` | how the blog is published: language, folders, steps, topics, length checks (no secrets) | yes |
| `.fifthcoconut/blog/` | working copies of ideas and drafts | no (added to `.gitignore`) |
| `.fifthcoconut/key` | the brand's report key | **never** (added to `.gitignore`) |
| `.fifthcoconut/task/` | what the cloud task follows (a copy from this plugin) | yes, when the task is used |
| `.fifthcoconut/task-key`, `.fifthcoconut/task-start` | the cloud task's key; its start token until it is connected | **never** (added to `.gitignore`) |
| `.fifthcoconut/panel-key` | the key of the Blog page in the admin panel | **never** (added to `.gitignore`) |
| `.fifthcoconut/test-auth` | optional `user:password` to check a password-protected test site | **never** (added to `.gitignore`) |

## What is sent

Only `.fifthcoconut/report.json`, to `<dashboard>/api/brands/<brand>/reports`, with the brand's key (and, after a
deploy, a check of `<dashboard>/api/brands/<brand>/sync` that sends nothing about the project). With a test
environment: the description in `test.json` (to `…/test-environment`, also asked at session start) and, after each
test deploy, the commit, branch and each checked page's status code and time (to `…/test-deploys`). With the
Blog Writer: the description in `blog.json`, article ideas with their evidence, drafts, and an article's address once
it is published (to `…/blog`, also asked at session start). From the Blog page in the admin panel: what an admin decides and
writes there, without the admin's name (to `…/blog-panel`). No project files, no
code and no page contents. The Fifth Coconut never deploys anything; the only deploys are test deploys and
published articles, each when the user asks for it or says yes. `send.mjs` refuses reports that contain anything that looks like a secret, and the dashboard checks
again. The report format is described in [`skills/report/report.schema.json`](skills/report/report.schema.json).
