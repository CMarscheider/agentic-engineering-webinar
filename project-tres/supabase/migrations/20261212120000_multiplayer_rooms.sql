-- tres multiplayer: rooms, seats, private hands and host-authoritative game state.

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{6}$'),
  host_id uuid not null references auth.users (id) on delete cascade,
  status text not null default 'lobby' check (status in ('lobby', 'playing', 'finished')),
  created_at timestamptz not null default now(),
  heartbeat_at timestamptz not null default now(),
  public_state jsonb not null default '{}'::jsonb,
  version bigint not null default 0
);

create table public.players (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 20),
  seat smallint not null check (seat between 0 and 3),
  kind text not null check (kind in ('human', 'bot')),
  hand_count integer not null default 0,
  auto_play boolean not null default false,
  last_seen_at timestamptz not null default now(),
  joined_at timestamptz not null default now(),
  unique (room_id, seat),
  unique (room_id, user_id),
  check ((kind = 'bot' and user_id is null) or (kind = 'human' and user_id is not null))
);

create table public.hands (
  player_id uuid primary key references public.players (id) on delete cascade,
  room_id uuid not null references public.rooms (id) on delete cascade,
  cards jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.host_states (
  room_id uuid primary key references public.rooms (id) on delete cascade,
  state jsonb not null,
  updated_at timestamptz not null default now()
);

create table public.moves (
  id bigserial primary key,
  room_id uuid not null references public.rooms (id) on delete cascade,
  player_id uuid not null references public.players (id) on delete cascade,
  kind text not null check (kind in ('play', 'draw', 'take-penalty', 'end-turn', 'call-tres')),
  card_id text,
  color text check (color in ('red', 'yellow', 'green', 'blue')),
  created_at timestamptz not null default now()
);

create index moves_room_id_idx on public.moves (room_id, id);
create index players_room_id_idx on public.players (room_id);

-- Security-definer helpers keep RLS policies free of recursive lookups.
create or replace function public.current_player_id(p_room uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select id from players where room_id = p_room and user_id = auth.uid() limit 1;
$$;

create or replace function public.is_room_member(p_room uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from players where room_id = p_room and user_id = auth.uid());
$$;

create or replace function public.is_room_host(p_room uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from rooms where id = p_room and host_id = auth.uid());
$$;

create or replace function public.owns_player(p_player uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from players where id = p_player and user_id = auth.uid());
$$;

alter table public.rooms enable row level security;
alter table public.players enable row level security;
alter table public.hands enable row level security;
alter table public.host_states enable row level security;
alter table public.moves enable row level security;

create policy rooms_select_member on public.rooms
  for select to authenticated using (public.is_room_member(id));
create policy rooms_update_host on public.rooms
  for update to authenticated using (host_id = auth.uid()) with check (host_id = auth.uid());

create policy players_select_member on public.players
  for select to authenticated using (public.is_room_member(room_id));
create policy players_update_host on public.players
  for update to authenticated using (public.is_room_host(room_id)) with check (public.is_room_host(room_id));
create policy players_delete_host on public.players
  for delete to authenticated using (public.is_room_host(room_id));

create policy hands_select_owner_or_host on public.hands
  for select to authenticated
  using (public.owns_player(player_id) or public.is_room_host(room_id));
create policy hands_insert_host on public.hands
  for insert to authenticated with check (public.is_room_host(room_id));
create policy hands_update_host on public.hands
  for update to authenticated using (public.is_room_host(room_id)) with check (public.is_room_host(room_id));
create policy hands_delete_host on public.hands
  for delete to authenticated using (public.is_room_host(room_id));

create policy host_states_select_host on public.host_states
  for select to authenticated using (public.is_room_host(room_id));
create policy host_states_insert_host on public.host_states
  for insert to authenticated with check (public.is_room_host(room_id));
create policy host_states_update_host on public.host_states
  for update to authenticated using (public.is_room_host(room_id)) with check (public.is_room_host(room_id));

create policy moves_select_host on public.moves
  for select to authenticated using (public.is_room_host(room_id));
create policy moves_delete_host on public.moves
  for delete to authenticated using (public.is_room_host(room_id));

-- Create a room and take seat 0.
create or replace function public.create_room(p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_room uuid;
  v_player uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if char_length(coalesce(trim(p_name), '')) not between 1 and 20 then raise exception 'INVALID_NAME'; end if;

  loop
    v_code := lpad((floor(random() * 1000000))::int::text, 6, '0');
    exit when not exists (select 1 from rooms where code = v_code);
  end loop;

  insert into rooms (code, host_id) values (v_code, auth.uid()) returning id into v_room;
  insert into players (room_id, user_id, name, seat, kind)
    values (v_room, auth.uid(), trim(p_name), 0, 'human')
    returning id into v_player;

  return jsonb_build_object('room_id', v_room, 'code', v_code, 'player_id', v_player, 'seat', 0);
end;
$$;

-- Join a lobby by code. Rejoining an existing seat is idempotent.
create or replace function public.join_room(p_code text, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_room rooms%rowtype;
  v_player players%rowtype;
  v_seat smallint;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;
  if char_length(coalesce(trim(p_name), '')) not between 1 and 20 then raise exception 'INVALID_NAME'; end if;

  select * into v_room from rooms where code = trim(p_code);
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  select * into v_player from players where room_id = v_room.id and user_id = auth.uid();
  if found then
    return jsonb_build_object(
      'room_id', v_room.id, 'code', v_room.code, 'player_id', v_player.id,
      'seat', v_player.seat, 'status', v_room.status, 'host_id', v_room.host_id
    );
  end if;

  if v_room.status <> 'lobby' then raise exception 'GAME_STARTED'; end if;

  select s into v_seat
  from generate_series(0, 3) as s
  where not exists (select 1 from players p where p.room_id = v_room.id and p.seat = s)
  order by s limit 1;
  if v_seat is null then raise exception 'ROOM_FULL'; end if;

  insert into players (room_id, user_id, name, seat, kind)
    values (v_room.id, auth.uid(), trim(p_name), v_seat, 'human')
    returning * into v_player;

  update rooms set version = version + 1 where id = v_room.id;

  return jsonb_build_object(
    'room_id', v_room.id, 'code', v_room.code, 'player_id', v_player.id,
    'seat', v_player.seat, 'status', v_room.status, 'host_id', v_room.host_id
  );
end;
$$;

-- Resume after a reload using the stored room code and the browser session.
create or replace function public.resume_room(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_room rooms%rowtype;
  v_player players%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;

  select r.* into v_room
  from rooms r
  join players p on p.room_id = r.id
  where r.code = trim(p_code) and p.user_id = auth.uid();
  if not found then raise exception 'NOT_MEMBER'; end if;

  select * into v_player from players where room_id = v_room.id and user_id = auth.uid();

  update players set last_seen_at = now() where id = v_player.id;

  return jsonb_build_object(
    'room_id', v_room.id, 'code', v_room.code, 'player_id', v_player.id,
    'seat', v_player.seat, 'status', v_room.status, 'host_id', v_room.host_id,
    'auto_play', v_player.auto_play
  );
end;
$$;

create or replace function public.add_bot(p_room uuid, p_name text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_status text;
  v_seat smallint;
  v_player uuid;
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  select status into v_status from rooms where id = p_room;
  if v_status <> 'lobby' then raise exception 'GAME_STARTED'; end if;
  if char_length(coalesce(trim(p_name), '')) not between 1 and 20 then raise exception 'INVALID_NAME'; end if;

  select s into v_seat
  from generate_series(0, 3) as s
  where not exists (select 1 from players p where p.room_id = p_room and p.seat = s)
  order by s limit 1;
  if v_seat is null then raise exception 'ROOM_FULL'; end if;

  insert into players (room_id, user_id, name, seat, kind)
    values (p_room, null, trim(p_name), v_seat, 'bot')
    returning id into v_player;

  update rooms set version = version + 1 where id = p_room;
  return jsonb_build_object('player_id', v_player, 'seat', v_seat);
end;
$$;

create or replace function public.remove_player(p_room uuid, p_player uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_status text;
  v_host uuid;
  v_user uuid;
  v_exists boolean;
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  select status, host_id into v_status, v_host from rooms where id = p_room;
  if v_status <> 'lobby' then raise exception 'GAME_STARTED'; end if;

  select true, user_id into v_exists, v_user from players where id = p_player and room_id = p_room;
  if v_exists is null then raise exception 'NOT_FOUND'; end if;
  if v_user = v_host then raise exception 'CANNOT_REMOVE_HOST'; end if;

  delete from players where id = p_player and room_id = p_room;
  update rooms set version = version + 1 where id = p_room;
end;
$$;

-- Host writes the authoritative state. Used for the first deal and every turn.
create or replace function public.commit_game(
  p_room uuid,
  p_host_state jsonb,
  p_public_state jsonb,
  p_hands jsonb
) returns void language plpgsql security definer set search_path = public as $$
declare
  v_status text;
  v_next_status text;
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  select status into v_status from rooms where id = p_room for update;

  if (select count(*) from players where room_id = p_room) < 2 then raise exception 'NEED_PLAYERS'; end if;
  if not exists (select 1 from players where room_id = p_room and user_id = auth.uid()) then
    raise exception 'NOT_MEMBER';
  end if;

  v_next_status := case when p_public_state->>'status' = 'finished' then 'finished' else 'playing' end;

  update rooms
  set public_state = p_public_state,
      status = v_next_status,
      heartbeat_at = now(),
      version = version + 1
  where id = p_room;

  insert into host_states (room_id, state) values (p_room, p_host_state)
  on conflict (room_id) do update set state = excluded.state, updated_at = now();

  delete from hands where room_id = p_room and player_id not in (
    select (entry->>'player_id')::uuid from jsonb_array_elements(p_hands) as entry
  );
  insert into hands (player_id, room_id, cards)
  select (entry->>'player_id')::uuid, p_room, coalesce(entry->'cards', '[]'::jsonb)
  from jsonb_array_elements(p_hands) as entry
  on conflict (player_id) do update
    set cards = excluded.cards, room_id = excluded.room_id, updated_at = now();

  update players p
  set hand_count = coalesce((
    select jsonb_array_length(coalesce(entry->'cards', '[]'::jsonb))
    from jsonb_array_elements(p_hands) as entry
    where (entry->>'player_id')::uuid = p.id
  ), 0)
  where p.room_id = p_room;

  -- A new round starts from a clean move queue.
  if v_status <> 'playing' then delete from moves where room_id = p_room; end if;
end;
$$;

create or replace function public.host_heartbeat(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  update rooms set heartbeat_at = now() where id = p_room;
end;
$$;

create or replace function public.player_heartbeat(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_player uuid;
begin
  v_player := public.current_player_id(p_room);
  if v_player is null then raise exception 'NOT_MEMBER'; end if;
  update players set last_seen_at = now() where id = v_player;
end;
$$;

create or replace function public.set_auto_play(p_room uuid, p_player uuid, p_auto boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  update players
  set auto_play = p_auto, last_seen_at = now()
  where id = p_player and room_id = p_room and kind = 'human';
  if not found then raise exception 'NOT_FOUND'; end if;
end;
$$;

-- A guest asks the host to apply a move.
create or replace function public.submit_move(
  p_room uuid,
  p_kind text,
  p_card_id text default null,
  p_color text default null
) returns void language plpgsql security definer set search_path = public as $$
declare
  v_player uuid;
  v_status text;
begin
  v_player := public.current_player_id(p_room);
  if v_player is null then raise exception 'NOT_MEMBER'; end if;
  select status into v_status from rooms where id = p_room;
  if v_status <> 'playing' then raise exception 'NOT_PLAYING'; end if;

  insert into moves (room_id, player_id, kind, card_id, color)
  values (p_room, v_player, p_kind, p_card_id, p_color);
end;
$$;

-- After three seconds without a host heartbeat any member may take over.
create or replace function public.claim_host(p_room uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_room rooms%rowtype;
  v_player uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED'; end if;

  select * into v_room from rooms where id = p_room for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;

  v_player := public.current_player_id(p_room);
  if v_player is null then raise exception 'NOT_MEMBER'; end if;

  if v_room.host_id = auth.uid() then return auth.uid(); end if;
  if v_room.status = 'finished' then return v_room.host_id; end if;
  if v_room.heartbeat_at > now() - interval '3 seconds' then return v_room.host_id; end if;

  update rooms
  set host_id = auth.uid(), heartbeat_at = now(), version = version + 1
  where id = p_room;

  update players set last_seen_at = now() where id = v_player;
  return auth.uid();
end;
$$;

create or replace function public.end_room(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_room_host(p_room) then raise exception 'NOT_HOST'; end if;
  delete from rooms where id = p_room;
end;
$$;

create or replace function public.leave_room(p_room uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_status text;
  v_player uuid;
begin
  select status into v_status from rooms where id = p_room;
  if v_status <> 'lobby' then raise exception 'GAME_STARTED'; end if;
  v_player := public.current_player_id(p_room);
  if v_player is null then return; end if;
  if public.is_room_host(p_room) then raise exception 'HOST_MUST_END'; end if;
  delete from players where id = v_player;
  update rooms set version = version + 1 where id = p_room;
end;
$$;

-- Only signed-in (including anonymous) users may call these functions.
revoke execute on function public.current_player_id(uuid) from public, anon;
revoke execute on function public.is_room_member(uuid) from public, anon;
revoke execute on function public.is_room_host(uuid) from public, anon;
revoke execute on function public.owns_player(uuid) from public, anon;
revoke execute on function public.create_room(text) from public, anon;
revoke execute on function public.join_room(text, text) from public, anon;
revoke execute on function public.resume_room(text) from public, anon;
revoke execute on function public.add_bot(uuid, text) from public, anon;
revoke execute on function public.remove_player(uuid, uuid) from public, anon;
revoke execute on function public.commit_game(uuid, jsonb, jsonb, jsonb) from public, anon;
revoke execute on function public.host_heartbeat(uuid) from public, anon;
revoke execute on function public.player_heartbeat(uuid) from public, anon;
revoke execute on function public.set_auto_play(uuid, uuid, boolean) from public, anon;
revoke execute on function public.submit_move(uuid, text, text, text) from public, anon;
revoke execute on function public.claim_host(uuid) from public, anon;
revoke execute on function public.end_room(uuid) from public, anon;
revoke execute on function public.leave_room(uuid) from public, anon;

grant execute on function public.current_player_id(uuid) to authenticated;
grant execute on function public.is_room_member(uuid) to authenticated;
grant execute on function public.is_room_host(uuid) to authenticated;
grant execute on function public.owns_player(uuid) to authenticated;
grant execute on function public.create_room(text) to authenticated;
grant execute on function public.join_room(text, text) to authenticated;
grant execute on function public.resume_room(text) to authenticated;
grant execute on function public.add_bot(uuid, text) to authenticated;
grant execute on function public.remove_player(uuid, uuid) to authenticated;
grant execute on function public.commit_game(uuid, jsonb, jsonb, jsonb) to authenticated;
grant execute on function public.host_heartbeat(uuid) to authenticated;
grant execute on function public.player_heartbeat(uuid) to authenticated;
grant execute on function public.set_auto_play(uuid, uuid, boolean) to authenticated;
grant execute on function public.submit_move(uuid, text, text, text) to authenticated;
grant execute on function public.claim_host(uuid) to authenticated;
grant execute on function public.end_room(uuid) to authenticated;
grant execute on function public.leave_room(uuid) to authenticated;

alter publication supabase_realtime add table public.rooms, public.players, public.hands, public.moves;
