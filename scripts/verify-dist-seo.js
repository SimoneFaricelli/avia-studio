import fs from "node:fs";
import path from "node:path";

const root = path.resolve("dist");

const read = (relativePath) => fs.readFileSync(path.join(root, relativePath), "utf8");
const checks = [];

const home = read("index.html");
const tutor = read("products/tutor-ai/index.html");
const blogIndex = read("blog/index.html");
const articlesDir = path.join(root, "blog", "articles");
const articleFiles = fs.readdirSync(articlesDir).filter((filename) => filename.endsWith(".html"));

const test = (name, condition) => checks.push([name, !!condition]);

test("home canonical", /<link rel="canonical" href="https:\/\/aviastudio\.group\/"/i.test(home));
test("home has h1 prerender", /<h1>AI Solutions Built for Business\.<\/h1>/i.test(home));
test("home has blog link prerender", /href="\/blog\/"/i.test(home));
test("home has tutor link prerender", /href="\/products\/tutor-ai\/"/i.test(home));
test("home og:url", /property="og:url" content="https:\/\/aviastudio\.group\/"/i.test(home));
test("home organization ld+json", /"@type"\s*:\s*"Organization"/i.test(home));

test("tutor canonical", /<link rel="canonical" href="https:\/\/aviastudio\.group\/products\/tutor-ai\/"/i.test(tutor));
test("tutor title specific", /Tutor AI Enterprise - Personalized Employee Training \| AVIA STUDIO/i.test(tutor));
test("tutor h1 prerender", /<h1>Tutor AI Enterprise<\/h1>/i.test(tutor));

test("blog canonical", /<link rel="canonical" href="https:\/\/aviastudio\.group\/blog\/"/i.test(blogIndex));

let allArticlesCanonical = true;
let allArticlesJsonLd = true;
let allArticlesTutorLink = true;

for (const filename of articleFiles) {
  const html = fs.readFileSync(path.join(articlesDir, filename), "utf8");

  if (!/<link rel="canonical" href="https:\/\/aviastudio\.group\/blog\/articles\//i.test(html)) {
    allArticlesCanonical = false;
  }

  const jsonLdMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);

  if (!jsonLdMatch) {
    allArticlesJsonLd = false;
  } else {
    try {
      const obj = JSON.parse(jsonLdMatch[1]);

      if (obj["@type"] !== "BlogPosting" || !obj.url || !obj.headline) {
        allArticlesJsonLd = false;
      }
    } catch {
      allArticlesJsonLd = false;
    }
  }

  if (!/Explore Tutor AI Enterprise/i.test(html) || !/href="\/products\/tutor-ai\/"/i.test(html)) {
    allArticlesTutorLink = false;
  }
}

test("articles canonical all", allArticlesCanonical);
test("articles BlogPosting json-ld all", allArticlesJsonLd);
test("articles tutor links updated", allArticlesTutorLink);

const robots = read("robots.txt");

test("robots has sitemap", /Sitemap:\s*https:\/\/aviastudio\.group\/sitemap\.xml/i.test(robots));
test("robots allow googlebot", /User-agent:\s*Googlebot[\s\S]*?Allow:\s*\//i.test(robots));
test("robots allow OAI-SearchBot", /User-agent:\s*OAI-SearchBot[\s\S]*?Allow:\s*\//i.test(robots));

const sitemap = read("sitemap.xml");
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const required = [
  "https://aviastudio.group/",
  "https://aviastudio.group/products/tutor-ai/",
  "https://aviastudio.group/blog/",
];

test("sitemap has required URLs", required.every((url) => locs.includes(url)));
test("sitemap excludes index.html variants", !locs.some((url) => /index\.html$/i.test(url)));

let noindexLeak = false;

const publicFiles = [
  "index.html",
  "products/tutor-ai/index.html",
  "blog/index.html",
  ...articleFiles.map((filename) => `blog/articles/${filename}`),
];

for (const filePath of publicFiles) {
  const html = read(filePath);

  if (/name="robots"[^>]*content="[^"]*(noindex|nosnippet)/i.test(html)) {
    noindexLeak = true;
  }
}

test("public pages no noindex/nosnippet", !noindexLeak);

for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"}\t${name}`);
}

const failed = checks.filter(([, ok]) => !ok).length;
console.log(`SUMMARY\t${checks.length - failed}/${checks.length} passed`);

if (failed > 0) {
  process.exitCode = 1;
}
