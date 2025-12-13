-- Add user_id column to clients table
ALTER TABLE public.clients ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to reservations table
ALTER TABLE public.reservations ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to depenses table
ALTER TABLE public.depenses ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to entrees table
ALTER TABLE public.entrees ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to partenaires table
ALTER TABLE public.partenaires ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to factures table
ALTER TABLE public.factures ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to canaux_acquisition table
ALTER TABLE public.canaux_acquisition ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to categories_depenses table
ALTER TABLE public.categories_depenses ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- Add user_id column to parametres table
ALTER TABLE public.parametres ADD COLUMN user_id UUID REFERENCES auth.users(id);

-- =============================================
-- CLIENTS TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can insert clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can update clients" ON public.clients;
DROP POLICY IF EXISTS "Authenticated users can delete clients" ON public.clients;

CREATE POLICY "Users can view own clients"
ON public.clients FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own clients"
ON public.clients FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
ON public.clients FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
ON public.clients FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- RESERVATIONS TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view reservations" ON public.reservations;
DROP POLICY IF EXISTS "Authenticated users can insert reservations" ON public.reservations;
DROP POLICY IF EXISTS "Authenticated users can update reservations" ON public.reservations;
DROP POLICY IF EXISTS "Authenticated users can delete reservations" ON public.reservations;

CREATE POLICY "Users can view own reservations"
ON public.reservations FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own reservations"
ON public.reservations FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own reservations"
ON public.reservations FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own reservations"
ON public.reservations FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- DEPENSES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view depenses" ON public.depenses;
DROP POLICY IF EXISTS "Authenticated users can insert depenses" ON public.depenses;
DROP POLICY IF EXISTS "Authenticated users can update depenses" ON public.depenses;
DROP POLICY IF EXISTS "Authenticated users can delete depenses" ON public.depenses;

CREATE POLICY "Users can view own depenses"
ON public.depenses FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own depenses"
ON public.depenses FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own depenses"
ON public.depenses FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own depenses"
ON public.depenses FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- ENTREES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view entrees" ON public.entrees;
DROP POLICY IF EXISTS "Authenticated users can insert entrees" ON public.entrees;
DROP POLICY IF EXISTS "Authenticated users can update entrees" ON public.entrees;
DROP POLICY IF EXISTS "Authenticated users can delete entrees" ON public.entrees;

CREATE POLICY "Users can view own entrees"
ON public.entrees FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own entrees"
ON public.entrees FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own entrees"
ON public.entrees FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own entrees"
ON public.entrees FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- PARTENAIRES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Authenticated users can insert partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Authenticated users can update partenaires" ON public.partenaires;
DROP POLICY IF EXISTS "Authenticated users can delete partenaires" ON public.partenaires;

CREATE POLICY "Users can view own partenaires"
ON public.partenaires FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own partenaires"
ON public.partenaires FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own partenaires"
ON public.partenaires FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own partenaires"
ON public.partenaires FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- FACTURES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view factures" ON public.factures;
DROP POLICY IF EXISTS "Authenticated users can insert factures" ON public.factures;
DROP POLICY IF EXISTS "Authenticated users can delete factures" ON public.factures;

CREATE POLICY "Users can view own factures"
ON public.factures FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own factures"
ON public.factures FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own factures"
ON public.factures FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- CANAUX_ACQUISITION TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Authenticated users can insert canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Authenticated users can update canaux_acquisition" ON public.canaux_acquisition;
DROP POLICY IF EXISTS "Authenticated users can delete canaux_acquisition" ON public.canaux_acquisition;

CREATE POLICY "Users can view own canaux_acquisition"
ON public.canaux_acquisition FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own canaux_acquisition"
ON public.canaux_acquisition FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own canaux_acquisition"
ON public.canaux_acquisition FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own canaux_acquisition"
ON public.canaux_acquisition FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- CATEGORIES_DEPENSES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Authenticated users can insert categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Authenticated users can update categories_depenses" ON public.categories_depenses;
DROP POLICY IF EXISTS "Authenticated users can delete categories_depenses" ON public.categories_depenses;

CREATE POLICY "Users can view own categories_depenses"
ON public.categories_depenses FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categories_depenses"
ON public.categories_depenses FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories_depenses"
ON public.categories_depenses FOR UPDATE TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories_depenses"
ON public.categories_depenses FOR DELETE TO authenticated
USING (auth.uid() = user_id);

-- =============================================
-- PARAMETRES TABLE - Owner-scoped policies
-- =============================================
DROP POLICY IF EXISTS "Authenticated users can view parametres" ON public.parametres;
DROP POLICY IF EXISTS "Authenticated users can insert parametres" ON public.parametres;
DROP POLICY IF EXISTS "Authenticated users can update parametres" ON public.parametres;

CREATE POLICY "Users can view own parametres"
ON public.parametres FOR SELECT TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own parametres"
ON public.parametres FOR INSERT TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own parametres"
ON public.parametres FOR UPDATE TO authenticated
USING (auth.uid() = user_id);