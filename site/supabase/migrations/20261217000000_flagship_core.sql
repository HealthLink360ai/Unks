-- UNK'S virtual flagship: core schema (Milestones 0 to 2).
-- Every table has row-level security ON. The website server uses the service role key;
-- browsers never get write access directly. Staff access arrives with Supabase Auth roles.

create extension if not exists pgcrypto;

-- ---------- Catalog ----------
create type availability as enum ('draft','coming_soon','waitlist','preorder','in_stock','low_stock','sold_out','discontinued');
create type category as enum ('pantry','kitchen','table','wardrobe','home','experiences');

create table collections (
  slug text primary key,
  name text not null,
  season text,
  lead text,
  active boolean not null default false,
  sort int not null default 0
);

create table products (
  slug text primary key,
  name text not null,
  short text,
  story jsonb not null default '[]',
  category category not null,
  collection text references collections(slug),
  family text,
  availability availability not null default 'draft',
  preorder_limit int,
  is_bundle boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table product_variants (
  sku text primary key,
  product_slug text not null references products(slug) on delete cascade,
  label text not null default 'Default',
  price_cents int not null check (price_cents >= 0),
  landed_cost_cents int,
  supplier text,
  reorder_threshold int not null default 5
);

create table bundle_components (
  bundle_slug text references products(slug) on delete cascade,
  component_sku text references product_variants(sku),
  qty int not null check (qty > 0),
  primary key (bundle_slug, component_sku)
);

-- ---------- Inventory (a ledger: every change is a row) ----------
create type movement_type as enum ('restock','sale','gift','damage','adjustment','reserve','release','refund_return');

create table inventory_movements (
  id uuid primary key default gen_random_uuid(),
  sku text not null references product_variants(sku),
  type movement_type not null,
  qty int not null, -- positive adds stock, negative removes it
  order_id uuid,
  note text,
  created_at timestamptz not null default now(),
  created_by text
);

create view inventory_levels as
select
  v.sku,
  coalesce(sum(m.qty) filter (where m.type not in ('reserve','release')), 0) as on_hand,
  -coalesce(sum(m.qty) filter (where m.type in ('reserve','release')), 0) as reserved,
  coalesce(sum(m.qty) filter (where m.type not in ('reserve','release')), 0)
    + coalesce(sum(m.qty) filter (where m.type in ('reserve','release')), 0) as available
from product_variants v
left join inventory_movements m on m.sku = v.sku
group by v.sku;

-- ---------- Orders ----------
create type order_channel as enum ('web','event','gift','popup');
create type revenue_stream as enum ('lifestyle_goods','events','partnerships','prepared_meals','catering');

create table orders (
  id uuid primary key default gen_random_uuid(),
  channel order_channel not null default 'web',
  stream revenue_stream not null default 'lifestyle_goods',
  email text,
  stripe_session_id text unique,
  payment_status text not null default 'pending', -- pending | paid | refunded | failed
  fulfillment_status text not null default 'unfulfilled',
  subtotal_cents int not null default 0,
  discount_cents int not null default 0,
  shipping_cents int not null default 0,
  tax_cents int not null default 0,
  total_cents int not null default 0,
  created_at timestamptz not null default now()
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  product_slug text not null references products(slug),
  sku text references product_variants(sku),
  qty int not null check (qty > 0),
  unit_price_cents int not null
);

-- Revenue only counts paid, non-gift orders.
create view revenue_actuals as
select date_trunc('month', created_at) as month, stream, sum(total_cents) as total_cents, count(*) as orders
from orders
where payment_status = 'paid' and channel <> 'gift'
group by 1, 2;

create table revenue_targets (
  month date not null,
  stream revenue_stream, -- null = the all-streams monthly total
  target_cents int not null
);
create unique index revenue_targets_month_stream on revenue_targets (month, coalesce(stream::text, 'all'));

-- ---------- People ----------
create table guest_list (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  first_name text,
  interests text[] not null default '{}',
  source text,
  marketing_consent boolean not null default false,
  consent_at timestamptz,
  unsubscribed_at timestamptz,
  waitlist_product text references products(slug),
  created_at timestamptz not null default now()
);
create index guest_list_email on guest_list (lower(email));

create table memberships (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  tier text not null default 'founding',
  amount_cents int,
  purchased_at timestamptz,
  source text, -- where the original record came from (Stripe, Square, spreadsheet)
  created_at timestamptz not null default now()
);

-- ---------- Events ----------
create table events (
  slug text primary key,
  name text not null,
  visibility text not null check (visibility in ('public','private')),
  starts_at timestamptz,
  capacity int not null,
  private_address text, -- never selected by public pages
  plus_ones_allowed boolean not null default false
);

create table invitations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references events(slug),
  token_hash text not null unique, -- sha256 of the link token; the token itself is never stored
  guest_name text,
  email text,
  plus_one_allowed boolean not null default true,
  revoked boolean not null default false,
  created_at timestamptz not null default now()
);

create table registrations (
  id uuid primary key default gen_random_uuid(),
  event_slug text not null references events(slug),
  invitation_id uuid references invitations(id),
  name text not null,
  email text not null,
  status text not null check (status in ('attending','declined','waitlisted','checked_in','cancelled')),
  plus_one_name text,
  dietary text,
  marketing_consent boolean not null default false, -- RSVP never implies consent
  created_at timestamptz not null default now()
);

-- ---------- Leads ----------
create table inquiries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('catering','private_dining','partnership','general')),
  status text not null default 'new' check (status in ('new','contacted','consultation_scheduled','proposal_sent','confirmed','completed','declined')),
  name text not null,
  email text not null,
  phone text,
  organization text,
  event_type text,
  event_date date,
  location text,
  guest_count int,
  service text,
  budget text,
  dietary text,
  message text,
  marketing_consent boolean not null default false,
  notes text,
  created_at timestamptz not null default now()
);

-- ---------- Content ----------
create table scenes (
  slug text primary key,
  name text not null,
  path text not null,
  pillar text,
  tagline text,
  description text,
  season text,
  active boolean not null default true,
  layers jsonb not null default '[]' -- [{src, depth, alt}]
);

create table hotspots (
  id text not null,
  scene_slug text not null references scenes(slug) on delete cascade,
  x numeric(5,2) not null check (x between 0 and 100),
  y numeric(5,2) not null check (y between 0 and 100),
  label text not null,
  kind text not null check (kind in ('product','story','event','room','link')),
  target text not null,
  active boolean not null default true,
  primary key (scene_slug, id)
);

create table entries (
  slug text primary key,
  type text not null check (type in ('recipe','letter','article','building_update')),
  series text,
  title text not null,
  body jsonb not null default '[]',
  published_at timestamptz,
  status text not null default 'draft'
);

create table entry_products (
  entry_slug text references entries(slug) on delete cascade,
  product_slug text references products(slug) on delete cascade,
  primary key (entry_slug, product_slug)
);

create table feature_flags (
  key text primary key,
  enabled boolean not null default false,
  note text
);
insert into feature_flags (key, note) values
  ('prepared_meals', 'Off until kitchen, service area and delivery windows are ready'),
  ('subscriptions', 'Off until pricing, fulfillment and cancellation rules exist'),
  ('preorders', 'Per product via availability = preorder');

-- ---------- Security: RLS on everything ----------
do $$
declare t text;
begin
  foreach t in array array['collections','products','product_variants','bundle_components','inventory_movements','orders','order_items',
    'revenue_targets','guest_list','memberships','events','invitations','registrations','inquiries','scenes','hotspots','entries',
    'entry_products','feature_flags']
  loop
    execute format('alter table %I enable row level security', t);
  end loop;
end $$;

-- Public read access only for published, non-sensitive content.
create policy "public reads active collections" on collections for select using (active);
create policy "public reads visible products" on products for select using (availability not in ('draft','discontinued'));
create policy "public reads bundle parts" on bundle_components for select using (true);
create policy "public reads active scenes" on scenes for select using (active);
create policy "public reads active hotspots" on hotspots for select using (active);
create policy "public reads published entries" on entries for select using (status = 'published' and published_at <= now());
-- product_variants holds landed cost and supplier, so it has no public policy.
-- Shoppers read prices through this view, which exposes only safe columns.
create view public_prices as select sku, product_slug, label, price_cents from product_variants;
grant select on public_prices to anon, authenticated;
-- Internal views run with the caller's rights and are closed to the public API.
alter view inventory_levels set (security_invoker = true);
alter view revenue_actuals set (security_invoker = true);
revoke all on inventory_levels, revenue_actuals from anon, authenticated;
-- Everything else (orders, guest list, RSVPs, inquiries, invitations, events.private_address, inventory)
-- has NO public policy: only the server's service role can read or write it.

-- ---------- Seed: the Morning Ritual (all prices provisional, all specs to be confirmed) ----------
insert into collections (slug, name, season, lead, active) values
  ('morning-ritual', 'The Morning Ritual', 'Winter 2027', 'How we begin the day.', true);
insert into products (slug, name, category, collection, family, availability, is_bundle) values
  ('signature-coffee', 'UNK''S Signature Coffee', 'pantry', 'morning-ritual', 'coffee', 'coming_soon', false),
  ('signature-hibiscus-tea', 'UNK''S Signature Hibiscus Tea', 'pantry', 'morning-ritual', 'tea', 'coming_soon', false),
  ('signature-apron', 'The Signature UNK''S Apron', 'kitchen', 'morning-ritual', 'apron', 'coming_soon', false),
  ('morning-ritual-duo', 'The Morning Ritual Duo', 'pantry', 'morning-ritual', 'bundle', 'coming_soon', true),
  ('complete-morning-ritual', 'The Complete Morning Ritual', 'kitchen', 'morning-ritual', 'bundle', 'coming_soon', true);
insert into product_variants (sku, product_slug, price_cents) values
  ('PAN-COF-001', 'signature-coffee', 1800),
  ('PAN-TEA-001', 'signature-hibiscus-tea', 1600),
  ('KIT-APR-001', 'signature-apron', 6500),
  ('BUN-MR-002', 'morning-ritual-duo', 3000),
  ('BUN-MR-003', 'complete-morning-ritual', 9000);
insert into bundle_components values
  ('morning-ritual-duo', 'PAN-COF-001', 1), ('morning-ritual-duo', 'PAN-TEA-001', 1),
  ('complete-morning-ritual', 'PAN-COF-001', 1), ('complete-morning-ritual', 'PAN-TEA-001', 1), ('complete-morning-ritual', 'KIT-APR-001', 1);
insert into events (slug, name, visibility, starts_at, capacity, plus_ones_allowed) values
  ('midnight-at-unkles', 'Midnight at Unkle''s', 'private', null, 30, true);
-- 2027 planning targets from the master brief (monthly totals; stream split set in admin later).
insert into revenue_targets (month, stream, target_cents) values
  ('2027-01-01', null, 1000000),
  ('2027-02-01', null, 1500000),
  ('2027-03-01', null, 2000000),
  ('2027-04-01', null, 2000000),
  ('2027-05-01', null, 2000000),
  ('2027-06-01', null, 2500000),
  ('2027-07-01', null, 2500000),
  ('2027-08-01', null, 2500000),
  ('2027-09-01', null, 3000000),
  ('2027-10-01', null, 3000000),
  ('2027-11-01', null, 3500000),
  ('2027-12-01', null, 4500000);
