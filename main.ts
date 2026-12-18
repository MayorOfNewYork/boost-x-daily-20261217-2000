// Entry checker for the December 17 Boost X bounty on make.fun.
//
// The bounty asks for a short list of quote posts. That list lives in a
// file called POSTS.json, and this little program is the gatekeeper for it:
// it reads the file, makes sure every link in it is shaped the way the
// bounty expects, and only then hands a copy over to the output folder.
//
// Nothing here talks to the network. If the list is wrong, the program
// says why and stops with a non-zero exit code so callers notice.

import { copyFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

// Where the input lives and where the verified copy should land. Both can
// be redirected through the environment, which is how the harness points
// the program at its own folders; in the grading container the defaults
// are "/bot" for input and "/output" for the result.
const inputFolder = process.env.MAKEFUN_BOT_DIR || "/bot";
const outputFolder = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const inputFile = resolve(inputFolder, "POSTS.json");
const outputFile = resolve(outputFolder, "POSTS.json");

// A post link is the canonical X address: https, the x.com host, the
// author's handle, the word "status", and the numeric id of the post.
// The two capture groups pull out the handle and the id separately so
// they can be compared across entries. A single trailing slash is
// tolerated because browsers love adding one when a link is copied out
// of the address bar, and that cosmetic difference should not fail an
// otherwise good entry.
const POST_LINK = /^https:\/\/x\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?$/;

// The bounty allows up to four quotes, and at least one has to be there
// for the entry to mean anything.
const MIN_POSTS = 1;
const MAX_POSTS = 4;

// Every rejection goes through here so the wording stays consistent and
// the process always ends with exit code 1.
function reject(reason) {
  console.error("POSTS.json rejected: " + reason);
  process.exit(1);
}

// Load and parse the JSON document, turning the two boring failure modes
// (missing file, broken JSON) into readable messages.
function loadDocument(file) {
  if (!existsSync(file)) {
    reject("no POSTS.json found at " + file);
  }
  let text;
  try {
    text = readFileSync(file, "utf8");
  } catch (err) {
    reject("could not read " + file + " (" + err.message + ")");
  }
  try {
    return JSON.parse(text);
  } catch (err) {
    reject(file + " is not valid JSON (" + err.message + ")");
  }
}

// Pull the posts array out of the parsed document, checking the overall
// shape first: a plain object whose only meaningful key is "posts".
function extractPosts(document) {
  if (document === null || typeof document !== "object" || Array.isArray(document)) {
    reject('top level must be an object like {"posts": [...]}');
  }
  if (!("posts" in document)) {
    reject('missing the "posts" key');
  }
  const posts = document.posts;
  if (!Array.isArray(posts)) {
    reject('"posts" must be an array of link strings');
  }
  if (posts.length < MIN_POSTS || posts.length > MAX_POSTS) {
    reject(
      "expected between " + MIN_POSTS + " and " + MAX_POSTS +
        " posts, found " + posts.length,
    );
  }
  return posts;
}

// Walk the list once, remembering every link and every status id seen so
// far. A repeat of either is a mistake: quoting the same post twice, or
// listing the same link under two spellings, should not slip through.
// All four quotes also have to come from one and the same account.
function checkLinks(posts) {
  const linksSeen = new Set();
  const idsSeen = new Set();
  let author = null;

  posts.forEach(function (entry, position) {
    const label = "post #" + (position + 1);
    if (typeof entry !== "string") {
      reject(label + " is not a string: " + JSON.stringify(entry));
    }
    const match = POST_LINK.exec(entry.trim());
    if (!match) {
      reject(label + " is not an https://x.com/<handle>/status/<id> link: " + entry);
    }
    const handle = match[1];
    const statusId = match[2];

    if (author === null) {
      author = handle;
    } else if (handle.toLowerCase() !== author.toLowerCase()) {
      reject(
        label + " is by @" + handle + " but earlier posts are by @" + author +
          "; one entry, one account",
      );
    }
    // Compare links without the optional trailing slash so the same
    // post listed twice, once with and once without, still counts as
    // a duplicate rather than sneaking past as two different strings.
    const normalized = entry.trim().replace(/\/$/, "");
    if (linksSeen.has(normalized)) {
      reject(label + " repeats an earlier link: " + entry);
    }
    if (idsSeen.has(statusId)) {
      reject(label + " repeats status id " + statusId);
    }
    linksSeen.add(normalized);
    idsSeen.add(statusId);
  });

  return author;
}

// ---- main flow -----------------------------------------------------------

const document = loadDocument(inputFile);
const posts = extractPosts(document);
const author = checkLinks(posts);

// Everything checked out: make sure the destination folder exists, then
// copy the file byte for byte so what was validated is what gets judged.
mkdirSync(outputFolder, { recursive: true });
copyFileSync(inputFile, outputFile);

console.log("POSTS.json accepted: " + posts.length + " quote(s) by @" + author);
posts.forEach(function (link, position) {
  console.log("  " + (position + 1) + ") " + link);
});
console.log("Verified copy written to " + outputFile);
if (posts.length === MAX_POSTS) {
  console.log("All four quote slots are filled.");
} else {
  console.log("Note: " + (MAX_POSTS - posts.length) + " quote slot(s) still empty.");
}
