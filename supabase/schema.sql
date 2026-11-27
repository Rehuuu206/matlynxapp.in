-- ============================================================================
-- MATLYNX cloud schema
-- Run once in Supabase → SQL Editor → New query → paste → Run.
-- Safe to run again: every object is created only if it does not exist.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. materials — dealer listings shared by every device
-- ---------------------------------------------------------------------------
create table if not exists public.materials (
  id text primary key,
  name text not null,
  brand text,
  category text,
  price numeric not null default 0,
  quantity numeric not null default 0,
  unit text not null default 'bags',
  description text,
  image_url text,
  image_urls text[],
  dealer_email text not null,
  dealer_name text not null,
  dealer_phone text not null,
  dealer_whatsapp text,
  dealer_city text,
  dealer_area text,
  dealer_shop_name text,
  dealer_availability text,
  distance_km text default '1.5 km away',
  is_active boolean not null default true,
  price_updated_at timestamptz default now(),
  price_valid_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists materials_dealer_email_idx on public.materials (dealer_email);
create index if not exists materials_created_at_idx on public.materials (created_at desc);

-- ---------------------------------------------------------------------------
-- 2. profiles — account + shop details, so a new device knows who you are
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  email text primary key,
  role text not null default 'contractor' check (role in ('dealer', 'contractor')),
  name text not null default '',
  phone text,
  whatsapp text,
  area text,
  availability text,
  auth_provider text not null default 'local',
  email_verified_at timestamptz,
  profile jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- 3. inquiries — receipts, shared between the contractor and the dealer
-- ---------------------------------------------------------------------------
create table if not exists public.inquiries (
  id text primary key,
  receipt_id text not null,
  material_id text not null,
  item jsonb not null,
  estimated_total numeric not null default 0,
  contractor_email text not null,
  contractor_name text not null,
  contractor_phone text not null,
  dealer_email text not null,
  dealer_name text not null,
  dealer_shop_name text,
  dealer_phone text,
  dealer_whatsapp text,
  dealer_address text,
  dealer_city text,
  dealer_pincode text,
  status text not null default 'open' check (status in ('open', 'confirmed', 'cancelled')),
  confirmed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists inquiries_contractor_email_idx on public.inquiries (contractor_email);
create index if not exists inquiries_dealer_email_idx on public.inquiries (dealer_email);
create index if not exists inquiries_status_idx on public.inquiries (status);

-- ---------------------------------------------------------------------------
-- 4. Row level security
-- The app talks to Supabase with the public anon key, so these policies allow
-- the browser client to read and write. Tighten them once every user signs in
-- through Supabase Auth.
-- ---------------------------------------------------------------------------
alter table public.materials enable row level security;
alter table public.profiles enable row level security;
alter table public.inquiries enable row level security;

drop policy if exists "materials read" on public.materials;
drop policy if exists "materials write" on public.materials;
drop policy if exists "materials update" on public.materials;
drop policy if exists "materials delete" on public.materials;
create policy "materials read" on public.materials for select using (true);
create policy "materials write" on public.materials for insert with check (true);
create policy "materials update" on public.materials for update using (true) with check (true);
create policy "materials delete" on public.materials for delete using (true);

drop policy if exists "profiles read" on public.profiles;
drop policy if exists "profiles write" on public.profiles;
drop policy if exists "profiles update" on public.profiles;
create policy "profiles read" on public.profiles for select using (true);
create policy "profiles write" on public.profiles for insert with check (true);
create policy "profiles update" on public.profiles for update using (true) with check (true);

drop policy if exists "inquiries read" on public.inquiries;
drop policy if exists "inquiries write" on public.inquiries;
drop policy if exists "inquiries update" on public.inquiries;
drop policy if exists "inquiries delete" on public.inquiries;
create policy "inquiries read" on public.inquiries for select using (true);
create policy "inquiries write" on public.inquiries for insert with check (true);
create policy "inquiries update" on public.inquiries for update using (true) with check (true);
create policy "inquiries delete" on public.inquiries for delete using (true);

-- ---------------------------------------------------------------------------
-- 5. Storage bucket for listing photos
-- Data URLs do not belong in a table; uploads go to this public bucket instead.
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('material-images', 'material-images', true)
on conflict (id) do update set public = true;

drop policy if exists "material images read" on storage.objects;
drop policy if exists "material images upload" on storage.objects;
drop policy if exists "material images update" on storage.objects;
drop policy if exists "material images delete" on storage.objects;
create policy "material images read" on storage.objects
  for select using (bucket_id = 'material-images');
create policy "material images upload" on storage.objects
  for insert with check (bucket_id = 'material-images');
create policy "material images update" on storage.objects
  for update using (bucket_id = 'material-images') with check (bucket_id = 'material-images');
create policy "material images delete" on storage.objects
  for delete using (bucket_id = 'material-images');

-- ---------------------------------------------------------------------------
-- 6. Showcase listings so a brand new install is not an empty marketplace
-- ---------------------------------------------------------------------------
insert into public.materials (
  id, name, brand, category, price, quantity, unit, description,
  image_url, dealer_name, dealer_shop_name, dealer_email, dealer_phone, dealer_whatsapp,
  dealer_city, dealer_area, distance_km, is_active
) values
  ('mat-ultratech-cement', 'UltraTech Cement', 'UltraTech', 'Cement', 420, 500, 'bags',
   'High-grade OPC/PPC cement for heavy structural concrete and masonry work.',
   'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80',
   'Sai Traders', 'Sai Traders', 'dealer.sai@example.com', '+919876543210', '+919876543210',
   'Mumbai', 'Andheri East', '1.2 km away', true),
  ('mat-tata-tiscon-tmt', 'Tata Tiscon TMT Steel', 'Tata Tiscon', 'TMT Steel', 68500, 50, 'ton',
   'Fe 550D super-ductile rebars for earthquake-resistant reinforced concrete constructions.',
   'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80',
   'Apex Steel', 'Apex Steel', 'dealer.apex@example.com', '+919876543211', '+919876543211',
   'Mumbai', 'Bandra', '4.5 km away', true),
  ('mat-red-clay-bricks', 'Red Clay Bricks', 'VK Standard', 'Bricks', 7.5, 15000, 'pc',
   'First-class kiln-burnt red clay bricks with sharp edges and uniform strength.',
   'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80',
   'VK Bricks', 'VK Bricks', 'dealer.vk@example.com', '+919876543212', '+919876543212',
   'Mumbai', 'Thane', '2.8 km away', true),
  ('mat-ambuja-cement', 'Ambuja Cement', 'Ambuja', 'Cement', 415, 650, 'bags',
   'High-strength hydraulic cement with superior durability and water resistance.',
   'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&auto=format&fit=crop&q=80',
   'Global Traders', 'Global Traders', 'dealer.global@example.com', '+919876543213', '+919876543213',
   'Mumbai', 'Powai', '3.1 km away', true),
  ('mat-jindal-tmt-steel', 'Jindal TMT Steel', 'Jindal Panther', 'TMT Steel', 67000, 75, 'ton',
   'High yield strength corrosion-resistant thermo-mechanically treated bars.',
   'https://images.unsplash.com/photo-1535813547-99c456a41d4a?w=600&auto=format&fit=crop&q=80',
   'Sai Traders', 'Sai Traders', 'dealer.sai@example.com', '+919876543210', '+919876543210',
   'Mumbai', 'Andheri East', '1.2 km away', true),
  ('mat-river-sand', 'River Sand', 'Natural River Bed', 'Sand', 3200, 60, 'brass',
   'Clean, double-washed natural river sand free from silt, ideal for plaster and RCC.',
   'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600&auto=format&fit=crop&q=80',
   'Sand & Co', 'Sand & Co', 'dealer.sand@example.com', '+919876543214', '+919876543214',
   'Mumbai', 'Navi Mumbai', '5 km away', true)
on conflict (id) do nothing;
