-- Standalone youth room. No shared teaching or game state is changed.
begin;
create table if not exists public.ad26_frontier_state (
 id text primary key check (id='frontier-2026'),
 revision bigint not null default 0,
 cue text not null default 'welcome',
 bank text not null default 'departure',
 revealed text[] not null default '{}',
 poll text, poll_open boolean not null default false, poll_reveal boolean not null default false,
 game_code text,
 timer_until bigint,
 display_question jsonb,
 updated_at timestamptz not null default now()
);
insert into public.ad26_frontier_state(id) values ('frontier-2026') on conflict do nothing;
create table if not exists public.ad26_frontier_attendees (
 token_hash text primary key check (length(token_hash)=64),
 email_hash text not null, name text not null check(length(name)<=80),
 notes jsonb not null default '{}',
 joined_at timestamptz not null default now(),
 last_seen timestamptz not null default now()
);
create table if not exists public.ad26_frontier_questions (
 id uuid primary key, body text not null check(length(body) between 1 and 1000),
 author_name text check (author_name is null or char_length(author_name) between 1 and 80),
 status text not null default 'pending' check(status in ('pending','answered','dismissed')),
 created_at timestamptz not null default now()
);
create table if not exists public.ad26_frontier_votes (
 poll text not null, voter text not null references public.ad26_frontier_attendees(token_hash) on delete cascade,
 option integer not null check(option between 0 and 3),
 primary key(poll,voter)
);
alter table public.ad26_frontier_state enable row level security;
alter table public.ad26_frontier_attendees enable row level security;
alter table public.ad26_frontier_questions enable row level security;
alter table public.ad26_frontier_votes enable row level security;
revoke all on public.ad26_frontier_state,public.ad26_frontier_attendees,public.ad26_frontier_questions,public.ad26_frontier_votes from public,anon,authenticated;
grant select,insert,update on public.ad26_frontier_state,public.ad26_frontier_attendees,public.ad26_frontier_questions,public.ad26_frontier_votes to service_role;
commit;
