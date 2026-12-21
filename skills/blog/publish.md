# Publishing an approved article

The owner marked the draft ready to publish and asked for it to be published. This changes the project, so the user
sees every step.

For each entry of `jobs.publish`. (Some may already be prepared by the brand's cloud task: `publish_review_url` then
leads to the branch or pull request. Check it and put that one live instead of adding the article again.)

1. `blog.mjs idea <id>`: the approved draft is saved to `.fifthcoconut/blog/drafts/<slug>.md`. Publish **this text**
   as it is: no rewording. If something in it is wrong on the site (a link to a page that doesn't exist, a fact that
   contradicts the site), stop and tell the user; don't fix it silently.

2. Tell the user in one or two sentences which article you are about to add and how (`publish_steps`).

3. Follow `.fifthcoconut/blog.json` → `publish_steps` exactly, in order. Typically: create the article from the
   site's template or content format, with the title, the meta description everywhere the site uses it, today's date
   (unless knowledge or the user says otherwise), the author, the short answer and the body; add it to the listing,
   sitemap, feed or search index; run the project's build steps.

   **Images:** make the ones the plans describe that this project can make (diagrams, screenshots of the brand's own
   site), the way it already makes its images. For one that needs a real photo, or that you can't make, ask the user:
   leave it out, or keep a visible placeholder until they add it. Never use a picture you weren't given.

4. Show the user the result locally (as `publish_steps` says) and commit it the way this project works (its
   `CLAUDE.md`, branches, pull requests).

5. **Deploy only if the user says yes now.** Never deploy on your own, and never deploy unrelated, uncommitted or
   unapproved changes with it.

6. Report it:
   - deployed and reachable: `blog.mjs published <id> --live --url https://…/the-article`
   - added to the project, not deployed: `blog.mjs published <id> --not-live --note "Waiting for the user's deploy."`
     Add `--url https://…/the-article`, its address once it is deployed: The Fifth Coconut looks there every few minutes
     and marks it live by itself. If it waits in a pull request or on a branch, add
     `--review https://…` with its address, so the brand can open it from the Blog page.
   - not possible: `blog.mjs publish-failed <id> "<one sentence: why>"`
