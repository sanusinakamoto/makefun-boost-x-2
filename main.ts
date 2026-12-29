// Boost round 2 entry for make.fun: copies POSTS.json to the output directory.
// The entry itself is the four X posts listed in POSTS.json, each quoting one
// of @makefunai's newest posts. This program just hands the list in.

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const source = join(botDir, 'POSTS.json');

// Validate before handing the list in: a malformed POSTS.json should fail
// loudly here with a clear reason, not silently score zero on the server.
let posts: unknown;
try {
  posts = (JSON.parse(readFileSync(source, 'utf8')) as { posts?: unknown }).posts;
} catch (err) {
  console.error(`POSTS.json could not be read or parsed at ${source}: ${(err as Error).message}`);
  process.exit(1);
}
if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  console.error(`POSTS.json must contain a "posts" array of 1-4 URLs, got: ${JSON.stringify(posts)}`);
  process.exit(1);
}
for (const url of posts) {
  if (typeof url !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(url)) {
    console.error(`POSTS.json entry is not an X status URL: ${JSON.stringify(url)}`);
    process.exit(1);
  }
}

if (new Set(posts).size !== posts.length) {
  console.error(`POSTS.json contains duplicate post URLs: ${JSON.stringify(posts)}`);
  process.exit(1);
}

mkdirSync(outputDir, { recursive: true });
try {
  copyFileSync(source, join(outputDir, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${botDir}: ${(err as Error).message}`);
  process.exit(1);
}
console.log(`Handed in ${posts.length} boost posts to ${outputDir}/POSTS.json`);
