import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dir = join(root, "articles");
const names = (await readdir(dir)).filter(
  (name) => name.endsWith(".json") && name !== "manifest.json",
);

const items = [];
for (const name of names) {
  const data = JSON.parse(await readFile(join(dir, name), "utf8"));
  if (!data || typeof data !== "object" || !Array.isArray(data.paragraphs)) continue;
  const slug = name.replace(/\.json$/, "");
  if (!data.title || slug === "manifest") continue;
  items.push({
    slug,
    title: data.title,
    category: data.category,
    date: data.date,
    readTime: data.readTime,
    summary: data.summary,
  });
}

items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
await writeFile(join(dir, "manifest.json"), `${JSON.stringify({ items }, null, 2)}\n`);
console.log(`Wrote ${items.length} essays to articles/manifest.json`);
