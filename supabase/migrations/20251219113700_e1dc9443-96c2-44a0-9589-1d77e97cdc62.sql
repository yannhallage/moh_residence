-- Update the handle_new_user function to also create admin role
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_full_name TEXT;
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
  
  -- Create profile
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (new.id, v_full_name);
  
  -- Create admin role for new user
  INSERT INTO public.user_roles (user_id, role, created_by)
  VALUES (new.id, 'admin', new.id);
  
  RETURN new;
END;
$$;

-- Add admin role to existing users who don't have any role
INSERT INTO public.user_roles (user_id, role, created_by)
SELECT p.user_id, 'admin'::app_role, p.user_id
FROM public.profiles p
WHERE NOT EXISTS (
  SELECT 1 FROM public.user_roles ur WHERE ur.user_id = p.user_id
);