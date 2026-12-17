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
