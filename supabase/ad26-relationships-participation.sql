-- Adult Relationships only. No Frontier or lesson relay changes.
begin;
create table if not exists public.ad26_relationships_participation (
 id text primary key check(id='relationships-adult-2026'), revision bigint not null default 0,
 mode text not null default 'lesson' check(mode in ('lesson','join','poll','discussion','question','mic')),
 poll_id text, round uuid, poll_open boolean not null default false, reveal boolean not null default false,
 solo boolean not null default false, discussion_id text, display_question jsonb, mic_open boolean not null default false, mic_name text,
 updated_at timestamptz not null default now()
);
insert into public.ad26_relationships_participation(id) values ('relationships-adult-2026') on conflict do nothing;
create table if not exists public.ad26_relationships_attendees (
 token_hash text primary key check(length(token_hash)=64), name text not null check(char_length(name) between 1 and 80),
 joined_at timestamptz not null default now()
);
create table if not exists public.ad26_relationships_questions (
 id uuid primary key, body text not null check(char_length(body) between 1 and 600), author_name text check(author_name is null or char_length(author_name) between 1 and 80),
 status text not null default 'pending' check(status in ('pending','answered','dismissed')), created_at timestamptz not null default now()
);
create table if not exists public.ad26_relationships_mic_requests (
 id uuid primary key, attendee_hash text not null references public.ad26_relationships_attendees(token_hash),
 name text not null check(char_length(name) between 1 and 80), topic text not null check(char_length(topic)<=180),
 status text not null default 'pending' check(status in ('pending','called','answered','dismissed')), created_at timestamptz not null default now()
);
create unique index if not exists ad26_relationships_mic_pending on public.ad26_relationships_mic_requests(attendee_hash) where status in ('pending','called');
create table if not exists public.ad26_relationships_votes (
 round uuid not null, poll text not null, voter text not null references public.ad26_relationships_attendees(token_hash), choice text not null check(choice in ('agree','disagree')), primary key(round,voter)
);
alter table public.ad26_relationships_participation enable row level security;
alter table public.ad26_relationships_attendees enable row level security;
alter table public.ad26_relationships_questions enable row level security;
alter table public.ad26_relationships_mic_requests enable row level security;
alter table public.ad26_relationships_votes enable row level security;
revoke all on public.ad26_relationships_participation,public.ad26_relationships_attendees,public.ad26_relationships_questions,public.ad26_relationships_mic_requests,public.ad26_relationships_votes from public,anon,authenticated;
grant select,insert,update on public.ad26_relationships_participation,public.ad26_relationships_attendees,public.ad26_relationships_questions,public.ad26_relationships_mic_requests,public.ad26_relationships_votes to service_role;
create or replace function public.ad26_relationships_cast_vote(p_round uuid,p_poll text,p_voter text,p_choice text) returns boolean language plpgsql security invoker set search_path='' as $$
declare s public.ad26_relationships_participation%rowtype;
begin
 select * into s from public.ad26_relationships_participation where id='relationships-adult-2026' for update;
 if s.mode<>'poll' or not s.poll_open or s.round is distinct from p_round or s.poll_id is distinct from p_poll or p_choice not in ('agree','disagree') then return false; end if;
 insert into public.ad26_relationships_votes(round,poll,voter,choice) values(p_round,p_poll,p_voter,p_choice)
 on conflict(round,voter) do update set choice=excluded.choice;
 return true;
end $$;
revoke all on function public.ad26_relationships_cast_vote(uuid,text,text,text) from public,anon,authenticated;
grant execute on function public.ad26_relationships_cast_vote(uuid,text,text,text) to service_role;
commit;