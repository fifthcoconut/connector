---
name: update-blog-writer
description: Update The Fifth Coconut's Blog Writer files in this project to this plugin's version - the Blog page in the brand's own admin panel and the cloud task's files - keeping the brand's look, words, key and articles. Use when the user runs /fifthcoconut:update-blog-writer, or agrees to it after the plugin said a newer version is available.
---

# Update the Blog Writer's files

Two parts of the Blog Writer are copies of this plugin's files in this project: the **Blog page** of the admin panel
(its folder is `panel.folder` in `.fifthcoconut/blog.json`) and, if the brand uses one, the **cloud task's files**
(`.fifthcoconut/task/`). A new plugin version doesn't change them; this brings them up to date.

This is not a new setup: ask nothing about the blog, send no knowledge and change nothing else in the project. For
changes to how the blog works, there is `/fifthcoconut:setup-blog-writer`.

`<setup>` below is the `setup-blog-writer` folder next to this skill's base directory (`<this skill's base directory>/../setup-blog-writer`).

## Steps

1. **What is there.** Read `.fifthcoconut/blog.json`. No `panel` and no `.fifthcoconut/task/`: nothing to update; say so
   and stop. Check that the working tree has no unrelated uncommitted changes in those folders; if it does, ask first.

2. **Say what will change and wait for the user's yes:** which of the two parts, the version they have and this one
   (`PANEL_VERSION` in `<folder>/server.mjs`; `CONNECTOR_VERSION` in `.fifthcoconut/task/lib/project.mjs`), and that
   the brand's own files stay as they are.

3. **The Blog page:**

   ```
   node "<setup>/panel.mjs" install <folder>
   node "<setup>/panel.mjs" labels <folder>
   ```

   `install` replaces only the plugin's files (`panel.js`, `panel.css`, `server.mjs`, …) and keeps `theme.css`,
   `brand.js` and the files that join the page to the project. `labels` lists the words the page has that `brand.js`
   doesn't translate yet: add each to `labels` in `brand.js`, in the admin panel's own wording and language (keep `{n}`,
   `{date}` and the other braces, and the command names). For an English admin panel there is nothing to add.

   If a file that joins the page to the project (its route, its component) no longer fits the new files, adjust only
   that file, and say what changed. Never edit the plugin's files.

4. **The cloud task's files** (only if `.fifthcoconut/task/` exists):

   ```
   node "<setup>/task.mjs" install
   ```

5. **Check:** run the project's own build and checks if it has them, then `node "<setup>/panel.mjs" check`. Show the
   page locally if the project can, and look at it.

6. **Commit** the changed files the way this project works (its `CLAUDE.md`, branches, pull requests), with a message
   like "Update The Fifth Coconut Blog page to 1.1.0". The cloud task reads the repository's main branch, so its files
   must get there to count; ask the user how, if the project uses pull requests.

7. **Deploy only if the user says yes now**, the way the project deploys. Never deploy unrelated or unapproved changes
   with it.

8. **Finish** with a short message: what was updated, from and to which version, the labels that were added, and what is
   left (deploying, merging). Once the new page is used, The Fifth Coconut sees its version by itself; nothing has to
   be reported.
