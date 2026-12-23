-- Creates an account for trying the app, already confirmed (no email is sent, so it doesn't
-- use the email quota). Safe to run again: an existing account with that email is left alone.
--
-- Before running it, in the SQL Editor (never save the password in this file):
--   1. Change the password below (8 characters or more).
--   2. Optionally change the email and the nickname.
-- It is a normal account: no admin rights. Delete it from the admin area when done.
do $$
declare
  account_email text := 'sergioadgi38+prueba@gmail.com';
  account_nickname text := 'probador';
  account_password text := 'ESCRIBE_AQUI_LA_CONTRASEÑA';
  new_id uuid := gen_random_uuid();
begin
  if account_password = 'ESCRIBE_AQUI_LA_CONTRASEÑA' or length(account_password) < 8 then
    raise exception 'Cambia la contraseña de la línea account_password (mínimo 8 caracteres).';
  end if;
  if exists (select 1 from auth.users where lower(email) = lower(account_email)) then
    raise notice 'Ya existe una cuenta con %: no se ha tocado.', account_email;
    return;
  end if;

  -- The profile (with the nickname) is created by the sign-up trigger, as for anyone.
  insert into auth.users (
    instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change
  ) values (
    '00000000-0000-0000-0000-000000000000', new_id, 'authenticated', 'authenticated', account_email,
    extensions.crypt(account_password, extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', jsonb_build_object('nickname', account_nickname), now(), now(),
    '', '', '', ''
  );
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), new_id, new_id::text,
    jsonb_build_object('sub', new_id::text, 'email', account_email, 'email_verified', true),
    'email', now(), now(), now());

  raise notice 'Cuenta creada: % (apodo %).', account_email, account_nickname;
end $$;
