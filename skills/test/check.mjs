#!/usr/bin/env node
// Check this project's test site and report the test deploy to The Fifth Coconut.
// Usage (from the project root): node check.mjs [--no-report]
// Opens each page in .fifthcoconut/test.json "check_paths" (default "/") on the test site, then sends the commit, the
// branch, whether there were uncommitted changes, and each page's answer. Never code, never page contents.
// For a password-protected test site, put "user:password" in .fifthcoconut/test-auth (git-ignored) to check behind it.
import { execFileSync } from "node:child_process";
import { apiUrl, findProject, readConfig, readKey, readTest, readTestAuth } from "../../lib/project.mjs";

const fail = (msg) => { console.error(`Not reported: ${msg}`); process.exit(1); };
const noReport = process.argv.includes("--no-report");

const root = findProject();
if (!root) fail("this project is not connected (.fifthcoconut/config.json not found). Run /fifthcoconut:onboard first.");
const config = readConfig(root);
const key = readKey(root);
if (!key && !noReport) fail(".fifthcoconut/key is missing. Ask the owner for a new connection code and run /fifthcoconut:onboard.");
const test = readTest(root);
if (!test) fail("no test environment is set up here (.fifthcoconut/test.json is missing). Run /fifthcoconut:setup-test first.");

const git = (...args) => { try { return execFileSync("git", args, { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return null; } };
const commit = git("rev-parse", "HEAD");
const branch = git("rev-parse", "--abbrev-ref", "HEAD");
const status = git("status", "--porcelain", "--", ".", ":(exclude).fifthcoconut"); // the connector's own files do not count

const base = String(test.url).replace(/\/+$/, "");
const paths = (Array.isArray(test.check_paths) && test.check_paths.length ? test.check_paths : ["/"]).slice(0, 20).map(String);
const auth = readTestAuth(root);
const headers = { "User-Agent": "fifthcoconut-connector test check", ...(auth ? { Authorization: `Basic ${Buffer.from(auth).toString("base64")}` } : {}) };

const checks = await Promise.all(paths.map(async (path) => {
  const started = Date.now();
  try {
    const res = await fetch(base + (path.startsWith("/") ? path : `/${path}`), { headers, redirect: "follow", signal: AbortSignal.timeout(15000) });
    await res.arrayBuffer().catch(() => null);
    const ok = res.status < 400;
    const error = ok ? null : res.status === 401 || res.status === 403
      ? (auth ? "the password was refused" : "asked for a password (put user:password in .fifthcoconut/test-auth to check behind it)")
      : `answered ${res.status}`;
    return { path, status: res.status, ok, ms: Date.now() - started, error };
  } catch (e) {
    return { path, status: null, ok: false, ms: null, error: e.name === "TimeoutError" ? "no answer within 15 s" : "could not be reached" };
  }
}));

const passed = checks.filter((c) => c.ok).length;
const lines = checks.map((c) => `  ${c.ok ? "ok  " : "FAIL"} ${c.path} ${c.status ?? "-"}${c.error ? ` (${c.error})` : ""}`);
console.log(`${base}: ${passed} of ${checks.length} page(s) answered as expected.\n${lines.join("\n")}`);
if (noReport) process.exit(0);

let res, answer;
try {
  res = await fetch(apiUrl(config, "test-deploys"), {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ url: base, commit, branch: branch === "HEAD" ? null : branch, uncommitted: Boolean(status), deployed_at: new Date().toISOString(), checks }),
  });
  answer = await res.json().catch(() => ({}));
} catch (e) { fail(`could not reach ${apiUrl(config, "test-deploys")} (${e.message}).`); }
if (res.status === 401) fail("the key was refused (the brand was disconnected or deleted). Ask the owner for a new connection code.");
if (res.status === 409) fail("The Fifth Coconut has no test environment registered for this brand. Run /fifthcoconut:setup-test.");
if (!res.ok) fail(answer.error ?? `the server answered ${res.status}.`);
console.log(`Reported to The Fifth Coconut: ${commit ? commit.slice(0, 7) : "unknown commit"}${status ? " with uncommitted changes" : ""}, checks ${answer.result.replace("_", " ")}.`);
