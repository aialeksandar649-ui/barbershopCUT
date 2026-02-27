-- Add phone column to profiles for client contact
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS phone text;
