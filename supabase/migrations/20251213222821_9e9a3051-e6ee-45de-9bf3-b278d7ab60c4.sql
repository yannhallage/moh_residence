-- Add user_id column to residences table for multi-tenant isolation
ALTER TABLE public.residences ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Create a function to get residence owner for logements RLS checks
CREATE OR REPLACE FUNCTION public.get_residence_owner(residence_uuid UUID)
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT user_id FROM public.residences WHERE id = residence_uuid
$$;

-- Drop existing overly permissive policies on residences
DROP POLICY IF EXISTS "Authenticated users can view residences" ON public.residences;
DROP POLICY IF EXISTS "Authenticated users can insert residences" ON public.residences;
DROP POLICY IF EXISTS "Authenticated users can update residences" ON public.residences;
DROP POLICY IF EXISTS "Authenticated users can delete residences" ON public.residences;

-- Create owner-scoped policies for residences
CREATE POLICY "Users can view own residences"
ON public.residences FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own residences"
ON public.residences FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own residences"
ON public.residences FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own residences"
ON public.residences FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Drop existing overly permissive policies on logements
DROP POLICY IF EXISTS "Authenticated users can view logements" ON public.logements;
DROP POLICY IF EXISTS "Authenticated users can insert logements" ON public.logements;
DROP POLICY IF EXISTS "Authenticated users can update logements" ON public.logements;
DROP POLICY IF EXISTS "Authenticated users can delete logements" ON public.logements;

-- Create owner-scoped policies for logements (through residence ownership)
CREATE POLICY "Users can view own logements"
ON public.logements FOR SELECT
TO authenticated
USING (public.get_residence_owner(residence_id) = auth.uid());

CREATE POLICY "Users can insert own logements"
ON public.logements FOR INSERT
TO authenticated
WITH CHECK (public.get_residence_owner(residence_id) = auth.uid());

CREATE POLICY "Users can update own logements"
ON public.logements FOR UPDATE
TO authenticated
USING (public.get_residence_owner(residence_id) = auth.uid());

CREATE POLICY "Users can delete own logements"
ON public.logements FOR DELETE
TO authenticated
USING (public.get_residence_owner(residence_id) = auth.uid());