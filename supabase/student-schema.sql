-- =====================================================================
--  STUDENT Supabase project  —  Classroom Apps (anonymous, no PII)
-- =====================================================================
--  Run this ONCE in your STUDENT Supabase project:
--    Supabase dashboard → SQL Editor → New query → paste → Run
--
--  This project must stay completely separate from your personal project.
--
--  PRIVACY DESIGN
--  --------------
--  * Students never sign in and are never asked for a name.
--  * Students join with a class code and get a random nickname
--    ("Brave Otter") chosen by the database, not typed by them.
--  * Students CANNOT read or write any table directly. They can only call
--    four functions (join, check status, submit, view approved answers).
--  * Every submission is screened: emails, phone numbers, links, social
--    handles, street addresses and blocked words are rejected.
--  * Answers are hidden from other students until you approve them.
--  * Every class session expires (max 30 days) and is then deleted
--    automatically, along with every nickname and answer in it.
--  * No IP address, device info, or browser info is stored by these tables.
--
--  YOU (the teacher) sign in with your own account to create sessions,
--  review answers, and approve or hide them.
-- =====================================================================

-- (gen_random_uuid is built into PostgreSQL; no extension needed.)


-- ---------------------------------------------------------------------
-- 1. Teacher accounts (only you)
-- ---------------------------------------------------------------------
create table if not exists public.teacher_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.teacher_accounts enable row level security;
revoke all on public.teacher_accounts from anon, authenticated;

create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.teacher_accounts where user_id = auth.uid());
$$;
revoke all on function public.is_teacher() from public, anon;
grant execute on function public.is_teacher() to authenticated;


-- ---------------------------------------------------------------------
-- 2. Tables
-- ---------------------------------------------------------------------

-- A class session = one activity run with one class (e.g. "Period 3 – Causes of WWI").
create table if not exists public.class_sessions (
  id          uuid primary key default gen_random_uuid(),
  join_code   text not null unique check (join_code ~ '^[A-Z2-9]{6}$'),
  app_slug    text not null check (app_slug ~ '^[a-z0-9-]{1,40}$'),
  label       text not null default '' check (char_length(label) <= 80),
  is_open     boolean not null default true,
  max_participants int not null default 200 check (max_participants between 1 and 500),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days',
  constraint session_max_30_days check (expires_at <= created_at + interval '30 days')
);

-- A participant = one anonymous browser tab. The id is a random secret
-- token the student's browser keeps; it is not linked to any person.
create table if not exists public.participants (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references public.class_sessions (id) on delete cascade,
  nickname    text not null,
  created_at  timestamptz not null default now(),
  unique (session_id, nickname)
);
create index if not exists participants_session_idx on public.participants (session_id);

-- A response = one answer to one prompt in an activity.
create table if not exists public.responses (
  id             bigint generated always as identity primary key,
  session_id     uuid not null references public.class_sessions (id) on delete cascade,
  participant_id uuid not null references public.participants (id) on delete cascade,
  prompt_key     text not null check (prompt_key ~ '^[a-z0-9_-]{1,40}$'),
  payload        jsonb not null,
  status         text not null default 'pending'
                 check (status in ('pending', 'approved', 'hidden')),
  created_at     timestamptz not null default now(),
  constraint payload_size check (pg_column_size(payload) <= 4000)
);
create index if not exists responses_session_idx on public.responses (session_id, prompt_key, status);
create index if not exists responses_participant_idx on public.responses (participant_id);

-- Words that are never allowed in student answers. Add your own (see bottom).
create table if not exists public.blocked_terms (
  term text primary key check (term = lower(term) and char_length(term) between 2 and 40)
);


-- ---------------------------------------------------------------------
-- 3. Row Level Security
--    anon (students)    → NO direct table access at all
--    teacher            → full access through the dashboard / your tools
-- ---------------------------------------------------------------------
alter table public.class_sessions enable row level security;
alter table public.participants   enable row level security;
alter table public.responses      enable row level security;
alter table public.blocked_terms  enable row level security;

revoke all on public.class_sessions, public.participants,
              public.responses, public.blocked_terms from anon;

grant select, insert, update, delete on public.class_sessions to authenticated;
grant select, delete                 on public.participants   to authenticated;
grant select, update, delete         on public.responses      to authenticated;
grant select, insert, delete         on public.blocked_terms  to authenticated;

drop policy if exists "teacher manages sessions"  on public.class_sessions;
drop policy if exists "teacher manages participants" on public.participants;
drop policy if exists "teacher manages responses" on public.responses;
drop policy if exists "teacher manages blocked terms" on public.blocked_terms;

create policy "teacher manages sessions" on public.class_sessions
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "teacher manages participants" on public.participants
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "teacher manages responses" on public.responses
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());
create policy "teacher manages blocked terms" on public.blocked_terms
  for all to authenticated using (public.is_teacher()) with check (public.is_teacher());

-- Future tables you create will NOT be readable by students by default.
alter default privileges in schema public revoke all on tables    from anon;
alter default privileges in schema public revoke all on functions from anon, public;


-- ---------------------------------------------------------------------
-- 4. Content screening (blocks personal info and inappropriate words)
-- ---------------------------------------------------------------------
create or replace function public.screen_text(p_text text)
returns text            -- null = OK, otherwise the reason it was blocked
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  t text := lower(coalesce(p_text, ''));
  bad text;
begin
  if t ~ '[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}' then
    return 'email addresses';
  end if;
  if t ~ '(\+?\d[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}' then
    return 'phone numbers';
  end if;
  if t ~ '(https?://|www\.|\m[a-z0-9-]+\.(com|net|org|edu|gov|io|gg|tv|ly|app|xyz)\M)' then
    return 'links or websites';
  end if;
  if t ~ '(^|\s)@[a-z0-9_.]{2,}' then
    return 'social media handles';
  end if;
  if t ~ '\m\d{1,6}\s+([a-z]+\s+){1,3}(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|boulevard|ct|court|way|pl|place|cir|circle)\M' then
    return 'street addresses';
  end if;
  if t ~ '\m\d{3}-\d{2}-\d{4}\M' then
    return 'ID numbers';
  end if;

  -- Blocked words: whole words only (so "Dickens" or "class" are fine),
  -- also checked with common symbol swaps like sh1t or $hit.
  select b.term into bad
  from public.blocked_terms b
  where t ~ ('\m' || b.term || '\M')
     or translate(t, '013457@$!', 'oieastasi') ~ ('\m' || b.term || '\M')
  limit 1;
  if bad is not null then
    return 'inappropriate language';
  end if;

  return null;
end;
$$;
revoke all on function public.screen_text(text) from public, anon;
grant execute on function public.screen_text(text) to authenticated;


-- ---------------------------------------------------------------------
-- 5. STUDENT functions (the ONLY things a student's browser can do)
-- ---------------------------------------------------------------------

-- 5a. Join a class session with a code. Returns a secret token + nickname.
create or replace function public.join_session(p_code text)
returns table (participant_token uuid, nickname text, app_slug text, session_label text)
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  s public.class_sessions;
  adjectives text[] := array['Brave','Calm','Clever','Curious','Bold','Bright','Swift','Steady',
    'Wise','Witty','Gentle','Keen','Lively','Lucky','Mighty','Noble','Quick','Quiet',
    'Sharp','Sunny','Daring','Eager','Fair','Jolly','Kind','Loyal','Merry','Proud',
    'Royal','Smart','Spry','Stellar','Thoughtful','Vivid','Zesty','Cosmic','Golden','Silver'];
  animals text[] := array['Otter','Falcon','Panda','Tiger','Eagle','Fox','Owl','Dolphin',
    'Badger','Bison','Heron','Koala','Lynx','Moose','Orca','Puffin','Raven','Seal',
    'Turtle','Walrus','Wolf','Yak','Zebra','Beaver','Cheetah','Crane','Gecko','Hawk',
    'Ibex','Jaguar','Lemur','Llama','Marten','Newt','Osprey','Pelican','Quail','Sparrow'];
  nick text;
  tries int := 0;
  new_id uuid;
begin
  select * into s from public.class_sessions cs
  where cs.join_code = upper(trim(p_code));

  if s.id is null or not s.is_open or s.expires_at < now() then
    raise exception 'That class code is not active. Check the code with your teacher.'
      using errcode = 'P0001';
  end if;

  if (select count(*) from public.participants p where p.session_id = s.id) >= s.max_participants then
    raise exception 'This session is full.' using errcode = 'P0001';
  end if;

  loop
    tries := tries + 1;
    nick := adjectives[1 + floor(random() * array_length(adjectives, 1))::int] || ' ' ||
            animals[1 + floor(random() * array_length(animals, 1))::int];
    if tries > 20 then
      nick := nick || ' ' || (10 + floor(random() * 90))::int;
    end if;
    begin
      insert into public.participants (session_id, nickname)
      values (s.id, nick)
      returning id into new_id;
      exit;
    exception when unique_violation then
      if tries > 40 then raise; end if;
    end;
  end loop;

  return query select new_id, nick, s.app_slug, s.label;
end;
$$;

-- 5b. Check a saved token is still valid (e.g. after a page refresh).
create or replace function public.session_status(p_token uuid)
returns table (nickname text, app_slug text, session_label text, is_open boolean)
language sql
stable
security definer
set search_path = public
as $$
  select p.nickname, s.app_slug, s.label, (s.is_open and s.expires_at > now())
  from public.participants p
  join public.class_sessions s on s.id = p.session_id
  where p.id = p_token and s.expires_at > now();
$$;

-- 5c. Submit an answer. Screened before it is saved; hidden until approved.
create or replace function public.submit_response(p_token uuid, p_prompt_key text, p_payload jsonb)
returns bigint
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  p public.participants;
  s public.class_sessions;
  all_text text;
  reason text;
  new_id bigint;
begin
  select * into p from public.participants where id = p_token;
  if p.id is null then
    raise exception 'Your session has ended. Rejoin with the class code.' using errcode = 'P0001';
  end if;

  select * into s from public.class_sessions where id = p.session_id;
  if not s.is_open or s.expires_at < now() then
    raise exception 'This session is closed.' using errcode = 'P0001';
  end if;

  if p_payload is null or pg_column_size(p_payload) > 4000 then
    raise exception 'Your answer is too long.' using errcode = 'P0001';
  end if;

  if (select count(*) from public.responses r where r.participant_id = p.id) >= 100 then
    raise exception 'You have reached the answer limit for this session.' using errcode = 'P0001';
  end if;

  -- Screen every piece of text anywhere inside the answer.
  select string_agg(v #>> '{}', ' ') into all_text
  from jsonb_path_query(p_payload, 'strict $.** ? (@.type() == "string")') as v;

  reason := public.screen_text(all_text);
  if reason is not null then
    raise exception 'Your answer can''t include %. Please revise it and try again.', reason
      using errcode = 'P0001';
  end if;

  insert into public.responses (session_id, participant_id, prompt_key, payload)
  values (s.id, p.id, p_prompt_key, p_payload)
  returning id into new_id;

  return new_id;
end;
$$;

-- 5d. See classmates' answers — only ones the teacher APPROVED.
create or replace function public.approved_responses(p_token uuid, p_prompt_key text)
returns table (nickname text, payload jsonb, created_at timestamptz)
language sql
stable
security definer
set search_path = public
as $$
  select pa.nickname, r.payload, r.created_at
  from public.participants me
  join public.responses r     on r.session_id = me.session_id
  join public.participants pa on pa.id = r.participant_id
  where me.id = p_token
    and r.prompt_key = p_prompt_key
    and r.status = 'approved'
  order by r.created_at;
$$;

revoke all on function public.join_session(text)                     from public;
revoke all on function public.session_status(uuid)                   from public;
revoke all on function public.submit_response(uuid, text, jsonb)     from public;
revoke all on function public.approved_responses(uuid, text)         from public;
grant execute on function public.join_session(text)                  to anon, authenticated;
grant execute on function public.session_status(uuid)                to anon, authenticated;
grant execute on function public.submit_response(uuid, text, jsonb)  to anon, authenticated;
grant execute on function public.approved_responses(uuid, text)      to anon, authenticated;


-- ---------------------------------------------------------------------
-- 6. TEACHER helpers
-- ---------------------------------------------------------------------

-- Create a session and get a 6-character join code (no 0/O/1/I to avoid confusion).
--   select * from public.create_class_session('timeline-sort', 'Period 3 – WWI', 3);
create or replace function public.create_class_session(
  p_app_slug text, p_label text default '', p_days int default 7)
returns table (session_id uuid, join_code text, expires_at timestamptz)
language plpgsql
volatile
security invoker
set search_path = public
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code text;
  i int;
  new_row public.class_sessions;
begin
  if not public.is_teacher() then
    raise exception 'Only the teacher can create sessions.';
  end if;

  -- Opportunistic cleanup in case the scheduled job is not enabled.
  delete from public.class_sessions cs where cs.expires_at < now();

  loop
    code := '';
    for i in 1..6 loop
      code := code || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from public.class_sessions cs where cs.join_code = code);
  end loop;

  insert into public.class_sessions (join_code, app_slug, label, expires_at)
  values (code, p_app_slug, coalesce(p_label, ''),
          now() + make_interval(days => least(greatest(coalesce(p_days, 7), 1), 30)))
  returning * into new_row;

  return query select new_row.id, new_row.join_code, new_row.expires_at;
end;
$$;
revoke all on function public.create_class_session(text, text, int) from public, anon;
grant execute on function public.create_class_session(text, text, int) to authenticated;

-- Delete everything that has expired (also run daily by the scheduled job below).
create or replace function public.purge_expired_sessions()
returns int
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  n int;
begin
  delete from public.class_sessions where expires_at < now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke all on function public.purge_expired_sessions() from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 7. Daily automatic deletion of expired data (pg_cron)
-- ---------------------------------------------------------------------
-- If pg_cron can't be turned on here, the rest of this file still works:
-- expired sessions are also cleaned up every time you create a new session.
-- To turn it on later: Database → Extensions → enable "pg_cron", then re-run this file.
do $setup$
begin
  create extension if not exists pg_cron;
  perform cron.unschedule(jobid) from cron.job where jobname = 'purge-expired-student-data';
  perform cron.schedule(
    'purge-expired-student-data',
    '17 8 * * *',                     -- every day at 08:17 UTC
    'select public.purge_expired_sessions();'
  );
  raise notice 'Daily automatic deletion is scheduled.';
exception when others then
  raise notice 'Daily automatic deletion NOT scheduled (%). Enable pg_cron under Database → Extensions and re-run this file.', sqlerrm;
end
$setup$;


-- ---------------------------------------------------------------------
-- 8. Starter blocked-word list (add more any time — see README)
-- ---------------------------------------------------------------------
insert into public.blocked_terms (term) values
  ('fuck'), ('fucking'), ('shit'), ('bitch'), ('asshole'), ('bastard'),
  ('pussy'), ('cunt'), ('whore'), ('slut'), ('porn'), ('nudes'), ('kys')
on conflict do nothing;
-- Deliberately NOT included because they are real history words:
--   "dick" (Moby-Dick, "Tricky Dick" Nixon), "nude" (art history).


-- =====================================================================
--  LAST STEP — register yourself as the teacher (run AFTER you have
--  created your teacher login under Authentication → Users):
--
--  insert into public.teacher_accounts (user_id)
--  select id from auth.users where email = 'YOUR-SCHOOL-EMAIL@example.org';
-- =====================================================================
