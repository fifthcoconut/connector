#!/usr/bin/env node
// SessionStart hook. In a project connected to The Fifth Coconut, ask the dashboard whether the owner is waiting for
// something here: a test environment setup, a Blog Writer setup, or Blog Writer work (ideas, drafts, edit rounds,
// publishing). Only then does Claude get a short note; otherwise this prints nothing. Silent (and harmless) in every
// other project, offline, or when the dashboard does not answer quickly.
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CONNECTOR_VERSION, TASK_FILES, callApi, findProject, older, readBlog, readConfig, readKey, readTest, tfcDir, versionIn } from "../lib/project.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;
let data = {};
try { data = JSON.parse(input); } catch { /* no input: use the current folder */ }

const root = findProject(data?.cwd || process.cwd());
if (!root) process.exit(0);
let config, key;
try { config = readConfig(root); key = readKey(root); } catch { process.exit(0); }
if (!key || !config?.reports_url) process.exit(0);

// One tool failing (or an older dashboard without it) never hides the other.
const ask = async (path) => {
  try {
    const r = await callApi(config, key, "GET", path, undefined, 4000);
    return r.status === 200 ? r.data : null;
  } catch { return null; }
};
const [test, blog] = await Promise.all([ask("test-environment"), ask("blog")]);
const notes = [];

if (test?.requested) {
  notes.push(`The owner of The Fifth Coconut asked for a test environment for this project (brand '${config.brand}'). `
    + (readTest(root)
      ? "This project already has .fifthcoconut/test.json. At a natural moment, tell the user and offer to run /fifthcoconut:setup-test to check the setup and register it again. "
      : "At a natural moment (not in the middle of other work), tell the user in one or two sentences and ask whether to run /fifthcoconut:setup-test now. ")
    + "Do not start it without the user's yes; it changes the project's configuration.");
}

if (blog?.setup_requested) {
  notes.push(`The owner of The Fifth Coconut asked to set up the Blog Writer for this project (brand '${config.brand}'). `
    + (!readBlog(root) ? "It also adds a Blog page to this project's own admin panel. "
      : readBlog(root).panel ? "This project already has .fifthcoconut/blog.json; the setup checks it and registers it again. "
        : "The blog is already set up here; what is missing is the Blog page in this project's own admin panel, which the setup adds. ")
    + "At a natural moment (not in the middle of other work), tell the user in one or two sentences and ask whether to run "
    + "/fifthcoconut:setup-blog-writer now. Do not start it without the user's yes.");
}

// The plugin's copies in this project (the Blog page, the cloud task's files): is this plugin newer?
const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), "..");
const newer = [];
const folder = readBlog(root)?.panel?.folder;
if (folder && existsSync(join(root, folder, "panel.js"))) {
  const have = versionIn(join(root, folder, "server.mjs"), "PANEL_VERSION");
  const now = versionIn(join(PLUGIN, "skills/setup-blog-writer/panel/core/server.mjs"), "PANEL_VERSION");
  if (now && older(have, now)) newer.push(`the Blog page in ${folder} (${have ?? "an older version"} → ${now})`);
}
const task = join(tfcDir(root), "task");
const read = (f) => { try { return readFileSync(f, "utf8"); } catch { return null; } };
if (existsSync(task) && older(versionIn(join(task, "lib/project.mjs"), "CONNECTOR_VERSION"), CONNECTOR_VERSION)
  && TASK_FILES.some(([from, to]) => read(join(PLUGIN, from)) !== read(join(task, to)))) newer.push("the cloud task's files in .fifthcoconut/task");
const asked = Boolean(blog?.update?.requested_at);
if (newer.length || asked) {
  notes.push(`${asked ? `The owner of The Fifth Coconut asked to update the Blog Writer's files in this project (brand '${config.brand}'). ` : ""}`
    + (newer.length ? `A newer version is available: ${newer.join(", ")}. At a natural moment (not in the middle of other work), tell the user in one or two sentences and ask whether to run /fifthcoconut:update-blog-writer now. Do not start it without the user's yes; the user also decides when to deploy it.`
      : "This plugin has nothing newer than what the project has, so the plugin itself needs an update first: at a natural moment, tell the user to update the fifthcoconut plugin (/plugin), then run /fifthcoconut:update-blog-writer."));
}

const jobs = blog?.jobs;
if (blog?.set_up && jobs) {
  const count = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const write = (jobs.drafts ?? []).filter((d) => d.kind === "write").length;
  const revise = (jobs.drafts ?? []).filter((d) => d.kind === "revise").length;
  const publish = (jobs.publish ?? []).length;
  const waiting = [
    jobs.ideas && "research for new article ideas", write && count(write, "draft to write", "drafts to write"),
    revise && `${count(revise, "draft")} with review comments`, publish && count(publish, "article to publish", "articles to publish"),
  ].filter(Boolean);
  if (waiting.length) {
    notes.push(`The Fifth Coconut's Blog Writer has work waiting for this project (brand '${config.brand}'): ${waiting.join(", ")}. `
      + "At a natural moment (not in the middle of other work), tell the user in one or two sentences and ask whether to run "
      + "/fifthcoconut:blog now. Do not start it without the user's yes.");
  }
}

if (notes.length) console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: notes.join("\n\n") } }));
