-- Function to get the organization owner for a user
-- If a user was created by an admin, return that admin's id
-- Otherwise, return the user's own id
CREATE OR REPLACE FUNCTION public.get_organization_owner(_user_id uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (SELECT created_by FROM public.user_roles WHERE user_id = _user_id AND created_by IS NOT NULL),
    _user_id
  )
$$;

-- Function to check if two users belong to the same organization
CREATE OR REPLACE FUNCTION public.same_organization(_user_id uuid, _other_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.get_organization_owner(_user_id) = public.get_organization_owner(_other_user_id)
$$;

-- Function to check if user can access data owned by a specific user_id
CREATE OR REPLACE FUNCTION public.can_access_user_data(_data_owner_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- User is the owner
    auth.uid() = _data_owner_id
    OR
    -- User is admin in same organization
    (public.is_admin(auth.uid()) AND public.same_organization(auth.uid(), _data_owner_id))
    OR
    -- User belongs to same organization as owner
    public.get_organization_owner(auth.uid()) = public.get_organization_owner(_data_owner_id)
$$;

-- Drop existing policies and recreate with organization support

-- RESIDENCES
DROP POLICY IF EXISTS "Users can view own residences" ON public.residences;
DROP POLICY IF EXISTS "Users can insert own residences" ON public.residences;
DROP POLICY IF EXISTS "Users can update own residences" ON public.residences;
DROP POLICY IF EXISTS "Users can delete own residences" ON public.residences;

CREATE POLICY "Users can view organization residences"
ON public.residences FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization residences"
ON public.residences FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization residences"
ON public.residences FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization residences"
ON public.residences FOR DELETE
USING (public.can_access_user_data(user_id));

-- CLIENTS
DROP POLICY IF EXISTS "Users can view own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can insert own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can update own clients" ON public.clients;
DROP POLICY IF EXISTS "Users can delete own clients" ON public.clients;

CREATE POLICY "Users can view organization clients"
ON public.clients FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization clients"
ON public.clients FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization clients"
ON public.clients FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization clients"
ON public.clients FOR DELETE
USING (public.can_access_user_data(user_id));

-- RESERVATIONS
DROP POLICY IF EXISTS "Users can view own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can insert own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can update own reservations" ON public.reservations;
DROP POLICY IF EXISTS "Users can delete own reservations" ON public.reservations;

CREATE POLICY "Users can view organization reservations"
ON public.reservations FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization reservations"
ON public.reservations FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization reservations"
ON public.reservations FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization reservations"
ON public.reservations FOR DELETE
USING (public.can_access_user_data(user_id));

-- ENTREES
DROP POLICY IF EXISTS "Users can view own entrees" ON public.entrees;
DROP POLICY IF EXISTS "Users can insert own entrees" ON public.entrees;
DROP POLICY IF EXISTS "Users can update own entrees" ON public.entrees;
DROP POLICY IF EXISTS "Users can delete own entrees" ON public.entrees;

CREATE POLICY "Users can view organization entrees"
ON public.entrees FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization entrees"
ON public.entrees FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization entrees"
ON public.entrees FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization entrees"
ON public.entrees FOR DELETE
USING (public.can_access_user_data(user_id));

-- DEPENSES
DROP POLICY IF EXISTS "Users can view own depenses" ON public.depenses;
DROP POLICY IF EXISTS "Users can insert own depenses" ON public.depenses;
DROP POLICY IF EXISTS "Users can update own depenses" ON public.depenses;
DROP POLICY IF EXISTS "Users can delete own depenses" ON public.depenses;

CREATE POLICY "Users can view organization depenses"
ON public.depenses FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization depenses"
ON public.depenses FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization depenses"
ON public.depenses FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization depenses"
ON public.depenses FOR DELETE
USING (public.can_access_user_data(user_id));

-- PARTENAIRES
DROP POLICY IF EXISTS "Users can view own partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Users can insert own partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Users can update own partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Users can delete own partenaires" ON public.partenaires;

CREATE POLICY "Users can view organization partenaires"
ON public.partenaires FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization partenaires"
ON public.partenaires FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization partenaires"
ON public.partenaires FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization partenaires"
ON public.partenaires FOR DELETE
USING (public.can_access_user_data(user_id));

-- FACTURES
DROP POLICY IF EXISTS "Users can view own factures" ON public.factures;
DROP POLICY IF EXISTS "Users can insert own factures" ON public.factures;

CREATE POLICY "Users can view organization factures"
ON public.factures FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization factures"
ON public.factures FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

-- CANAUX_ACQUISITION
DROP POLICY IF EXISTS "Users can view own canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Users can insert own canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Users can update own canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Users can delete own canaux_acquisition" ON public.canaux_acquisition;

CREATE POLICY "Users can view organization canaux_acquisition"
ON public.canaux_acquisition FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization canaux_acquisition"
ON public.canaux_acquisition FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization canaux_acquisition"
ON public.canaux_acquisition FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization canaux_acquisition"
ON public.canaux_acquisition FOR DELETE
USING (public.can_access_user_data(user_id));

-- CATEGORIES_DEPENSES
DROP POLICY IF EXISTS "Users can view own categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Users can insert own categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Users can update own categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Users can delete own categories_depenses" ON public.categories_depenses;

CREATE POLICY "Users can view organization categories_depenses"
ON public.categories_depenses FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization categories_depenses"
ON public.categories_depenses FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization categories_depenses"
ON public.categories_depenses FOR UPDATE
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can delete organization categories_depenses"
ON public.categories_depenses FOR DELETE
USING (public.can_access_user_data(user_id));

-- PARAMETRES
DROP POLICY IF EXISTS "Users can view own parametres" ON public.parametres;
DROP POLICY IF EXISTS "Users can insert own parametres" ON public.parametres;
DROP POLICY IF EXISTS "Users can update own parametres" ON public.parametres;

CREATE POLICY "Users can view organization parametres"
ON public.parametres FOR SELECT
USING (public.can_access_user_data(user_id));

CREATE POLICY "Users can insert organization parametres"
ON public.parametres FOR INSERT
WITH CHECK (auth.uid() = user_id OR public.can_access_user_data(user_id));

CREATE POLICY "Users can update organization parametres"
ON public.parametres FOR UPDATE
USING (public.can_access_user_data(user_id));

-- PROFILES - Allow users to view profiles in same organization
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

CREATE POLICY "Users can view organization profiles"
ON public.profiles FOR SELECT
USING (auth.uid() = user_id OR public.can_access_user_data(user_id));

-- USER_ROLES - Admins can see all users in their organization
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;

CREATE POLICY "Users can view organization roles"
ON public.user_roles FOR SELECT
USING (
  user_id = auth.uid()
  OR public.is_admin(auth.uid())
  OR public.same_organization(auth.uid(), user_id)
);

-- USER_RESIDENCE_ACCESS - Allow viewing within organization
DROP POLICY IF EXISTS "Admins can view all residence access" ON public.user_residence_access;

CREATE POLICY "Users can view organization residence access"
ON public.user_residence_access FOR SELECT
USING (
  user_id = auth.uid()
  OR public.is_admin(auth.uid())
  OR public.same_organization(auth.uid(), user_id)
);