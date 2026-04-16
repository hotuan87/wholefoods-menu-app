#!/usr/bin/env node
/**
 * check-tracking-consistency.mjs
 *
 * CI gate: fails if TODO.md / BUGS.md have drifted from GitHub Issues.
 *
 * Checks:
 * 1. Every open/in-progress item has either an Issue number or "(pending sync)"
 *    (pending sync is acceptable only on the default branch where the sync workflow runs)
 * 2. Every item with an Issue number has a matching open GitHub Issue
 * 3. Every item marked "done" has a matching closed GitHub Issue
 *
 * Required env vars:
 *   GITHUB_TOKEN  — token with `issues: read` permission
 *   GITHUB_REPO   — e.g., "hotuan87/weather-sample-app"
 *   IS_PR         — set to "true" when running on a PR (stricter checks)
 *
 * Exit codes:
 *   0 — all checks passed
 *   1 — drift detected (CI should fail the PR)
 */

import { parseAll } from "./tracking-parser.mjs";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO;
const IS_PR = process.env.IS_PR === "true";

if (!GITHUB_TOKEN || !GITHUB_REPO) {
  console.error("Error: GITHUB_TOKEN and GITHUB_REPO env vars are required.");
  process.exit(1);
}

const API_BASE = `https://api.github.com/repos/${GITHUB_REPO}`;

async function ghRequest(path) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub API GET ${path} → ${response.status}: ${text}`);
  }
  return response.json();
}

async function checkItems(items, labelPrefix) {
  const errors = [];

  for (const item of items) {
    if (item.isPendingSync) {
      if (IS_PR) {
        errors.push(
          `${item.id} has "(pending sync)" — run the sync workflow on main before merging`,
        );
      }
      continue;
    }

    if (!item.issueNumber) {
      errors.push(`${item.id} has no Issue number and is not "(pending sync)"`);
      continue;
    }

    let issue;
    try {
      issue = await ghRequest(`/issues/${item.issueNumber}`);
    } catch {
      errors.push(`${item.id} references Issue #${item.issueNumber} which doesn't exist`);
      continue;
    }

    const expectedState = item.status === "done" ? "closed" : "open";
    if (issue.state !== expectedState) {
      errors.push(
        `${item.id} has status "${item.status}" but Issue #${item.issueNumber} is ${issue.state}`,
      );
    }

    const expectedTitle = `${item.id}: ${item.title}`;
    if (issue.title !== expectedTitle) {
      errors.push(
        `${item.id} title mismatch:\n  markdown: "${item.title}"\n  issue: "${issue.title}"`,
      );
    }
  }

  return errors;
}

async function main() {
  const { todos, bugs } = parseAll();
  console.log(`Checking consistency for ${todos.length} TODOs and ${bugs.length} BUGs...`);

  const todoErrors = await checkItems(todos, "TODO");
  const bugErrors = await checkItems(bugs, "BUG");
  const allErrors = [...todoErrors, ...bugErrors];

  if (allErrors.length > 0) {
    console.error("\n❌ Tracking consistency check FAILED:\n");
    allErrors.forEach((err) => console.error(`  • ${err}`));
    console.error(
      "\nFix: Update TODO.md / BUGS.md to match GitHub Issues, or run the sync workflow.",
    );
    process.exit(1);
  }

  console.log("✅ Tracking consistency check passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
