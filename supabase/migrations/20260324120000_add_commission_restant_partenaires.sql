-- Colonne commission_restant : reste à payer (commission due arrondie - commission_payee), maintenue par recalcul.

ALTER TABLE public.partenaires
ADD COLUMN IF NOT EXISTS commission_restant NUMERIC(10, 2) NOT NULL DEFAULT 0;

COMMENT ON COLUMN public.partenaires.commission_restant IS 'Reste à payer sur la commission (aligné sur le calcul applicatif : due arrondi - payé).';

CREATE OR REPLACE FUNCTION public.recalc_partenaire_commission_restant(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_type text;
  v_taux numeric;
  v_payee numeric;
  v_ca numeric;
  v_cnt bigint;
  v_due numeric;
BEGIN
  SELECT type_commission, taux_commission, COALESCE(commission_payee, 0)
  INTO v_type, v_taux, v_payee
  FROM public.partenaires
  WHERE id = p_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  SELECT COALESCE(SUM(montant_total), 0), COUNT(*)::bigint
  INTO v_ca, v_cnt
  FROM public.reservations
  WHERE partenaire_id = p_id;

  IF v_type = 'pourcentage' THEN
    v_due := ROUND(v_ca * v_taux / 100.0);
  ELSE
    v_due := ROUND(v_cnt::numeric * v_taux);
  END IF;

  UPDATE public.partenaires
  SET commission_restant = GREATEST(0, v_due - v_payee)
  WHERE id = p_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_partenaires_recalc_commission_restant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.recalc_partenaire_commission_restant(NEW.id);
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_reservations_recalc_partenaire_commission_restant()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.partenaire_id IS NOT NULL THEN
      PERFORM public.recalc_partenaire_commission_restant(OLD.partenaire_id);
    END IF;
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    IF OLD.partenaire_id IS DISTINCT FROM NEW.partenaire_id THEN
      IF OLD.partenaire_id IS NOT NULL THEN
        PERFORM public.recalc_partenaire_commission_restant(OLD.partenaire_id);
      END IF;
      IF NEW.partenaire_id IS NOT NULL THEN
        PERFORM public.recalc_partenaire_commission_restant(NEW.partenaire_id);
      END IF;
    ELSIF NEW.partenaire_id IS NOT NULL
      AND (
        OLD.montant_total IS DISTINCT FROM NEW.montant_total
      )
    THEN
      PERFORM public.recalc_partenaire_commission_restant(NEW.partenaire_id);
    END IF;
    RETURN NEW;
  ELSE
    IF NEW.partenaire_id IS NOT NULL THEN
      PERFORM public.recalc_partenaire_commission_restant(NEW.partenaire_id);
    END IF;
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS trg_partenaires_recalc_commission_restant_insert ON public.partenaires;
CREATE TRIGGER trg_partenaires_recalc_commission_restant_insert
AFTER INSERT ON public.partenaires
FOR EACH ROW EXECUTE FUNCTION public.trg_partenaires_recalc_commission_restant();

DROP TRIGGER IF EXISTS trg_partenaires_recalc_commission_restant_update ON public.partenaires;
CREATE TRIGGER trg_partenaires_recalc_commission_restant_update
AFTER UPDATE OF commission_payee, type_commission, taux_commission ON public.partenaires
FOR EACH ROW EXECUTE FUNCTION public.trg_partenaires_recalc_commission_restant();

DROP TRIGGER IF EXISTS trg_reservations_recalc_partenaire_commission ON public.reservations;
CREATE TRIGGER trg_reservations_recalc_partenaire_commission
AFTER INSERT OR UPDATE OR DELETE ON public.reservations
FOR EACH ROW EXECUTE FUNCTION public.trg_reservations_recalc_partenaire_commission_restant();

-- Remplissage initial
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN SELECT id FROM public.partenaires
  LOOP
    PERFORM public.recalc_partenaire_commission_restant(r.id);
  END LOOP;
END;
$$;
