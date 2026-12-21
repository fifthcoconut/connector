#!/usr/bin/env node
// The Blog page for the brand's own admin panel (see admin-panel.md). Usage, from the project root:
//   node panel.mjs install <folder>    copy the page into its own folder (an existing one is updated: theme.css and
//                                      brand.js are kept)
//   node panel.mjs key [--new]         get the page's key from The Fifth Coconut into .fifthcoconut/panel-key
//                                      (git-ignored, never printed); --new replaces the key that is in use
//   node panel.mjs env <file>          put the key into a git-ignored local settings file (.dev.vars, .env.local …)
//   node panel.mjs labels [<folder>]   the words the page has that brand.js doesn't translate yet (after an update)
//   node panel.mjs check [<api-url>]   is the page complete, is its key accepted, does no file hold the key? With the
//                                      page's local api address: is a visitor who is not signed in refused?
import { execFileSync } from "node:child_process";
import { appendFileSync, chmodSync, copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { apiUrl, callApi, findProject, readBlog, readConfig, readKey, tfcDir } from "../../lib/project.mjs";

const HERE = join(dirname(fileURLToPath(import.meta.url)), "panel");
const ENV_NAME = "TFC_BLOG_KEY";
const fail = (msg) => { console.error(msg); process.exit(1); };

const [cmd, ...args] = process.argv.slice(2);
const root = findProject();
if (!root) fail("This project is not connected (.fifthcoconut/config.json not found). Run /fifthcoconut:onboard first.");
const config = readConfig(root);
const keyFile = join(tfcDir(root), "panel-key");
const readPanelKey = () => (existsSync(keyFile) ? readFileSync(keyFile, "utf8").trim() || null : null);

/** A path inside the project, or stop. */
function inside(p) {
  const full = resolve(root, p);
  const rel = relative(root, full);
  if (!rel || rel.startsWith("..") || isAbsolute(rel)) fail(`'${p}' is not inside this project.`);
  return { full, rel };
}
const ignored = (file) => {
  try { execFileSync("git", ["check-ignore", "-q", file], { cwd: root, stdio: "ignore" }); return true; } catch { return false; }
};
const isGit = () => { try { execFileSync("git", ["rev-parse", "--git-dir"], { cwd: root, stdio: "ignore" }); return true; } catch { return false; } };

if (cmd === "install") {
  if (!args[0]) fail("Usage: panel.mjs install <folder> (a new folder of its own, e.g. src/tfc-blog)");
  const { full, rel } = inside(args[0]);
  if (existsSync(full) && !existsSync(join(full, "panel.js")) && readdirSync(full).length) fail(`${rel} already holds other files. Choose a new folder: the page keeps to itself.`);
  mkdirSync(full, { recursive: true });
  const done = [];
  for (const f of readdirSync(join(HERE, "core"))) {
    const to = join(full, f);
    const now = existsSync(to) ? readFileSync(to, "utf8") : null;
    if (now === readFileSync(join(HERE, "core", f), "utf8")) continue;
    copyFileSync(join(HERE, "core", f), to);
    done.push(`${f} ${now === null ? "added" : "updated"}`);
  }
  for (const f of readdirSync(join(HERE, "brand"))) {
    if (existsSync(join(full, f))) { done.push(`${f} kept`); continue; }
    copyFileSync(join(HERE, "brand", f), join(full, f));
    done.push(`${f} added (fill it in)`);
  }
  console.log(`${rel}: ${done.join(", ")}.`);
} else if (cmd === "key") {
  if (readPanelKey() && !args.includes("--new")) {
    console.log("The page's key is already in .fifthcoconut/panel-key. (--new replaces it; the page that is live then needs the new one.)");
    process.exit(0);
  }
  // keep it out of version control before it exists
  const gi = join(root, ".gitignore");
  const line = ".fifthcoconut/panel-key";
  const current = existsSync(gi) ? readFileSync(gi, "utf8") : "";
  if (!current.split(/\r?\n/).includes(line)) appendFileSync(gi, `${current && !current.endsWith("\n") ? "\n" : ""}# The Fifth Coconut Blog page key (secret)\n${line}\n`);
  const brandKey = readKey(root);
  if (!brandKey) fail(".fifthcoconut/key is missing. Ask the owner for a new connection code and run /fifthcoconut:onboard.");
  const r = await callApi(config, brandKey, "POST", "blog/panel-key", {}).catch((e) => fail(`Could not reach The Fifth Coconut (${e.message}).`));
  if (r.status !== 200 || !r.data.key) fail(r.data.error ?? `The Fifth Coconut answered ${r.status}.`);
  writeFileSync(keyFile, `${r.data.key}\n`, { mode: 0o600 });
  chmodSync(keyFile, 0o600);
  console.log(`Saved to .fifthcoconut/panel-key (git-ignored, not shown). The server needs it as the secret ${ENV_NAME}.`);
} else if (cmd === "env") {
  if (!args[0]) fail("Usage: panel.mjs env <file> (the project's git-ignored local settings file, e.g. .dev.vars)");
  const { full, rel } = inside(args[0]);
  const key = readPanelKey();
  if (!key) fail("There is no key yet: run panel.mjs key first.");
  if (isGit() && !ignored(rel)) fail(`${rel} is not git-ignored, so the key could be committed. Add it to .gitignore first.`);
  const now = existsSync(full) ? readFileSync(full, "utf8") : "";
  const row = `${ENV_NAME}=${key}`;
  const re = new RegExp(`^${ENV_NAME}=.*$`, "m");
  writeFileSync(full, re.test(now) ? now.replace(re, row) : `${now}${now && !now.endsWith("\n") ? "\n" : ""}${row}\n`, { mode: 0o600 });
  console.log(`${ENV_NAME} is set in ${rel} (not shown).`);
} else if (cmd === "check") {
  const problems = [];
  const good = [];
  const panel = readBlog(root)?.panel;
  if (!panel?.folder || !panel?.url) problems.push('.fifthcoconut/blog.json has no "panel": { "url", "folder" }.');
  else {
    const { full, rel } = inside(panel.folder);
    const wrong = readdirSync(join(HERE, "core")).filter((f) => !existsSync(join(full, f)) || readFileSync(join(full, f), "utf8") !== readFileSync(join(HERE, "core", f), "utf8"));
    if (wrong.length) problems.push(`${rel}: missing, older or changed: ${wrong.join(", ")}. Run panel.mjs install ${rel}; changes for this project belong in theme.css and brand.js.`);
    else good.push(`${rel} is complete`);
    for (const f of readdirSync(join(HERE, "brand"))) if (!existsSync(join(full, f))) problems.push(`${rel}/${f} is missing.`);
    const files = existsSync(full) ? readdirSync(full, { recursive: true }).filter((f) => statSync(join(full, String(f))).isFile()) : [];
    const leaked = files.filter((f) => /tfcp_[A-Za-z0-9_-]{20,}/.test(readFileSync(join(full, String(f)), "utf8")));
    if (leaked.length) problems.push(`The key is written in ${leaked.join(", ")}. Remove it, and replace the key: panel.mjs key --new.`);
  }
  const key = readPanelKey();
  if (!key) problems.push("There is no key: run panel.mjs key.");
  else {
    const res = await fetch(apiUrl(config, "blog-panel"), { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (!res) problems.push("The Fifth Coconut can't be reached, so the key was not checked.");
    else if (res.status === 401) problems.push("The key is refused (it was replaced, or the owner turned the page off). Ask the user, then run panel.mjs key --new.");
    else if (!res.ok) problems.push(`The Fifth Coconut answered ${res.status}.`);
    else good.push("the key is accepted");
  }
  if (args[0]) {
    const res = await fetch(args[0], { redirect: "manual", signal: AbortSignal.timeout(20000) }).catch(() => null);
    if (!res) problems.push(`${args[0]} does not answer.`);
    else if ([301, 302, 303, 307, 308, 401, 403].includes(res.status)) good.push(`a visitor who is not signed in is refused (${res.status})`);
    else problems.push(`${args[0]} answered ${res.status} to a visitor who is not signed in; it must refuse (401, 403 or the sign-in page).`);
  }
  if (good.length) console.log(`OK: ${good.join("; ")}.`);
  if (problems.length) fail(`To fix:\n- ${problems.join("\n- ")}`);
} else if (cmd === "labels") {
  const folder = args[0] ?? readBlog(root)?.panel?.folder;
  if (!folder) fail("Usage: panel.mjs labels <folder> (the page's folder; blog.json has no panel yet)");
  const { full, rel } = inside(folder);
  if (!existsSync(join(full, "brand.js"))) fail(`${rel}/brand.js is missing.`);
  const pairs = (text) => new Map([...text.matchAll(/(\w+):\s*"((?:[^"\\]|\\.)*)"/g)].map((m) => [m[1], m[2]]));
  const all = pairs(/DEFAULT_LABELS = \{([\s\S]*?)\n\};/.exec(readFileSync(join(HERE, "core", "panel.js"), "utf8"))?.[1] ?? "");
  const brandJs = readFileSync(join(full, "brand.js"), "utf8");
  const own = /\blabels:\s*\{([\s\S]*?)\n\s*\}/.exec(brandJs);
  if (!own || /\blocale:\s*["']en\b/.test(brandJs)) { console.log(`${rel}/brand.js sets no labels: the page is in English. Nothing to translate.`); process.exit(0); }
  const have = pairs(own[1]);
  const missing = [...all].filter(([k]) => !have.has(k));
  console.log(missing.length ? `Not translated in ${rel}/brand.js yet (they show in English). Add each to labels, in the admin panel's wording:\n${missing.map(([k, v]) => `  ${k}: "${v}"`).join("\n")}` : `${rel}/brand.js translates every label.`);
} else fail("Usage: panel.mjs install <folder> | key [--new] | env <file> | labels [<folder>] | check [<api-url>]");
