import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

const SITE_URL = "https://aviastudio.group";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDirectory = path.join(__dirname, "..");

const postsDirectory = path.join(rootDirectory, "blog", "posts");
const sitemapOutputPath = path.join(rootDirectory, "public", "sitemap.xml");

function createSlug(filename, customSlug) {
  if (customSlug) {
    return customSlug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  return path
    .basename(filename, ".md")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function xmlEscape(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toIsoDate(value) {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  return parsed.toISOString();
}

if (!fs.existsSync(postsDirectory)) {
  throw new Error("Missing blog posts directory");
}

const postFiles = fs
  .readdirSync(postsDirectory)
  .filter((filename) => filename.endsWith(".md"));

const urls = [
  { loc: `${SITE_URL}/` },
  { loc: `${SITE_URL}/products/tutor-ai/` },
  { loc: `${SITE_URL}/blog/` },
];

for (const filename of postFiles) {
  const fullPath = path.join(postsDirectory, filename);
  const source = fs.readFileSync(fullPath, "utf8");
  const parsed = matter(source);

  const slug = createSlug(filename, parsed.data.slug);
  const loc = `${SITE_URL}/blog/articles/${slug}.html`;
  const lastmod = toIsoDate(parsed.data.updated || parsed.data.modified || parsed.data.date);

  urls.push({ loc, lastmod });
}

const uniqueUrls = [];
const seen = new Set();

for (const url of urls) {
  if (seen.has(url.loc)) {
    continue;
  }

  seen.add(url.loc);
  uniqueUrls.push(url);
}

const sitemapBody = uniqueUrls
  .map((url) => {
    const lastmodLine = url.lastmod ? `\n    <lastmod>${xmlEscape(url.lastmod)}</lastmod>` : "";

    return `  <url>\n    <loc>${xmlEscape(url.loc)}</loc>${lastmodLine}\n  </url>`;
  })
  .join("\n");

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapBody}\n</urlset>\n`;

fs.writeFileSync(sitemapOutputPath, sitemapXml, "utf8");

console.log(`Sitemap generated successfully: ${uniqueUrls.length} URL(s).`);
