# HALONAP SEO & Online Visibility Plan

**Written:** 2026-11-30 · **Site:** https://halonap.com · **Market:** UK (Liverpool-based online store)

**Priority keywords (owner-approved):** 3d sleep mask 100% blackout · 3d sleep mask for lash extensions · 3d sleep mask side sleeper · 3d sleep mask for men. Also: 3d sleep mask uk, contoured sleep mask, sleep mask gift.
**Never target:** "halo sleep mask" (competitor brand MyHalos), "silk", or health and sleep-improvement claims.

---

## 1. Done in the code (this change)

### Technical SEO
| Fix | File |
|---|---|
| `lang="en-GB"` on the homepage (was `en`), which tells Google the page is for the UK | `index.html` |
| `robots` meta allows large image previews in Google | `index.html` |
| Sitemap now lists `/amazon/`, has `lastmod` dates and product image entries | `sitemap.xml` |
| robots.txt blocks `/api/` and `/admin.html` from crawling | `robots.txt` |
| `llms.txt` added, so ChatGPT, Perplexity and other AI search tools get the facts right | `llms.txt` |

### On-page SEO
| Fix | File |
|---|---|
| Title now leads with the search phrase: "3D Sleep Mask UK, 100% Blackout & Contoured" | `index.html` |
| Meta, Open Graph and X/Twitter descriptions carry the priority keywords (149 characters) | `index.html` |
| Product intro paragraph names lash extensions, side sleeper and 100% blackout | `index.html` |
| 5 new visible FAQs, one for each priority search: blackout, side sleepers, lash extensions, men, materials | `index.html` |
| Meta descriptions added to Warranty and Cancellation pages | `warranty.html`, `cancellation.html` |

### Structured data (rich results)
- **Product:** clearer name and description, plus `category`, `material`, `color`, `itemCondition`, unisex audience, and handling and transit times that match the delivery page (about 3 business days). It is still the first JSON-LD block, so the 6-hourly review and price sync (`scripts/update_product_schema.py`) keeps working.
- **OnlineStore + WebSite:** logo, phone, email, Liverpool / GB location, 24/7 customer service, return policy and `sameAs` links to Instagram, TikTok and Facebook. This helps Google show a brand panel.
- **FAQPage:** mirrors the visible FAQ answers. Delivery prices are left out on purpose because they change in Admin.

---

## 2. Owner actions needed now

1. **Black Friday ends tonight (30 Nov, 11:59 pm).** Set the price back to £12.99 in Admin Settings. The GitHub Action updates the schema and meta descriptions within 6 hours. You can also run it at once: GitHub → Actions → "Refresh approved review schema" → Run workflow.
2. **Check the approved reviews.** The Product schema currently publishes 4 reviews. One (Emily) mentions a "black and blue combo" (there is no blue colour) and "zero pressure" (not a confirmed claim), and one says only "Good prodect". The marketing doc lists Linsha as the only genuine review. Fake or unverifiable reviews break Google's review-snippet rules and the UK DMCC Act 2024. Un-approve any review that is not from a real buyer.
3. **Google Search Console** (free, most important): add `halonap.com` as a Domain property, verify through DNS on Vercel, submit `https://halonap.com/sitemap.xml`, then run URL Inspection → Request indexing on the homepage.
4. **Bing Webmaster Tools:** import from Search Console with one click. Bing also feeds ChatGPT search and Copilot.
5. **Google Merchant Center** (free listings). This is the biggest win for an online shop: the mask appears in the Google Shopping tab, Images and Search for free. Add the product with its GTIN/EAN if you have one, link it to Search Console, and set up shipping (£2.99 / £3.99) and the 30-day returns so they match the site.

---

## 3. Local SEO (UK / Liverpool)

HALONAP is online-only, and **Google Business Profile does not allow online-only businesses** (you need in-person contact with customers). A home address or virtual office breaks the rules and can get the profile suspended. So:

- **Use the same name, contact details and location everywhere:** "HALONAP", hello@halonap.com, +44 7769 435161, Liverpool, United Kingdom. Use exactly this on every profile below.
- **UK listings that accept online businesses:** Bing Places (as an online business), Trustpilot (business profile), Yell.com, Thomson Local / FreeIndex, Brownbook, Cylex UK, Hotfrog UK. Link each one to https://halonap.com.
- **Liverpool angle for press and links:** "Liverpool start-up launches 3D sleep mask" for the Liverpool Echo business section, Liverpool Business News, Downtown in Business (Liverpool), and Merseyside Growth Platform / LCR Growth Hub listings.
- **Later:** if you sell at in-person events or markets (for example Liverpool Christmas markets or makers' fairs), you may then qualify for a Google Business Profile.
- **Reviews:** after each order, ask for a review on the site and on Trustpilot. The existing daily review-request cron already covers the site.

---

## 4. Off-page SEO (links, mentions, social)

Order of priority for a new brand with no links yet:

1. **Brand profiles (week 1):** finish Instagram, TikTok and Facebook bios with the halonap.com link. Add Pinterest (very strong for sleep and self-care products, and every Pin links back), YouTube Shorts (re-use the 6 product films), and LinkedIn company page.
2. **Gift guides (Christmas, now to 15 Dec):** pitch UK bloggers and editors who are writing "gifts under £15", "stocking fillers", "self-care gifts" and "travel gifts" posts. Offer a free mask for an honest mention. The image `images/og-halonap-sleep-mask.jpg` and the lifestyle photos make a ready press kit.
3. **Lash-extension angle:** contact UK lash technicians and lash salons (Instagram, local Liverpool salons first). Offer a trade or affiliate code. They recommend sleep masks to clients after appointments, and they link from their aftercare pages.
4. **Micro-influencers (1k–20k followers):** sleep, wellness, travel and beauty creators on TikTok and Instagram. Gift product, ask for honest content, and use a discount code to track sales. Any paid or gifted post must be labelled `#ad` (ASA/CAP rules).
5. **Digital PR / expert quotes:** sign up free to Qwoted, HARO-style services (Connectively alternatives) and #journorequest on X. Answer journalists asking about sleep, travel comfort or small UK brands.
6. **Marketplaces:** the Amazon UK listing (coming soon) and Etsy or Not On The High Street can rank for brand and product searches too. Link the "coming soon" page to the listing as soon as it goes live.
7. **Avoid:** buying links, link farms, and fake reviews. These get sites penalised.

---

## 5. Content SEO (next pages to build)

The site is a single product page, so it can only rank for a few searches. Each new page below targets one search with its own URL, title and H1, and links to the shop:

| Page | Target search | Notes |
|---|---|---|
| `/sleep-mask-for-lash-extensions` | 3d sleep mask for lash extensions | Lash aftercare tips + why eye pockets help |
| `/sleep-mask-for-side-sleepers` | 3d sleep mask side sleeper | Fit tips, strap position |
| `/blackout-sleep-mask` | 3d sleep mask 100% blackout | Day naps, shift work, light summer nights |
| `/sleep-mask-for-men` | 3d sleep mask for men | Black/Grey, travel, gym-bag photos |
| `/sleep-mask-gift-guide` | sleep mask gift, self-care gift under £15 | Christmas and Valentine's |
| `/guides/how-to-wear-a-sleep-mask` | how to wear a sleep mask, how to wash a sleep mask | Care and fit help |

Write in the brand voice (calm, honest, no health claims) and add a short FAQ to each page.

---

## 6. Speed & Core Web Vitals (check after deploy)

- Run https://pagespeed.web.dev/ on halonap.com (mobile).
- Likely items: the Google Fonts `@import` inside `style.css` (load it with `<link rel="preconnect">` + `<link>` instead), the large hero video (keep it short and compressed), and `storefront-settings.js` loading without `defer`.
- Root folder still has large unused JPEG/PNG/MP4 originals. They don't slow the page, but keep only the files the site uses.

---

## 7. Measure every month

| Metric | Where | Goal for first 3 months |
|---|---|---|
| Pages indexed | Search Console → Pages | All sitemap pages indexed |
| Impressions and clicks for priority keywords | Search Console → Performance | Steady growth; first clicks for "3d sleep mask" phrases |
| Rich results (Product, reviews, FAQ) | Search Console → Enhancements | No errors |
| Free-listing clicks | Merchant Center → Performance | First clicks and sales |
| Links to halonap.com | Search Console → Links | 15–30 real sites linking |
| Reviews | Site + Trustpilot | 10+ genuine reviews |
