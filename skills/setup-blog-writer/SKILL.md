---
name: setup-blog-writer
description: Set up The Fifth Coconut's Blog Writer for this project once - find out how this brand's blog articles are published here, add a Blog page to the brand's own admin panel in its own style (as a separate plugin folder), make sure the brand's writing rules are in its approved knowledge, and register the setup. Use when the user runs /fifthcoconut:setup-blog-writer, or agrees to set it up after The Fifth Coconut asked for it.
---

# Set up the Blog Writer (once)

The Blog Writer researches article ideas, writes drafts and publishes approved articles for this brand's blog. The
brand decides what gets written and what gets published, on a **Blog page in its own admin panel** that this setup adds,
or the owner does in The Fifth Coconut's dashboard (both show the same ideas and drafts). This project's Claude does
the work, here, with the user. Articles are written **only from the brand's approved knowledge** in The Fifth Coconut,
so this setup has three parts: how the blog is published in this project, the writing rules in brand knowledge, and the
Blog page in the admin panel.

The Fifth Coconut never reads this project's code and never deploys it. Only `.fifthcoconut/blog.json` (a short
description, no secrets) is sent, plus a knowledge update if one is needed.

## Steps

1. **Check the connection.** `.fifthcoconut/config.json` and `.fifthcoconut/key` must exist. If not, tell the user
   to connect first with the command from the dashboard (the brand → Settings) and stop.

2. **Find out how the blog works here.** Read the project as needed: where articles live (folder, CMS content
   files, Markdown collection, database seed …), the article template or layout, how an article is added to the
   listing page, the sitemap, RSS or search index, any build step, and how the site is deployed. If the project has
   no blog yet, say so and propose where articles would go (the closest thing to the project's own structure); go on
   only with the user's yes. If `.fifthcoconut/blog.json` already exists, start from it.

3. **Find the writing rules.** Look for a style guide, editorial playbook, content brief, author list, keyword
   research or SEO notes, and for what existing articles consistently do (length, structure, the short answer at the
   top, calls to action, who signs them). Then compare with the approved knowledge:

   ```
   node "<this skill's base directory>/../blog/blog.mjs" knowledge
   ```

   The Blog Writer uses these brand knowledge categories: `summary`, `services`, `products` (what may be stated
   about the business), `audience`, `tone_of_voice`, `language`, `content_rules` and `claims` (what to say and
   never say), `people` (authors), `seo` (markets, search phrases, keyword data the project keeps) and `blog`
   (topics, article format, length, calls to action). If the project documents something in these that the
   knowledge lacks or states differently, run the `/fifthcoconut:report` skill (a changes report; add these facts
   with evidence from the files that say so). The owner approves them in the dashboard. Don't copy whole documents:
   one rule or fact per fact, as the report skill says.

   `.fifthcoconut/share-policy.md` still decides what may be sent. If it doesn't cover writing rules, public author
   names or search goals, propose the lines to add under "Share", and add them only with the user's yes.

4. **Find the admin panel.** Read [admin-panel.md](admin-panel.md) (next to this file) and do its step 1: where the
   panel is, how it knows an admin, its menu, and the elements, colours and fonts it uses. If `blog.json` already has
   `panel`, the page exists: leave it as it is. (`/fifthcoconut:update-blog-writer` brings it up to date.)

5. **Show the plan and wait for the user's yes:** the language, the blog's address, where articles go, the
   publishing steps, the topics, the length checks, the knowledge you will report, and the Blog page (its folder, the
   lines added to existing files, the menu item, its address, who can open it, the new secret). If the user doesn't
   want the page, leave it out.

6. **Write `.fifthcoconut/blog.json`** (committed; no secrets):

   ```json
   {
     "language": "Hungarian",
     "blog_url": "https://example.com/blog",
     "articles_path": "site/blog/",
     "publish_steps": [
       "Copy site/blog/_template.html to site/blog/<slug>.html and fill it from the draft (title, meta description in all four places, dates, author, short answer, body)",
       "Add the article's card to its topic in site/blog.html",
       "Run npm run build:search and npm run build:related",
       "Show the page locally (npm run dev, /blog/<slug>) and commit on a new branch; deploy only with the user's yes"
     ],
     "topics": ["Files", "Prices and timing", "Materials"],
     "checks": { "description": [120, 155], "card": [90, 145], "lead_words": [120, 180], "body_words": [700, 1100] },
     "open_steps": [],
     "panel": { "url": "https://example.com/admin/blog", "folder": "src/tfc-blog" }
   }
   ```

   - `publish_steps`: exact, in order, so another Claude session can publish an approved draft without guessing.
     Use `<slug>` for the article's address. Include how to preview it, and that deploying needs the user's yes.
   - `checks`: `[min, max]` ranges the dashboard checks on every draft: the meta description and the card text (the
     teaser on the listing page) in characters, the short answer (the first paragraph) and the body in words. Leave a
     range out if the blog has no such rule; `description` defaults to 120–160.
   - `open_steps`: only what the user still has to do (for example "Write the author bio for …"); keep it current.
   - `panel`: the Blog page's address and its folder. Leave it out until the page exists (step 7).

7. **Add the Blog page** to the admin panel: steps 3 to 7 of [admin-panel.md](admin-panel.md). It stays a plugin: its
   own folder, plus one route and one menu item marked `tfc-blog`. Then add `panel` to `blog.json`.

8. **Register it:**

   ```
   node "<this skill's base directory>/register.mjs"
   ```

9. **Offer to start work at once.** Tell the user in two sentences: without it, what is asked for waits until a Claude
   Code session runs here; with a task in the brand's own Claude account, a click starts it right away. If they want it,
   follow [cloud-task.md](cloud-task.md). If not, go on.

10. **Keep working files out of git:** add `.fifthcoconut/blog/` to `.gitignore` (drafts under review live in The
   Fifth Coconut; this folder only holds working copies).

11. **Add a note to `CLAUDE.md`** (create it if missing; keep the rest; replace an older section with the same title):

   ```markdown
   ## Blog Writer (The Fifth Coconut)
   Article ideas, drafts and publishing are decided on the admin panel's Blog page (`<folder>`, a plugin: don't edit its
   core files or build other code on it) or in The Fifth Coconut. Run /fifthcoconut:blog to do what is waiting. Articles state only facts from the brand's approved knowledge. How articles are published here:
   `.fifthcoconut/blog.json`. Never deploy an article without the user's yes.
   ```

12. **Finish** with a short message: what was registered, whether work starts at once or waits for a session, where the Blog page is and whether it is live yet, which knowledge facts were sent for approval, what the user
   still has to do, and that ideas can now be asked for with **Find new ideas** on the Blog page (or in the dashboard,
   Tools → Blog Writer).
