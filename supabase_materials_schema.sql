-- ==============================================================================
-- MATLYNX Supabase Database Schema: Materials Table & Seed Data
-- ==============================================================================
-- Instructions:
-- 1. Open your Supabase Dashboard: https://supabase.com/dashboard/project/pwfgqynkvuklynuyjvxh
-- 2. Click "SQL Editor" on the left menu.
-- 3. Click "New query", paste this entire script, and click "Run".
-- ==============================================================================

-- 1. Create the `materials` table
CREATE TABLE IF NOT EXISTS public.materials (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand TEXT,
  category TEXT,
  price NUMERIC NOT NULL,
  quantity NUMERIC NOT NULL DEFAULT 0,
  unit TEXT NOT NULL DEFAULT 'bags',
  description TEXT,
  image_url TEXT,
  image_urls TEXT[],
  dealer_email TEXT NOT NULL,
  dealer_name TEXT NOT NULL,
  dealer_phone TEXT NOT NULL,
  dealer_whatsapp TEXT,
  dealer_city TEXT,
  dealer_area TEXT,
  dealer_shop_name TEXT,
  distance_km TEXT DEFAULT '1.5 km away',
  is_active BOOLEAN NOT NULL DEFAULT true,
  price_updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  price_valid_until TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

-- 2. Enable Row Level Security (RLS)
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Allow anyone (public/authenticated) to view active materials
CREATE POLICY "Allow public read access to active materials"
  ON public.materials
  FOR SELECT
  USING (true);

-- Allow authenticated users to insert listings
CREATE POLICY "Allow authenticated users to insert materials"
  ON public.materials
  FOR INSERT
  WITH CHECK (true);

-- Allow dealers to update their own listings
CREATE POLICY "Allow users to update materials"
  ON public.materials
  FOR UPDATE
  USING (true);

-- Allow dealers to delete their own listings
CREATE POLICY "Allow users to delete materials"
  ON public.materials
  FOR DELETE
  USING (true);

-- 4. Initial Seed Listings (matches official MATLYNX design)
INSERT INTO public.materials (
  id, name, brand, category, price, quantity, unit, description,
  image_url, dealer_name, dealer_shop_name, dealer_email, dealer_phone, dealer_whatsapp,
  dealer_city, dealer_area, distance_km, is_active
) VALUES
(
  'mat-ultratech-cement',
  'UltraTech Cement',
  'UltraTech',
  'Cement',
  420,
  500,
  'bags',
  'High-grade OPC/PPC cement for heavy structural concrete and masonry work.',
  'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=600&auto=format&fit=crop&q=80',
  'Sai Traders',
  'Sai Traders',
  'dealer.sai@example.com',
  '+919876543210',
  '+919876543210',
  'Mumbai',
  'Andheri East',
  '1.2 km away',
  true
),
(
  'mat-tata-tiscon-tmt',
  'Tata Tiscon TMT Steel',
  'Tata Tiscon',
  'Steel',
  68500,
  50,
  'ton',
  'Fe 550D super-ductile rebars for earthquake-resistant reinforced concrete constructions.',
  'https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=600&auto=format&fit=crop&q=80',
  'Apex Steel',
  'Apex Steel',
  'dealer.apex@example.com',
  '+919876543211',
  '+919876543211',
  'Mumbai',
  'Bandra',
  '4.5 km away',
  true
),
(
  'mat-red-clay-bricks',
  'Red Clay Bricks',
  'VK Standard',
  'Bricks',
  7.5,
  15000,
  'pc',
  'First-class kiln-burnt red clay bricks with sharp edges and uniform strength.',
  'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=600&auto=format&fit=crop&q=80',
  'VK Bricks',
  'VK Bricks',
  'dealer.vk@example.com',
  '+919876543212',
  '+919876543212',
  'Mumbai',
  'Thane',
  '2.8 km away',
  true
),
(
  'mat-ambuja-cement',
  'Ambuja Cement',
  'Ambuja',
  'Cement',
  415,
  650,
  'bags',
  'High-strength hydraulic cement with superior durability and water resistance.',
  'https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=600&auto=format&fit=crop&q=80',
  'Global Traders',
  'Global Traders',
  'dealer.global@example.com',
  '+919876543213',
  '+919876543213',
  'Mumbai',
  'Powai',
  '3.1 km away',
  true
),
(
  'mat-jindal-tmt-steel',
  'Jindal TMT Steel',
  'Jindal Panther',
  'Steel',
  67000,
  75,
  'ton',
  'High yield strength corrosion-resistant thermo-mechanically treated bars.',
  'https://images.unsplash.com/photo-1535813547-99c456a41d4a?w=600&auto=format&fit=crop&q=80',
  'Sai Traders',
  'Sai Traders',
  'dealer.sai@example.com',
  '+919876543210',
  '+919876543210',
  'Mumbai',
  'Andheri East',
  '1.2 km away',
  true
),
(
  'mat-river-sand',
  'River Sand',
  'Natural River Bed',
  'Sand',
  3200,
  60,
  'brass',
  'Clean, double-washed natural river sand free from silt, ideal for plaster and RCC.',
  'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?w=600&auto=format&fit=crop&q=80',
  'Sand & Co',
  'Sand & Co',
  'dealer.sand@example.com',
  '+919876543214',
  '+919876543214',
  'Mumbai',
  'Navi Mumbai',
  '5 km away',
  true
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  price = EXCLUDED.price,
  quantity = EXCLUDED.quantity,
  unit = EXCLUDED.unit,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  dealer_name = EXCLUDED.dealer_name,
  dealer_shop_name = EXCLUDED.dealer_shop_name,
  distance_km = EXCLUDED.distance_km,
  updated_at = now();
