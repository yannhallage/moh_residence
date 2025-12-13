-- Add email and phone columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS company_email text,
ADD COLUMN IF NOT EXISTS company_phone text;