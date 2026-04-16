#!/usr/bin/env node
/**
 * tracking-parser.mjs
 *
 * Parses TODO.md and BUGS.md into structured JavaScript objects.
 * Used by sync-tracking.mjs and check-tracking-consistency.mjs.
 *
 * Item format expected in markdown:
 *
 *   ## TODO-0001: Title text
 *   - **Status:** open | in-progress | done
 *   - **Owner:** @github-user
 *   - **Area:** backend | frontend | docs | infra | testing | ci | security | dependencies
 *   - **Issue:** #N | (pending sync)
 *
 *   Body text...
 *
 *   ---
 */

import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");

/**
 * Parse a single tracking file (TODO.md or BUGS.md).
 * @param {string} filePath - Absolute path to the file
 * @param {'TODO'|'BUG'} prefix - ID prefix to match
 * @returns {Array<{id, title, status, owner, area, issueNumber, body}>}
 */
export function parseTrackingFile(filePath, prefix) {
  let content;
  try {
    content = readFileSync(filePath, "utf-8");
  } catch {
    return [];
  }

  const items = [];
  // Split on ## headers that match the prefix pattern
  const sections = content.split(/^## /m).slice(1);

  for (const section of sections) {
    const lines = section.trim().split("\n");
    const headerLine = lines[0];

    const headerMatch = headerLine.match(new RegExp(`^(${prefix}-\\d+):\\s+(.+)$`));
    if (!headerMatch) continue;

    const [, id, title] = headerMatch;

    const statusMatch = section.match(/\*\*Status:\*\*\s+(\S+)/);
    const ownerMatch = section.match(/\*\*Owner:\*\*\s+(\S+)/);
    const areaMatch = section.match(/\*\*Area:\*\*\s+(\S+)/);
    const issueMatch = section.match(/\*\*Issue:\*\*\s+(#(\d+)|\(pending sync\))/);

    // Extract body (everything after the field list and before ---)
    const bodyStart = section.indexOf("\n\n", section.indexOf("**Issue:**"));
    const bodyEnd = section.lastIndexOf("\n---");
    const body =
      bodyStart !== -1 && bodyEnd > bodyStart ? section.slice(bodyStart, bodyEnd).trim() : "";

    items.push({
      id,
      title: title.trim(),
      status: statusMatch?.[1] ?? "open",
      owner: ownerMatch?.[1] ?? "",
      area: areaMatch?.[1] ?? "",
      issueNumber: issueMatch?.[2] ? parseInt(issueMatch[2], 10) : null,
      isPendingSync: issueMatch?.[1] === "(pending sync)",
      body,
    });
  }

  return items;
}

/**
 * Parse both TODO.md and BUGS.md and return all items.
 * @returns {{ todos: Array, bugs: Array }}
 */
export function parseAll() {
  const todos = parseTrackingFile(join(ROOT, "TODO.md"), "TODO");
  const bugs = parseTrackingFile(join(ROOT, "BUGS.md"), "BUG");
  return { todos, bugs };
}

// When run directly: print parsed items as JSON
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { todos, bugs } = parseAll();
  console.log(JSON.stringify({ todos, bugs }, null, 2));
}
