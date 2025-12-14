-- Add payment status column to entrees table
ALTER TABLE public.entrees 
ADD COLUMN statut_paiement text NOT NULL DEFAULT 'non_payee';

-- Add advance payment column to reservations table
ALTER TABLE public.reservations 
ADD COLUMN montant_avance numeric NOT NULL DEFAULT 0;

-- Add comment to explain payment statuses
COMMENT ON COLUMN public.entrees.statut_paiement IS 'Payment status: soldee (paid), non_payee (unpaid), partiellement_payee (partially paid)';