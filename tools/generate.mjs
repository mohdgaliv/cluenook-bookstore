/* ClueNook generator — book pages + sitemap banata hai.
   Chalao:  node tools/generate.mjs
   (data/books.js edit karne ke baad hamesha ye chalao, phir push karo) */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const code = readFileSync(join(root, "data/books.js"), "utf8");
const { BOOKS, CATEGORIES } = new Function(code + ";return {BOOKS, CATEGORIES};")();
const BASE = "https://mohdgaliv.github.io/cluenook-bookstore";
const published = BOOKS.filter((b) => b.status === "published");

const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const catName = (slug) => (CATEGORIES.find((c) => c.slug === slug) || {}).name || slug;
const price = (b) => b.price == null ? "" :
  (b.currency === "GBP" ? "£" : "$") + Number(b.price).toFixed(2) +
  (b.price_gbp ? " · £" + Number(b.price_gbp).toFixed(2) : "");

function relatedCard(b) {
  return `<article class="book-card reveal">
    <a class="cover" href="../${b.slug}/"><img loading="lazy" src="${b.cover}" alt="Cover of ${esc(b.title)} by ${esc(b.author)}"></a>
    <div class="body"><span class="cat">${esc(catName(b.category))}</span>
    <h3><a href="../${b.slug}/">${esc(b.title)}</a></h3>
    <span class="author">by ${esc(b.author)}</span>
    <p class="desc">${esc(b.short_description)}</p>
    <div class="foot"><span class="price">${esc(price(b))}</span>
    ${(b.amazon_url_us || b.amazon_url_uk) ? '<span class="badge">On Amazon</span>' : '<span class="badge soon">Coming Soon</span>'}</div>
    <a class="btn ghost small" href="../${b.slug}/">View Details</a></div></article>`;
}

function bookPage(b) {
  const url = `${BASE}/books/${b.slug}/`;
  const live = b.amazon_url_us || b.amazon_url_uk;
  const buyButtons = live
    ? [
        b.amazon_url_us && `<a class="btn gold" href="${esc(b.amazon_url_us)}" target="_blank" rel="noopener" data-buy-click="${b.slug}" data-market="amazon.com">Buy on Amazon 🇺🇸</a>`,
        b.amazon_url_uk && `<a class="btn gold" href="${esc(b.amazon_url_uk)}" target="_blank" rel="noopener" data-buy-click="${b.slug}" data-market="amazon.co.uk">Buy on Amazon 🇬🇧</a>`
      ].filter(Boolean).join("\n        ")
    : `<button class="btn" disabled>Coming Soon on Amazon</button>`;
  const specs = [
    ["Author", b.author],
    ["Category", catName(b.category)],
    ["Format", b.format],
    b.pages && ["Pages", b.pages],
    ["Price", price(b)],
    b.publication_date && ["Publication date", b.publication_date],
    b.asin && ["ASIN", b.asin],
    b.isbn && ["ISBN", b.isbn],
    ["Available on", live ? "Amazon" : "Amazon — coming soon"]
  ].filter(Boolean);
  const related = published.filter((x) => x.slug !== b.slug &&
    (x.category === b.category || x.is_popular)).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Book",
    name: b.title, author: { "@type": "Person", name: b.author },
    description: b.short_description, genre: catName(b.category),
    bookFormat: b.format === "Paperback" ? "https://schema.org/Paperback" : undefined,
    numberOfPages: b.pages || undefined,
    isbn: b.isbn || undefined,
    url,
    offers: live ? {
      "@type": "Offer", price: b.price, priceCurrency: b.currency || "USD",
      availability: "https://schema.org/InStock", url: b.amazon_url_us || b.amazon_url_uk
    } : undefined
  };
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(b.title)} by ${esc(b.author)} — ClueNook</title>
<meta name="description" content="${esc(b.short_description)}">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(b.title)} by ${esc(b.author)}">
<meta property="og:description" content="${esc(b.short_description)}">
<meta property="og:type" content="book">
<meta property="og:url" content="${url}">
<meta name="twitter:card" content="summary">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🔍</text></svg>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../../assets/css/styles.css">
<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
</head>
<body data-page="books" data-book-slug="${b.slug}">
<header class="site-header" id="site-header"></header>
<main>
  <section class="book-hero"><div class="wrap">
    <p style="margin-bottom:26px"><a href="../">← All Books</a> · <a href="../../categories/">${esc(catName(b.category))}</a></p>
    <div class="book-grid">
      <div class="book-cover-big reveal">
        <img src="${b.cover}" alt="Cover of ${esc(b.title)} by ${esc(b.author)}">
        <p style="margin-top:20px">${live ? '<span class="badge">Now on Amazon</span>' : '<span class="badge soon">Coming Soon on Amazon</span>'}</p>
      </div>
      <div class="book-info">
        <p class="eyebrow">${esc(catName(b.category))}</p>
        <h1>${esc(b.title)}</h1>
        ${b.subtitle ? `<p class="subtitle">${esc(b.subtitle)}</p>` : ""}
        <p class="byline">by <strong>${esc(b.author)}</strong> · ${esc(b.format)}${b.pages ? " · " + b.pages + " pages" : ""}</p>
        <p class="desc">${esc(b.full_description || b.short_description)}</p>
        ${(b.highlights && b.highlights.length) ? `<h2 style="font-size:1.5rem;margin-bottom:14px">Inside this book</h2>
        <ul class="highlights">${b.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
        <div class="buy-row">
          <span class="price" style="font-size:1.7rem">${esc(price(b))}</span>
          ${buyButtons}
        </div>
        <p class="buy-note">${live
          ? "You will complete your purchase securely on Amazon. ClueNook never takes payment on this website."
          : "This book is being prepared for Amazon. Follow ClueNook on Instagram or YouTube and comment BOOK on any video — we will share the order link as soon as it is live."}</p>
        <table class="spec-table">
          ${specs.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("\n          ")}
        </table>
      </div>
    </div>
  </div></section>
  ${related.length ? `<section class="section" style="padding-top:10px"><div class="wrap">
    <div class="section-head"><p class="eyebrow">Keep Reading</p><h2>You may also enjoy</h2></div>
    <div class="grid">${related.map(relatedCard).join("\n")}</div>
  </div></section>` : ""}
</main>
<footer class="site-footer" id="site-footer"></footer>
<script>window.CLUE_ROOT = "../../";</script>
<script src="../../assets/js/config.js"></script>
<script src="../../data/books.js"></script>
<script src="../../assets/js/app.js"></script>
</body>
</html>
`;
}

for (const b of published) {
  const dir = join(root, "books", b.slug);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), bookPage(b));
  console.log("book page:", b.slug);
}

const urls = ["/", "/books/", "/categories/", "/about/", "/contact/", "/privacy/", "/terms/", "/disclaimer/",
  ...published.map((b) => `/books/${b.slug}/`)];
const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${BASE}${u}</loc><lastmod>${today}</lastmod></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(root, "sitemap.xml"), sitemap);
console.log("sitemap:", urls.length, "urls");
