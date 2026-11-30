#!/usr/bin/env python3
"""Build the keyword landing pages (one folder per page, served as /slug/).

Run from the repo root:  python3 scripts/build_seo_pages.py
Edit the PAGES list below, then re-run to regenerate every page.
Claims must stay within .agents/product-marketing.md: no health or sleep-improvement
promises, no "silk", no "zero pressure", and no fixed prices (they change in Admin).
"""
import html
import json
import pathlib

SITE = "https://halonap.com"
UPDATED = "30 November 2026"

PAGES = [
    {
        "slug": "sleep-mask-for-lash-extensions",
        "title": "3D Sleep Mask for Lash Extensions | HALONAP",
        "description": "A 3D contoured sleep mask for lash extensions. Shaped eye pockets leave room around your lashes, with 100% blackout and a soft, adjustable fit.",
        "eyebrow": "LASH-FRIENDLY REST",
        "h1": "A 3D sleep mask for lash extensions",
        "intro": [
            "If you have lash extensions, a flat sleep mask can press on them and bend them out of shape overnight. A 3D contoured mask is built differently: the eye area is shaped into soft pockets that sit away from your eyes.",
            "The HALONAP 3D Contoured Sleep Mask leaves room around your eyes and lashes, so you can block out light without the mask resting on your extensions.",
        ],
        "image": ("/525713180_1792702425984125.webp", "Woman comfortably wearing the HALONAP 3D contoured sleep mask"),
        "sections": [
            ("Why flat masks and lash extensions don't mix", [
                "A flat mask lies straight across the face, so the fabric touches your eyelids and lashes. With extensions, that contact can rub or bend the lashes while you move in your sleep.",
                "A contoured mask keeps the fabric off the eye area. The padding rests on your brow bone and cheekbones instead, with a hollow over each eye.",
            ]),
            ("How the HALONAP eye pockets work", [
                "Each side of the mask has a shaped, three-dimensional eye pocket. The pockets give your lashes space to sit naturally, and you can blink with the mask on.",
                "The padding is memory foam with polyurethane sponge layers, under a soft-feel 95% nylon, 5% spandex finish. It holds its shape, so the pockets stay open through the night.",
            ]),
            ("Tips for wearing a mask with extensions", [
                "Put the mask on from the front and settle it onto your brow bone first, so the pockets sit over your eyes before you tighten the strap.",
                "Adjust the strap so the mask feels secure but not tight. A firm strap pulls the pockets closer to your eyes.",
                "Your lash technician knows your set best, so follow their aftercare advice too, especially in the first day or two after an appointment.",
                "Keep your mask clean: hand wash it in cold water (up to 30°C) and let it air dry flat.",
            ]),
        ],
        "faqs": [
            ("Will a sleep mask ruin my lash extensions?", "A flat mask can press on extensions. The HALONAP mask has 3D eye pockets that leave room around your eyes and lashes, so the fabric doesn't rest on them."),
            ("Can I wear the mask straight after a lash appointment?", "Many lash technicians ask you to keep lashes dry and untouched for the first day. Check your technician's aftercare advice before wearing any mask."),
            ("Does it still block light with the eye pockets?", "Yes. The contoured shape sits around the eyes and nose to give 100% blackout."),
            ("Is it suitable for natural long lashes too?", "Yes. The eye pockets leave room for natural lashes as well as extensions."),
        ],
    },
    {
        "slug": "sleep-mask-for-side-sleepers",
        "title": "3D Sleep Mask for Side Sleepers | HALONAP",
        "description": "A 3D contoured sleep mask that's side sleeper friendly: soft memory foam, a slim adjustable strap and 100% blackout that stays put when you turn.",
        "eyebrow": "MADE FOR TURNING OVER",
        "h1": "A 3D sleep mask for side sleepers",
        "intro": [
            "Side sleepers ask a lot of a sleep mask. It has to stay in place when your head turns into the pillow, keep light out at the edges, and still feel comfortable pressed against one cheek.",
            "The HALONAP 3D Contoured Sleep Mask is side sleeper friendly, with soft memory foam padding and a slim, adjustable strap.",
        ],
        "image": ("/784880718_1792700961537431.webp", "Woman relaxing on white bedding wearing a HALONAP sleep mask"),
        "sections": [
            ("What side sleepers need from a mask", [
                "A soft, flexible body that gives a little when it meets the pillow, rather than a stiff frame that digs in.",
                "A strap that holds the mask without a bulky buckle at the side of your head.",
                "A contoured shape that keeps sealing out light even when the mask shifts slightly as you turn.",
            ]),
            ("How the HALONAP mask fits side sleepers", [
                "The memory foam and sponge layers are soft enough to sit comfortably against the pillow, and they spring back into shape when you roll onto your back.",
                "The adjustable strap lets you find a fit that's secure without feeling tight. The 3D eye pockets keep room around your eyes, so turning your head doesn't push fabric onto them.",
            ]),
            ("Getting the best fit", [
                "Set the strap just above your ears, around the widest part of the back of your head, so it doesn't slide down when you turn.",
                "Tighten it gradually. The mask should feel settled, not pressed.",
                "If you share a bed, the mask means you can rest while a partner reads with the light on.",
            ]),
        ],
        "faqs": [
            ("Will the mask move when I sleep on my side?", "The adjustable strap holds the mask in place. Setting the strap around the widest part of the back of your head helps it stay put when you turn."),
            ("Does it press into my face on the pillow?", "The padding is soft memory foam and polyurethane sponge, so it gives against the pillow rather than digging in."),
            ("Is it 100% blackout when I turn over?", "Yes. The contoured shape sits around the eyes and nose to give 100% blackout."),
            ("Can I use it on my back and front too?", "Yes. It's designed for any sleeping position, and side sleepers are a big part of who we made it for."),
        ],
    },
    {
        "slug": "blackout-sleep-mask",
        "title": "100% Blackout 3D Sleep Mask UK | HALONAP",
        "description": "A 100% blackout 3D sleep mask for bright mornings, daytime naps, shift work and travel. Contoured fit, memory foam and an adjustable strap.",
        "eyebrow": "TOTAL DARK, ANYWHERE",
        "h1": "A 100% blackout 3D sleep mask",
        "intro": [
            "Light finds its way in: early summer sunrises, streetlights through the curtains, a partner's phone, the cabin lights on a night flight.",
            "The HALONAP 3D Contoured Sleep Mask gives you 100% blackout wherever you rest. Its contoured shape sits around your eyes and nose, so light can't creep in at the edges.",
        ],
        "image": ("/482886729_1792707803802142.webp", "HALONAP sleep mask in use at home"),
        "sections": [
            ("Why the shape matters for blackout", [
                "Flat masks often leave gaps around the nose and the sides of the face, where light leaks in.",
                "A 3D contoured mask follows the curves of your face. The padding meets your brow, cheekbones and the bridge of your nose, closing those gaps.",
            ]),
            ("When a blackout mask helps", [
                "Light summer mornings, when the sun is up long before you are.",
                "Daytime naps and rest after a night shift.",
                "Trains, planes and overnight stays, where you can't control the lights.",
                "Sharing a room with someone who goes to bed later or gets up earlier.",
            ]),
            ("Comfort, not just darkness", [
                "Blackout is only useful if you can wear the mask all night. The HALONAP mask has memory foam padding, soft-feel nylon and spandex fabric and an adjustable strap.",
                "The 3D eye pockets leave room around your eyes, so the mask doesn't press on them. It comes with a zip pouch, so it's easy to take with you.",
            ]),
        ],
        "faqs": [
            ("Does the HALONAP mask really block all light?", "Yes. The contoured shape sits around the eyes and nose to give 100% blackout."),
            ("Will light get in around my nose?", "The mask is shaped to meet the bridge of your nose, which is where flat masks usually let light in."),
            ("Is a blackout mask better than blackout curtains?", "Curtains only work in one room. A mask gives you darkness anywhere, including on trains, planes and in hotels, and you can use both together."),
            ("Can I use it for daytime naps?", "Yes. It's a good fit for naps and for resting after a night shift."),
        ],
    },
    {
        "slug": "sleep-mask-for-men",
        "title": "3D Sleep Mask for Men UK | HALONAP",
        "description": "A 3D contoured sleep mask for men: 100% blackout, side sleeper friendly, adjustable to fit, in Black or Grey. Travel-ready with a zip pouch.",
        "eyebrow": "MADE FOR EVERYONE",
        "h1": "A 3D sleep mask for men",
        "intro": [
            "Sleep masks aren't just for one kind of person. If you travel for work, sleep after a night shift, or share a room with an early riser, a good mask is one of the simplest things you can pack.",
            "The HALONAP 3D Contoured Sleep Mask is made for everyone. Black and Grey are the popular choices with men.",
        ],
        "image": ("/109188748_1792705932118964.webp", "Six people resting while wearing HALONAP contoured sleep masks"),
        "sections": [
            ("Built to fit", [
                "The adjustable strap fits most head sizes, so you can set it secure without it feeling tight.",
                "The contoured shape gives 100% blackout and is side sleeper friendly, so you can rest in whichever position suits you.",
            ]),
            ("Travel-ready", [
                "The mask comes with a zip pouch, so it stays clean in a bag or a laptop case.",
                "It's light, folds flat in the pouch, and works on planes, trains and in hotel rooms where you can't control the light.",
            ]),
            ("Simple to look after", [
                "Hand wash it in cold water (up to 30°C), then let it air dry flat. Don't iron it.",
                "The outer fabric is 95% nylon and 5% spandex, with memory foam and polyurethane sponge inside.",
            ]),
        ],
        "faqs": [
            ("Will it fit a larger head?", "The adjustable strap fits most head sizes. Set it around the widest part of the back of your head for a secure fit."),
            ("Which colour should I choose?", "Black and Grey are the most popular choices with men. Pink is also available."),
            ("Is it good for travel?", "Yes. It comes with a zip pouch and gives 100% blackout on planes, trains and in hotels."),
            ("Can I wear it if I sleep on my side?", "Yes. The soft memory foam and adjustable strap are side sleeper friendly."),
        ],
    },
    {
        "slug": "sleep-mask-gift-guide",
        "title": "Sleep Mask Gift Ideas Under £15 | HALONAP",
        "description": "Gift a HALONAP 3D contoured sleep mask: 100% blackout, soft memory foam and a zip pouch, in Black, Pink or Grey. A thoughtful self-care gift under £15.",
        "eyebrow": "A LITTLE MOMENT OF CALM",
        "h1": "A sleep mask gift they'll actually use",
        "intro": [
            "Good gifts don't have to be big. A well-made sleep mask is one of those small things people use every night, and rarely buy for themselves.",
            "The HALONAP 3D Contoured Sleep Mask comes in Black, Pink and Grey, with its own zip pouch, for under £15.",
        ],
        "image": ("/3E85CA3F-DC85-4E9F-9428-36904E5947CE.webp", "HALONAP sleep masks in black, pink and grey"),
        "sections": [
            ("Who it's a good gift for", [
                "Frequent travellers who nap on trains and planes.",
                "Anyone with lash extensions, since the 3D eye pockets leave room around the lashes.",
                "Side sleepers, light sleepers and early risers' partners.",
                "Shift workers who rest during the day.",
                "Anyone who'd enjoy a small self-care treat as a stocking filler, a Secret Santa gift or a Valentine's extra.",
            ]),
            ("Choosing a colour", [
                "Black is the classic choice and the most discreet.",
                "Pink is soft and pretty, and pairs well with a self-care gift set.",
                "Grey is calm and neutral, and a good pick if you're not sure.",
            ]),
            ("What's in the box", [
                "One HALONAP 3D Contoured Sleep Mask in your chosen colour, and a zip pouch for keeping it clean and travel-ready.",
                "Order two and standard UK delivery is free, so you can keep one for yourself.",
            ]),
        ],
        "faqs": [
            ("Is a sleep mask a good gift?", "It's a practical, personal gift that gets used every night, and most people don't buy a good one for themselves."),
            ("Does it come in gift packaging?", "Each mask comes with its own zip pouch, which makes it easy to wrap. We don't offer gift wrapping at the moment."),
            ("When should I order for Christmas?", "UK Standard Delivery takes about 3 business days and Express 1–2 business days. Order early in December to be safe, as couriers get busy."),
            ("Can they return it if it's not right?", "Unused masks in their original packaging can be returned within 30 days of delivery. See our returns page for details."),
        ],
    },
    {
        "slug": "how-to-wear-and-wash-a-sleep-mask",
        "title": "How to Wear and Wash a 3D Sleep Mask | HALONAP",
        "description": "How to put on, adjust and wash a 3D contoured sleep mask so it stays comfortable and blocks light. Simple steps for the HALONAP sleep mask.",
        "eyebrow": "CARE & FIT GUIDE",
        "h1": "How to wear and wash your 3D sleep mask",
        "intro": [
            "A 3D sleep mask works best when it sits in the right place. A minute spent getting the fit right means better blackout and more comfort all night.",
            "Here's how to put on, adjust and care for your HALONAP 3D Contoured Sleep Mask.",
        ],
        "image": ("/images/IMG_6072.webp", "Close-up of the HALONAP adjustable sleep mask strap"),
        "sections": [
            ("How to put it on", [
                "Loosen the strap first.",
                "Hold the mask by the front and place it over your eyes, with the eye pockets centred over each eye.",
                "Settle the top edge onto your brow bone and the lower edge onto your cheekbones.",
                "Pull the strap over the back of your head, just above your ears.",
            ]),
            ("How to adjust the fit", [
                "Tighten the strap a little at a time until the mask feels secure.",
                "It should sit snugly around your nose and the edges of your face without feeling tight. If you see light at the bottom, nudge the mask slightly lower on your nose.",
                "If the mask slides down in the night, move the strap a little higher on the back of your head.",
            ]),
            ("How to wash it", [
                "Hand wash in cold water, up to 30°C, with a little mild detergent.",
                "Press gently rather than wringing or twisting, so the memory foam and eye pockets keep their shape.",
                "Rinse, then air dry flat. Don't tumble dry or iron it.",
                "Store it in its zip pouch between uses to keep it clean, especially when travelling.",
            ]),
        ],
        "faqs": [
            ("How often should I wash my sleep mask?", "Wash it whenever it looks or feels like it needs it. If you wear it every night, a gentle hand wash every week or two keeps it fresh."),
            ("Can I put it in the washing machine?", "We recommend hand washing only, in cold water up to 30°C, so the foam and eye pockets keep their shape."),
            ("How tight should the strap be?", "Secure but not tight. The mask should stay in place without pressing on your face."),
            ("Why do I see light at the bottom of the mask?", "Try moving the mask slightly lower on your nose and tightening the strap a little. The contoured shape is designed to give 100% blackout when it sits correctly."),
        ],
    },
]

STYLE = """*{box-sizing:border-box}body{margin:0;background:#fffaf7;color:#34282b;font:16px/1.8 'DM Sans',system-ui,-apple-system,sans-serif}a{color:#82435e}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px max(24px,calc((100vw - 1040px)/2));background:#fffaf7;border-bottom:1px solid #f0e4e2;position:sticky;top:0;z-index:2}
.logo{font:500 30px 'Playfair Display',Georgia,serif;letter-spacing:-1.5px;color:#34282b;text-decoration:none}.logo span{color:#c99a2e}
.shop{display:inline-flex;align-items:center;min-height:44px;padding:10px 24px;border-radius:99px;background:#34282b;color:#fff;text-decoration:none;font-size:14px;font-weight:500}.shop:hover{background:#ad7082}
main{max-width:820px;margin:0 auto;padding:28px 24px 70px}
.crumbs{font-size:13px;color:#8a777c;margin:0 0 26px}.crumbs a{color:#8a777c}
.eyebrow{font-size:11px;letter-spacing:.22em;color:#aa7381;font-weight:700;margin:0}
h1{font:400 clamp(36px,6vw,58px)/1.1 'Playfair Display',Georgia,serif;letter-spacing:-.03em;margin:12px 0 22px}
h2{font:400 clamp(26px,3.5vw,34px)/1.25 'Playfair Display',Georgia,serif;margin:2.1em 0 .5em;color:#4a3338}
.lead p{font-size:18px;color:#5b4a4f}
figure{margin:32px 0;border-radius:18px;overflow:hidden;background:#f3e2e3}figure img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
ul{padding-left:1.2em}li{margin:.35em 0}
.product{margin:44px 0;padding:28px 30px;border-radius:18px;background:#f7e7e8}.product h2{margin-top:0}.product ul{margin:0 0 22px}
details{border-bottom:1px solid #ecdcdc;padding:14px 0}summary{cursor:pointer;font-weight:600}details p{margin:.6em 0 0;color:#5b4a4f}
.related{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;padding:0;list-style:none}.related a{display:block;padding:14px 18px;border:1px solid #ecdcdc;border-radius:12px;text-decoration:none;color:#34282b;background:#fff}.related a:hover{border-color:#ad7082}
.updated{font-size:13px;color:#8a777c;margin-top:36px}
footer{background:#35282d;color:#e0c6cb;padding:30px max(24px,calc((100vw - 1040px)/2));font-size:13px}footer a{color:#f9e6e9;margin-right:18px;display:inline-block}
@media(max-width:600px){.logo{font-size:25px}.shop{padding:8px 18px}.product{padding:22px}}"""

FOOTER = ('<footer><nav><a href="/">Shop</a><a href="/delivery.html">Delivery</a><a href="/returns.html">Returns</a>'
          '<a href="/warranty.html">Warranty</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></nav>'
          '<p>HALONAP · Liverpool, United Kingdom · <a href="mailto:hello@halonap.com">hello@halonap.com</a></p>'
          '<p>© HALONAP · Better sleep, brighter days.</p></footer>')

PRODUCT_BOX = """<section class="product" aria-labelledby="productTitle"><h2 id="productTitle">The HALONAP 3D Contoured Sleep Mask</h2><ul>
<li>3D eye pockets that leave room around your eyes and lashes</li>
<li>100% blackout and side sleeper friendly</li>
<li>Memory foam padding with a soft-feel nylon and spandex finish</li>
<li>Adjustable strap and a zip pouch for travel</li>
<li>Black, Pink or Grey, with free UK standard delivery on 2 masks</li>
</ul><a class="shop" href="/#shop">Shop the mask</a></section>"""


def esc(text):
    return html.escape(text, quote=True)


def page_html(page):
    url = f"{SITE}/{page['slug']}/"
    paragraphs = "".join(f"<p>{esc(p)}</p>" for p in page["intro"])
    body = []
    for heading, items in page["sections"]:
        body.append(f"<h2>{esc(heading)}</h2>")
        if len(items) > 2:
            body.append("<ul>" + "".join(f"<li>{esc(i)}</li>" for i in items) + "</ul>")
        else:
            body.append("".join(f"<p>{esc(i)}</p>" for i in items))
    faqs = "".join(f"<details><summary>{esc(q)}</summary><p>{esc(a)}</p></details>" for q, a in page["faqs"])
    related = "".join(f'<li><a href="/{p["slug"]}/">{esc(p["h1"])}</a></li>' for p in PAGES if p["slug"] != page["slug"])
    img_src, img_alt = page["image"]
    schema = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "WebPage", "@id": url, "url": url, "name": page["title"], "description": page["description"],
             "inLanguage": "en-GB", "isPartOf": {"@id": f"{SITE}/#website"}, "about": {"@id": f"{SITE}/#product"},
             "primaryImageOfPage": SITE + img_src},
            {"@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "HALONAP", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": page["h1"], "item": url}]},
            {"@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in page["faqs"]]},
        ],
    }
    return f"""<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fffaf7">
<title>{esc(page['title'])}</title><meta name="description" content="{esc(page['description'])}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="HALONAP"><meta property="og:locale" content="en_GB"><meta property="og:title" content="{esc(page['h1'])} | HALONAP"><meta property="og:description" content="{esc(page['description'])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/images/og-halonap-sleep-mask.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/svg+xml" href="/halonap-o.svg"><link rel="icon" type="image/png" sizes="192x192" href="/halonap-o-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500&display=swap" rel="stylesheet">
<style>{STYLE}</style>
<script type="application/ld+json">{json.dumps(schema, ensure_ascii=False, separators=(",", ":"))}</script></head>
<body><header><a class="logo" href="/" aria-label="HALONAP home">Hal<span>o</span>nap</a><a class="shop" href="/#shop">Shop now</a></header>
<main><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / {esc(page['h1'])}</nav>
<p class="eyebrow">{esc(page['eyebrow'])}</p><h1>{esc(page['h1'])}</h1><div class="lead">{paragraphs}</div>
<figure><img src="{img_src}" alt="{esc(img_alt)}" width="1200" height="800" fetchpriority="high"></figure>
{''.join(body)}
{PRODUCT_BOX}
<h2>Questions</h2>{faqs}
<h2>More guides</h2><ul class="related">{related}</ul>
<p class="updated">Last updated {UPDATED}. HALONAP sleep masks are comfort accessories, not medical devices.</p></main>
{FOOTER}</body></html>
"""


def main():
    root = pathlib.Path(__file__).resolve().parent.parent
    for page in PAGES:
        out = root / page["slug"] / "index.html"
        out.parent.mkdir(exist_ok=True)
        out.write_text(page_html(page), encoding="utf-8")
        print("wrote", out.relative_to(root))


if __name__ == "__main__":
    main()
