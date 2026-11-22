import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";
import MarkdownIt from "markdown-it";

const SITE_URL = "https://aviastudio.group";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: true,
});

const rootDirectory = path.join(__dirname, "..");

const postsDirectory = path.join(
  rootDirectory,
  "blog",
  "posts"
);

const publicBlogDirectory = path.join(
  rootDirectory,
  "public",
  "blog"
);

const publicBlogImagesDirectory = path.join(
  publicBlogDirectory,
  "images"
);

const sourceBlogImagesDirectory = path.join(
  rootDirectory,
  "blog",
  "images"
);

const sourceLogoLightPath = path.join(
  rootDirectory,
  "src",
  "assets",
  "logo-icon-light.png"
);

const sourceLogoDarkPath = path.join(
  rootDirectory,
  "src",
  "assets",
  "logo-icon.png"
);

const articlesDirectory = path.join(
  publicBlogDirectory,
  "articles"
);

const templatesDirectory = path.join(
  rootDirectory,
  "blog",
  "templates"
);

const articleTemplatePath = path.join(
  templatesDirectory,
  "article-template.html"
);

const indexTemplatePath = path.join(
  templatesDirectory,
  "index-template.html"
);

const blogIndexPath = path.join(
  publicBlogDirectory,
  "index.html"
);

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function replaceAll(template, replacements) {
  let result = template;

  for (const [key, value] of Object.entries(replacements)) {
    result = result.replaceAll(`{{${key}}}`, value);
  }

  return result;
}

function toAbsoluteUrl(urlPath) {
  if (!urlPath) {
    return "";
  }

  if (urlPath.startsWith("http://") || urlPath.startsWith("https://")) {
    return urlPath;
  }

  if (urlPath.startsWith("/")) {
    return `${SITE_URL}${urlPath}`;
  }

  return `${SITE_URL}/${urlPath}`;
}

function toIsoDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date.toISOString();
}

function normalizeTutorAiLinks(htmlContent) {
  return htmlContent
    .replaceAll(
      'href="https://aviastudio.group/products/tutor-ai"',
      'href="https://aviastudio.group/products/tutor-ai/"'
    )
    .replaceAll(
      'href="/products/tutor-ai"',
      'href="/products/tutor-ai/"'
    );
}

function formatDate(dateValue) {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return String(dateValue);
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function calculateReadTime(content) {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const minutes = Math.max(1, Math.ceil(words / 220));

  return `${minutes} min read`;
}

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

if (!fs.existsSync(postsDirectory)) {
  fs.mkdirSync(postsDirectory, {
    recursive: true,
  });
}

if (!fs.existsSync(articlesDirectory)) {
  fs.mkdirSync(articlesDirectory, {
    recursive: true,
  });
}

if (!fs.existsSync(publicBlogImagesDirectory)) {
  fs.mkdirSync(publicBlogImagesDirectory, {
    recursive: true,
  });
}

if (fs.existsSync(sourceBlogImagesDirectory)) {
  const imageFiles = fs.readdirSync(sourceBlogImagesDirectory);

  for (const imageFile of imageFiles) {
    const sourcePath = path.join(sourceBlogImagesDirectory, imageFile);
    const destinationPath = path.join(publicBlogImagesDirectory, imageFile);

    if (fs.statSync(sourcePath).isFile()) {
      fs.copyFileSync(sourcePath, destinationPath);
    }
  }
}

if (fs.existsSync(sourceLogoLightPath)) {
  fs.copyFileSync(
    sourceLogoLightPath,
    path.join(publicBlogImagesDirectory, "logo-icon-light.png")
  );
}

if (fs.existsSync(sourceLogoDarkPath)) {
  fs.copyFileSync(
    sourceLogoDarkPath,
    path.join(publicBlogImagesDirectory, "logo-icon-dark.png")
  );
}

if (!fs.existsSync(articleTemplatePath)) {
  throw new Error(
    "Missing /blog/templates/article-template.html"
  );
}

if (!fs.existsSync(indexTemplatePath)) {
  throw new Error(
    "Missing /blog/templates/index-template.html"
  );
}

const articleTemplate = fs.readFileSync(
  articleTemplatePath,
  "utf8"
);

const indexTemplate = fs.readFileSync(
  indexTemplatePath,
  "utf8"
);

const postFiles = fs
  .readdirSync(postsDirectory)
  .filter((filename) => filename.endsWith(".md"));

const articles = postFiles.map((filename) => {
  const postPath = path.join(
    postsDirectory,
    filename
  );

  const source = fs.readFileSync(postPath, "utf8");
  const parsed = matter(source);

  const title = parsed.data.title;
  const description = parsed.data.description;
  const category = parsed.data.category || "Business AI";
  const date = parsed.data.date;
  const modifiedDate = parsed.data.updated || parsed.data.modified;
  const image = parsed.data.image;
  const author = parsed.data.author || "AVIA STUDIO Editorial Team";
  const slug = createSlug(
    filename,
    parsed.data.slug
  );

  if (!title) {
    throw new Error(
      `${filename}: missing title`
    );
  }

  if (!description) {
    throw new Error(
      `${filename}: missing description`
    );
  }

  if (!date) {
    throw new Error(
      `${filename}: missing date`
    );
  }

  if (!image) {
    throw new Error(
      `${filename}: missing image`
    );
  }

  const readTime =
    parsed.data.readTime ||
    calculateReadTime(parsed.content);

  return {
    sourceFilename: filename,
    sourceContent: parsed.content,
    title,
    description,
    category,
    date,
    modifiedDate,
    image,
    author,
    slug,
    readTime,
  };
});

articles.sort(
  (firstArticle, secondArticle) =>
    new Date(secondArticle.date) -
    new Date(firstArticle.date)
);

const relatedBySlug = new Map();

for (const currentArticle of articles) {
  const sameCategory = articles.filter(
    (candidate) =>
      candidate.slug !== currentArticle.slug &&
      candidate.category === currentArticle.category
  );

  const fallbackArticles = articles.filter(
    (candidate) => candidate.slug !== currentArticle.slug
  );

  const related = [...sameCategory];

  for (const candidate of fallbackArticles) {
    if (related.some((existing) => existing.slug === candidate.slug)) {
      continue;
    }

    related.push(candidate);

    if (related.length >= 3) {
      break;
    }
  }

  relatedBySlug.set(currentArticle.slug, related.slice(0, 3));
}

for (const article of articles) {
  const htmlContent = normalizeTutorAiLinks(
    markdown.render(article.sourceContent)
  );

  const articlePath = `/blog/articles/${article.slug}.html`;
  const canonicalUrl = `${SITE_URL}${articlePath}`;
  const absoluteImageUrl = toAbsoluteUrl(article.image);
  const publishedIso = toIsoDate(article.date);
  const modifiedIso = toIsoDate(article.modifiedDate);
  const relatedArticles = relatedBySlug.get(article.slug) || [];

  const relatedLinks = relatedArticles
    .map((relatedArticle) => {
      return `<li><a href="/blog/articles/${relatedArticle.slug}.html">${escapeHtml(relatedArticle.title)}</a></li>`;
    })
    .join("\n");

  const blogPostingJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    url: canonicalUrl,
    author: {
      "@type": "Organization",
      name: article.author,
    },
    publisher: {
      "@type": "Organization",
      name: "AVIA STUDIO",
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/favicon.png`,
      },
    },
  };

  if (publishedIso) {
    blogPostingJsonLd.datePublished = publishedIso;
  }

  if (modifiedIso) {
    blogPostingJsonLd.dateModified = modifiedIso;
  }

  if (absoluteImageUrl) {
    blogPostingJsonLd.image = [absoluteImageUrl];
  }

  const articleHtml = replaceAll(
    articleTemplate,
    {
      TITLE: escapeHtml(article.title),
      DESCRIPTION: escapeHtml(article.description),
      CATEGORY: escapeHtml(article.category),
      DATE: escapeHtml(formatDate(article.date)),
      READ_TIME: escapeHtml(article.readTime),
      IMAGE: escapeHtml(article.image),
      CONTENT: htmlContent,
      CANONICAL_URL: escapeHtml(canonicalUrl),
      ABSOLUTE_IMAGE_URL: escapeHtml(absoluteImageUrl),
      BLOGPOSTING_JSON_LD: JSON.stringify(blogPostingJsonLd),
      RELATED_LINKS:
        relatedLinks ||
        '<li><a href="/blog/">View all insights</a></li>',
    }
  );

  const outputPath = path.join(
    articlesDirectory,
    `${article.slug}.html`
  );

  fs.writeFileSync(
    outputPath,
    articleHtml,
    "utf8"
  );
}
const articleCards = articles
  .map((article) => {
    return `
      <article class="article-card">
        <a href="/blog/articles/${article.slug}.html">
          <img
            src="${escapeHtml(article.image)}"
            alt="${escapeHtml(article.title)}"
          >

          <div class="article-card-content">
            <p class="article-category">
              ${escapeHtml(article.category)}
            </p>

            <h2>${escapeHtml(article.title)}</h2>

            <p>
              ${escapeHtml(article.description)}
            </p>

            <div class="article-card-information">
              <span>${escapeHtml(formatDate(article.date))}</span>
              <span>${escapeHtml(article.readTime)}</span>
            </div>
          </div>
        </a>
      </article>
    `;
  })
  .join("\n");

const finalIndexHtml = replaceAll(
  indexTemplate,
  {
    ARTICLES:
      articleCards ||
      "<p>No articles published yet.</p>",
  }
);

fs.writeFileSync(
  blogIndexPath,
  finalIndexHtml,
  "utf8"
);

console.log(
  `Blog generated successfully: ${articles.length} article(s).`
);