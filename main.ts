// Willow Relay — Boost X round seven. Đinh approved it Sunday night;
// the 07:05 Monday run stalled, so the four quotes went up Monday
// afternoon instead, still well before the 03:00 Tuesday close.
//
// Local check:
//   MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const here = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const cap = 4;

function fail(why: string): never {
  console.error(`willow relay: ${why}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(join(here, 'POSTS.json'), 'utf8'));
} catch {
  fail('POSTS.json is not readable JSON');
}

const entries =
  data !== null && typeof data === 'object' && 'posts' in data
    ? (data as { posts: unknown }).posts
    : fail('POSTS.json must hold a "posts" list');

if (!Array.isArray(entries) || entries.length < 1 || entries.length > cap) {
  fail('want between one and four posts');
}

const shape = /^https:\/\/(?:x|twitter)\.com\/(\w+)\/status\/(\d+)$/;
const seen = new Set<string>();
const handles = new Set<string>();
const urls: string[] = [];

for (const entry of entries) {
  if (typeof entry !== 'string') fail('posts must be strings');
  const url = entry.trim();
  const match = shape.exec(url);
  if (!match) fail(`bad post url: ${url}`);
  if (seen.has(match[2])) fail(`duplicate post ${match[2]}`);
  seen.add(match[2]);
  handles.add(match[1].toLowerCase());
  urls.push(url);
}

if (handles.size !== 1) fail('posts must come from a single account');

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'POSTS.json'), `${JSON.stringify({ posts: urls }, null, 2)}\n`);
console.log(`willow relay: ${urls.length} posts by @${[...handles][0]} staged`);
