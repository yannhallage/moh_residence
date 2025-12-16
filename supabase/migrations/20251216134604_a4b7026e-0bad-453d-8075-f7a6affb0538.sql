-- Drop existing permissive policies on residences
DROP POLICY IF EXISTS "Users can delete organization residences" ON public.residences;
DROP POLICY IF EXISTS "Users can update organization residences" ON public.residences;
DROP POLICY IF EXISTS "Users can insert organization residences" ON public.residences;
DROP POLICY IF EXISTS "Users can view organization residences" ON public.residences;

-- Create more restrictive policies for residences

-- Everyone in org can VIEW residences (but not all - only their assigned or owned)
CREATE POLICY "Users can view accessible residences" ON public.residences
FOR SELECT USING (
  -- Admins can see all org residences
  public.is_admin(auth.uid())
  OR
  -- Owner can see their residences
  auth.uid() = user_id
  OR
  -- Users with specific access can see assigned residences
  public.has_residence_access(auth.uid(), id)
  OR
  -- Users in same org can see residences (for listing purposes)
  public.can_access_user_data(user_id)
);

-- Only admins and residence owners can INSERT
CREATE POLICY "Admins and owners can insert residences" ON public.residences
FOR INSERT WITH CHECK (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

-- Only admins and residence owners can UPDATE
CREATE POLICY "Admins and owners can update residences" ON public.residences
FOR UPDATE USING (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

-- Only admins and residence owners can DELETE
CREATE POLICY "Admins and owners can delete residences" ON public.residences
FOR DELETE USING (
  public.is_admin(auth.uid()) OR auth.uid() = user_id
);

-- Update logements policies to be more restrictive too
DROP POLICY IF EXISTS "Users can delete own logements" ON public.logements;
DROP POLICY IF EXISTS "Users can update own logements" ON public.logements;
DROP POLICY IF EXISTS "Users can insert own logements" ON public.logements;
DROP POLICY IF EXISTS "Users can view own logements" ON public.logements;

-- Logements: Only admins and residence owners can manage
CREATE POLICY "Users can view accessible logements" ON public.logements
FOR SELECT USING (
  public.is_admin(auth.uid())
  OR public.get_residence_owner(residence_id) = auth.uid()
  OR public.has_residence_access(auth.uid(), residence_id)
);

CREATE POLICY "Admins and owners can insert logements" ON public.logements
FOR INSERT WITH CHECK (
  public.is_admin(auth.uid()) OR public.get_residence_owner(residence_id) = auth.uid()
);

CREATE POLICY "Admins and owners can update logements" ON public.logements
FOR UPDATE USING (
  public.is_admin(auth.uid()) OR public.get_residence_owner(residence_id) = auth.uid()
);

CREATE POLICY "Admins and owners can delete logements" ON public.logements
FOR DELETE USING (
  public.is_admin(auth.uid()) OR public.get_residence_owner(residence_id) = auth.uid()
);