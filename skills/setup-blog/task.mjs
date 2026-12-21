#!/usr/bin/env node
// The brand's cloud task: Blog Writer work starts as soon as it is asked for (see cloud-task.md). From the project root:
//   node task.mjs install            copy what the task follows into .fifthcoconut/task/ (to be committed)
//   node task.mjs key [--new]        get the key the task answers with into .fifthcoconut/task-key (git-ignored, never
//                                    printed); --new replaces the one in use
//   node task.mjs connect            send the task's start address and token, which the user saved in
//                                    .fifthcoconut/task-start (git-ignored), to The Fifth Coconut, and delete that file
//   node task.mjs test               start the task once and wait for its answer
//   node task.mjs check              is everything committed and pushed, and is the task connected?
import { execFileSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { callApi, findProject, readConfig, readKey, tfcDir } from "../../lib/project.mjs";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const fail = (msg) => { console.error(msg); process.exit(1); };
const [cmd, ...args] = process.argv.slice(2);
const root = findProject();
if (!root) fail("This project is not connected (.fifthcoconut/config.json not found). Run /fifthcoconut:onboard first.");
const config = readConfig(root);
const keyFile = join(tfcDir(root), "task-key");
const startFile = join(tfcDir(root), "task-start");

/** What the task needs: [from in the plugin, to in .fifthcoconut/task]. Same layout, so the scripts work unchanged. */
const FILES = [
  ["skills/setup-blog/task/TASK.md", "TASK.md"], ["lib/project.mjs", "lib/project.mjs"],
  ...["blog.mjs", "research.md", "write.md", "publish.md"].map((f) => [`skills/blog/${f}`, `skills/blog/${f}`]),
];
const same = (a, b) => existsSync(b) && readFileSync(a, "utf8") === readFileSync(b, "utf8");
const git = (...a) => { try { return execFileSync("git", a, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };

function ignore(line, why) {
  const gi = join(root, ".gitignore");
  const now = existsSync(gi) ? readFileSync(gi, "utf8") : "";
  if (!now.split(/\r?\n/).includes(line)) appendFileSync(gi, `${now && !now.endsWith("\n") ? "\n" : ""}# ${why}\n${line}\n`);
}
async function call(method, path, body) {
  const key = readKey(root);
  if (!key) fail(".fifthcoconut/key is missing. Ask the owner for a new connection code and run /fifthcoconut:onboard.");
  const r = await callApi(config, key, method, path, body).catch((e) => fail(`Could not reach The Fifth Coconut (${e.message}).`));
  if (r.status === 401) fail("The key was refused (the brand was disconnected or deleted). Ask the owner for a new connection code.");
  if (r.status >= 400) fail(r.data.error ?? `The Fifth Coconut answered ${r.status}.`);
  return r.data;
}

if (cmd === "install") {
  const done = [];
  for (const [from, to] of FILES) {
    const file = join(tfcDir(root), "task", to);
    if (same(join(PLUGIN, from), file)) continue;
    mkdirSync(dirname(file), { recursive: true });
    copyFileSync(join(PLUGIN, from), file);
    done.push(to);
  }
  ignore(".fifthcoconut/task-key", "The Fifth Coconut: the key of the brand's cloud task (secret)");
  ignore(".fifthcoconut/task-start", "The Fifth Coconut: the cloud task's start token, until it is connected (secret)");
  console.log(done.length ? `.fifthcoconut/task: ${done.join(", ")} written. Commit and push the folder: the task reads it from GitHub.` : ".fifthcoconut/task is up to date.");
} else if (cmd === "key") {
  ignore(".fifthcoconut/task-key", "The Fifth Coconut: the key of the brand's cloud task (secret)");
  if (existsSync(keyFile) && !args.includes("--new")) { console.log("The task's key is already in .fifthcoconut/task-key. (--new replaces it; the cloud environment then needs the new one.)"); process.exit(0); }
  const { key } = await call("POST", "blog/task-key", {});
  if (!key) fail("The Fifth Coconut sent no key.");
  writeFileSync(keyFile, `${key}\n`, { mode: 0o600 });
  chmodSync(keyFile, 0o600);
  console.log(`Saved to .fifthcoconut/task-key (git-ignored, not shown). It goes into the cloud environment as a network secret for ${new URL(config.reports_url).hostname}.`);
} else if (cmd === "connect") {
  ignore(".fifthcoconut/task-start", "The Fifth Coconut: the cloud task's start token, until it is connected (secret)");
  if (!existsSync(startFile)) {
    writeFileSync(startFile, "", { mode: 0o600 });
    fail("Created .fifthcoconut/task-start (git-ignored). The user pastes two lines into it, the start address and the token from the task's API trigger, and saves it. Then run this again.");
  }
  const text = readFileSync(startFile, "utf8");
  const fire_url = /https:\/\/api\.anthropic\.com\/\S+\/fire/.exec(text)?.[0];
  const token = text.replace(fire_url ?? "", " ").split(/\s+/).map((w) => w.replace(/^["']|["',]$/g, "")).filter((w) => w.length >= 20 && !w.includes("://")).sort((a, b) => b.length - a.length)[0];
  if (!fire_url || !token) fail("In .fifthcoconut/task-start there should be two lines: the start address (https://api.anthropic.com/…/fire) and the token.");
  await call("PUT", "blog/task", { fire_url, token });
  rmSync(startFile);
  console.log("Connected. The Fifth Coconut keeps the token encrypted; .fifthcoconut/task-start is deleted. Now run: task.mjs test");
} else if (cmd === "test") {
  const before = (await call("GET", "blog/task")).answered_at;
  const s = await call("POST", "blog/task/test", {});
  if (s.last_error) fail(`The task did not start: ${s.last_error}`);
  console.log("The task was started. Waiting for its answer (up to 4 minutes) …");
  const until = Date.now() + 240_000;
  while (Date.now() < until) {
    await new Promise((r) => setTimeout(r, 10_000));
    const { answered_at } = await call("GET", "blog/task");
    if (answered_at && answered_at !== before) { console.log("It works: the task reached The Fifth Coconut."); process.exit(0); }
  }
  fail("The task was started but has not reached The Fifth Coconut. The user opens its last run on claude.ai: it says what is wrong. Usual reasons: the network secret is missing, the wrong environment is chosen, or .fifthcoconut/task is not pushed.");
} else if (cmd === "check") {
  const problems = [];
  const old = FILES.filter(([from, to]) => !same(join(PLUGIN, from), join(tfcDir(root), "task", to))).map(([, to]) => to);
  if (old.length) problems.push(`missing or older in .fifthcoconut/task: ${old.join(", ")}. Run task.mjs install.`);
  if (!/github\.com[:/]/.test(git("remote", "get-url", "origin") ?? "")) problems.push("the project has no GitHub repository as origin; the task needs one.");
  else {
    const main = git("symbolic-ref", "--short", "refs/remotes/origin/HEAD") ?? ["origin/main", "origin/master"].find((b) => git("rev-parse", "--verify", "-q", b));
    const needed = [".fifthcoconut/config.json", ".fifthcoconut/blog.json", ...FILES.map(([, to]) => `.fifthcoconut/task/${to}`)];
    // compared as git blobs, so it works whatever branch is checked out
    const missing = !main ? needed : needed.filter((f) => !existsSync(join(root, f)) || git("rev-parse", "-q", "--verify", `${main}:${f}`) !== git("hash-object", f));
    if (missing.length) problems.push(`not on ${main ?? "the main branch on GitHub"} yet, or different there: ${missing.join(", ")}. The task reads that branch. (After a push from elsewhere, run git fetch first.)`);
  }
  const s = await call("GET", "blog/task");
  if (!s.available) problems.push("The Fifth Coconut can't keep start tokens yet: its owner has to set the server secret TASK_TOKEN_KEY.");
  if (!s.key_created) problems.push("the task has no key: run task.mjs key.");
  if (!s.connected) problems.push("the task is not connected: run task.mjs connect.");
  else if (s.last_error) problems.push(`the last start failed: ${s.last_error}`);
  else if (!s.answered_at) problems.push("the task has not answered yet: run task.mjs test.");
  if (problems.length) fail(`To fix:\n- ${problems.join("\n- ")}`);
  console.log(`OK: the task is connected, last answered ${s.answered_at}, and its files are on GitHub.`);
} else fail("Usage: task.mjs install | key [--new] | connect | test | check");
