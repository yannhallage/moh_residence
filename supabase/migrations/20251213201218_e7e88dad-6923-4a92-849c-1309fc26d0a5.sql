-- Add prix_journalier column to reservations table
ALTER TABLE public.reservations 
ADD COLUMN prix_journalier numeric NOT NULL DEFAULT 0;