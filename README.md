# ClueNook Bookstore — Premium Online Bookstore

**Live website:** https://mohdgaliv.github.io/cluenook-bookstore/
**Author:** Anjeem Jahan · **Brand:** ClueNook

Premium editorial bookstore (warm cream / deep forest green / charcoal /
champagne gold). HTML5 + CSS3 + Vanilla JS, GitHub Pages par host hai.
Koi payment website par nahi hota — Buy on Amazon button seedha us book
ke Amazon page par le jata hai.

## Structure

```
/index.html                  Homepage (hero, featured, new, popular, categories)
/books/                      All Books catalog (search, filter, sort, load more)
/books/<slug>/               Har book ka apna page (generator se banta hai)
/categories/  /about/  /contact/  /privacy/  /terms/  /disclaimer/
/admin/                      Admin dashboard (abhi DEMO MODE)
/assets/css/styles.css       Design system
/assets/js/app.js            Header/footer, search overlay, sections, catalog
/assets/js/admin.js          Admin demo CRUD
/assets/js/config.js         Site config (Supabase/GA/newsletter placeholders)
/data/books.js               BOOKS + CATEGORIES — single source of truth
/tools/generate.mjs          Book pages + sitemap generator
/sitemap.xml  /robots.txt
```

## Nayi book add karna (Muse ke liye)

1. `data/books.js` mein ek book block copy karke nayi book bharo
   (slug unique, cover data URI, category slug categories list se).
2. Amazon link live ho tabhi `amazon_url_us` / `amazon_url_uk` bharo.
   Tab tak `""` rakho — "Coming Soon on Amazon" apne aap dikhega.
   **Fake Amazon link, rating ya sales claim kabhi mat dalo.**
3. Chalao: `node tools/generate.mjs`
   (book page `books/<slug>/` aur `sitemap.xml` update ho jayenge)
4. Saari changed files GitHub repo `mohdgaliv/cluenook-bookstore`
   ki `main` branch par push karo. GitHub Pages apne aap deploy karega.
5. Live link khol kar check karo, phir Instagram bio / video caption
   mein wahi link use karo.

## Admin panel aur database (Phase 6 — baad mein)

GitHub Pages static hai, isliye `/admin/` abhi **demo mode** mein hai:
changes sirf browser session mein rehte hain, save nahi hote.
Asli admin ke liye Supabase (free) setup hoga:

1. supabase.com par free project banao (user khud, Muse guide karega).
2. Tables: `books`, `categories`, `book_events`; Storage bucket: `covers`.
3. Auth mein sirf ek admin user, public sign-ups band.
4. RLS: public sirf published books padhe; sirf logged-in admin likhe;
   public sirf analytics events insert kare.
5. `assets/js/config.js` mein `supabase.url` + `supabase.anonKey`
   (public anon key hi — secret/service key kabhi nahi) bharo.
6. Uske baad admin se Publish karte hi book website par aa jayegi.

## Analytics aur newsletter

- `config.js` mein `gaId` (GA4 Measurement ID) bharne se book views,
  search aur Amazon button clicks track honge. Click = purchase nahi.
- `newsletterAction` mein asli newsletter service ka form URL bharne
  par hi signup chalega. Tab tak website imaandari se "coming soon"
  dikhati hai — koi fake success message nahi.

## Dhyaan rahe

- Homepage ke `<head>` mein Google Search Console verification tag hai —
  use kabhi mat hatao, warna Search Console verification toot jayegi.
- Contact email `config.js` ke `contactEmail` mein bharne par hi
  website par dikhega. Koi address/phone invent mat karo.
