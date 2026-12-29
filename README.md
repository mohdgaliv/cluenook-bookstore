# ClueNook Bookstore — Simple Website

Ye **Anjeem Jahan** ki books ki simple si website hai. Koi Vercel nahi, koi database nahi, koi monthly kharcha nahi — website seedha GitHub Pages par free chalti hai.

## Live website

**https://mohdgaliv.github.io/cluenook-bookstore/**

Yahi link Instagram bio aur har book video ke caption mein dalna hai.

## Website mein kya hai

- Homepage: Featured, Latest Releases aur Popular books
- Categories: Puzzle, Mystery, Coloring, Activity
- All Books: search aur category filter ke saath
- Har book par click karne se uska page khulta hai — cover, description, price aur **Buy on Amazon** button
- About Author aur Contact (Instagram / YouTube)
- Payment website par nahi hoti — kharidari seedha Amazon par hoti hai

## Books kaise add hoti hain

Tumhe kuch nahi karna. Jab bhi nayi book/ebook banti hai, **Muse khud** `books.js` file mein book add karke GitHub par push kar dega, aur website apne aap update ho jayegi.

## Amazon link kab lagega

Abhi dono books **Coming Soon** dikh rahi hain, kyunki Amazon par live link abhi nahi hai. Jaise hi book Amazon par live hogi, Muse asli Amazon link `books.js` mein dal dega aur button apne aap **Buy on Amazon** ban jayega. Fake link kabhi nahi dala jayega.

## Files

| File | Kaam |
|---|---|
| `index.html` | Website ka page |
| `styles.css` | Design (teal, gold, cream) |
| `books.js` | Saari books ki list — Muse yahi edit karta hai |
| `app.js` | Search, filter aur book page ka kaam |
| `.github/workflows/pages.yml` | GitHub par push hote hi website public karne wala setup |
