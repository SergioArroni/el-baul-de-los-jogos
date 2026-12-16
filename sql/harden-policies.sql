-- Run once after play-expansions.sql (safe to run again). Closes three ways of writing
-- what the app itself never writes, found by reading the policies:
--   1. friend_links: the person who was added could rewrite owner_id and so "be added" by
--      anyone, which opened that person's friends-only collection and statistics.
--   2. groups: someone a group was shared with could change its owner or its contents.
--   3. play_players: whoever logged a play could write other people's ratings.
begin;

-- 1. The added friend may only dismiss the notice.
revoke update on public.friend_links from authenticated;
grant update (dismissed) on public.friend_links to authenticated;

-- 2. Shared groups stay readable by the people invited; only the owner writes them.
drop policy if exists "Groups insertable by owner or invitee" on public.groups;
drop policy if exists "Groups updateable by owner or invitee" on public.groups;
drop policy if exists "Groups insertable by owner" on public.groups;
drop policy if exists "Groups updateable by owner" on public.groups;
create policy "Groups insertable by owner" on public.groups
  for insert to authenticated with check (user_id = auth.uid());
create policy "Groups updateable by owner" on public.groups
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 3. A rating belongs to the person it is about. Whoever saves the play can set their own;
--    for anyone else it is kept as it was (or left empty on a new row). rate_play() still
--    works because there the row is the caller's. Without a signed-in user (the SQL editor,
--    the server's secret key) nothing changes.
create or replace function public.keep_own_ratings()
returns trigger language plpgsql set search_path = public as $$
begin
  if auth.uid() is null or new.user_id = auth.uid() then
    return new;
  end if;
  if tg_op = 'UPDATE' and new.user_id is not distinct from old.user_id then
    new.rating := old.rating;
  else
    new.rating := null;
  end if;
  return new;
end;
$$;
drop trigger if exists play_players_keep_own_ratings on public.play_players;
create trigger play_players_keep_own_ratings
  before insert or update on public.play_players
  for each row execute function public.keep_own_ratings();

commit;
