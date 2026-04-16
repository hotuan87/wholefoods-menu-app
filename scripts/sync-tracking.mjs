#!/usr/bin/env node
/**
 * sync-tracking.mjs
 *
 * One-way sync: TODO.md / BUGS.md → GitHub Issues.
 * The markdown files are canonical; Issues are derived.
 *
 * Behavior:
 * - Creates a GitHub Issue for each item with status "open" or "in-progress"
 *   that has "(pending sync)" as its Issue field.
 * - Closes Issues for items that have been marked "done".
 * - Updates Issue title/body if they drift from the markdown.
 * - Does NOT create Issues for items already linked to an Issue number.
 *
 * Required env vars:
 *   GITHUB_TOKEN  — token with `issues: write` permission
 *   GITHUB_REPO   — e.g., "hotuan87/weather-sample-app"
 *
 * Usage:
 *   node scripts/sync-tracking.mjs
 */

import { parseAll } from "./tracking-parser.mjs";
import { readFileSync, writeFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = process.env.GITHUB_REPO;

if (!GITHUB_TOKEN || !GITHUB_REPO) {
  console.error("Error: GITHUB_TOKEN and GITHUB_REPO env vars are required.");
  process.exit(1);
}

const API_BASE = `https://api.github.com/repos/${GITHUB_REPO}`;

async function ghRequest(method, path, body) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub API ${method} ${path} → ${response.status}: ${text}`);
  }
  return response.json();
}

function itemToIssueBody(item) {
  return [
    `**Tracking ID:** ${item.id}`,
    `**Area:** ${item.area}`,
    `**Owner:** ${item.owner}`,
    "",
    item.body,
    "",
    "---",
    "_This issue is managed by TODO.md / BUGS.md. Edit the markdown file, not this issue._",
  ].join("\n");
}

async function syncItems(items, labelPrefix) {
  const label = labelPrefix === "TODO" ? "todo" : "bug";

  for (const item of items) {
    if (item.status === "done") {
      // Close the issue if it exists
      if (item.issueNumber) {
        console.log(`Closing Issue #${item.issueNumber} for ${item.id} (done)`);
        await ghRequest("PATCH", `/issues/${item.issueNumber}`, { state: "closed" });
      }
      continue;
    }

    if (!item.isPendingSync && item.issueNumber) {
      // Issue already exists; update title/body if needed
      const existing = await ghRequest("GET", `/issues/${item.issueNumber}`);
      const expectedTitle = `${item.id}: ${item.title}`;
      const expectedBody = itemToIssueBody(item);
      if (existing.title !== expectedTitle || existing.body !== expectedBody) {
        console.log(`Updating Issue #${item.issueNumber} for ${item.id}`);
        await ghRequest("PATCH", `/issues/${item.issueNumber}`, {
          title: expectedTitle,
          body: expectedBody,
        });
      }
      continue;
    }

    if (item.isPendingSync) {
      // Create new issue
      console.log(`Creating Issue for ${item.id}: ${item.title}`);
      const issue = await ghRequest("POST", "/issues", {
        title: `${item.id}: ${item.title}`,
        body: itemToIssueBody(item),
        labels: [label],
      });
      console.log(`  → Issue #${issue.number}`);

      // Patch the markdown file to replace "(pending sync)" with "#N"
      const fileName = labelPrefix === "TODO" ? "TODO.md" : "BUGS.md";
      const filePath = join(ROOT, fileName);
      let content = readFileSync(filePath, "utf-8");
      content = content.replace(
        new RegExp(`(## ${item.id}:[^]*?\\*\\*Issue:\\*\\*\\s*)\\(pending sync\\)`),
        `$1#${issue.number}`,
      );
      writeFileSync(filePath, content, "utf-8");
    }
  }
}

async function main() {
  const { todos, bugs } = parseAll();
  console.log(`Syncing ${todos.length} TODOs and ${bugs.length} BUGs to ${GITHUB_REPO}...`);
  await syncItems(todos, "TODO");
  await syncItems(bugs, "BUG");
  console.log("Sync complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
