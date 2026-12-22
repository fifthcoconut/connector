# The Blog page in this project's admin panel

A new menu item in the brand's **own** admin panel, where the brand handles its blog: ideas, drafts, comments, edit
rounds and publishing. It works on The Fifth Coconut's API (ideas, drafts and comments are kept there), and looks like
the rest of the admin panel.

Two rules decide how you build it:

- **A plugin, apart from the project's code.** Everything lives in one new folder. The project's own files get only the
  few lines that join it: one route and one menu item, each marked `tfc-blog`. Don't refactor, restyle, rename or
  "improve" anything else, and add no dependencies. Deleting the folder and the marked lines must leave the project
  exactly as it was.
- **The brand's own look.** Use the elements the admin panel already has: its layout, buttons, cards, fields, tabs,
  badges, tables, icons, colours, fonts, spacing and radius. Where it has no such element, the page's own one is used,
  in the project's colours and fonts. Invent no new colours or fonts.

The page (`panel.js`, a custom element) and its server part (`server.mjs`) are ready-made. You find out how this admin
panel works, fill in the look and the words, and join it to the project.

## 1. Find out how the admin panel works

- **Where it is and what it is built with**: its address, framework, layout, how its pages are routed and rendered, how
  its assets are bundled or served, how deep a new page's files must sit.
- **How it knows an admin**: the exact check its existing admin API uses (session, cookie, middleware, access header),
  and who counts as an admin. You will use that check, not write a new one.
- **Its menu**: where the items are defined, how the active one is marked, the icon set, which roles see what, the
  language of its words.
- **Its look**: the CSS variables or theme file, and the real class names or components of its title, buttons (main,
  other, delete), cards, inputs, tabs, badges, tables and messages. Look at the pages themselves, not only the CSS.

**No admin panel?** Tell the user and stop this part: leave `panel` out of `blog.json`. The Blog Writer works from The
Fifth Coconut's dashboard. Build an admin panel only if the user asks for one; never put this page on an address
without a real sign-in. **The admin panel is in another project?** Say so: this part is done there, with the connector
installed and connected to the same brand by the owner.

## 2. Add it to the plan the user agrees to

Say where the folder goes, which existing files get lines and which lines, the menu item (always named **Blog készítő**), its icon and
place (next to other content items), the page's address, who can open it, and that the server needs one new secret,
`TFC_BLOG_KEY`. This is part of the plan in step 5 of the skill: one plan, one yes.

## 3. Copy the page into its own folder

```
node "<this skill's base directory>/panel.mjs" install <folder>
```

Choose a new folder that the project's build includes, for example `src/tfc-blog`. The files marked "do not edit" stay
as they are: updates replace them. If the project serves a folder publicly as it is (`public/`, `static/`), put the plugin
outside it and serve only `panel.js`, `panel.css`, `theme.css` and `brand.js` from there, the way the project serves its
other admin assets. If the project's linter or formatter would change them, exclude the folder.

## 4. Fill in the look and the words (`theme.css`, `brand.js`)

- `theme.css`: point each `--tfcb-…` value at the project's existing CSS variable (`var(--color-primary)`), so later
  changes to the brand's theme reach this page too. Copy a value only when there is no variable. With a dark mode, use
  the variables that change with it.
- `brand.js` → `classes`: for each element, the classes the admin panel really uses, for example
  `buttonPrimary: "btn btn-primary"` or a Tailwind class list copied from an existing button. Leave out an element the
  panel doesn't have. Classes may be tied to a tag (`h2.title`): here the page title is an `h1`, card and item titles are
  `h2`, buttons are `<button>` or `<a>`, fields are `<input>` and `<textarea>`. If its components have no usable class names (styled-components, CSS modules you can't import),
  leave them out as well: `theme.css` gives the page's own elements the same look. If Tailwind compiles only the
  classes it finds, make sure its content setting covers the folder.
- `brand.js` → `labels` and `locale`: the admin panel's language. Not English → translate **every** label in
  `DEFAULT_LABELS` (`panel.js`), in the admin panel's own wording. Keep `{n}`, `{date}` and the other braces, and the
  command names. After an update, add the labels `brand.js` doesn't have yet; until then they show in English. The
  page's title stays **Blog készítő** in every language (`title` in `labels`, already set): don't translate it.
- `showTitle: false` when the admin layout already shows the page title; that title is **Blog készítő** too.

## 5. Join it to the project

All new files go in the folder. In the project's own files, mark each added line or block with a comment:
`tfc-blog` (or `tfc-blog:start` … `tfc-blog:end`).

**The server part**, mounted under the page's address, behind the project's own admin check:

```js
import { createBlogPanel } from "./tfc-blog/server.mjs";

const panel = createBlogPanel({
  brand: "<brand>",                  // from .fifthcoconut/config.json (not secret)
  dashboard: "<dashboard>",          // from .fifthcoconut/config.json (not secret)
  key: env.TFC_BLOG_KEY,             // the server's secret
  basePath: "/admin/blog/api",
  authorize: async (request) => (await getAdmin(request)) !== null,  // the project's existing check; must return true
});
// in the router: every method on /admin/blog/api and below
return panel.fetch(request);
```

- Workers, Next.js route handlers (`[[...path]]/route.ts`, exporting GET and POST), Astro, SvelteKit, Remix, Hono, Bun,
  Deno: pass the standard `Request` as it is. On Workers, create the panel inside the request handler, where `env` is.
- Express or plain Node: `app.use("/admin/blog/api", toNode(panel))` from `node.mjs`; `authorize` gets
  `(request, { req })`, so `req.session` and `req.user` work.
- **Not JavaScript** (PHP, Ruby, Python …): write the same small handler in the project's language, in the same folder,
  following `server.mjs` line by line: the admin check first, the same `ROUTES` list, the `X-TFC-Blog: 1` header on
  every POST, the size limit, the key added on the server, the same `code` values in errors, no redirects followed, no
  caching. Leave out nothing.
- `authorize` must really check. Never `() => true`, not even for local testing.

**The page**: a normal page of the admin panel, in its layout and behind its sign-in, that loads `panel.css`, then
`theme.css`, then `brand.js` (which loads `panel.js`) and contains:

```html
<tfc-blog-panel api="/admin/blog/api"></tfc-blog-panel>
```

In React, Vue or Svelte, put the element in a small component in the folder and import the CSS and `brand.js` there (in
Next.js, a client component). TypeScript may need the element declared once: do that in the folder too. If the admin
panel has a Content-Security-Policy, the page needs only scripts, styles and calls from the site itself.

**The menu item**: named exactly **Blog készítő**, whatever the admin panel's language; added the way the others are, with an icon from the panel's own set and its active state.

## 6. The key

```
node "<this skill's base directory>/panel.mjs" key
node "<this skill's base directory>/panel.mjs" env <the project's git-ignored local settings file>
```

The key is saved to `.fifthcoconut/panel-key`, git-ignored. Never print it, read it into the conversation, or write it
into any other file. For the live server, set it as the host's secret from the file, with the user's yes, for example
`npx wrangler secret put TFC_BLOG_KEY < .fifthcoconut/panel-key`. If only the user can set it (a hosting panel), say
which file to copy it from, and add it to `open_steps` until it is done.

## 7. Try it

Run the project locally and look at the page, signed in as an admin, next to another admin page:

- The menu item shows, is marked active, and the page opens in the admin layout.
- It looks like it belongs: the same fonts, colours, buttons, spacing and corners; readable contrast; in dark mode too
  if there is one; and on a phone-wide screen nothing runs off the side.
- Other admin pages look and work as before.
- Ideas load (or the page says there are none), and the words are in the admin panel's language.
- Don't accept, reject, comment or publish to try it: those are real decisions. Leave them to the user.

Then add the page to `.fifthcoconut/blog.json`, and check:

```json
"panel": { "url": "https://example.com/admin/blog", "folder": "src/tfc-blog" }
```

```
node "<this skill's base directory>/panel.mjs" check http://localhost:<port>/admin/blog/api
```

It checks the files, the key, and that a visitor who is not signed in is refused. Fix everything it lists. If the
project has tests, run them. Commit the way the project works. **Deploy only with the user's yes**; until then say that
the page is not live yet.
