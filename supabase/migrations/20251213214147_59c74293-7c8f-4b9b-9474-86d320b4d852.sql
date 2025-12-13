-- Add conditions_generales column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS conditions_generales TEXT;

-- Create a table to track invoice numbers with auto-increment
CREATE TABLE IF NOT EXISTS public.factures (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  numero_facture SERIAL NOT NULL UNIQUE,
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  date_emission TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on factures table
ALTER TABLE public.factures ENABLE ROW LEVEL SECURITY;

-- Create policies for factures
CREATE POLICY "Authenticated users can view factures" 
ON public.factures 
FOR SELECT 
USING (true);

CREATE POLICY "Authenticated users can insert factures" 
ON public.factures 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Authenticated users can delete factures" 
ON public.factures 
FOR DELETE 
USING (true);