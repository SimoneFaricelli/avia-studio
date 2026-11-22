import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const sitemap = fs.readFileSync(path.join(dist, "sitemap.xml"), "utf8");
const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);

const toRelativePath = (url) => {
  const parsed = new URL(url);

  if (parsed.pathname === "/") {
    return "index.html";
  }

  if (parsed.pathname.endsWith("/")) {
    return `${parsed.pathname.slice(1)}index.html`;
  }

  return parsed.pathname.slice(1);
};

let ok = true;

for (const loc of locs) {
  const relativePath = toRelativePath(loc);
  const fullPath = path.join(dist, relativePath);

  if (!fs.existsSync(fullPath)) {
    console.log(`FAIL\tmissing file for ${loc} -> ${relativePath}`);
    ok = false;
    continue;
  }

  const html = fs.readFileSync(fullPath, "utf8");
  const canonicalMatch = html.match(/<link rel="canonical" href="([^"]+)"/i);

  if (!canonicalMatch) {
    console.log(`FAIL\tmissing canonical in ${relativePath}`);
    ok = false;
    continue;
  }

  const canonical = canonicalMatch[1];

  if (canonical !== loc) {
    console.log(`FAIL\tcanonical mismatch ${relativePath} -> ${canonical} (expected ${loc})`);
    ok = false;
  }
}

console.log(`${ok ? "PASS" : "FAIL"}\tsitemap-canonical consistency`);

if (!ok) {
  process.exitCode = 1;
}
