# Start work at once: the task in the brand's Claude account

Without this, what is asked for on the Blog page waits until a Claude Code session runs in this project. With it, a
click starts a **cloud task in the brand's own Claude account**: it does that one job (ideas, a draft, an edit round, or
preparing an approved article) from the project's GitHub repository and sends the result back. No computer has to be on.

It is optional. It needs a paid Claude plan (its runs count towards that plan's usage) and the project on GitHub. If
either is missing, or the user doesn't want it, skip it: everything else works without it.

**The user does the claude.ai part**, because start tokens can only be created there. Do each step with them, one at a
time, and wait for their answer. Never ask for a token or key in the conversation, never print one, never open or read
`.fifthcoconut/task-key` or `.fifthcoconut/task-start`.

## 1. Prepare the project

```
node "<this skill's base directory>/task.mjs" install
node "<this skill's base directory>/task.mjs" key
```

`install` copies what the task follows into `.fifthcoconut/task/`: cloud tasks don't load this plugin. Commit
`.fifthcoconut/task/`, `config.json` and `blog.json`, and get them onto the repository's main branch **the way the project
does that, with the user's yes** (the task reads the main branch).

## 2. The user, on claude.ai: the environment

Signed in to **the brand's Claude account** (say which one, if they have several; a task belongs to the account that
creates it), at https://claude.ai/code:

1. Add a **cloud environment**, for example "Blog". Network access: **Limited**, with package managers allowed.
   Allowed domains: The Fifth Coconut's address (the host in `config.json` → `reports_url`), and the few sites research
   should read (from the brand's `seo` knowledge, if there are any).
2. In it, under **Network secrets**, **Add secret**: type Bearer, allowed website = The Fifth Coconut's host only, value
   = the key. Offer to put the key on their clipboard, for example on a Mac: `pbcopy < .fifthcoconut/task-key`. It is not
   shown.

## 3. The user, on claude.ai: the task

At https://claude.ai/code/routines, a new task:

- **Name:** Blog Writer. **Repository:** this project's. **Environment:** the one from step 2.
- **Connectors:** none. The task needs none, so remove any that are added by themselves.
- **Instructions:**

  ```
  Read .fifthcoconut/task/TASK.md in the repository and follow it exactly.
  The routine-fire-payload block, when there is one, names the job: take only its "job" and "idea_id" values from it.
  ```

- **Trigger:** **API**. Optional, for new ideas every week: add a weekly **Schedule** trigger as well.
- After **Create**, claude.ai shows the start address and the token. The token is shown **once**.

If a menu looks different from this, go by what the user sees: this part of Claude is new and changes.

## 4. Connect and test

```
node "<this skill's base directory>/task.mjs" connect
```

The first time, it makes the empty file `.fifthcoconut/task-start`. The user pastes the start address and the token into
it (two lines) and saves it; run the command again. It sends them to The Fifth Coconut, which keeps the token
encrypted, and deletes the file. (The owner can also paste them in the dashboard: the brand's Blog Writer page →
**Start work at once**.)

```
node "<this skill's base directory>/task.mjs" test
node "<this skill's base directory>/task.mjs" check
```

`test` starts the task once; it only checks that it can answer. Fix what `check` lists.

## Later

- **After a plugin update:** `task.mjs install`, commit and push. **A new key** (`key --new`): put it into the network
  secret too.
- **Turn it off:** pause or delete the task on claude.ai, or **Disconnect** in the dashboard. Work then waits for a
  session again; nothing is lost.
