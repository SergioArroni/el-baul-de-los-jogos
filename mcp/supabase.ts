// The production BaulData port: reads Supabase *as the caller* (their token goes in
// every request), so RLS returns exactly what they may see — the same as in the app.
import { createClient } from '@supabase/supabase-js';
import { poolGames, type FriendList } from '../src/domain/lists';
import { normalizeGamePlace, type StoredGame } from '../src/domain/seed';
import type { Friend, Group, Play } from '../src/domain/types';
import { BaulError, type Account, type BaulData } from './server';

// Public values (the same ones the web app ships); env vars can override them.
const DEFAULT_URL = 'https://ibllpkczcsjxqzszwiby.supabase.co';
const DEFAULT_KEY = 'sb_publishable_Q1uBq8AgBRhSLRfYIqW7lA_zhwj6KeR';

type Env = Record<string, string | undefined>;
/** Supabase Auth's OAuth 2.1 server, which issues the tokens MCP clients bring. */
export const authorizationServer = (env: Env = process.env): string => (env.SUPABASE_URL ?? DEFAULT_URL) + '/auth/v1';

// Tokens already checked, so each MCP request doesn't ask Supabase again (5 minutes).
const verified = new Map<string, number>();
/** True when Supabase accepts the token as a signed-in user. */
export async function verifyToken(token: string, env: Env = process.env): Promise<boolean> {
  if ((verified.get(token) ?? 0) > Date.now()) return true;
  const client = createClient(env.SUPABASE_URL ?? DEFAULT_URL, env.SUPABASE_PUBLISHABLE_KEY ?? DEFAULT_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) return false;
  if (verified.size > 1000) verified.clear();
  verified.set(token, Date.now() + 5 * 60_000);
  return true;
}

/** Stored games may miss fields (old saves, hand-made rows); give the domain logic complete objects. */
const completeGame = (data: Partial<StoredGame>) => normalizeGamePlace({
  id: data.id ?? '', name: data.name ?? '', players: data.players ?? '', types: Array.isArray(data.types) ? data.types : [],
  weight: data.weight ?? null, duration: data.duration ?? null, location: data.location, locations: data.locations, notes: data.notes ?? '',
});

const SESSION_EXPIRED = 'Tu sesión de El Baúl no es válida o ha caducado. Vuelve a conectar la cuenta.';

export function supabaseData(token: string, env: Record<string, string | undefined> = process.env): BaulData {
  const db = createClient(env.SUPABASE_URL ?? DEFAULT_URL, env.SUPABASE_PUBLISHABLE_KEY ?? DEFAULT_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const fail = (error: { message?: string; status?: number; code?: string }): never => {
    if (error.status === 401 || error.code === 'PGRST301' || /jwt/i.test(error.message ?? '')) throw new BaulError(SESSION_EXPIRED);
    throw new BaulError('No se pudo leer El Baúl ahora mismo. Inténtalo de nuevo en un momento.');
  };

  /** Lists of the friends who share with this account: they added each other and neither hides the collection. */
  async function friendLists(me: string, friends: Friend[]): Promise<FriendList[]> {
    const linked = friends.filter(friend => friend.userId);
    if (!linked.length) return [];
    const ids = linked.map(friend => friend.userId!);
    const [links, hidden, mine] = await Promise.all([
      db.from('friend_links').select('owner_id').eq('friend_id', me).in('owner_id', ids),
      db.from('profiles').select('user_id').in('user_id', ids).eq('collection_visibility', 'private'),
      db.from('profiles').select('collection_visibility').eq('user_id', me).maybeSingle(),
    ]);
    if (links.error || mine.data?.collection_visibility === 'private') return [];
    const mutual = links.data.map(row => row.owner_id as string).filter(id => !hidden.data?.some(row => row.user_id === id));
    if (!mutual.length) return [];
    const games = await db.from('games').select('user_id,data').in('user_id', mutual);
    if (games.error) return [];
    return linked.filter(friend => mutual.includes(friend.userId!)).map(friend => ({
      userId: friend.userId!, name: friend.name,
      games: games.data.filter(row => row.user_id === friend.userId).map(row => completeGame(row.data)),
    }));
  }

  // Each request builds a fresh port, so caching inside it only lasts one tool call.
  let account: Promise<Account> | undefined;
  return {
    account: () => (account ??= (async () => {
      const { data, error } = await db.auth.getUser(token);
      if (error || !data.user) throw new BaulError(SESSION_EXPIRED);
      const profile = await db.from('profiles').select('nickname').eq('user_id', data.user.id).maybeSingle();
      return { id: data.user.id, email: data.user.email ?? '', nickname: profile.data?.nickname ?? '(sin apodo)' };
    })()),

    async collection() {
      const me = await this.account();
      const [games, groups, friends] = await Promise.all([
        // Only their own games: RLS also returns other people's visible collections.
        db.from('games').select('data').eq('user_id', me.id),
        db.from('groups').select('user_id,data'),
        db.from('friends').select('data'),
      ]);
      for (const result of [games, groups, friends]) if (result.error) fail(result.error);
      const own = (games.data ?? []).map(row => completeGame(row.data));
      const list = (friends.data ?? []).map(row => row.data as Friend);
      return {
        games: own,
        pool: poolGames(own, await friendLists(me.id, list).catch(() => [])),
        // RLS also returns groups other people shared with this account; mark them like the app does.
        groups: (groups.data ?? []).map(row => (row.user_id === me.id ? row.data : { ...row.data, _shared: true, _ownerId: row.user_id }) as Group),
        friends: list,
      };
    },

    async plays() {
      const { data, error } = await db.from('plays').select('*,play_players(*)')
        .order('played_on', { ascending: false }).order('created_at', { ascending: false });
      if (error) fail(error);
      return (data ?? []) as Play[];
    },
  };
}
