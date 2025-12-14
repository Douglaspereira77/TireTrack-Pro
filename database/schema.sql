-- TireTrack Pro Database Schema
-- Run this SQL in your Supabase SQL Editor

-- 1. USERS TABLE (Extends default Supabase Auth)
-- Stores the mobile number and role.
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid REFERENCES auth.users NOT NULL PRIMARY KEY,
  mobile_number text UNIQUE NOT NULL,
  role text DEFAULT 'customer' CHECK (role IN ('customer', 'promoter', 'admin')),
  full_name text,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 2. PRODUCTS TABLE (Tires)
CREATE TABLE IF NOT EXISTS public.products (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  brand text NOT NULL, -- e.g., Michelin, Bridgestone
  model text, 
  width int, -- e.g., 245
  ratio int, -- e.g., 40
  diameter int, -- e.g., 19
  price decimal(10,2) NOT NULL,
  stock_quantity int DEFAULT 0,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 3. ORDERS TABLE (The Source of Truth)
-- Links the sale to the Customer. 
-- Since the Customer is registered via Mobile, we know who sent them.
CREATE TABLE IF NOT EXISTS public.orders (
  id uuid DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id uuid REFERENCES public.profiles(id), -- The Customer
  total_amount decimal(10,2) NOT NULL,
  payment_status text DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'failed', 'completed')), -- 'paid', 'failed', 'completed'
  fulfillment_type text CHECK (fulfillment_type IN ('showroom_visit', 'mobile_van')), -- 'showroom_visit' or 'mobile_van'
  fulfillment_location text, -- 'Ahmadi Branch' or 'User Address'
  
  -- TRACKING FIELD:
  -- We can auto-fill this if we have a specific promoter code, 
  -- OR we simply query "Select * from orders" and filter by the customer list.
  promoter_attributed_id uuid REFERENCES public.profiles(id), 
  
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now())
);

-- 4. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- 5. PROFILES POLICIES
-- Users can read their own profile
CREATE POLICY "Users can view own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = id);

-- 6. ORDERS POLICIES
-- Policy: Promoters only see their own attributed orders
CREATE POLICY "Promoters view own orders" 
ON public.orders 
FOR SELECT 
USING (
  auth.uid() = promoter_attributed_id
);

-- Policy: Admins see ALL orders
CREATE POLICY "Admins see all orders" 
ON public.orders 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- Policy: Customers can see their own orders
CREATE POLICY "Customers view own orders" 
ON public.orders 
FOR SELECT 
USING (
  auth.uid() = user_id
);

-- Policy: Customers can create orders
CREATE POLICY "Customers can create orders" 
ON public.orders 
FOR INSERT 
WITH CHECK (
  auth.uid() = user_id
);

-- 7. PRODUCTS POLICIES
-- Everyone can view products
CREATE POLICY "Anyone can view products" 
ON public.products 
FOR SELECT 
USING (true);

-- Only admins can modify products
CREATE POLICY "Admins can modify products" 
ON public.products 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE profiles.id = auth.uid()
    AND profiles.role = 'admin'
  )
);

-- 8. FUNCTION: Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, mobile_number, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.phone, ''),
    'customer'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


