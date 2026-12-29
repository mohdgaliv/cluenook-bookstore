/* ClueNook — shared site behaviour (vanilla JS, no framework) */
(function () {
  "use strict";
  var ROOT = window.CLUE_ROOT || "";
  var cfg = window.SITE_CONFIG || {};
  var books = (window.BOOKS || []).filter(function (b) { return b.status === "published"; });
  var cats = window.CATEGORIES || [];

  /* ---------- analytics (only when GA4 configured) ---------- */
  function track(event, params) {
    if (cfg.gaId && typeof window.gtag === "function") {
      window.gtag("event", event, params || {});
    }
  }
  if (cfg.gaId) {
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(cfg.gaId);
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", cfg.gaId);
  }

  /* ---------- helpers ---------- */
  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function catName(slug) {
    var c = cats.filter(function (x) { return x.slug === slug; })[0];
    return c ? c.name : slug;
  }
  function priceText(b) {
    if (b.price == null) return "";
    var sym = b.currency === "GBP" ? "£" : "$";
    var t = sym + Number(b.price).toFixed(2);
    if (b.price_gbp) t += " · £" + Number(b.price_gbp).toFixed(2);
    return t;
  }
  function bookUrl(b) { return ROOT + "books/" + b.slug + "/"; }
  function isLive(b) { return !!(b.amazon_url_us || b.amazon_url_uk); }

  function bookCard(b) {
    return '<article class="book-card reveal">' +
      '<a class="cover" href="' + bookUrl(b) + '" aria-label="' + esc(b.title) + '">' +
      '<img loading="lazy" src="' + b.cover + '" alt="Cover of ' + esc(b.title) + ' by ' + esc(b.author) + '"></a>' +
      '<div class="body">' +
      '<span class="cat">' + esc(catName(b.category)) + '</span>' +
      '<h3><a href="' + bookUrl(b) + '">' + esc(b.title) + '</a></h3>' +
      '<span class="author">by ' + esc(b.author) + '</span>' +
      '<p class="desc">' + esc(b.short_description) + '</p>' +
      '<div class="foot"><span class="price">' + esc(priceText(b)) + '</span>' +
      (isLive(b) ? '<span class="badge">On Amazon</span>' : '<span class="badge soon">Coming Soon</span>') +
      '</div>' +
      '<a class="btn ghost small" href="' + bookUrl(b) + '">View Details</a>' +
      '</div></article>';
  }
  function renderInto(id, list, emptyMsg) {
    var el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = list.length ? list.map(bookCard).join("")
      : '<div class="empty-state"><h3>Coming soon</h3><p>' + esc(emptyMsg || "New books are on their way.") + '</p></div>';
  }

  /* ---------- header / footer ---------- */
  var page = document.body.getAttribute("data-page") || "";
  function navLink(href, label, key) {
    return '<a href="' + ROOT + href + '"' + (page === key ? ' class="active" aria-current="page"' : "") + '>' + label + '</a>';
  }
  var headerEl = document.getElementById("site-header");
  if (headerEl) {
    headerEl.innerHTML =
      '<div class="header-in">' +
      '<a class="brand" href="' + ROOT + 'index.html">' +
      (cfg.logo ? '<img src="' + cfg.logo + '" alt="ClueNook logo">' : "") +
      '<span><span class="name">ClueNook</span><br><span class="tag">Books by Anjeem Jahan</span></span></a>' +
      '<button class="icon-btn hamburger" id="menu-btn" aria-label="Open menu" aria-expanded="false">' +
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>' +
      '<nav class="main-nav" id="main-nav" aria-label="Main navigation">' +
      navLink("index.html", "Home", "home") +
      navLink("books/", "All Books", "books") +
      navLink("categories/", "Categories", "categories") +
      navLink("books/?filter=new", "New Releases", "new") +
      navLink("books/?filter=popular", "Best Sellers", "popular") +
      navLink("about/", "About Author", "about") +
      navLink("contact/", "Contact", "contact") +
      '<button class="icon-btn" id="search-btn" aria-label="Search books">' +
      '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>' +
      '</nav></div>';
    var menuBtn = document.getElementById("menu-btn");
    var nav = document.getElementById("main-nav");
    menuBtn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  var footerEl = document.getElementById("site-footer");
  if (footerEl) {
    var catLinks = cats.slice(0, 6).map(function (c) {
      return '<a href="' + ROOT + 'books/?category=' + c.slug + '">' + esc(c.name) + '</a>';
    }).join("");
    footerEl.innerHTML =
      '<div class="wrap"><div class="footer-grid">' +
      '<div class="footer-brand"><span class="name">ClueNook</span>' +
      '<p>Cozy detective cases, clever puzzles and relaxing brain games for adults — written by Anjeem Jahan and published on Amazon.</p></div>' +
      '<div><h4>Explore</h4>' +
      '<a href="' + ROOT + 'index.html">Home</a>' +
      '<a href="' + ROOT + 'books/">All Books</a>' +
      '<a href="' + ROOT + 'categories/">Categories</a>' +
      '<a href="' + ROOT + 'about/">About the Author</a>' +
      '<a href="' + ROOT + 'contact/">Contact</a></div>' +
      '<div><h4>Categories</h4>' + catLinks + '</div>' +
      '<div><h4>Follow ClueNook</h4>' +
      '<a href="' + esc(cfg.instagram) + '" target="_blank" rel="noopener">Instagram ' + esc(cfg.instagramHandle) + '</a>' +
      '<a href="' + esc(cfg.youtube) + '" target="_blank" rel="noopener">YouTube — ClueNook</a>' +
      (cfg.contactEmail ? '<a href="mailto:' + esc(cfg.contactEmail) + '">' + esc(cfg.contactEmail) + '</a>' : "") +
      '<p style="font-size:.9rem;margin-top:12px">Comment <strong>BOOK</strong> on any video to get the order link.</p></div>' +
      '</div><div class="footer-bottom">' +
      '<span>© ' + new Date().getFullYear() + ' ClueNook · Anjeem Jahan. All rights reserved.</span>' +
      '<span><a href="' + ROOT + 'privacy/" style="display:inline;padding:0">Privacy Policy</a> · ' +
      '<a href="' + ROOT + 'terms/" style="display:inline;padding:0">Terms</a> · ' +
      '<a href="' + ROOT + 'disclaimer/" style="display:inline;padding:0">Disclaimer</a></span>' +
      '</div></div>';
  }

  /* ---------- search overlay ---------- */
  var overlay = document.createElement("div");
  overlay.className = "search-overlay";
  overlay.id = "search-overlay";
  overlay.innerHTML =
    '<div class="search-box" role="dialog" aria-label="Search books">' +
    '<input type="search" id="global-search" placeholder="Search by title, author or category…" aria-label="Search books">' +
    '<div class="search-results" id="search-results"></div></div>';
  document.body.appendChild(overlay);
  var searchInput = overlay.querySelector("#global-search");
  var searchResults = overlay.querySelector("#search-results");
  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { searchResults.innerHTML = '<p class="search-empty">Start typing to search the ClueNook shelves.</p>'; return; }
    var hits = books.filter(function (b) {
      return (b.title + " " + (b.subtitle || "") + " " + b.author + " " + catName(b.category)).toLowerCase().indexOf(q) !== -1;
    });
    track("search", { search_term: q });
    searchResults.innerHTML = hits.length ? hits.map(function (b) {
      return '<a href="' + bookUrl(b) + '"><img src="' + b.cover + '" alt="">' +
        '<span><span class="t">' + esc(b.title) + '</span><br>' +
        '<span class="s">' + esc(catName(b.category)) + ' · ' + esc(priceText(b)) +
        (isLive(b) ? "" : " · Coming Soon") + '</span></span></a>';
    }).join("") : '<p class="search-empty">No books found for “' + esc(q) + '”. Try “mystery” or “word search”.</p>';
  }
  function openSearch() {
    overlay.classList.add("open");
    doSearch("");
    setTimeout(function () { searchInput.focus(); }, 30);
  }
  function closeSearch() { overlay.classList.remove("open"); }
  var searchBtn = document.getElementById("search-btn");
  if (searchBtn) searchBtn.addEventListener("click", openSearch);
  overlay.addEventListener("click", function (e) { if (e.target === overlay) closeSearch(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openSearch(); }
  });
  searchInput.addEventListener("input", function () { doSearch(searchInput.value); });

  /* ---------- homepage sections ---------- */
  var heroBook = document.getElementById("hero-book");
  if (heroBook) {
    var feat = books.filter(function (b) { return b.is_featured; })[0] || books[0];
    if (feat) {
      heroBook.innerHTML = '<figure><a href="' + bookUrl(feat) + '">' +
        '<img src="' + feat.cover + '" alt="Cover of ' + esc(feat.title) + '"></a>' +
        '<figcaption><span class="t">' + esc(feat.title) + '</span><br>' +
        '<span class="s">' + esc(feat.subtitle || "") + '</span><br>' +
        (isLive(feat) ? '<span class="badge">Now on Amazon</span>' : '<span class="badge soon">Coming Soon on Amazon</span>') +
        '</figcaption></figure>';
    }
  }
  renderInto("featured-books", books.filter(function (b) { return b.is_featured; }),
    "Featured titles will appear here soon.");
  var newBooks = books.filter(function (b) { return b.is_new_release; })
    .sort(function (a, b) { return String(b.publication_date || "").localeCompare(String(a.publication_date || "")); });
  renderInto("new-books", newBooks, "New releases are being prepared.");
  renderInto("popular-books", books.filter(function (b) { return b.is_popular; }),
    "Reader favourites will appear here soon.");

  var catGrid = document.getElementById("category-grid");
  if (catGrid) {
    catGrid.innerHTML = cats.map(function (c) {
      var n = books.filter(function (b) { return b.category === c.slug; }).length;
      return '<a class="cat-card reveal" href="' + ROOT + 'books/?category=' + c.slug + '">' +
        '<div class="ic" aria-hidden="true">' + c.icon + '</div><h3>' + esc(c.name) + '</h3>' +
        '<p>' + esc(c.description) + '</p>' +
        (n ? '<span class="badge">' + n + (n === 1 ? " book" : " books") + '</span>'
           : '<span class="badge soon">Coming soon</span>') + '</a>';
    }).join("");
  }

  /* author photo (logo) */
  document.querySelectorAll("[data-author-photo]").forEach(function (img) {
    if (cfg.logo) img.src = cfg.logo;
  });
  /* social links */
  document.querySelectorAll("[data-instagram]").forEach(function (a) { a.href = cfg.instagram; });
  document.querySelectorAll("[data-youtube]").forEach(function (a) { a.href = cfg.youtube; });
  document.querySelectorAll("[data-contact-email]").forEach(function (el) {
    if (cfg.contactEmail) { el.href = "mailto:" + cfg.contactEmail; el.textContent = cfg.contactEmail; }
    else el.style.display = "none";
  });

  /* newsletter — honest, no fake success */
  var nlForm = document.getElementById("newsletter-form");
  if (nlForm) {
    nlForm.addEventListener("submit", function (e) {
      if (!cfg.newsletterAction) {
        e.preventDefault();
        var msg = document.getElementById("newsletter-msg");
        if (msg) msg.textContent = "Our newsletter is not open yet — follow ClueNook on Instagram or YouTube and you will hear about every new book first.";
      }
    });
    if (cfg.newsletterAction) nlForm.action = cfg.newsletterAction;
  }

  /* ---------- catalog page ---------- */
  var catalog = document.getElementById("catalog-grid");
  if (catalog) {
    var params = new URLSearchParams(location.search);
    var state = {
      q: (params.get("q") || "").toLowerCase(),
      category: params.get("category") || "all",
      filter: params.get("filter") || "",
      sort: "newest",
      shown: 12
    };
    var searchEl = document.getElementById("catalog-search");
    var sortEl = document.getElementById("catalog-sort");
    var pillsEl = document.getElementById("catalog-pills");
    var countEl = document.getElementById("catalog-count");
    var moreBtn = document.getElementById("load-more");
    var clearBtn = document.getElementById("clear-filters");
    if (searchEl && state.q) searchEl.value = state.q;

    if (pillsEl) {
      var pillHtml = '<button class="pill" data-cat="all">All Books</button>' + cats.map(function (c) {
        return '<button class="pill" data-cat="' + c.slug + '">' + esc(c.name) + '</button>';
      }).join("");
      pillsEl.innerHTML = pillHtml;
      pillsEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-cat]");
        if (!btn) return;
        state.category = btn.getAttribute("data-cat");
        state.shown = 12;
        draw();
      });
    }
    function filtered() {
      var list = books.slice();
      if (state.filter === "new") list = list.filter(function (b) { return b.is_new_release; });
      if (state.filter === "popular") list = list.filter(function (b) { return b.is_popular; });
      if (state.category !== "all") list = list.filter(function (b) { return b.category === state.category; });
      if (state.q) list = list.filter(function (b) {
        return (b.title + " " + (b.subtitle || "") + " " + b.author + " " + catName(b.category))
          .toLowerCase().indexOf(state.q) !== -1;
      });
      if (state.sort === "az") list.sort(function (a, b) { return a.title.localeCompare(b.title); });
      else if (state.sort === "price-low") list.sort(function (a, b) { return (a.price || 0) - (b.price || 0); });
      else if (state.sort === "price-high") list.sort(function (a, b) { return (b.price || 0) - (a.price || 0); });
      else list.sort(function (a, b) {
        return String(b.publication_date || "").localeCompare(String(a.publication_date || "")) ||
          (b.is_new_release === a.is_new_release ? 0 : b.is_new_release ? 1 : -1);
      });
      return list;
    }
    function draw() {
      if (pillsEl) pillsEl.querySelectorAll(".pill").forEach(function (p) {
        p.classList.toggle("active", p.getAttribute("data-cat") === state.category);
      });
      var list = filtered();
      var title = document.getElementById("catalog-title");
      if (title) {
        title.textContent = state.filter === "new" ? "New Releases"
          : state.filter === "popular" ? "Best Sellers"
          : state.category !== "all" ? catName(state.category) : "All Books";
      }
      if (countEl) countEl.textContent = list.length
        ? "Showing " + Math.min(state.shown, list.length) + " of " + list.length + (list.length === 1 ? " book" : " books")
        : "";
      if (!list.length) {
        catalog.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><h3>No books here yet</h3>' +
          '<p>' + (state.q ? 'Nothing matches “' + esc(state.q) + '”. Try a different search, or browse the full shelf.'
                            : "This shelf is being prepared. New ClueNook books are on their way.") + '</p>' +
          '<p style="margin-top:16px"><button class="btn ghost small" id="empty-clear">Clear filters</button></p></div>';
        var ec = document.getElementById("empty-clear");
        if (ec) ec.addEventListener("click", clearAll);
      } else {
        catalog.innerHTML = list.slice(0, state.shown).map(bookCard).join("");
      }
      if (moreBtn) moreBtn.style.display = list.length > state.shown ? "" : "none";
      observeReveals();
    }
    function clearAll() {
      state.q = ""; state.category = "all"; state.filter = ""; state.shown = 12;
      if (searchEl) searchEl.value = "";
      draw();
    }
    if (searchEl) searchEl.addEventListener("input", function () {
      state.q = searchEl.value.trim().toLowerCase(); state.shown = 12; draw();
    });
    if (sortEl) sortEl.addEventListener("change", function () { state.sort = sortEl.value; draw(); });
    if (moreBtn) moreBtn.addEventListener("click", function () { state.shown += 12; draw(); });
    if (clearBtn) clearBtn.addEventListener("click", clearAll);
    draw();
  }

  /* ---------- buy click tracking (clicks, not purchases) ---------- */
  document.querySelectorAll("[data-buy-click]").forEach(function (a) {
    a.addEventListener("click", function () {
      track("buy_click", { book: a.getAttribute("data-buy-click"), marketplace: a.getAttribute("data-market") || "" });
    });
  });
  if (document.body.getAttribute("data-book-slug")) {
    track("book_view", { book: document.body.getAttribute("data-book-slug") });
  }

  /* ---------- reveal on scroll ---------- */
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
  }, { threshold: 0.08 }) : null;
  function observeReveals() {
    document.querySelectorAll(".reveal:not(.visible)").forEach(function (el) {
      if (io) io.observe(el); else el.classList.add("visible");
    });
  }
  observeReveals();

  window.ClueNook = { books: books, categories: cats, bookCard: bookCard, catName: catName, priceText: priceText, esc: esc, track: track };
})();
