-- Run once after harden-policies.sql (safe to run again). "Mi baúl": each person can keep a
-- photo of the front and the back of their games. The files live in a private bucket, one
-- folder per account, and can be seen by exactly the people who can see that collection.
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('game-photos', 'game-photos', false, 524288, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Whose folder a file is in, or null when the folder name isn't an account id.
create or replace function public.photo_owner(name text)
returns uuid language sql immutable set search_path = public as $$
  select case when split_part(name, '/', 1) ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    then split_part(name, '/', 1)::uuid end;
$$;

drop policy if exists "Game photos follow the collection" on storage.objects;
create policy "Game photos follow the collection" on storage.objects
  for select to authenticated
  using (bucket_id = 'game-photos' and public.collection_visible(public.photo_owner(name)));
drop policy if exists "Users upload their game photos" on storage.objects;
create policy "Users upload their game photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'game-photos' and public.photo_owner(name) = auth.uid());
drop policy if exists "Users replace their game photos" on storage.objects;
create policy "Users replace their game photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'game-photos' and public.photo_owner(name) = auth.uid())
  with check (bucket_id = 'game-photos' and public.photo_owner(name) = auth.uid());
drop policy if exists "Users delete their game photos" on storage.objects;
create policy "Users delete their game photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'game-photos' and public.photo_owner(name) = auth.uid());

commit;
