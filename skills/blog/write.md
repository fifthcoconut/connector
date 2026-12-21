# Writing a draft, and edit rounds

For each entry of `jobs.drafts`:

```
node "<this skill's base directory>/blog.mjs" idea <id>
```

It prints the idea (title, angle, reason, audience, suggested author, search phrases, keywords, sources, the owner's
note) and, for an edit round, `revision`: the owner's comment threads. The current draft, if there is one, is saved to
`.fifthcoconut/blog/drafts/<slug>.md`. **If `revision` is not null, follow "Edit round" below.**

## First draft (or a rewrite from scratch)

1. `blog.mjs start <id>`. If it says another session is already on it, leave this job alone. From here on, if anything fails, send `blog.mjs fail <id> "<one sentence: what went
   wrong>"` before going on with the next job.

2. **Read** the approved knowledge (all of it: facts, `content_rules` and `claims`, `tone_of_voice`, `audience`,
   `people`, `blog`), `.fifthcoconut/blog.json`, and the 2–3 existing articles closest to the topic: match their tone,
   and don't repeat a section they already cover (link to them instead).

3. **Write** `.fifthcoconut/blog/drafts/<slug>.md` in exactly this format:

   ```markdown
   ---
   slug: the-readers-question
   title: The reader's question?
   description: The meta description: the answer first, then what the reader gets.
   card: The teaser on the blog's list page (only if the blog has cards)
   topic: one of the topics in blog.json
   author: a name from people knowledge
   searches:
     - the 2–3 searches this article should answer first
   ---

   # The reader's question?

   **The short answer's label, if the blog uses one**

   The short answer: one paragraph that answers the question in its first sentence, then the key condition, then the
   next step for the reader.

   ## A section heading

   Paragraphs, lists (- or 1.), tables (| … |), **bold**, *italic*, links ([text](/path) or [text](https://…)).

   ::: image
   shows: what the image shows
   caption: one sentence with the takeaway
   plan: what must be made and how (a screenshot of …, a diagram of …), or "photo" if only a real photo works
   :::
   ```

   - `title` and the `#` heading are the same: a real question a reader would type, in the blog's language.
   - `slug`: the idea's slug, unless an article with that address already exists; then a close, unused one.
   - Lengths: meet the ranges in `blog.json` → `checks` (the meta description and card in characters, the short
     answer and the body in words). Never pad to reach them.
   - The body follows the `blog` and `content_rules` knowledge (structure, calls to action, what never to say) and
     the voice of `tone_of_voice`. Answer first, then explain with a concrete example; label hypothetical examples as
     examples, never as real customers.
   - Links: site paths (`/…`) for the brand's own pages and articles.
   - No HTML, and no "related articles" list (the site makes it, if it has one).
   - If the article can't be written truthfully with the approved knowledge, don't write a weaker one: send
     `blog.mjs fail <id> "<which fact is missing from brand knowledge>"`.

4. **Check** it (nothing is saved):

   ```
   node "<this skill's base directory>/blog.mjs" check <id> .fifthcoconut/blog/drafts/<slug>.md
   ```

   Fix every problem and every failed check and run it again (at most 3 rounds). A check that still fails after
   that is shown to the owner as it is.

5. **Send** it: `blog.mjs draft <id> .fifthcoconut/blog/drafts/<slug>.md`. The owner now reviews it in the
   dashboard.

## Edit round (the owner's comments)

`revision` is `{ id, threads }`; each thread has `comment_id`, `target` (`text` = highlighted article text, `meta` =
the meta description, `card` = the card text, `general` = anywhere), `quote` (the highlighted text, or null),
`quote_context` (the text around it, with the quote in `[[…]]`), `section` (the heading above it), `comment` and
`replies` (the discussion after it; the last word counts).

**Change only what the comments ask for, and nothing else.**

1. `blog.mjs start <id> <revision id>` (if another session is already on it, leave it alone). If anything fails, send `blog.mjs fail <id> "<one sentence>" <revision id>`;
   the previous version stays as it was.
2. Open `.fifthcoconut/blog/drafts/<slug>.md` (the current version, saved by `blog.mjs idea`).
3. For each thread, make the smallest edit that does what the comment asks:
   - `text`: find the quoted passage (use `quote_context` if it occurs more than once) and edit there;
   - `meta`: edit only the `description` header field; `card`: only the `card` field;
   - `general`: may be about any part, including other header fields.
   - **Leave every other sentence, heading, image block and header field exactly as it is.** No rewording "while
     you're there", no reformatting, no reordering.
   - If a comment asks for something the content rules forbid, or a fact approved knowledge doesn't have, don't do
     it, and say why in that thread's `change`.
   - If a thread only asks a question, answer it in `change` and change nothing.
4. `blog.mjs check …` as above; if an edit pushed a length out of range, adjust only the edited part.
5. Write `.fifthcoconut/blog/edits.json`:

   ```json
   { "revision_id": "<revision id>", "summary": "1–3 sentences, in the owner's language (English unless the comments are in another): what this round changed",
     "edits": [{ "comment_id": "<each thread's comment_id>", "change": "what was changed for this comment, quoting the new wording briefly, or why nothing was" }] }
   ```

   `edits` needs exactly one entry per thread.
6. `blog.mjs draft <id> .fifthcoconut/blog/drafts/<slug>.md .fifthcoconut/blog/edits.json`. The dashboard shows it as
   the next version and closes the comments.
