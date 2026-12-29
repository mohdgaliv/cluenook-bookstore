/* ClueNook Admin — DEMO MODE until Supabase is configured.
   Jab assets/js/config.js mein supabase.url + anonKey bhar jayenge,
   tab Phase 6 mein yahan asli database calls judenge.
   Abhi saare changes sirf memory mein hain, save nahi hote. */
(function () {
  "use strict";
  var cfg = window.SITE_CONFIG || {};
  var supabaseReady = !!(cfg.supabase && cfg.supabase.url && cfg.supabase.anonKey);
  var books = JSON.parse(JSON.stringify(window.BOOKS || []));
  var cats = window.CATEGORIES || [];
  var editingSlug = null;
  var coverData = "";

  var esc = window.ClueNook.esc;
  var catName = window.ClueNook.catName;
  var priceText = window.ClueNook.priceText;
  function $(id) { return document.getElementById(id); }

  if (supabaseReady) {
    $("admin-banner").textContent = "Supabase config mil gaya hai — live database connection Phase 6 mein activate hoga. Tab tak demo mode.";
    $("setup-supabase").textContent = "Configured in config.js — activation pending (Phase 6)";
  }
  if (cfg.gaId) $("setup-ga").textContent = "Configured (" + cfg.gaId + ")";
  if (cfg.newsletterAction) $("setup-newsletter").textContent = "Configured";

  /* ---------- stats ---------- */
  function drawStats() {
    var published = books.filter(function (b) { return b.status === "published"; }).length;
    var stats = [
      [books.length, "Total books"],
      [published, "Published"],
      [books.length - published, "Drafts"],
      [cats.length, "Categories"],
      [cfg.gaId ? "GA4 on" : "—", "Book views " + (cfg.gaId ? "" : "(not configured)")],
      [cfg.gaId ? "GA4 on" : "—", "Amazon clicks " + (cfg.gaId ? "" : "(not configured)")]
    ];
    $("stat-grid").innerHTML = stats.map(function (s) {
      return '<div class="stat-card"><div class="num">' + esc(s[0]) + '</div><div class="lbl">' + esc(s[1]) + "</div></div>";
    }).join("");
  }

  /* ---------- table ---------- */
  function flags(b) {
    var f = [];
    if (b.is_featured) f.push("Featured");
    if (b.is_popular) f.push("Popular");
    if (b.is_new_release) f.push("New");
    return f.length ? f.join(", ") : "—";
  }
  function drawTable() {
    var q = ($("admin-search").value || "").toLowerCase();
    var list = books.filter(function (b) {
      return !q || (b.title + " " + b.author).toLowerCase().indexOf(q) !== -1;
    });
    $("admin-empty").style.display = list.length ? "none" : "";
    $("admin-tbody").innerHTML = list.map(function (b) {
      return "<tr>" +
        '<td><img src="' + b.cover + '" alt=""></td>' +
        "<td><strong>" + esc(b.title) + "</strong><br><span style='color:var(--muted);font-size:.85rem'>" + esc(b.subtitle || "") + "</span></td>" +
        "<td>" + esc(catName(b.category)) + "</td>" +
        "<td>" + esc(priceText(b)) + "</td>" +
        '<td><span class="badge' + (b.status === "published" ? "" : " soon") + '">' + esc(b.status) + "</span>" +
        ((b.amazon_url_us || b.amazon_url_uk) ? "" : '<br><span style="font-size:.82rem;color:var(--muted)">No Amazon link yet</span>') + "</td>" +
        "<td>" + esc(flags(b)) + "</td>" +
        '<td style="white-space:nowrap">' +
        '<button class="mini-btn" data-act="edit" data-slug="' + b.slug + '">Edit</button>' +
        '<button class="mini-btn" data-act="toggle" data-slug="' + b.slug + '">' +
          (b.status === "published" ? "Unpublish" : "Publish") + "</button>" +
        '<button class="mini-btn danger" data-act="delete" data-slug="' + b.slug + '">Delete</button>' +
        "</td></tr>";
    }).join("");
  }
  $("admin-search").addEventListener("input", drawTable);
  $("admin-tbody").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-act]");
    if (!btn) return;
    var slug = btn.getAttribute("data-slug");
    var book = books.filter(function (b) { return b.slug === slug; })[0];
    if (!book) return;
    if (btn.getAttribute("data-act") === "edit") openForm(book);
    if (btn.getAttribute("data-act") === "toggle") {
      book.status = book.status === "published" ? "draft" : "published";
      drawStats(); drawTable();
    }
    if (btn.getAttribute("data-act") === "delete") {
      if (confirm('Delete "' + book.title + '"? (Demo mode — asli data delete nahi hoga.)')) {
        books = books.filter(function (b) { return b.slug !== slug; });
        drawStats(); drawTable();
      }
    }
  });

  /* ---------- categories ---------- */
  $("admin-categories").innerHTML = cats.map(function (c) {
    var n = books.filter(function (b) { return b.category === c.slug; }).length;
    return '<span class="badge" style="margin:3px">' + c.icon + " " + esc(c.name) + " · " + n + "</span>";
  }).join("");

  /* ---------- form ---------- */
  var catSelect = $("f-category");
  catSelect.innerHTML = cats.map(function (c) {
    return '<option value="' + c.slug + '">' + esc(c.name) + "</option>";
  }).join("");

  function slugify(t) {
    return t.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function openForm(book) {
    editingSlug = book ? book.slug : null;
    coverData = book ? book.cover : "";
    $("form-title").textContent = book ? "Edit Book" : "Add New Book";
    $("f-title").value = book ? book.title : "";
    $("f-subtitle").value = book ? (book.subtitle || "") : "";
    $("f-author").value = book ? book.author : "Anjeem Jahan";
    $("f-slug").value = book ? book.slug : "";
    $("f-short").value = book ? (book.short_description || "") : "";
    $("f-full").value = book ? (book.full_description || "") : "";
    $("f-category").value = book ? book.category : cats[0].slug;
    $("f-format").value = book ? book.format : "Paperback";
    $("f-price").value = book && book.price != null ? book.price : "";
    $("f-price-gbp").value = book && book.price_gbp != null ? book.price_gbp : "";
    $("f-pages").value = book && book.pages ? book.pages : "";
    $("f-date").value = book ? (book.publication_date || "") : "";
    $("f-amazon-us").value = book ? (book.amazon_url_us || "") : "";
    $("f-amazon-uk").value = book ? (book.amazon_url_uk || "") : "";
    $("f-asin").value = book ? (book.asin || "") : "";
    $("f-isbn").value = book ? (book.isbn || "") : "";
    $("f-highlights").value = book && book.highlights ? book.highlights.join("\n") : "";
    $("f-featured").checked = !!(book && book.is_featured);
    $("f-popular").checked = !!(book && book.is_popular);
    $("f-new").checked = !!(book && book.is_new_release);
    var prev = $("cover-preview");
    if (coverData) { prev.src = coverData; prev.style.display = ""; } else prev.style.display = "none";
    $("form-msg").textContent = "";
    $("book-form-panel").style.display = "";
    $("book-form-panel").scrollIntoView({ behavior: "smooth" });
  }
  function closeForm() { $("book-form-panel").style.display = "none"; editingSlug = null; }
  $("add-book-btn").addEventListener("click", function () { openForm(null); });
  $("cancel-form").addEventListener("click", closeForm);

  $("f-cover").addEventListener("change", function () {
    var file = this.files && this.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      coverData = reader.result;
      var prev = $("cover-preview");
      prev.src = coverData; prev.style.display = "";
    };
    reader.readAsDataURL(file);
  });

  function readForm(status) {
    var title = $("f-title").value.trim();
    if (!title) { $("form-msg").textContent = "Book title zaroor dalo."; return null; }
    return {
      id: editingSlug || slugify(title),
      slug: $("f-slug").value.trim() || slugify(title),
      title: title,
      subtitle: $("f-subtitle").value.trim(),
      author: $("f-author").value.trim() || "Anjeem Jahan",
      category: $("f-category").value,
      short_description: $("f-short").value.trim(),
      full_description: $("f-full").value.trim(),
      highlights: $("f-highlights").value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean),
      format: $("f-format").value,
      pages: $("f-pages").value ? Number($("f-pages").value) : null,
      price: $("f-price").value ? Number($("f-price").value) : null,
      currency: "USD",
      price_gbp: $("f-price-gbp").value ? Number($("f-price-gbp").value) : null,
      amazon_url_us: $("f-amazon-us").value.trim(),
      amazon_url_uk: $("f-amazon-uk").value.trim(),
      asin: $("f-asin").value.trim(),
      isbn: $("f-isbn").value.trim(),
      publication_date: $("f-date").value,
      is_featured: $("f-featured").checked,
      is_popular: $("f-popular").checked,
      is_new_release: $("f-new").checked,
      status: status,
      cover: coverData
    };
  }
  function save(status) {
    var book = readForm(status);
    if (!book) return;
    if (editingSlug) {
      books = books.map(function (b) { return b.slug === editingSlug ? book : b; });
    } else {
      if (books.some(function (b) { return b.slug === book.slug; })) {
        $("form-msg").textContent = "Is slug ki book pehle se hai — slug badal do.";
        return;
      }
      books.push(book);
    }
    drawStats(); drawTable();
    $("form-msg").textContent = "Demo mode: \"" + book.title + "\" " +
      (status === "published" ? "publish" : "draft save") +
      " ho gaya (sirf is session mein). Asli website par lane ke liye Muse ko bolo — wo data file update karke push kar dega.";
    editingSlug = book.slug;
  }
  $("book-form").addEventListener("submit", function (e) { e.preventDefault(); save("published"); });
  $("save-draft").addEventListener("click", function () { save("draft"); });

  /* ---------- preview ---------- */
  $("preview-btn").addEventListener("click", function () {
    var b = readForm("published");
    if (!b) return;
    var live = b.amazon_url_us || b.amazon_url_uk;
    $("preview-body").innerHTML =
      '<div style="display:grid;grid-template-columns:180px 1fr;gap:28px;align-items:start">' +
      (b.cover ? '<img src="' + b.cover + '" alt="" style="border-radius:10px;box-shadow:var(--shadow)">' : "<div></div>") +
      "<div><p class='eyebrow'>" + esc(catName(b.category)) + "</p>" +
      "<h3 class='serif' style='font-size:1.9rem'>" + esc(b.title) + "</h3>" +
      (b.subtitle ? "<p style='font-style:italic;color:var(--muted)'>" + esc(b.subtitle) + "</p>" : "") +
      "<p style='color:var(--muted)'>by " + esc(b.author) + " · " + esc(b.format) + "</p>" +
      "<p style='margin:14px 0'>" + esc(b.short_description) + "</p>" +
      "<p class='price' style='font-size:1.5rem'>" + esc(priceText(b)) + "</p>" +
      (live ? '<span class="btn gold small" style="margin-top:10px">Buy on Amazon</span>'
            : '<button class="btn small" disabled style="margin-top:10px">Coming Soon on Amazon</button>') +
      "</div></div>";
    $("preview-modal").classList.add("open");
  });
  $("preview-close").addEventListener("click", function () { $("preview-modal").classList.remove("open"); });
  $("preview-modal").addEventListener("click", function (e) {
    if (e.target === this) this.classList.remove("open");
  });

  drawStats();
  drawTable();
})();
