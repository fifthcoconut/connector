#!/usr/bin/env node
// SessionStart hook. In a project connected to The Fifth Coconut, ask the dashboard whether the owner is waiting for
// something here: a test environment setup, a Blog Writer setup, or Blog Writer work (ideas, drafts, edit rounds,
// publishing). Only then does Claude get a short note; otherwise this prints nothing. Silent (and harmless) in every
// other project, offline, or when the dashboard does not answer quickly.
import { callApi, findProject, readBlog, readConfig, readKey, readTest } from "../lib/project.mjs";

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
    + "/fifthcoconut:setup-blog now. Do not start it without the user's yes.");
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
