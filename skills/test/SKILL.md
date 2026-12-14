---
name: test
description: Deploy this project to its test environment, check the test site's main pages, and report the result to The Fifth Coconut. Use when the user runs /fifthcoconut:test or asks to deploy to test.
argument-hint: "[check]"
---

# Deploy to the test environment

Arguments: $ARGUMENTS
(`check` only checks the test site and reports it, without deploying.)

1. Read `.fifthcoconut/test.json`. If it is missing, tell the user that no test environment is set up yet and offer
   `/fifthcoconut:setup-test`. Stop.

2. Unless the argument is `check`: run its `deploy_command` from the project root. Never run the production deploy
   command here. If the deploy fails, show the error, explain it briefly and stop.

3. From the project root, run the script that sits next to this file (in this skill's base directory):

   ```
   node "<this skill's base directory>/check.mjs"
   ```

   It opens each page in `check_paths` on the test site and reports the commit, the branch, whether there were
   uncommitted changes, and each page's answer to The Fifth Coconut. No code and no page contents are sent.
   (If the connector's hook already ran it after the deploy, do not run it twice.)

4. Tell the user in two or three sentences: the test site's address, the version on it, and which pages failed, if any.
