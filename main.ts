// Boost X Daily 2026-12-17 entry for make.fun (boost-x-daily-20261217-2000).
//
// Reads POSTS.json from MAKEFUN_BOT_DIR (default /bot), validates the list of
// @Crawvo quote-post links, and copies it to MAKEFUN_OUTPUT_DIR
// (default /output). Standard library only, no network access.

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const sourcePath = join(botDir, "POSTS.json");
const destPath = join(outputDir, "POSTS.json");

function fail(message: string): never {
  console.error(`POSTS.json validation failed: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(sourcePath, "utf8");
} catch {
  fail(`cannot read ${sourcePath}`);
}

let data: unknown;
try {
  data = JSON.parse(raw!);
} catch {
  fail(`${sourcePath} is not valid JSON`);
}

if (typeof data !== "object" || data === null || Array.isArray(data)) {
  fail('expected an object of the shape {"posts": [...]}');
}

const record = data as Record<string, unknown>;
const keys = Object.keys(record);
if (keys.length !== 1 || keys[0] !== "posts") {
  fail(`expected exactly one key "posts", got: ${keys.join(", ") || "(none)"}`);
}

const posts = record.posts;
if (!Array.isArray(posts)) {
  fail('"posts" must be an array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1-4 posts, got ${posts.length}`);
}

const linkPattern = /^https:\/\/x\.com\/Crawvo\/status\/(\d+)$/;
const seenLinks = new Set<string>();
const seenIds = new Set<string>();

for (const post of posts) {
  if (typeof post !== "string") {
    fail(`every post must be a string, got: ${JSON.stringify(post)}`);
  }
  const match = linkPattern.exec(post);
  if (!match) {
    fail(`post does not match https://x.com/Crawvo/status/<id>: ${post}`);
  }
  const id = match[1];
  if (id.length < 10) {
    fail(`status id must be at least 10 digits: ${post}`);
  }
  if (seenLinks.has(post)) {
    fail(`duplicate post link: ${post}`);
  }
  if (seenIds.has(id)) {
    fail(`duplicate status id ${id}: ${post}`);
  }
  seenLinks.add(post);
  seenIds.add(id);
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(sourcePath, destPath);

console.log(
  `Copied POSTS.json from ${sourcePath} to ${destPath}: ${posts.length} post(s) validated`,
);
for (const [index, post] of posts.entries()) {
  console.log(`  ${index + 1}. ${post}`);
}
console.log(
  posts.length === 4
    ? "Entry complete: all 4 quote-post links present."
    : `Entry partial: ${4 - posts.length} more quote-post link(s) still to add.`,
);
