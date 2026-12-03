/*
# Manage the list of authorized administrators

1. New Functions
- `list_admin_users()`: returns the usernames and creation dates of every authorized administrator. Only callable by an existing administrator.
- `add_admin_user(target_username text)`: grants panel access to an account that already signed up from the private dashboard. Only callable by an existing administrator.
- `remove_admin_user(target_user_id uuid)`: revokes panel access for another administrator. Refuses to remove the caller themselves or the last remaining administrator.

2. Security
- All three functions are SECURITY DEFINER with a fixed search path, and verify the caller is listed in `admin_users` before doing anything, so administrators can manage the allowlist without exposing the table itself.
- EXECUTE is revoked from PUBLIC and anon, and granted only to authenticated users.
- The `admin_users` table policies remain unchanged: each user can still only read their own row.

3. Important notes
- New administrators must first create their account from the private dashboard ("Registrar cuenta administradora"); the owner then adds their username to the list.
- Removing an administrator takes effect immediately and blocks their next sign-in attempt.
- Safe to run again: function creation is idempotent via CREATE OR REPLACE.
*/

CREATE OR REPLACE FUNCTION list_admin_users()
RETURNS TABLE (user_id uuid, username text, created_at timestamptz)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    admins.user_id,
    COALESCE(NULLIF(split_part(users.email, '@', 1), ''), users.email),
    admins.created_at
  FROM admin_users AS admins
  JOIN auth.users AS users ON users.id = admins.user_id
  WHERE EXISTS (SELECT 1 FROM admin_users AS me WHERE me.user_id = auth.uid())
  ORDER BY admins.created_at;
$$;

CREATE OR REPLACE FUNCTION add_admin_user(target_username text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller uuid := auth.uid();
  clean_username text;
  target_email text;
  target_id uuid;
BEGIN
  IF caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = caller) THEN
    RAISE EXCEPTION 'Only administrators can manage the admin list';
  END IF;

  clean_username := lower(trim(target_username));
  clean_username := regexp_replace(clean_username, '\s+', '', 'g');

  IF clean_username LIKE '%@%' THEN
    target_email := clean_username;
    clean_username := split_part(clean_username, '@', 1);
  ELSE
    target_email := clean_username || '@cuenta.artesaniasrosatasilla.com';
  END IF;

  IF clean_username !~ '^[a-z0-9._-]{3,40}$' THEN
    RAISE EXCEPTION 'Invalid username';
  END IF;

  SELECT id INTO target_id FROM auth.users WHERE lower(email) = target_email;
  IF target_id IS NULL THEN
    RAISE EXCEPTION 'Esa cuenta no existe todavia. Pidele a la persona que primero cree su cuenta desde el panel.';
  END IF;

  INSERT INTO admin_users (user_id) VALUES (target_id) ON CONFLICT (user_id) DO NOTHING;
  RETURN clean_username;
END;
$$;

CREATE OR REPLACE FUNCTION remove_admin_user(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  caller uuid := auth.uid();
BEGIN
  IF caller IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = caller) THEN
    RAISE EXCEPTION 'Only administrators can manage the admin list';
  END IF;

  IF target_user_id = caller THEN
    RAISE EXCEPTION 'No puedes quitarte tu propio acceso al panel.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM admin_users WHERE user_id = target_user_id) THEN
    RAISE EXCEPTION 'Esa persona no es administradora.';
  END IF;

  IF (SELECT count(*) FROM admin_users) <= 1 THEN
    RAISE EXCEPTION 'Debe quedar al menos un administrador con acceso.';
  END IF;

  DELETE FROM admin_users WHERE user_id = target_user_id;
END;
$$;

REVOKE EXECUTE ON FUNCTION list_admin_users() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION add_admin_user(text) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION remove_admin_user(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION list_admin_users() TO authenticated;
GRANT EXECUTE ON FUNCTION add_admin_user(text) TO authenticated;
GRANT EXECUTE ON FUNCTION remove_admin_user(uuid) TO authenticated;
