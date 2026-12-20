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
UPDATED = "2 December 2026"

PAGES = [
    {
        "slug": "sleep-mask-for-lash-extensions",
        "title": "Sleep Mask for Lash Extensions UK | 3D Eye Mask | HALONAP",
        "description": "A 3D contoured sleep mask for lash extensions. Shaped eye pockets leave room around your lashes, with 100% blackout and a soft, adjustable fit.",
        "eyebrow": "LASH-FRIENDLY REST",
        "h1": "A 3D sleep mask for lash extensions",
        "intro": [
            "If you have lash extensions, a flat sleep mask can press on them and bend them out of shape overnight. A 3D contoured mask is built differently: the eye area is shaped into soft pockets that sit away from your eyes.",
            "The HALONAP 3D Contoured Sleep Mask leaves room around your eyes and lashes, so you can block out light without the mask resting on your extensions.",
        ],
        "image": ("/images/life/halonap-lash-friendly-portrait.webp", "Woman wearing a pink HALONAP 3D sleep mask that leaves room for her lashes"),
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
            ("Can you wear a sleep mask with eyelash extensions?", "Yes, if the mask doesn't rest on your lashes. Choose a 3D contoured eye mask with eye pockets, like the HALONAP mask, rather than a flat one."),
            ("Will a sleep mask ruin my lash extensions?", "A flat mask can press on extensions. The HALONAP mask has 3D eye pockets that leave room around your eyes and lashes, so the fabric doesn't rest on them."),
            ("Can I wear the mask straight after a lash appointment?", "Many lash technicians ask you to keep lashes dry and untouched for the first day. Check your technician's aftercare advice before wearing any mask."),
            ("Does it still block light with the eye pockets?", "Yes. The contoured shape sits around the eyes and nose to give 100% blackout."),
            ("Is it suitable for natural long lashes too?", "Yes. The eye pockets leave room for natural lashes as well as extensions."),
        ],
    },
    {
        "slug": "sleep-mask-for-side-sleepers",
        "title": "Sleep Mask for Side Sleepers UK | 3D Contoured | HALONAP",
        "description": "A 3D contoured sleep mask that's side sleeper friendly: soft memory foam, a slim adjustable strap and 100% blackout that stays put when you turn.",
        "eyebrow": "MADE FOR TURNING OVER",
        "h1": "A 3D sleep mask for side sleepers",
        "intro": [
            "Side sleepers ask a lot of a sleep mask. It has to stay in place when your head turns into the pillow, keep light out at the edges, and still feel comfortable pressed against one cheek.",
            "The HALONAP 3D Contoured Sleep Mask is side sleeper friendly, with soft memory foam padding and a slim, adjustable strap.",
        ],
        "image": ("/images/life/halonap-pink-side-sleeper.webp", "Woman asleep on her side wearing a pink HALONAP sleep mask"),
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
            ("What is the best kind of sleep mask for side sleepers?", "Look for soft, flexible padding, a slim strap without a bulky buckle at the side, and a contoured shape that keeps light out when you turn. The HALONAP mask is designed around all three."),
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
        "image": ("/images/life/halonap-asleep-in-bed.webp", "Woman asleep in bed wearing a black HALONAP blackout sleep mask"),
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
        "title": "Sleep Mask for Men UK | 3D Eye Mask for Sleeping | HALONAP",
        "description": "A 3D contoured sleep mask for men: 100% blackout, side sleeper friendly, adjustable to fit, in Black or Grey. Travel-ready with a zip pouch.",
        "eyebrow": "MADE FOR EVERYONE",
        "h1": "A 3D sleep mask for men",
        "intro": [
            "Sleep masks aren't just for one kind of person. If you travel for work, sleep after a night shift, or share a room with an early riser, a good mask is one of the simplest things you can pack.",
            "The HALONAP 3D Contoured Sleep Mask is made for everyone. Black and Grey are the popular choices with men.",
        ],
        "image": ("/images/life/halonap-black-side-sleeper.webp", "Man asleep on his side wearing a black HALONAP sleep mask"),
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
            ("Is an eye mask for men different?", "Not really. A good eye mask for men needs a strap that adjusts to fit and padding that blocks light well. The HALONAP mask is made for everyone, in Black, Grey or Pink."),
            ("Will it fit a larger head?", "The adjustable strap fits most head sizes. Set it around the widest part of the back of your head for a secure fit."),
            ("Which colour should I choose?", "Black and Grey are the most popular choices with men. Pink is also available."),
            ("Is it good for travel?", "Yes. It comes with a zip pouch and gives 100% blackout on planes, trains and in hotels."),
            ("Can I wear it if I sleep on my side?", "Yes. The soft memory foam and adjustable strap are side sleeper friendly."),
        ],
    },
    {
        "slug": "sleep-mask-gift-guide",
        "title": "Sleep Mask Gift Ideas for Her and Him | HALONAP",
        "description": "Gift a HALONAP 3D contoured sleep mask: 100% blackout, soft memory foam and a zip pouch, in Black, Pink or Grey. A thoughtful self-care gift under £15.",
        "eyebrow": "A LITTLE MOMENT OF CALM",
        "h1": "A sleep mask gift they'll actually use",
        "intro": [
            "Good gifts don't have to be big. A well-made sleep mask is one of those small things people use every night, and rarely buy for themselves.",
            "The HALONAP 3D Contoured Sleep Mask comes in Black, Pink and Grey, with its own zip pouch, for under £15.",
        ],
        "image": ("/images/life/halonap-three-colours-in-hand-3x2.webp", "HALONAP sleep masks in black, pink and grey"),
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
            ("When should I order for Christmas?", "UK Standard Delivery is free and takes about 2–3 business days; Express takes 1–2 business days. Order early in December to be safe, as couriers get busy."),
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
        "image": ("/images/life/halonap-strap-3x2.webp", "Adjustable blue strap and slider on the HALONAP sleep mask"),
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
    {
        "slug": "sleep-mask-for-women",
        "title": "Sleep Mask for Women UK | 3D Contoured Eye Mask | HALONAP",
        "description": "A 3D contoured sleep mask for women: room around your eyes and lashes, 100% blackout, soft memory foam and an adjustable strap. In Pink, Black or Grey.",
        "eyebrow": "SOFT COMFORT, THOUGHTFUL DESIGN",
        "h1": "A 3D sleep mask for women",
        "intro": [
            "A sleep mask should feel like a small treat at the end of the day, not something that presses on your eyes or slips off at 3am.",
            "The HALONAP 3D Contoured Sleep Mask has soft eye pockets that leave room around your eyes and lashes, 100% blackout, and an adjustable strap that won't tug at your hair. Pink is the favourite, with Black and Grey too.",
        ],
        "image": ("/images/life/halonap-grey-side-sleeper.webp", "Woman asleep in a grey HALONAP sleep mask"),
        "sections": [
            ("Room for your eyes, lashes and make-up routine", [
                "The 3D eye pockets sit away from your eyelids, so the mask doesn't rest on your lashes, lash extensions or a freshly moisturised eye area.",
                "The padding rests on your brow bone and cheekbones instead, which also helps it seal out light around the edges.",
            ]),
            ("Made to wear every night", [
                "Soft memory foam and sponge layers under a smooth nylon and spandex finish.",
                "An adjustable strap you can set secure without pulling on your hair.",
                "Side sleeper friendly, so you can turn over without the mask shifting.",
                "A zip pouch to keep it clean in your bedside drawer or your bag.",
            ]),
            ("A thoughtful gift for her", [
                "A sleep mask is an easy self-care gift for a partner, friend, mum or sister, for birthdays, Christmas or a new job with early starts.",
                "It arrives with its zip pouch, so it's ready to give. Pink is the popular gift colour.",
            ]),
        ],
        "faqs": [
            ("Is this sleep mask good for lash extensions?", "Yes. The 3D eye pockets leave room around your eyes and lashes, so the fabric doesn't rest on your extensions."),
            ("Will the strap pull my hair?", "The strap is adjustable, so you can set it secure without it feeling tight. Settle it just above your ears for a comfortable fit."),
            ("Which colours are there?", "Pink, Black and Grey. Pink is the most popular choice as a gift."),
            ("Is the fabric silk?", "No. The outer fabric is a soft-feel 95% nylon, 5% spandex, with memory foam and sponge padding inside."),
        ],
    },
    {
        "slug": "travel-eye-mask",
        "title": "Travel Eye Mask UK | 3D Sleep Mask with Zip Pouch | HALONAP",
        "description": "A 3D contoured travel eye mask for planes, trains and hotels: 100% blackout, soft memory foam, an adjustable strap and a zip pouch to keep it clean.",
        "eyebrow": "REST, WHEREVER LIFE TAKES YOU",
        "h1": "A travel eye mask with its own zip pouch",
        "intro": [
            "Cabin lights, early sunrises through hotel curtains, a bright train carriage: travel rarely gets the lighting right.",
            "The HALONAP 3D Contoured Sleep Mask gives 100% blackout wherever you are, and comes with a zip pouch so it stays clean in your bag.",
        ],
        "image": ("/images/life/halonap-plane-nap.webp", "Woman asleep by a plane window wearing a black HALONAP sleep mask"),
        "sections": [
            ("Why a contoured mask works better for travel", [
                "Upright seats mean your head tips and turns. A contoured mask sits on your brow bone and cheekbones, so it keeps sealing out light as you move.",
                "The 3D eye pockets leave room around your eyes, so you can blink and settle without fabric on your eyelids.",
            ]),
            ("What to pack it with", [
                "Keep the mask in its zip pouch in your hand luggage, so it's easy to reach once the lights go down.",
                "Pair it with earplugs or headphones and a neck pillow for long flights or overnight trains.",
                "In hotels, it means you don't have to rely on thin curtains or standby lights.",
            ]),
            ("Looking after it on the road", [
                "Store it in the pouch between uses. At home, hand wash in cold water (up to 30°C) and let it air dry flat.",
            ]),
        ],
        "faqs": [
            ("Does it fit with a neck pillow?", "Yes. The strap sits around the back of your head above your ears, so it works with most travel pillows."),
            ("Is it comfortable leaning against a plane window?", "The memory foam padding is soft and side sleeper friendly, so it gives a little when you lean against a window or headrest."),
            ("Does it come with a case?", "Yes. Every mask comes with a zip pouch."),
            ("Can I wear it with lash extensions on a flight?", "Yes. The 3D eye pockets leave room around your eyes and lashes."),
        ],
    },
    {
        "slug": "sleep-mask-that-doesnt-touch-your-eyes",
        "title": "Sleep Mask That Doesn't Touch Your Eyes | 3D Contoured | HALONAP",
        "description": "A 3D contoured sleep mask with eye pockets that sit away from your eyes and lashes, an adjustable strap that stays on, and 100% blackout.",
        "eyebrow": "SHAPED AROUND YOU",
        "h1": "A sleep mask that doesn't touch your eyes",
        "intro": [
            "Many people give up on sleep masks for the same two reasons: a flat mask presses on their eyes, or it slides off in the night.",
            "The HALONAP 3D Contoured Sleep Mask is shaped to fix both. Its eye pockets sit away from your eyes, and the adjustable strap holds it in place.",
        ],
        "image": ("/images/life/halonap-waking-in-bed.webp", "Woman waking in bed wearing a black HALONAP 3D sleep mask"),
        "sections": [
            ("How a 3D mask keeps off your eyes", [
                "A flat mask lies straight across your face, so the fabric rests on your eyelids. A 3D contoured mask has a raised, hollow pocket over each eye.",
                "The padding rests on your brow bone and cheekbones instead. You can open your eyes and blink with the mask on.",
            ]),
            ("A mask that stays on", [
                "Set the strap just above your ears, around the widest part of the back of your head.",
                "Tighten it a little at a time until the mask feels settled, not pressed.",
                "The soft memory foam keeps its shape and moves with you if you sleep on your side.",
            ]),
            ("Who it suits", [
                "People who find flat masks uncomfortable, anyone with lash extensions or long natural lashes, side sleepers, and anyone who has woken up to find their mask on the pillow.",
            ]),
        ],
        "faqs": [
            ("Can I open my eyes with the mask on?", "Yes. The 3D eye pockets leave room around your eyes, so you can open them and blink."),
            ("Why does my sleep mask fall off?", "Usually the strap is too loose or sits too low. Move it just above your ears, around the widest part of the back of your head, and tighten it a little."),
            ("Does a contoured mask still block light?", "Yes. The HALONAP mask sits around your eyes and nose to give 100% blackout."),
            ("Is it good for lash extensions?", "Yes. The eye pockets leave room for lash extensions and long natural lashes."),
        ],
    },
    {
        "slug": "do-sleep-masks-work",
        "title": "Do Sleep Masks Work? An Honest Guide | HALONAP",
        "description": "Do sleep masks work, are they worth it, and are they safe to wear every night? A plain-English guide to what an eye mask can and can't do.",
        "eyebrow": "THE HONEST ANSWER",
        "h1": "Do sleep masks work?",
        "intro": [
            "A sleep mask does one job: it keeps light away from your eyes. If light is what's keeping you awake or waking you early, that one job can make a real difference to how easily you switch off.",
            "Here's a straightforward look at what a mask can and can't do, and how to tell whether one is worth trying.",
        ],
        "image": ("/images/life/halonap-on-headboard.webp", "Black HALONAP sleep mask hanging from an oak headboard"),
        "sections": [
            ("What a sleep mask can help with", [
                "Bright bedrooms: streetlights, summer sunrises, standby lights and phone screens.",
                "Different schedules: sleeping after a night shift, or going to bed before a partner who reads.",
                "Travel: planes, trains and hotel rooms where you can't control the light.",
                "Daytime rest: a short nap or a calm moment to switch off.",
            ]),
            ("What a sleep mask can't do", [
                "A mask isn't a treatment for insomnia or any sleep disorder. If you regularly struggle to sleep, or feel exhausted however long you sleep, talk to your GP or a pharmacist.",
                "It won't block noise, so pair it with earplugs if sound is the problem.",
            ]),
            ("Are sleep masks safe to wear every night?", [
                "For most people, yes. Choose one that doesn't press on your eyes, keep the strap comfortable rather than tight, and wash the mask regularly.",
                "If a mask causes irritation or discomfort, stop wearing it. If you've had eye surgery or have an eye condition, check with your optician or doctor first.",
            ]),
            ("Is a sleep mask worth it?", [
                "If light is part of the problem, a mask is one of the simplest and cheapest things to try. The difference usually comes down to fit: a mask that presses on your eyes or slips off won't get worn.",
                "That's why the HALONAP mask is contoured, with eye pockets that sit away from your eyes and an adjustable strap.",
            ]),
        ],
        "faqs": [
            ("Do sleep masks actually work?", "They work for the job they do: keeping light away from your eyes. If light is what keeps you awake or wakes you early, a well-fitting mask can help you switch off."),
            ("Are sleep masks bad for your eyes?", "A mask that presses on your eyes can feel uncomfortable. A 3D contoured mask leaves room around your eyes. Stop wearing any mask that causes irritation, and ask your optician if you have an eye condition."),
            ("Is it OK to wear a sleep mask every night?", "For most people, yes. Keep the strap comfortable rather than tight and wash the mask regularly."),
            ("How do I get used to wearing a sleep mask?", "Start by wearing it as you wind down or for a nap. Adjust the strap so it feels settled, not tight. Most people get used to it within a few nights."),
        ],
    },
    {
        "slug": "how-to-choose-a-sleep-mask",
        "title": "How to Choose a Sleep Mask: UK Buying Guide | HALONAP",
        "description": "Looking for the best sleep mask in the UK? What to check before you buy: shape, blackout, padding, strap, fabric and how easy it is to wash.",
        "eyebrow": "A UK BUYING GUIDE",
        "h1": "How to choose a sleep mask",
        "intro": [
            "There are hundreds of sleep masks on sale in the UK, from flat fabric masks to contoured, weighted and headphone masks. The right one is simply the one you'll keep wearing.",
            "These are the things worth checking before you buy.",
        ],
        "image": ("/images/life/halonap-logo-close-up-3x2.webp", "Close-up of the black HALONAP 3D contoured sleep mask"),
        "sections": [
            ("1. Flat or 3D contoured", [
                "Flat masks are light and simple, but the fabric rests on your eyelids. Contoured (3D) masks have a hollow over each eye, so they don't touch your eyes or lashes, and they usually seal out light better around the nose.",
            ]),
            ("2. How much light it blocks", [
                "Look for a mask that sits snugly around your nose and the edges of your face. Light leaking in at the bottom is the most common complaint with flat masks.",
            ]),
            ("3. Padding and comfort", [
                "Memory foam holds its shape and feels soft against the pillow, which matters if you sleep on your side.",
                "Check that the padding rests on your brow bone and cheekbones, not on your eyes.",
            ]),
            ("4. The strap", [
                "An adjustable strap lets you set the fit once and forget it. Avoid bulky buckles at the side of your head if you're a side sleeper.",
            ]),
            ("5. Fabric and washing", [
                "Silk feels smooth but is usually flat. Soft-feel synthetic fabrics are easy to hand wash and dry quickly. Whatever you choose, make sure you can wash it.",
            ]),
            ("6. Extras that are worth having", [
                "A pouch or case for travel, a choice of colours if it's a gift, and a UK seller with clear delivery and returns.",
            ]),
        ],
        "faqs": [
            ("What is the best sleep mask for me?", "The one you'll keep wearing. If flat masks press on your eyes or slip off, try a 3D contoured mask with an adjustable strap."),
            ("Are contoured sleep masks better than flat ones?", "For many people, yes: they don't touch your eyes or lashes, and they tend to block light better around the nose. Flat masks are lighter and fold smaller."),
            ("Should I get a silk sleep mask?", "Silk feels smooth, but most silk masks are flat. If you want room around your eyes, a contoured mask is the better fit. The HALONAP mask uses a soft-feel nylon and spandex fabric, not silk."),
            ("How do I know if a sleep mask fits?", "It should feel settled, not tight, with no light coming in at the bottom. If it slides down, move the strap higher on the back of your head."),
        ],
    },
]

STYLE = """*{box-sizing:border-box}body{margin:0;background:#f0dcc0;color:#1b274a;font:16px/1.8 'DM Sans',system-ui,-apple-system,sans-serif}a{color:#1b274a}
header{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:18px max(24px,calc((100vw - 1040px)/2));background:#f0dcc0;border-bottom:1.5px solid #1b274a;position:sticky;top:0;z-index:2}
.logo{font:700 30px 'Outfit','DM Sans',Arial,sans-serif;letter-spacing:-1.5px;color:#1b274a;text-decoration:none}.logo span{color:#f38c2b}
.shop{display:inline-flex;align-items:center;min-height:44px;padding:10px 24px;border-radius:99px;background:#f38c2b;color:#1b274a;text-decoration:none;font-size:14px;font-weight:700}.shop:hover{background:#e07a18}
main{max-width:820px;margin:0 auto;padding:28px 24px 70px}
.crumbs{font-size:13px;color:#4c5470;margin:0 0 26px}.crumbs a{color:#4c5470}
.eyebrow{font-size:11px;letter-spacing:.13em;color:#1b274a;font-weight:700;margin:0}
h1{font:700 clamp(36px,6vw,58px)/1.1 'Outfit','DM Sans',Arial,sans-serif;letter-spacing:-.03em;margin:12px 0 22px}
h2{font:700 clamp(26px,3.5vw,34px)/1.25 'Outfit','DM Sans',Arial,sans-serif;margin:2.1em 0 .5em;color:#1b274a}
.lead p{font-size:18px;color:#1b274a}
figure{margin:32px 0;border-radius:18px;overflow:hidden;background:#e7d7ba}figure img{display:block;width:100%;height:auto;aspect-ratio:3/2;object-fit:cover}
ul{padding-left:1.2em}li{margin:.35em 0}
.product{margin:44px 0;padding:28px 30px;border-radius:18px;background:#e7d7ba}.product h2{margin-top:0}.product ul{margin:0 0 22px}
details{border-bottom:1px solid #e7d7ba;padding:14px 0}summary{cursor:pointer;font-weight:600}details p{margin:.6em 0 0;color:#1b274a}
.related{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;padding:0;list-style:none}.related a{display:block;padding:14px 18px;border:1px solid #e7d7ba;border-radius:12px;text-decoration:none;color:#1b274a;font-weight:600;background:#fbf4e8}.related a:hover{border-color:#4c5470}
.updated{font-size:13px;color:#4c5470;margin-top:36px}
footer{background:#1b274a;color:#e7d7ba;padding:30px max(24px,calc((100vw - 1040px)/2));font-size:13px}footer a{color:#e7d7ba;margin-right:18px;display:inline-block}
@media(max-width:600px){.logo{font-size:25px}.shop{padding:8px 18px}.product{padding:22px}}a{text-decoration-color:#f38c2b;text-underline-offset:3px}.logo span{color:#f1bd2c}details{border-color:#d9c5a1}figure{border-radius:28px}.product{border-radius:28px}"""

FOOTER = ('<footer><nav><a href="/">Shop</a><a href="/delivery.html">Delivery</a><a href="/returns.html">Returns</a>'
          '<a href="/warranty.html">Warranty</a><a href="/privacy.html">Privacy</a><a href="/terms.html">Terms</a></nav>'
          '<p>HALONAP · Liverpool, United Kingdom · <a href="mailto:hello@halonap.com">hello@halonap.com</a></p>'
          '<p>© HALONAP · Better sleep, brighter days.</p></footer>')

PRODUCT_BOX = """<section class="product" aria-labelledby="productTitle"><h2 id="productTitle">The HALONAP 3D Contoured Sleep Mask</h2><ul>
<li>3D eye pockets that leave room around your eyes and lashes</li>
<li>100% blackout and side sleeper friendly</li>
<li>Memory foam padding with a soft-feel nylon and spandex finish</li>
<li>Adjustable strap and a zip pouch for travel</li>
<li>Black, Pink or Grey, with free UK delivery on every order (2–3 business days)</li>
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
    return f"""<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#fbf4e8">
<title>{esc(page['title'])}</title><meta name="description" content="{esc(page['description'])}"><meta name="robots" content="index,follow,max-image-preview:large"><link rel="canonical" href="{url}">
<meta property="og:type" content="article"><meta property="og:site_name" content="HALONAP"><meta property="og:locale" content="en_GB"><meta property="og:title" content="{esc(page['h1'])} | HALONAP"><meta property="og:description" content="{esc(page['description'])}"><meta property="og:url" content="{url}"><meta property="og:image" content="{SITE}/images/life/halonap-share-three-colours.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="icon" type="image/svg+xml" href="/halonap-o.svg"><link rel="icon" type="image/png" sizes="192x192" href="/halonap-o-192.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Outfit:wght@600;700&display=swap" rel="stylesheet">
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
{FOOTER}<script defer src="/analytics.js"></script><script defer src="/cookie-consent.js"></script></body></html>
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
