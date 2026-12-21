# Blog page (The Fifth Coconut)

This folder is the **Blog** page of this project's admin panel. Ideas, drafts, comments and decisions are kept by The
Fifth Coconut; this page shows them and sends what the admin decides. The research, the writing and the publishing are
done by Claude Code in this project (`/fifthcoconut:blog`).

It is a plugin: nothing outside this folder depends on it, except the lines marked `tfc-blog`.

| File | What | Edit it? |
| --- | --- | --- |
| `panel.js` | the page, as the element `<tfc-blog-panel api="…">`; no dependencies | no, updates replace it |
| `panel.css` | its own styles; every rule is limited to the Blog page | no |
| `server.mjs` (`node.mjs` for Express or Node) | the server part: admins only, adds the key | no |
| `theme.css` | this project's colours, fonts and shapes | yes |
| `brand.js` | this project's CSS classes, language and words | yes |
| other files here | the route or component that joins it to this project | yes |

**Key:** the server reads the secret `TFC_BLOG_KEY`. It is never committed and never sent to the browser. It can only
be used for this brand's ideas, drafts and comments.

**CSS classes** that `brand.js` can set: `title`, `heading`, `itemTitle`, `button`, `buttonPrimary`, `buttonDanger`,
`link`, `card`, `input`, `textarea`, `badge`, `badgeStrong`, `tabs`, `tab`, `tabActive` (added to the active tab),
`table`, `note`, `message`, `messageError`, `article`.

**Update:** run `/fifthcoconut:setup-blog-writer` again. **Remove:** delete this folder, the lines marked `tfc-blog` (search
the project for it) and the secret `TFC_BLOG_KEY`. Nothing is lost: the ideas and drafts stay in The Fifth Coconut.
