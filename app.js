/* ClueNook Bookstore — simple rendering, search, filter, book detail modal */

const $ = (id) => document.getElementById(id);
let activeCategory = "All";
let searchText = "";

function priceText(book) {
  const parts = [];
  if (book.priceUsd) parts.push("$" + book.priceUsd.toFixed(2));
  if (book.priceGbp) parts.push("£" + book.priceGbp.toFixed(2));
  return parts.join(" · ");
}

function isComingSoon(book) {
  return !book.amazonUs && !book.amazonUk;
}

function bookCard(book) {
  const card = document.createElement("article");
  card.className = "book-card";
  card.innerHTML =
    '<img class="cover" alt="" loading="lazy">' +
    '<div class="card-body">' +
      '<span class="card-cat"></span>' +
      '<h3 class="card-title"></h3>' +
      '<span class="card-author"></span>' +
      (isComingSoon(book) ? '<span class="badge">Coming Soon</span>' : "") +
      '<span class="card-price"></span>' +
    "</div>";
  card.querySelector(".cover").src = book.cover;
  card.querySelector(".cover").alt = book.title + " cover";
  card.querySelector(".card-cat").textContent = book.category;
  card.querySelector(".card-title").textContent = book.title;
  card.querySelector(".card-author").textContent = "by " + book.author;
  card.querySelector(".card-price").textContent = priceText(book);
  card.addEventListener("click", () => { location.hash = "book/" + book.slug; });
  return card;
}

function renderGrid(id, books) {
  const grid = $(id);
  grid.innerHTML = "";
  books.forEach((b) => grid.appendChild(bookCard(b)));
  const section = grid.closest("section");
  if (section) section.style.display = books.length ? "" : "none";
}

function renderCategories() {
  const grid = $("category-grid");
  grid.innerHTML = "";
  CATEGORIES.forEach((cat) => {
    const count = BOOKS.filter((b) => b.category === cat.name).length;
    const el = document.createElement("div");
    el.className = "category-card";
    el.innerHTML = '<span class="icon"></span><span class="name"></span><br><span class="count"></span>';
    el.querySelector(".icon").textContent = cat.icon;
    el.querySelector(".name").textContent = cat.name;
    el.querySelector(".count").textContent = count === 1 ? "1 book" : count + " books";
    el.addEventListener("click", () => {
      setCategory(cat.name);
      document.getElementById("books").scrollIntoView({ behavior: "smooth" });
    });
    grid.appendChild(el);
  });
}

function renderPills() {
  const wrap = $("filter-pills");
  wrap.innerHTML = "";
  ["All"].concat(CATEGORIES.map((c) => c.name)).forEach((name) => {
    const pill = document.createElement("button");
    pill.className = "pill" + (name === activeCategory ? " active" : "");
    pill.textContent = name;
    pill.addEventListener("click", () => setCategory(name));
    wrap.appendChild(pill);
  });
}

function setCategory(name) {
  activeCategory = name;
  renderPills();
  renderAll();
}

function renderAll() {
  const q = searchText.trim().toLowerCase();
  const books = BOOKS.filter((b) => {
    const inCat = activeCategory === "All" || b.category === activeCategory;
    const inSearch = !q ||
      b.title.toLowerCase().includes(q) ||
      (b.subtitle || "").toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q);
    return inCat && inSearch;
  });
  const grid = $("all-grid");
  grid.innerHTML = "";
  books.forEach((b) => grid.appendChild(bookCard(b)));
  $("empty-msg").hidden = books.length > 0;
}

function openBook(slug) {
  const book = BOOKS.find((b) => b.slug === slug);
  if (!book) return;
  const body = $("modal-body");
  let buyHtml = "";
  if (book.amazonUs) buyHtml += '<a class="btn btn-amazon" target="_blank" rel="noopener" href="' + book.amazonUs + '">🛒 Buy on Amazon 🇺🇸</a>';
  if (book.amazonUk) buyHtml += '<a class="btn btn-amazon" target="_blank" rel="noopener" href="' + book.amazonUk + '">🛒 Buy on Amazon 🇬🇧</a>';
  if (!buyHtml) buyHtml = '<span class="btn btn-disabled">Coming Soon on Amazon</span>';

  body.innerHTML =
    '<img class="modal-cover" alt="">' +
    '<div class="modal-info">' +
      '<span class="badge"></span>' +
      '<h3 id="modal-title"></h3>' +
      '<p class="modal-subtitle"></p>' +
      '<p class="modal-desc"></p>' +
      '<table class="spec-table">' +
        "<tr><td>Author</td><td class='spec-author'></td></tr>" +
        "<tr><td>Format</td><td class='spec-format'></td></tr>" +
        "<tr><td>Pages</td><td class='spec-pages'></td></tr>" +
        "<tr><td>Price</td><td class='spec-price'></td></tr>" +
      "</table>" +
      '<div class="buy-buttons">' + buyHtml + "</div>" +
    "</div>";
  body.querySelector(".modal-cover").src = book.cover;
  body.querySelector(".modal-cover").alt = book.title + " cover";
  body.querySelector(".badge").textContent = book.category;
  body.querySelector("#modal-title").textContent = book.title;
  body.querySelector(".modal-subtitle").textContent = book.subtitle || "";
  body.querySelector(".modal-desc").textContent = book.description;
  body.querySelector(".spec-author").textContent = book.author;
  body.querySelector(".spec-format").textContent = book.format;
  body.querySelector(".spec-pages").textContent = book.pages;
  body.querySelector(".spec-price").textContent = priceText(book);
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeBook() {
  $("modal").hidden = true;
  document.body.style.overflow = "";
}

function handleHash() {
  const m = location.hash.match(/^#book\/(.+)$/);
  if (m) openBook(decodeURIComponent(m[1]));
  else closeBook();
}

document.addEventListener("DOMContentLoaded", () => {
  renderGrid("featured-grid", BOOKS.filter((b) => b.featured));
  renderGrid("latest-grid", BOOKS.filter((b) => b.latest));
  renderGrid("popular-grid", BOOKS.filter((b) => b.popular));
  renderCategories();
  renderPills();
  renderAll();

  $("search").addEventListener("input", (e) => {
    searchText = e.target.value;
    renderAll();
  });

  $("modal-close").addEventListener("click", () => {
    history.pushState("", document.title, location.pathname + location.search);
    closeBook();
  });
  $("modal").addEventListener("click", (e) => {
    if (e.target === $("modal")) {
      history.pushState("", document.title, location.pathname + location.search);
      closeBook();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("modal").hidden) $("modal-close").click();
  });

  window.addEventListener("hashchange", handleHash);
  handleHash();
});
