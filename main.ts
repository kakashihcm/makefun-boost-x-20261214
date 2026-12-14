import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const root = dirname(fileURLToPath(import.meta.url));
const inputPath = join(root, "POSTS.json");
const outputDir = join(root, "output");
const outputPath = join(outputDir, "POSTS.json");
type PostsFile = { posts: string[] };
function fail(message: string): never { throw new Error(message); }
async function main(): Promise<void> {
const raw = await readFile(inputPath, "utf8");
const data = JSON.parse(raw) as Partial<PostsFile>;
if (!Array.isArray(data.posts)) fail("POSTS.json must contain a posts array");
const posts = data.posts;
if (posts.length < 1 || posts.length > 4) fail("POSTS.json must contain 1-4 posts");
const authors = new Set<string>();
for (const post of posts) {
if (typeof post !== "string") fail("Each post must be a string URL");
let url: URL;
try { url = new URL(post); } catch { fail("Invalid URL: " + post); }
if (url.protocol !== "https:" || (url.hostname !== "x.com" && url.hostname !== "www.x.com")) fail("Post must be an https://x.com status URL: " + post);
const match = url.pathname.match(/^\/([A-Za-z0-9_]+)\/status\/(\d+)\/?$/);
if (!match) fail("Post must match /<author>/status/<id>: " + post);
authors.add(match[1].toLowerCase());
}
if (authors.size !== 1) fail("All posts must be from a single author");
await mkdir(outputDir, { recursive: true });
await writeFile(outputPath, JSON.stringify({ posts }, null, 2) + "\n", "utf8");
console.log("Validated " + posts.length + " post(s) -> " + outputPath);
}
main().catch((error: unknown) => { console.error(error instanceof Error ? error.message : String(error)); process.exitCode = 1; });
