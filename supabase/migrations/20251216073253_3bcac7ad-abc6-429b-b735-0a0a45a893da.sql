-- Add columns to track original reservation dates for extension history
ALTER TABLE public.reservations 
ADD COLUMN IF NOT EXISTS date_entree_initiale date,
ADD COLUMN IF NOT EXISTS date_sortie_initiale date,
ADD COLUMN IF NOT EXISTS montant_total_initial numeric DEFAULT 0;

-- Add comment for documentation
COMMENT ON COLUMN public.reservations.date_entree_initiale IS 'Original check-in date before any extensions';
COMMENT ON COLUMN public.reservations.date_sortie_initiale IS 'Original check-out date before any extensions';
COMMENT ON COLUMN public.reservations.montant_total_initial IS 'Original total amount before any extensions';