-- Add default_role column to parametres table
ALTER TABLE public.parametres 
ADD COLUMN IF NOT EXISTS default_role app_role NOT NULL DEFAULT 'admin';

-- Update the handle_new_user function to use the default role from parametres
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_full_name TEXT;
  v_default_role app_role;
BEGIN
  -- Extract and validate full_name
  v_full_name := TRIM(new.raw_user_meta_data ->> 'full_name');
  
  -- Validate length (max 255 characters)
  IF LENGTH(v_full_name) > 255 THEN
    v_full_name := LEFT(v_full_name, 255);
  END IF;
  
  -- Handle empty/null values
  IF v_full_name = '' THEN
    v_full_name := NULL;
  END IF;
  
  -- Get default role from parametres (use admin if no setting exists)
  SELECT default_role INTO v_default_role
  FROM public.parametres
  LIMIT 1;
  
  IF v_default_role IS NULL THEN
    v_default_role := 'admin';
  END IF;
  
  -- Create profile
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, v_full_name);
  
  -- Create role for new user with the default role
  INSERT INTO public.user_roles (user_id, role, created_by)
  VALUES (new.id, v_default_role, new.id);
  
  RETURN new;
END;
$$;