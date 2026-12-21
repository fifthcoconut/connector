// node --test connector/test
import assert from "node:assert/strict";
import { execFile, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

const TASK = join(dirname(fileURLToPath(import.meta.url)), "..", "skills", "setup-blog-writer", "task.mjs");
const FIRE = "https://api.anthropic.com/v1/claude_code/routines/trig_01ABCDEFGH/fire";
const TOKEN = "start-token-0123456789-abcdefghij";
let root, server, status;
const calls = [];

before(async () => {
  status = { available: true, key_created: true, connected: true, answered_at: "2026-01-01T00:00:00Z", last_error: null };
  server = createServer((q, r) => {
    let body = "";
    q.on("data", (d) => body += d).on("end", () => {
      calls.push({ method: q.method, path: q.url, auth: q.headers.authorization, body: body && JSON.parse(body) });
      r.setHeader("Content-Type", "application/json");
      r.end(JSON.stringify(q.url.endsWith("/task-key") ? { key: "tfct_secret" } : q.url.endsWith("/blog/task") && q.method === "GET" ? status : { ok: true, jobs: { ideas: false, drafts: [], publish: [] } }));
    });
  });
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  root = mkdtempSync(join(tmpdir(), "tfc-task-"));
  mkdirSync(join(root, ".fifthcoconut"));
  writeFileSync(join(root, ".fifthcoconut", "config.json"), JSON.stringify({ brand: "acme", reports_url: `http://127.0.0.1:${server.address().port}/api/brands/acme/reports` }));
  writeFileSync(join(root, ".fifthcoconut", "blog.json"), "{}");
  writeFileSync(join(root, ".fifthcoconut", "key"), "tfck_secret\n");
  writeFileSync(join(root, ".gitignore"), ".fifthcoconut/key");
  git("init", "-q", "-b", "main");
});
after(() => { server.close(); rmSync(root, { recursive: true, force: true }); });

const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", ...a], { cwd: root, encoding: "utf8" });
const file = (f) => join(root, ".fifthcoconut", f);
const run = (script, args, env = {}) => new Promise((ok) => execFile(process.execPath, [script, ...args], { cwd: root, env: { ...process.env, CLAUDE_CODE_REMOTE: "", ...env } },
  (e, out, err) => ok({ code: e ? e.code : 0, text: out + err })));

test("keeps the key and the start token out of git and out of the output", async () => {
  const k = await run(TASK, ["key"]);
  assert.equal(k.code, 0, k.text);
  assert.equal(readFileSync(file("task-key"), "utf8"), "tfct_secret\n");
  assert.equal(statSync(file("task-key")).mode & 0o077, 0);
  assert.ok(!k.text.includes("tfct_"));

  assert.equal((await run(TASK, ["connect"])).code, 1); // makes the file for the user to fill in
  writeFileSync(file("task-start"), "only something\n");
  assert.equal((await run(TASK, ["connect"])).code, 1);
  writeFileSync(file("task-start"), `URL: ${FIRE}\nToken: ${TOKEN}\n`);
  assert.equal(git("status", "--porcelain", "-uall").includes("task-"), false);
  const c = await run(TASK, ["connect"]);
  assert.equal(c.code, 0, c.text);
  assert.ok(!c.text.includes(TOKEN));
  assert.deepEqual(calls.at(-1), { method: "PUT", path: "/api/brands/acme/blog/task", auth: "Bearer tfck_secret", body: { fire_url: FIRE, token: TOKEN } });
  assert.equal(existsSync(file("task-start")), false);
});

test("the copy in the repository works in the cloud without a key of its own", async () => {
  assert.equal((await run(TASK, ["install"])).code, 0);
  assert.match((await run(TASK, ["install"])).text, /up to date/);
  const blog = file("task/skills/blog/blog.mjs");
  const key = readFileSync(file("key"));
  rmSync(file("key")); // a fresh clone on GitHub has none
  const r = await run(blog, ["status"], { CLAUDE_CODE_REMOTE: "true" });
  assert.equal(r.code, 0, r.text);
  assert.equal(calls.at(-1).path, "/api/brands/acme/blog");
  assert.equal(calls.at(-1).auth, undefined); // the cloud environment adds it on the way out
  assert.notEqual((await run(blog, ["status"])).code, 0); // on a computer the key is needed
  writeFileSync(file("key"), key);
});

test("check says what is not on GitHub yet, whatever branch is checked out", async () => {
  assert.match((await run(TASK, ["check"])).text, /no GitHub repository/);
  git("remote", "add", "origin", "https://github.com/acme/site.git");
  git("add", ".");
  git("commit", "-qm", "all");
  assert.match((await run(TASK, ["check"])).text, /main branch on GitHub yet/);
  git("update-ref", "refs/remotes/origin/main", "HEAD"); // as after a push
  git("checkout", "-qb", "other");
  const ok = await run(TASK, ["check"]);
  assert.equal(ok.code, 0, ok.text);
  writeFileSync(file("blog.json"), '{"changed":true}');
  assert.match((await run(TASK, ["check"])).text, /blog\.json/);
  status = { ...status, connected: false };
  assert.match((await run(TASK, ["check"])).text, /not connected/);
});
