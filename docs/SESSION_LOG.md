# Session log

## 2026-12-17 · Milestones 0 and 1 (prototype)

**Decisions confirmed by Kenneth:** all eight recommendations in the build plan; new branch `flagship-v1`
in `HealthLink360ai/Unks`; scope = M0 + M1 prototype.

**Built**
- `docs/AUDIT.md`: the repo held only the farmer's market POS page (kept untouched); no site code, Supabase or Stripe found.
- `site/`: Next.js app with design tokens, the six rooms, map, drawers, Market, product pages, bag, Stripe checkout route,
  NYE private RSVP with capacity and waitlist, `/preview`, Guest List, waitlists, catering inquiry, search, admin RSVP list,
  consent-based analytics, Supabase schema with row-level security.

**Verified**
- Production build passes.
- Browser tests on desktop (1440 px) and phone (390 px): every room, drawer deep links, bag, checkout guard,
  RSVP accept and invalid invite, Guest List, catering, search, map.
- Keyboard: hotspots reachable by Tab; drawer traps focus; Escape returns focus to the object.
- axe (WCAG 2.2 AA rules): no violations on Eat, Market, product, Guest List, invite and catering pages.
- In production mode, unconfirmed products cannot be added to the bag and the server rejects checkout for them.

**Open questions for Kenneth**
1. Where are the Founding Member records ($250 memberships)? They must be imported before launch.
2. What is live on unksbytru.com today, and on which platform?
3. NYE: address, start time, guest list, plus-one rule.
4. Supabase and Vercel access (or permission to create them) to put the RSVP live before December 29.
5. Logo files (SVG), product specs and photos, building photos and floor plans.

**Next**
- Kenneth reviews the prototype (creative approval gate).
- Put the NYE RSVP live once Supabase and Vercel are connected.
- Milestone 2: The Market for real (inventory ledger in use, Stripe webhooks, order emails, accounts, product admin).

## 2026-12-17 (later) · 3D product views and the HTML prototype

**Asked by Kenneth:** "Where's the HTML?" and 3D views for the store.

**Built**
- `lib/product3d.ts`: Three.js viewer. Coffee and tea tins (rounded painted metal, brushed gold lid, gold label),
  the apron (draped cloth with pocket stitching, neck strap, ties, brass grommets), bundles side by side.
  Drag or arrow keys to turn, slow turntable that pauses on touch, Reset, stops rendering off screen,
  respects reduced motion, falls back to the illustration if WebGL is unavailable.
- 3D view by default on product pages and in room drawers (with an Illustration switch); "View in 3D" on Market tiles.
- `prototype/`: builds the same components into one self-contained HTML file. Also shared as a private claude.ai artifact.

**Fixed**
- A room reused without remounting could stay invisible after a walk-through transition.

**Verified:** production build passes; 3D renders on desktop and phone with no console errors; prototype tested end to end
(enter the house, open the coffee in 3D, add to bag, Market 3D view, bundle page, Guest List signup).

## 2026-12-17 (evening) · Claude Design redesign built in

**Received:** nine desktop screens from Claude Design, then a handoff package (UNKS-flagship-assets.zip): six rooms as
back/mid/front layers at 1600x900, hotspot positions (rooms.json), design tokens, reference CSS, brush-script logo
(cream, green, gold) and product renders.

**Built**
- Rooms now use the layered art with parallax (back 0 px, mid 10 px, front 24 px drift); hotspot positions and phone
  focus points taken from rooms.json and checked against the art; "Show what's here" reveals every label.
- New tokens (palette, type scale, shadows, motion) with the old names kept as aliases.
- Restyled header, bottom nav (ivory on pages, deep green in the house), brass-bead hotspots with labels above,
  room caption cards, Arrival bar, drawers, Market (hero card, collections row, 3 + 2 tile grid, View in 3D),
  product page, bag drawer with thumbnails, Guest List split page, engraved invitation with wax seal, floor-plan map.
- Real logo everywhere, including on the 3D tin and apron labels. Product renders replace the drawings.
- The single-file prototype embeds every image (about 3 MB) and still works offline.

**Verified:** build passes; desktop and phone screenshots of every redesigned screen; axe WCAG 2.2 AA clean on
Kitchen, Market, product, Guest List and invitation; prototype tested end to end with no console errors.

**Still open:** mobile screens were designed by us from the desktop direction (Claude Design delivered desktop only);
everything in the earlier open-questions list (Founding Member records, Supabase and Vercel access, NYE details).

## 2026-12-17 (night) · New storefront

- The Arrival now uses Kenneth's photorealistic storefront concept (`public/rooms/arrival-photo.webp`, 1024x1024),
  shown like a cover photo: desktop keeps the sign, upper windows and shopfront in view; phones show the whole
  building above the hero card. Labeled "Concept rendering" (not the real building).
- Hero line changed to "The Art of Living Well". Hotspots moved onto the new windows and door.
- The layered illustrated Arrival art stays in `public/rooms` in case it is wanted again.

## 2026-12-17 — Photorealistic rooms
- Replaced the illustrated rooms with Kenneth's six Midjourney renders (storefront, Welcome Hall, Kitchen, Social Club, Retreat, Building UNK'S). Each image is served as webp at two widths (phone/laptop and large screen).
- Every hotspot was re-placed on its object in the photo. Welcome Hall doorway signs (Eat. · Heal. · Play. · The Market) are drawn in code on top of the image.
- Slow push-in drift on photos, turned off for reduced motion. All photos are labeled "Concept rendering".
- The Market hero and the Guest List page use the new photos.
- Old illustrated layers moved to site/design/illustrated-rooms/ (kept, not served).
- Checks: build OK; axe WCAG 2.2 AA shows 0 violations on 8 pages; prototype test passes (4.0 MB single file).

## 2026-12-17 — Editorial redesign (white space, quiet interactivity)
- Kenneth asked for more white space, in the spirit of ralphlauren.com, and a cleaner look without the busy interactivity.
- Home page is now editorial: a full-width storefront hero, an intro statement, the Kitchen feature, a swipeable Morning Ritual product row (quick add on hover), Social Club and Retreat tiles, the NYE band, Building UNK'S, and a Guest List sign-up.
- Room pages: no hotspots on the photos. Each page now has a clean photo, a centered title, an "In this room" grid (product shots, or close-up crops of the photo centered on each object), and previous/next room cards. The story/event drawers still open from the grid, and ?item= deep links still work.
- The header is solid ivory everywhere. A room tab bar sits under the header on house pages.
- Motion: fade-in on scroll, slow zoom on hover, slight hero drift. All of it is off for reduced motion.
- The immersive Room component is kept in code (components/Room.tsx) but no longer routed.
- Checks: build OK; axe 0 violations on 7 pages; drawer/Escape and bag tests pass; prototype test passes.

## 2026-12-17 — Menu fix and tighter spacing
- Menu drawer: the links were ivory text on an ivory panel (a later `.sheet` background rule overrode `.sheet-green`). The menu is now a light panel with dark links and gold section labels, with tighter line spacing. Axe on the open menu: 0 violations.
- Editorial spacing reduced by about a third: section gaps 140→96px on desktop and 88→56px on phones; room titles and the NYE band are tighter.

## 2026-12-18 — Going live (in progress)
- Vercel project `unks-flagship` (team healthlink360s-projects) imports HealthLink360ai/Unks, root `site`, Next.js preset. Env: NEXT_PUBLIC_DEMO_COMMERCE=false, NEXT_PUBLIC_SITE_URL=https://www.unksbytru.com, SUPABASE_URL (Production). SUPABASE_SERVICE_ROLE_KEY and the admin login are added by Kenneth.
- GitHub `main` fast-forwarded to `flagship-v1` (Vercel's production branch). The POS file is unchanged.
- Supabase project "Unks" (rjxbrdjerxdttrdopsmz, HealthLink360 org, us-east-1): migration applied. 19 tables, RLS on all; seeds loaded; revenue/inventory views closed to anon.
- Migration fixes: revenue_targets unique index now uses NULLS NOT DISTINCT; internal views are security_invoker and revoked from anon/authenticated.
- DNS before the switch (GoDaddy), kept for rollback: A @ 162.159.143.30 and 172.66.3.26; CNAME www → custom-domains.chatgpt.site. Kept untouched: MX (Google), CNAME pay, TXT google verification, NS, _domainconnect.

## 2026-12-22: Flagship v2 (branch `flagship-v2`)
Kenneth asked to improve the site and take it as far as possible. Built on `flagship-v1`; `main` and `flagship-v1` are untouched.

**Home**
- New entrance (`components/Entrance.tsx`): scrolling walks up to the storefront photo, its own double doors swing open and the Welcome Hall appears, with the four arches as links. "Come on in" plays the walk. Still photo and a plain link with reduced motion or no scripts.
- "Have you eaten?" carried over from the site that is live today, with a greeting by the clock in Baltimore.
- New order: Eat, the Morning Ritual, Play and Heal, the three brand lines, the restoration, Midnight at Unkle's, the Guest List.

**Product imagery**
- Flat illustrations replaced by path-traced concept renders (Blender) in the light of the room photos. Source: `site/design/product-renders/`. Still labeled as concept renderings.
- Product pages open on the picture; the 3D view is one tap away.

**Pages**
- Rooms: copy now speaks to the visitor (`invitation` in `lib/scenes.ts`); photo descriptions became alt text. Each story has its own close-up crop.
- Market and product pages rebuilt; the oversized "Pairs well with" images are fixed. "To be confirmed" rows became one honest sentence.
- New `/privacy` page describing what the code does today. Kenneth to review it as counsel.
- Past events drop off the home, Play and Events pages by themselves (`endsAt` in `lib/events.ts`).
- Type: small tracked capitals replaced with sentence case at readable sizes. All v2 styles are in `app/flagship.css`.
- Share image (`public/og.jpg`), organization data for search engines, sitemap updated.

**Checked:** production build; axe WCAG 2.2 AA on 14 pages at desktop and phone widths, 0 violations; entrance, drawers, waitlist sign-up and 3D view tested in the browser.

**Open:** the Supabase secret key in Vercel (Kenneth), then the domain switch; product specs; a public contact email; Founding Member records.

**Later the same day (Kenneth's note):** the Guest List form asks for first name, last name and email; the interests are shortened and sit in two rows of three. New migration `20261222000000_guest_list_last_name.sql` must be run in Supabase before this version goes live.

The logo (header and footer) now goes to the home page, and "Home" is first in the menu and footer.

**Brevo:** added email sending (see README, "Email"). Tested against a stand-in for Brevo's API; not yet tested with a real account. Needs in Vercel: `BREVO_API_KEY`, `BREVO_LIST_ID`, `EMAIL_FROM`, `EMAIL_POSTAL_ADDRESS`, optionally `EMAIL_NOTIFY` and `EMAIL_REPLY_TO`; and unksbytru.com verified in Brevo.

## 2026-12-23: Launch
- Kenneth asked to get the site live. `main` (Vercel's production branch) fast-forwarded to `flagship-v2`. Previous `main`: 1692d7a.
- Sign-ups no longer depend on the last-name migration: until it is run, the full name is kept in first_name.
- Domain not switched yet. Rollback records are in the 2026-12-18 entry.
