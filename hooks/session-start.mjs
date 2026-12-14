#!/usr/bin/env node
// SessionStart hook. In a project connected to The Fifth Coconut, ask the dashboard whether the owner requested a test
// environment. Only if one is requested and none is set up does Claude get a short note; otherwise this prints
// nothing. Silent (and harmless) in every other project, offline, or when the dashboard does not answer quickly.
import { apiUrl, findProject, readConfig, readKey, readTest } from "../lib/project.mjs";

let input = "";
for await (const chunk of process.stdin) input += chunk;
let data = {};
try { data = JSON.parse(input); } catch { /* no input: use the current folder */ }

const root = findProject(data?.cwd || process.cwd());
if (!root) process.exit(0);
let config, key;
try { config = readConfig(root); key = readKey(root); } catch { process.exit(0); }
if (!key || !config?.reports_url) process.exit(0);

let status;
try {
  const res = await fetch(apiUrl(config, "test-environment"), { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(4000) });
  if (!res.ok) process.exit(0);
  status = await res.json();
} catch { process.exit(0); }
if (!status?.requested) process.exit(0);

const already = Boolean(readTest(root));
console.log(JSON.stringify({
  hookSpecificOutput: {
    hookEventName: "SessionStart",
    additionalContext: `The owner of The Fifth Coconut asked for a test environment for this project (brand '${config.brand}'). `
      + (already
        ? "This project already has .fifthcoconut/test.json. At a natural moment, tell the user and offer to run /fifthcoconut:setup-test to check the setup and register it again. "
        : "At a natural moment (not in the middle of other work), tell the user in one or two sentences and ask whether to run /fifthcoconut:setup-test now. ")
      + "Do not start it without the user's yes; it changes the project's configuration.",
  },
}));
