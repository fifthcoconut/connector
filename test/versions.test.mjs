// node --test connector/test
// The Blog page and the cloud task's files are copies in brands' projects. Each says its version, and The Fifth Coconut
// says when a newer one exists, so a change to those files must come with a new version (see versions.json).
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFile } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { CONNECTOR_VERSION, TASK_FILES, older, versionIn } from "../lib/project.mjs";

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const CORE = join(PLUGIN, "skills/setup-blog-writer/panel/core");
const recorded = JSON.parse(readFileSync(join(PLUGIN, "test/versions.json"), "utf8"));
// the version lines themselves don't count as a change
const hash = (files) => createHash("sha256").update(files.map((f) => readFileSync(f, "utf8")
  .replace(/(PANEL_VERSION|CONNECTOR_VERSION) = "[\d.]+"/g, "$1").replace(/tfc-blog [\d.]+/g, "tfc-blog")).join("\0")).digest("hex").slice(0, 16);
const PANEL_VERSION = versionIn(join(CORE, "server.mjs"), "PANEL_VERSION");

test("the version numbers agree", () => {
  assert.equal(CONNECTOR_VERSION, JSON.parse(readFileSync(join(PLUGIN, ".claude-plugin/plugin.json"), "utf8")).version);
  for (const f of readdirSync(CORE)) {
    const marks = [...readFileSync(join(CORE, f), "utf8").matchAll(/tfc-blog ([\d.]+)/g)].map((m) => m[1]);
    for (const m of marks) assert.equal(m, PANEL_VERSION, `${f} says tfc-blog ${m}`);
  }
  assert.equal(recorded.panel.version, PANEL_VERSION, "test/versions.json panel.version");
  assert.ok(!older(CONNECTOR_VERSION, recorded.task.version), "test/versions.json task.version is newer than the plugin");
});

test("changed Blog page files come with a new PANEL_VERSION", () => {
  const now = hash(readdirSync(CORE).sort().map((f) => join(CORE, f)));
  assert.equal(now, recorded.panel.hash, `The Blog page's files changed. Raise PANEL_VERSION in server.mjs (and "tfc-blog x.y.z" at the top of each file), then set test/versions.json panel to {"version": that, "hash": "${now}"}, and PANEL_LATEST in the dashboard (web/src/lib/blog-versions.ts).`);
});

test("changed cloud task files come with this plugin's version", () => {
  const now = hash(TASK_FILES.map(([from]) => join(PLUGIN, from)));
  assert.equal(now, recorded.task.hash, `The cloud task's files changed. Set test/versions.json task to {"version": "${CONNECTOR_VERSION}" (raise the plugin version first if it was released), "hash": "${now}"}, and TASK_LATEST in the dashboard (web/src/lib/blog-versions.ts).`);
});

test("a session in a project with older copies is told about /fifthcoconut:update-blog-writer", async () => {
  const root = mkdtempSync(join(tmpdir(), "tfc-update-"));
  try {
    mkdirSync(join(root, ".fifthcoconut"));
    // the dashboard can't be reached here: the note comes from the files alone
    writeFileSync(join(root, ".fifthcoconut/config.json"), JSON.stringify({ brand: "acme", reports_url: "http://127.0.0.1:9/api/brands/acme/reports" }));
    writeFileSync(join(root, ".fifthcoconut/key"), "tfck_test\n");
    writeFileSync(join(root, ".fifthcoconut/blog.json"), JSON.stringify({ articles_path: "blog/", panel: { url: "https://acme.example/admin/blog", folder: "admin/tfc-blog" } }));
    const hook = () => new Promise((ok) => { const p = execFile(process.execPath, [join(PLUGIN, "hooks/session-start.mjs")], (e, out) => ok(out)); p.stdin.end(JSON.stringify({ cwd: root })); });
    cpSync(CORE, join(root, "admin/tfc-blog"), { recursive: true });
    assert.equal(await hook(), ""); // up to date
    const server = join(root, "admin/tfc-blog/server.mjs");
    writeFileSync(server, readFileSync(server, "utf8").replace(/PANEL_VERSION = "[\d.]+"/, 'PANEL_VERSION = "1.0.0"'));
    const note = JSON.parse(await hook()).hookSpecificOutput.additionalContext;
    assert.match(note, /admin\/tfc-blog \(1\.0\.0 → [\d.]+\).*\/fifthcoconut:update-blog-writer/);
    writeFileSync(server, "// a page from before versions\n");
    assert.match(await hook(), /an older version/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});

test("labels lists the words brand.js doesn't translate yet", async () => {
  const root = mkdtempSync(join(tmpdir(), "tfc-labels-"));
  try {
    mkdirSync(join(root, ".fifthcoconut")); mkdirSync(join(root, "p"));
    writeFileSync(join(root, ".fifthcoconut/config.json"), JSON.stringify({ brand: "acme", reports_url: "https://tfc.test/api/brands/acme/reports" }));
    const run = () => new Promise((ok) => execFile(process.execPath, [join(PLUGIN, "skills/setup-blog-writer/panel.mjs"), "labels", "p"], { cwd: root }, (e, out) => ok(out)));
    writeFileSync(join(root, "p/brand.js"), readFileSync(join(PLUGIN, "skills/setup-blog-writer/panel/brand/brand.js"), "utf8"));
    assert.match(await run(), /English/);
    writeFileSync(join(root, "p/brand.js"), 'configureBlogPanel({\n  locale: "hu",\n  labels: {\n    title: "Blog", refresh: "Frissítés {n}",\n  },\n});\n');
    const out = await run();
    assert.match(out, /updateAvailable: "A newer version/);
    assert.doesNotMatch(out, /\b(title|refresh):/);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
