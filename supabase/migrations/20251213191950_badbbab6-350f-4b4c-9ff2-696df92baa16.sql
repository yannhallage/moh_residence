
-- Create profiles table for user information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  full_name TEXT,
  company_name TEXT,
  company_address TEXT,
  company_siret TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create residences table
CREATE TABLE public.residences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  adresse TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create logements table
CREATE TABLE public.logements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  residence_id UUID REFERENCES public.residences(id) ON DELETE CASCADE NOT NULL,
  nom TEXT NOT NULL,
  prix_nuit NUMERIC(10,2) NOT NULL DEFAULT 0,
  statut TEXT NOT NULL DEFAULT 'Disponible' CHECK (statut IN ('Disponible', 'Occupé', 'Maintenance')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clients table
CREATE TABLE public.clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  telephone TEXT,
  email TEXT,
  canal_acquisition TEXT,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create partenaires table
CREATE TABLE public.partenaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL,
  contact TEXT,
  type_commission TEXT NOT NULL DEFAULT 'pourcentage' CHECK (type_commission IN ('pourcentage', 'fixe')),
  taux_commission NUMERIC(5,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create reservations table
CREATE TABLE public.reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES public.clients(id) ON DELETE SET NULL,
  logement_id UUID REFERENCES public.logements(id) ON DELETE SET NULL,
  partenaire_id UUID REFERENCES public.partenaires(id) ON DELETE SET NULL,
  date_entree DATE NOT NULL,
  date_sortie DATE NOT NULL,
  statut TEXT NOT NULL DEFAULT 'Confirmée' CHECK (statut IN ('Confirmée', 'Annulée', 'Reportée', 'Prolongée')),
  montant_total NUMERIC(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create entrees (income) table
CREATE TABLE public.entrees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  montant NUMERIC(10,2) NOT NULL DEFAULT 0,
  mode_paiement TEXT,
  commentaire TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create depenses (expenses) table
CREATE TABLE public.depenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id UUID REFERENCES public.reservations(id) ON DELETE SET NULL,
  residence_id UUID REFERENCES public.residences(id) ON DELETE SET NULL,
  type_depense TEXT NOT NULL DEFAULT 'non_liee' CHECK (type_depense IN ('liee_sejour', 'non_liee')),
  categorie TEXT NOT NULL,
  montant NUMERIC(10,2) NOT NULL DEFAULT 0,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  commentaire TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create categories_depenses table for settings
CREATE TABLE public.categories_depenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create canaux_acquisition table for settings
CREATE TABLE public.canaux_acquisition (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nom TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create parametres table for general settings
CREATE TABLE public.parametres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  taux_commission_defaut NUMERIC(5,2) NOT NULL DEFAULT 10,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.residences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.partenaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.entrees ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.depenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories_depenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.canaux_acquisition ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parametres ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = user_id);

-- RLS Policies for business tables (all authenticated users can access)
CREATE POLICY "Authenticated users can view residences" ON public.residences FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert residences" ON public.residences FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update residences" ON public.residences FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete residences" ON public.residences FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view logements" ON public.logements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert logements" ON public.logements FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update logements" ON public.logements FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete logements" ON public.logements FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view clients" ON public.clients FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert clients" ON public.clients FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update clients" ON public.clients FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete clients" ON public.clients FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view partenaires" ON public.partenaires FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert partenaires" ON public.partenaires FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update partenaires" ON public.partenaires FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete partenaires" ON public.partenaires FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view reservations" ON public.reservations FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert reservations" ON public.reservations FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update reservations" ON public.reservations FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete reservations" ON public.reservations FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view entrees" ON public.entrees FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert entrees" ON public.entrees FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update entrees" ON public.entrees FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete entrees" ON public.entrees FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view depenses" ON public.depenses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert depenses" ON public.depenses FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update depenses" ON public.depenses FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete depenses" ON public.depenses FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view categories_depenses" ON public.categories_depenses FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert categories_depenses" ON public.categories_depenses FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update categories_depenses" ON public.categories_depenses FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete categories_depenses" ON public.categories_depenses FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view canaux_acquisition" ON public.canaux_acquisition FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert canaux_acquisition" ON public.canaux_acquisition FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update canaux_acquisition" ON public.canaux_acquisition FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete canaux_acquisition" ON public.canaux_acquisition FOR DELETE TO authenticated USING (true);

CREATE POLICY "Authenticated users can view parametres" ON public.parametres FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can insert parametres" ON public.parametres FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update parametres" ON public.parametres FOR UPDATE TO authenticated USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_residences_updated_at BEFORE UPDATE ON public.residences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_logements_updated_at BEFORE UPDATE ON public.logements FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON public.clients FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_partenaires_updated_at BEFORE UPDATE ON public.partenaires FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_reservations_updated_at BEFORE UPDATE ON public.reservations FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_parametres_updated_at BEFORE UPDATE ON public.parametres FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to handle new user profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, new.raw_user_meta_data ->> 'full_name');
  RETURN new;
END;
$$;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Insert default categories
INSERT INTO public.categories_depenses (nom) VALUES 
  ('Ménage'),
  ('Maintenance'),
  ('Fournitures'),
  ('Électricité'),
  ('Eau'),
  ('Internet'),
  ('Assurance'),
  ('Taxes'),
  ('Marketing'),
  ('Divers');

-- Insert default acquisition channels
INSERT INTO public.canaux_acquisition (nom) VALUES 
  ('Booking.com'),
  ('Airbnb'),
  ('Site web'),
  ('Bouche à oreille'),
  ('Réseaux sociaux'),
  ('Agence immobilière'),
  ('Autre');

-- Insert default settings
INSERT INTO public.parametres (taux_commission_defaut) VALUES (10);
