-- Add commission_payee column to partenaires table
-- This column tracks the total commission already paid to each partner.

ALTER TABLE public.partenaires
ADD COLUMN IF NOT EXISTS commission_payee NUMERIC(10,2) NOT NULL DEFAULT 0;

