-- Dedicated AD26 cue relay. Browser roles cannot access this table directly.
create table if not exists public.ad26_relationships_relay (
 owner_hash text primary key check(owner_hash ~ '^[a-f0-9]{64}$'),
 floor_hash text not null unique check(floor_hash ~ '^[a-f0-9]{64}$'),
 audience_hash text not null unique check(audience_hash ~ '^[a-f0-9]{64}$'),
 nigel_hash text not null unique check(nigel_hash ~ '^[a-f0-9]{64}$'),
 revision bigint not null default 0 check(revision>=0),
 floor jsonb not null default '{"kind":"welcome"}',
 audience jsonb not null default '{"kind":"welcome"}',
 nigel jsonb not null default '{}',
 timer jsonb not null default '{"elapsed":0,"start":null}',
 floor_ack bigint not null default -1, audience_ack bigint not null default -1, nigel_ack bigint not null default -1,
 floor_seen timestamptz, audience_seen timestamptz, nigel_seen timestamptz,
 request jsonb, updated_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 check(floor_hash<>audience_hash and floor_hash<>nigel_hash and audience_hash<>nigel_hash and owner_hash<>floor_hash and owner_hash<>audience_hash and owner_hash<>nigel_hash)
);
alter table public.ad26_relationships_relay enable row level security;
revoke all on public.ad26_relationships_relay from public, anon, authenticated;
grant select,insert,update on public.ad26_relationships_relay to service_role;
