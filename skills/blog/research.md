# Research: a ranked list of article ideas

**Goal:** about 10 articles this brand should write next, each answering a real question its readers ask, with the
evidence behind it. The owner accepts or rejects them in the dashboard.

**Never invent numbers.** Search volumes come only from keyword data you actually read in this run (a file the
project keeps, a tool's export, a page you opened). Otherwise describe the evidence in words ("4 forum questions this
month"). Write titles, angles, reasons and the summary in the blog's language, plainly, without marketing words.

## 1. Read the context

1. The approved knowledge (`blog.mjs knowledge`): what the brand offers, its audience and who it is **not** for,
   content rules and claims to avoid, authors, `seo` (markets, search phrases, where keyword data is kept) and `blog`
   (topics, format).
2. `.fifthcoconut/blog.json`: language, topics, where articles live.
3. The existing articles in `articles_path`: for each, its title and **all its subheadings**. They show which
   questions the blog already answers, not only in titles.
4. Keyword data the project keeps, if `seo` knowledge or the project points to some (a keyword report, a CSV, a
   Search Console export). Note its date; if it is older than 30 days, start the summary by saying so.

## 2. Past ideas and the owner's decisions

```
node "<this skill's base directory>/blog.mjs" ideas
```

- Never propose again anything `accepted`, `approved`, `published` or `rejected`, nor the same topic under a new slug
  (the dashboard refuses those slugs).
- Read the `decision_note`s and apply them as preferences ("too technical" → rank similar topics lower).
- An idea still `new` may come back only if it is still among the strongest. Keep its slug, and say in `reason` that
  it was proposed before.

## 3. Collect candidates

Gather 20–30 raw candidates. For every source you try, record its name, whether it worked (`ok`) and a short note.
If a source blocks or fails, mark it `ok: false` with the error and go on.

- **Keyword data** from step 1.4 (one source entry each).
- **Search**: the brand's main phrases in its language and market. What do the top results answer, and what not?
- **Questions people ask**: forums, communities and Q&A sites where the brand's readers ask (as `seo` knowledge or
  the audience suggests). Link the specific threads, not a feed or a search page.
- **Seasons and dates** in the next 4–12 weeks that matter to this audience.
- **Existing articles** and **past ideas** (one entry each, e.g. "24 articles, 186 subheadings").

A trend is not an article yet: turn it into **a reader's question** before it counts as a candidate.

## 4. Filter

Drop anything that:
- the knowledge excludes (audience it is not for, topics the content rules rule out), or that is company news or thin
  filler;
- duplicates or largely overlaps an existing article (compare with the **subheadings** too) or a past idea; keep it
  only if it goes clearly deeper, and then name that article and section in `reason`;
- would need a claim the content rules forbid, or a fact about the brand that approved knowledge doesn't have.

## 5. Score, then a second opinion

Score each remaining candidate 0–5:

| Key | What | How |
|---|---|---|
| `demand` | How many people ask | From real monthly search numbers when you have them: 0 = no data, 1 = 1–49, 2 = 50–199, 3 = 200–499, 4 = 500–999, 5 = 1 000+. Without numbers at most 2, and only with concrete evidence (autocomplete phrasing, repeated questions). |
| `winnability` | Can this blog win the search | 5 = no good answer in the brand's language; 3 = answers exist but are generic or dated; 1 = solid guides answer exactly this; 0 = big sites own it. Say what you saw. |
| `value` | Value for the business | 5 = the reader is about to buy something sizeable; 3 = a likely ordinary purchase; 1 = rarely leads to one; 0 = never. |
| `timing` | Timeliness | Articles need about 4–6 weeks to be found. 5 = rising now, or its season peaks 6–12 weeks from today; 3 = steady all year; 1 = peak less than ~4 weeks away (say "next year" in `timing`); 0 = fading. |

`score` = 6×demand + 5×winnability + 6×value + 3×timing (0–100). Rank by score.

**Second opinion:** give the top ~15 candidates *without their scores* to a subagent (the Agent tool), together with
the knowledge and the existing articles' titles and subheadings, and ask it to flag weak or unverifiable demand
evidence, conflicts with the content rules, and near-duplicates of existing articles or sections. Demote or drop what
it rightly flags; put its remark for a kept idea in `reviewer_note`.

Keep the best **10** (fewer if fewer are good).

## 6. Send the run

Write `.fifthcoconut/blog/run.json`:

```json
{
  "label": "2026-W52",
  "summary": "One or two sentences: the strongest signal, and what didn't work in this run.",
  "candidate_count": 26,
  "sources": [
    { "name": "Keyword report", "ok": true, "note": "report of 2026-12-01", "date": "2026-12-01" },
    { "name": "Forum: example.com/3d", "ok": false, "note": "403, blocked" }
  ],
  "ideas": [
    {
      "rank": 1, "score": 74, "scores": { "demand": 4, "winnability": 4, "value": 3, "timing": 4 },
      "title": "The reader's question?", "slug": "the-readers-question",
      "angle": "What the article answers, in one line.", "reason": "Why now, in one or two sentences.",
      "audience": "Which reader group (from audience knowledge)", "author": "A name from people knowledge, or null",
      "timing": null, "search_phrases": ["phrase", "phrase"], "demand": "1 230/month (Google), peaks in December",
      "keywords": [{ "phrase": "phrase", "volume": 260, "source": "Google Keyword Planner" }], "keywords_more": 12,
      "sources": [{ "label": "Forum: the same question, asked 4 times this month", "url": "https://…" }],
      "reviewer_note": null
    }
  ]
}
```

- `label`: the ISO week (`date +%G-W%V`). `slug`: lowercase ASCII words joined by hyphens, not an existing article's.
- `author`: by the `people` knowledge (who covers which topics); `null` if it doesn't say.
- `keywords`: only numbers you read in this run; `volume: null` where the data has none; at most 15 rows.
  `keywords_more`: how many more phrases the data has for this idea.
- `sources`: up to 12 pages a person can open to check the evidence.
- Limits: title 200 characters, angle 500, reason 1000, demand 500, summary 2000.

```
node "<this skill's base directory>/blog.mjs" run .fifthcoconut/blog/run.json
```

If it answers with `details`, fix them and send again (at most 3 tries). Sending clears the owner's request.
