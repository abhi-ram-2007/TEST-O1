-- Enable pgcrypto for gen_random_uuid (usually already enabled in Supabase)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

------------------------------------------------------------
-- PROFILES TABLE
------------------------------------------------------------
-- Stores extra info about users

CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  mobile_number TEXT UNIQUE,
  email TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- HOSTELS TABLE
------------------------------------------------------------
-- Each hostel entry + WhatsApp number

CREATE TABLE public.hostels (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  short_description TEXT,
  price_per_month DECIMAL(10,2) NOT NULL,
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  amenities TEXT[] DEFAULT '{}',
  images TEXT[] DEFAULT '{}',
  total_rooms INTEGER DEFAULT 0,
  available_rooms INTEGER DEFAULT 0,
  rating DECIMAL(3,2) DEFAULT 0,
  total_reviews INTEGER DEFAULT 0,
  whatsapp_number TEXT,  -- 👈 WhatsApp / phone number for that hostel
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- REVIEWS TABLE
------------------------------------------------------------

CREATE TABLE public.reviews (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title TEXT,
  comment TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- BOOKING REQUESTS TABLE
------------------------------------------------------------

CREATE TABLE public.booking_requests (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  hostel_id UUID NOT NULL REFERENCES public.hostels(id) ON DELETE CASCADE,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- ENABLE ROW LEVEL SECURITY
------------------------------------------------------------

ALTER TABLE public.profiles          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hostels           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.booking_requests  ENABLE ROW LEVEL SECURITY;

------------------------------------------------------------
-- RLS POLICIES: PROFILES
------------------------------------------------------------

CREATE POLICY "Users can view their own profile" 
ON public.profiles 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
ON public.profiles 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own profile" 
ON public.profiles 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

------------------------------------------------------------
-- RLS POLICIES: HOSTELS
------------------------------------------------------------

-- Public read access to hostels (for listing, detail pages)
CREATE POLICY "Anyone can view hostels" 
ON public.hostels 
FOR SELECT 
USING (true);

------------------------------------------------------------
-- RLS POLICIES: REVIEWS
------------------------------------------------------------

CREATE POLICY "Anyone can view reviews" 
ON public.reviews 
FOR SELECT 
USING (true);

CREATE POLICY "Users can create reviews" 
ON public.reviews 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own reviews" 
ON public.reviews 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own reviews" 
ON public.reviews 
FOR DELETE 
USING (auth.uid() = user_id);

------------------------------------------------------------
-- RLS POLICIES: BOOKING REQUESTS
------------------------------------------------------------

CREATE POLICY "Users can view their own booking requests" 
ON public.booking_requests 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create booking requests" 
ON public.booking_requests 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

------------------------------------------------------------
-- UPDATED_AT TRIGGER FUNCTION
------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

------------------------------------------------------------
-- TRIGGERS TO AUTO-UPDATE updated_at
------------------------------------------------------------

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_hostels_updated_at
  BEFORE UPDATE ON public.hostels
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON public.reviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_booking_requests_updated_at
  BEFORE UPDATE ON public.booking_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

------------------------------------------------------------
-- SAMPLE HOSTELS (WITH WHATSAPP NUMBERS)
------------------------------------------------------------

INSERT INTO public.hostels (
  name, 
  description, 
  short_description, 
  price_per_month, 
  address, 
  city, 
  state, 
  amenities, 
  images, 
  total_rooms, 
  available_rooms, 
  rating, 
  total_reviews,
  whatsapp_number
) VALUES
(
  'University Heights Hostel',
  'Modern hostel with all amenities located near the main campus. Features 24/7 security, Wi-Fi, and study areas.',
  'Modern hostel near campus with 24/7 security',
  8500.00,
  '123 University Ave',
  'College Town',
  'State',
  ARRAY['Wi-Fi', '24/7 Security', 'Study Room', 'Laundry', 'Cafeteria', 'Gym'],
  ARRAY['/placeholder.svg'],
  50,
  12,
  4.50,
  127,
  '9492476981'       -- 👈 WhatsApp number for this hostel
),
(
  'Campus View Residency',
  'Premium accommodation with spectacular campus views. Fully furnished rooms with modern facilities.',
  'Premium rooms with campus views',
  12000.00,
  '456 Campus Road',
  'College Town',
  'State',
  ARRAY['Wi-Fi', 'AC', 'Furnished', 'Balcony', 'Parking', 'Security'],
  ARRAY['/placeholder.svg'],
  30,
  8,
  4.70,
  89,
  '9876543210'
),
(
  'Scholar''s Den',
  'Budget-friendly hostel perfect for students. Clean, safe, and well-maintained with essential amenities.',
  'Budget-friendly student accommodation',
  6500.00,
  '789 Education Street',
  'College Town',
  'State',
  ARRAY['Wi-Fi', 'Study Areas', 'Common Kitchen', 'Laundry', 'Security'],
  ARRAY['/placeholder.svg'],
  40,
  15,
  4.20,
  156,
  '9123456789'
),
(
  'Elite Student Lodge',
  'Luxury hostel with premium amenities including gym, swimming pool, and recreational facilities.',
  'Luxury accommodation with premium facilities',
  15000.00,
  '321 Elite Avenue',
  'College Town',
  'State',
  ARRAY['Wi-Fi', 'AC', 'Gym', 'Swimming Pool', 'Recreation Room', 'Cafeteria', 'Parking'],
  ARRAY['/placeholder.svg'],
  25,
  5,
  4.80,
  73,
  '9000000000'
);
