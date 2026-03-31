-- Historique des versements de commission par partenaire + RPC transactionnelle

CREATE TABLE public.partenaire_commission_paiements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partenaire_id uuid NOT NULL REFERENCES public.partenaires (id) ON DELETE CASCADE,
  montant numeric(10, 2) NOT NULL CHECK (montant > 0),
  commentaire text,
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.partenaire_commission_paiements IS 'Historique des paiements de commission versés aux partenaires.';

CREATE INDEX idx_partenaire_commission_paiements_partenaire_id
  ON public.partenaire_commission_paiements (partenaire_id);

CREATE INDEX idx_partenaire_commission_paiements_created
  ON public.partenaire_commission_paiements (partenaire_id, created_at DESC);

ALTER TABLE public.partenaire_commission_paiements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view organization partenaire commission paiements"
ON public.partenaire_commission_paiements
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.partenaires p
    WHERE p.id = partenaire_commission_paiements.partenaire_id
      AND public.can_access_user_data(p.user_id)
  )
);

-- Pas d'INSERT/UPDATE/DELETE direct : uniquement via la fonction SECURITY DEFINER ci-dessous.

CREATE OR REPLACE FUNCTION public.enregistrer_paiement_commission_partenaire(
  p_partenaire_id uuid,
  p_montant numeric,
  p_commentaire text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner uuid;
  v_type text;
  v_taux numeric;
  v_payee numeric;
  v_ca numeric;
  v_cnt bigint;
  v_due numeric;
  v_restant numeric;
  v_montant numeric;
  v_new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Non authentifié';
  END IF;

  SELECT p.user_id, p.type_commission, p.taux_commission, COALESCE(p.commission_payee, 0)
  INTO v_owner, v_type, v_taux, v_payee
  FROM public.partenaires p
  WHERE p.id = p_partenaire_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Partenaire introuvable';
  END IF;

  IF NOT public.can_access_user_data(v_owner) THEN
    RAISE EXCEPTION 'Accès refusé';
  END IF;

  v_montant := ROUND(p_montant);
  IF v_montant <= 0 THEN
    RAISE EXCEPTION 'Le montant doit être positif';
  END IF;

  SELECT COALESCE(SUM(r.montant_total), 0), COUNT(*)::bigint
  INTO v_ca, v_cnt
  FROM public.reservations r
  WHERE r.partenaire_id = p_partenaire_id;

  IF v_type = 'pourcentage' THEN
    v_due := ROUND(v_ca * v_taux / 100.0);
  ELSE
    v_due := ROUND(v_cnt::numeric * v_taux);
  END IF;

  v_restant := GREATEST(0, v_due - v_payee);
  IF v_montant > v_restant THEN
    RAISE EXCEPTION 'Le montant dépasse le reste à payer';
  END IF;

  INSERT INTO public.partenaire_commission_paiements (
    partenaire_id,
    montant,
    commentaire,
    user_id
  )
  VALUES (
    p_partenaire_id,
    v_montant,
    NULLIF(TRIM(COALESCE(p_commentaire, '')), ''),
    auth.uid()
  )
  RETURNING id INTO v_new_id;

  UPDATE public.partenaires
  SET commission_payee = v_payee + v_montant
  WHERE id = p_partenaire_id;

  RETURN v_new_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.enregistrer_paiement_commission_partenaire(uuid, numeric, text) TO authenticated;

COMMENT ON FUNCTION public.enregistrer_paiement_commission_partenaire IS 'Insère une ligne d''historique et incrémente commission_payee (commission_restant recalculée par trigger).';
