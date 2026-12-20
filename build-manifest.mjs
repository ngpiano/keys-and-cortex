import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const dir = join(root, "articles");
const names = (await readdir(dir)).filter(
  (name) => name.endsWith(".json") && name !== "manifest.json",
);

const items = [];
function estimateReadTime(data) {
  const toText = (list, key) =>
    Array.isArray(list)
      ? list.map((item) => (typeof item === "string" ? item : item?.[key] || "")).join(" ")
      : "";

  const allText = [
    data.title || "",
    data.summary || "",
    data.body || "",
    toText(data.paragraphs, "paragraph"),
    toText(data.takeaways, "takeaway"),
  ]
    .join(" ")
    .trim();

  const words = allText ? allText.split(/\s+/).length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}
for (const name of names) {
  const data = JSON.parse(await readFile(join(dir, name), "utf8"));
  const hasContent =
    (typeof data.body === "string" && data.body.trim().length > 0) ||
    (Array.isArray(data.paragraphs) && data.paragraphs.length > 0);
  if (!data || typeof data !== "object" || !hasContent) continue;
  const slug = name.replace(/\.json$/, "");
  if (!data.title || slug === "manifest") continue;
  items.push({
    slug,
    title: data.title,
    category: data.category,
    date: data.date,
    readTime: estimateReadTime(data),
    summary: data.summary,
  });
}

items.sort((a, b) => String(b.date).localeCompare(String(a.date)));
await writeFile(join(dir, "manifest.json"), `${JSON.stringify({ items }, null, 2)}\n`);
console.log(`Wrote ${items.length} essays to articles/manifest.json`);
