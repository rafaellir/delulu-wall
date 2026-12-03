-- Delulu Wall Postgres Schema & Atomic RPCs
create extension if not exists pgcrypto;

create table if not exists goals (
  id uuid primary key default gen_random_uuid(),
  text varchar(140) not null,
  handle varchar(32),
  theme text not null default 'dusk' check (theme in ('dusk', 'cosmic', 'paper')),
  votes int not null default 0,
  status text not null default 'active' check (status in ('active', 'passed', 'hidden')),
  manage_token_hash text not null,
  report_count int not null default 0,
  created_at timestamptz not null default now(),
  passed_at timestamptz
);

create table if not exists votes (
  goal_id uuid not null references goals(id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  primary key (goal_id, voter_hash)
);

create table if not exists reports (
  goal_id uuid not null references goals(id) on delete cascade,
  reporter_hash text not null,
  created_at timestamptz not null default now(),
  primary key (goal_id, reporter_hash)
);

create index if not exists idx_goals_status_created on goals(status, created_at desc);
create index if not exists idx_goals_status_passed on goals(status, passed_at desc);
create index if not exists idx_votes_recent on votes(created_at desc, goal_id);

-- Lock down direct public table access (all reads/writes go through Next.js API routes with service_role)
alter table goals enable row level security;
alter table votes enable row level security;
alter table reports enable row level security;

-- Fast 24h vote aggregation for Trending tab (avoids PostgREST 1000-row cap)
create or replace function get_recent_vote_counts(p_goal_ids uuid[], p_since timestamptz)
returns table (goal_id uuid, recent_count bigint)
language sql
stable
security definer
as $$
  select v.goal_id, count(*)::bigint as recent_count
  from votes v
  where v.goal_id = any(p_goal_ids)
    and v.created_at >= p_since
  group by v.goal_id;
$$;

-- Atomic vote increment (1 vote per goal per voter_hash)
create or replace function cast_vote(p_goal_id uuid, p_voter_hash text)
returns table (voted boolean, votes int)
language plpgsql
security definer
as $$
declare
  inserted_count int;
  current_votes int;
begin
  insert into votes(goal_id, voter_hash)
  values (p_goal_id, p_voter_hash)
  on conflict (goal_id, voter_hash) do nothing;

  get diagnostics inserted_count = row_count;

  if inserted_count > 0 then
    update goals
    set votes = goals.votes + 1
    where id = p_goal_id
    returning goals.votes into current_votes;

    return query select true, current_votes;
  else
    select goals.votes into current_votes from goals where id = p_goal_id;
    return query select false, current_votes;
  end if;
end;
$$;

-- Atomic report increment (auto-hide at 3+ reports)
create or replace function report_goal(p_goal_id uuid, p_reporter_hash text)
returns table (reported boolean, report_count int, status text)
language plpgsql
security definer
as $$
declare
  inserted_count int;
  v_reports int;
  v_status text;
begin
  insert into reports(goal_id, reporter_hash)
  values (p_goal_id, p_reporter_hash)
  on conflict (goal_id, reporter_hash) do nothing;

  get diagnostics inserted_count = row_count;

  if inserted_count > 0 then
    update goals
    set
      report_count = goals.report_count + 1,
      status = case
        when goals.report_count + 1 >= 3 and goals.status = 'active' then 'hidden'
        else goals.status
      end
    where id = p_goal_id
    returning goals.report_count, goals.status into v_reports, v_status;

    return query select true, v_reports, v_status;
  else
    select goals.report_count, goals.status into v_reports, v_status from goals where id = p_goal_id;
    return query select false, v_reports, v_status;
  end if;
end;
$$;
