-- Add explicit UPDATE policy on factures to prevent modifications
CREATE POLICY "Users cannot update factures" 
ON public.factures 
FOR UPDATE 
USING (false);