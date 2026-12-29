-- Feedback, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists feedback;
grant usage on schema feedback to anon, authenticated, service_role;

-- One board for each person who asks for ideas. Its slug is the public link, and can't be guessed.
create table feedback.boards (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  slug text not null unique default left(replace(gen_random_uuid()::text, '-', ''), 12),
  created_at timestamptz not null default now()
);

create table feedback.requests (
  id uuid primary key,
  board_id uuid not null references feedback.boards (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  category text not null check (category in ('ui', 'ux', 'enhancement', 'bug', 'feature')),
  status text not null default 'suggestion' check (status in ('suggestion', 'planned', 'in-progress', 'live')),
  detail text not null check (char_length(detail) between 1 and 500),
  -- Votes that came with sample feedback, from nobody in particular.
  extra_votes integer not null default 0 check (extra_votes between 0 and 100000),
  created_at timestamptz not null default clock_timestamp()
);
create table feedback.votes (
  request_id uuid not null references feedback.requests (id) on delete cascade,
  person_id uuid not null references auth.users (id) on delete cascade,
  primary key (request_id, person_id)
);
-- A reply belongs to the comment that opened the thread, and says who it answers.
create table feedback.comments (
  id uuid primary key,
  request_id uuid not null references feedback.requests (id) on delete cascade,
  parent_id uuid references feedback.comments (id) on delete cascade,
  author_id uuid references auth.users (id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  username text not null check (char_length(username) between 1 and 40),
  avatar text check (avatar ~ '^[a-z]{1,20}$'),
  replying_to text check (char_length(replying_to) between 1 and 40),
  body text not null check (char_length(body) between 1 and 250),
  created_at timestamptz not null default clock_timestamp()
);
create index requests_board_id_idx on feedback.requests (board_id);
create index requests_author_id_idx on feedback.requests (author_id, created_at);
create index votes_person_id_idx on feedback.votes (person_id);
create index comments_request_id_idx on feedback.comments (request_id, created_at);
create index comments_parent_id_idx on feedback.comments (parent_id);
create index comments_author_id_idx on feedback.comments (author_id, created_at);

-- Nobody reaches the tables: the functions below say what may be seen and done.
alter table feedback.boards enable row level security;
alter table feedback.requests enable row level security;
alter table feedback.votes enable row level security;
alter table feedback.comments enable row level security;

-- A whole board as the app shows it. Who wrote what is told only as "yours or not".
create function feedback.board_json(wanted uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'name', b.name,
    'slug', b.slug,
    'isOwner', b.owner_id is not distinct from auth.uid(),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'title', r.title, 'category', r.category, 'status', r.status, 'detail', r.detail,
        'votes', r.extra_votes + (select count(*) from feedback.votes v where v.request_id = r.id),
        'isVoted', exists (select 1 from feedback.votes v where v.request_id = r.id and v.person_id = auth.uid()),
        'isMine', coalesce(r.author_id = auth.uid(), false),
        'comments', coalesce((
          select jsonb_agg(jsonb_build_object(
            'id', c.id, 'parentId', c.parent_id, 'name', c.name, 'username', c.username, 'avatar', c.avatar,
            'replyingTo', c.replying_to, 'body', c.body, 'isMine', coalesce(c.author_id = auth.uid(), false)
          ) order by c.created_at)
          from feedback.comments c where c.request_id = r.id
        ), '[]')
      ) order by r.created_at)
      from feedback.requests r where r.board_id = b.id
    ), '[]')
  )
  from feedback.boards b where b.id = wanted;
$$;

-- Anyone with the link can read a board.
create function feedback.get_board(slug text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select feedback.board_json(b.id) from feedback.boards b where b.slug = get_board.slug;
$$;

create function feedback.my_name() returns text
language sql stable set search_path = '' as $$
  select coalesce(nullif(left(trim(u.raw_user_meta_data ->> 'display_name'), 80), ''), 'Member') from auth.users u where u.id = auth.uid();
$$;
-- From the name, never from the email: comments are public.
create function feedback.username_of(name text) returns text
language sql immutable set search_path = '' as $$
  select coalesce(nullif(left(lower(regexp_replace(name, '[^[:alnum:]]+', '', 'g')), 20), ''), 'member');
$$;

-- Everything a person writes waits its turn, so limits can't be raced past.
create function feedback.take_turn() returns uuid
language plpgsql set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unknown' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended('feedback' || auth.uid()::text, 0));
  return auth.uid();
end;
$$;

-- The person's own board, made the first time they come.
create function feedback.open_board() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
begin
  insert into feedback.boards (owner_id, name) values (me, left(feedback.my_name(), 40)) on conflict (owner_id) do nothing;
  return feedback.board_json((select b.id from feedback.boards b where b.owner_id = me));
end;
$$;

create function feedback.rename_board(name text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
begin
  update feedback.boards b set name = trim(rename_board.name) where b.owner_id = me;
end;
$$;

-- New feedback starts as a suggestion. Only the board's owner moves it on; its author may still change the words.
create function feedback.save_request(slug text, request_id uuid, title text, category text, status text, detail text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
  board feedback.boards;
  old feedback.requests;
begin
  select * into board from feedback.boards b where b.slug = save_request.slug;
  if board.id is null then raise exception 'unknown' using errcode = '42501'; end if;
  select * into old from feedback.requests r where r.id = save_request.request_id;
  if old.id is null then
    if (select count(*) from feedback.requests r where r.board_id = board.id) >= 500
      or (board.owner_id <> me and (select count(*) from feedback.requests r where r.author_id = me and r.created_at > now() - interval '1 hour') >= 15)
    then raise exception 'too_many' using errcode = 'P0001'; end if;
    insert into feedback.requests (id, board_id, author_id, title, category, detail)
    values (save_request.request_id, board.id, me, trim(save_request.title), save_request.category, trim(save_request.detail));
  else
    if old.board_id <> board.id or (board.owner_id <> me and old.author_id is distinct from me) then
      raise exception 'unknown' using errcode = '42501';
    end if;
    update feedback.requests r set
      title = trim(save_request.title), category = save_request.category, detail = trim(save_request.detail),
      status = case when board.owner_id = me then save_request.status else r.status end
    where r.id = old.id;
  end if;
end;
$$;

create function feedback.delete_request(request_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
begin
  delete from feedback.requests r using feedback.boards b
  where r.id = delete_request.request_id and b.id = r.board_id and (b.owner_id = me or r.author_id = me);
end;
$$;

create function feedback.vote(request_id uuid, is_voted boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
begin
  if vote.is_voted then
    insert into feedback.votes (request_id, person_id) values (vote.request_id, me) on conflict do nothing;
  else
    delete from feedback.votes v where v.request_id = vote.request_id and v.person_id = me;
  end if;
end;
$$;

-- `answers` is the comment replied to, if it is a reply.
create function feedback.add_comment(comment_id uuid, request_id uuid, answers uuid, body text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
  target feedback.comments;
begin
  if (select count(*) from feedback.comments c where c.request_id = add_comment.request_id) >= 300
    or (select count(*) from feedback.comments c where c.author_id = me and c.created_at > now() - interval '1 hour') >= 60
  then raise exception 'too_many' using errcode = 'P0001'; end if;
  if answers is not null then
    select * into target from feedback.comments c where c.id = answers and c.request_id = add_comment.request_id;
    if target.id is null then raise exception 'unknown' using errcode = '42501'; end if;
  end if;
  insert into feedback.comments (id, request_id, parent_id, author_id, name, username, replying_to, body)
  values (
    comment_id, add_comment.request_id, coalesce(target.parent_id, target.id), me,
    feedback.my_name(), feedback.username_of(feedback.my_name()), target.username, trim(add_comment.body)
  );
end;
$$;

create function feedback.delete_comment(comment_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
begin
  delete from feedback.comments c using feedback.requests r, feedback.boards b
  where c.id = delete_comment.comment_id and r.id = c.request_id and b.id = r.board_id and (b.owner_id = me or c.author_id = me);
end;
$$;

-- Puts feedback into the person's own board while it is still empty: the samples, or what they did in the demo.
create function feedback.fill_board(items jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := feedback.take_turn();
  board uuid;
  item jsonb;
  comment jsonb;
  request uuid;
  made uuid;
  ids jsonb;
begin
  select b.id into board from feedback.boards b where b.owner_id = me;
  if board is null or exists (select 1 from feedback.requests r where r.board_id = board) then
    raise exception 'not_empty' using errcode = 'P0001';
  end if;
  if jsonb_typeof(items) is distinct from 'array' or jsonb_array_length(items) > 60 or pg_column_size(items) > 200000 then
    raise exception 'invalid' using errcode = '22023';
  end if;
  for item in select * from jsonb_array_elements(items) loop
    request := gen_random_uuid();
    insert into feedback.requests (id, board_id, author_id, title, category, status, detail, extra_votes)
    values (
      request, board, me, item ->> 'title', item ->> 'category', item ->> 'status', item ->> 'detail',
      greatest((item ->> 'votes')::integer - case when (item ->> 'isVoted')::boolean then 1 else 0 end, 0)
    );
    if (item ->> 'isVoted')::boolean then insert into feedback.votes values (request, me); end if;
    ids := '{}';
    for comment in select * from jsonb_array_elements(item -> 'comments') loop
      made := gen_random_uuid();
      ids := ids || jsonb_build_object(comment ->> 'id', made);
      insert into feedback.comments (id, request_id, parent_id, author_id, name, username, avatar, replying_to, body)
      values (
        made, request, (ids ->> (comment ->> 'parentId'))::uuid, case when (comment ->> 'isMine')::boolean then me end,
        comment ->> 'name', comment ->> 'username', comment ->> 'avatar', comment ->> 'replyingTo', comment ->> 'body'
      );
    end loop;
  end loop;
end;
$$;

revoke execute on all functions in schema feedback from public;
grant execute on function feedback.get_board to anon, authenticated;
grant execute on function feedback.open_board, feedback.rename_board, feedback.save_request, feedback.delete_request, feedback.vote,
  feedback.add_comment, feedback.delete_comment, feedback.fill_board to authenticated;
