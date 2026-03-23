-- NURAY NET — Database Schema
-- Run this in your Supabase SQL Editor

-- ─── Enable UUID extension ───────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Projects ────────────────────────────────────────────────────────
create table if not exists projects (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  description text,
  status text not null default 'active' check (status in ('active', 'paused', 'completed', 'archived')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  progress integer not null default 0 check (progress between 0 and 100),
  deadline date,
  color text not null default '#8B5CF6',
  next_action text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Tasks ───────────────────────────────────────────────────────────
create table if not exists tasks (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references projects(id) on delete set null,
  title text not null,
  description text,
  status text not null default 'pending' check (status in ('ideas', 'pending', 'in_progress', 'completed', 'archived')),
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high', 'critical')),
  tags text[] default '{}',
  due_date date,
  is_today boolean default false,
  is_critical boolean default false,
  is_secondary boolean default false,
  is_anti_task boolean default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Ideas ───────────────────────────────────────────────────────────
create table if not exists ideas (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  description text,
  viability_score integer default 0 check (viability_score between 0 and 100),
  difficulty text default 'medium' check (difficulty in ('low', 'medium', 'high')),
  build_time integer default 14,
  revenue_potential text default 'medium' check (revenue_potential in ('low', 'medium', 'high')),
  urgency text default 'medium' check (urgency in ('low', 'medium', 'high')),
  market_relevance text default 'global' check (market_relevance in ('spain', 'global', 'both')),
  recommendation text default 'validate_first' check (recommendation in ('execute_now', 'validate_first', 'low_priority')),
  tags text[] default '{}',
  status text default 'new' check (status in ('new', 'analyzing', 'analyzed', 'converted')),
  -- V2: actionable analysis fields
  practical_application text,
  first_step text,
  key_risks text[] default '{}',
  effort_hours integer,
  local_relevance_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Notes ───────────────────────────────────────────────────────────
create table if not exists notes (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  content text default '',
  tags text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Calendar Events ─────────────────────────────────────────────────
create table if not exists calendar_events (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  project_id uuid references projects(id) on delete set null,
  task_id uuid references tasks(id) on delete set null,
  title text not null,
  description text,
  start_time timestamptz not null,
  end_time timestamptz not null,
  color text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Weekly Focus ─────────────────────────────────────────────────────
create table if not exists weekly_focus (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  week_start date not null,
  main_objective text not null default '',
  top3_priorities text[] default '{}',
  main_project_id uuid references projects(id) on delete set null,
  anti_tasks text[] default '{}',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, week_start)
);

-- ─── Daily Focus ──────────────────────────────────────────────────────
create table if not exists daily_focus (
  id uuid primary key default uuid_generate_v4(),
  owner_id uuid references auth.users(id) on delete cascade not null,
  focus_date date not null,
  main_project_id uuid references projects(id) on delete set null,
  critical_task_ids uuid[] default '{}',
  secondary_task_ids uuid[] default '{}',
  anti_tasks text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(owner_id, focus_date)
);

-- ─── RLS Policies ────────────────────────────────────────────────────
alter table projects enable row level security;
alter table tasks enable row level security;
alter table ideas enable row level security;
alter table notes enable row level security;
alter table calendar_events enable row level security;
alter table weekly_focus enable row level security;
alter table daily_focus enable row level security;

-- Projects
create policy "Users manage own projects" on projects
  for all using (auth.uid() = owner_id);

-- Tasks
create policy "Users manage own tasks" on tasks
  for all using (auth.uid() = owner_id);

-- Ideas
create policy "Users manage own ideas" on ideas
  for all using (auth.uid() = owner_id);

-- Notes
create policy "Users manage own notes" on notes
  for all using (auth.uid() = owner_id);

-- Calendar Events
create policy "Users manage own calendar events" on calendar_events
  for all using (auth.uid() = owner_id);

-- Weekly Focus
create policy "Users manage own weekly focus" on weekly_focus
  for all using (auth.uid() = owner_id);

-- Daily Focus
create policy "Users manage own daily focus" on daily_focus
  for all using (auth.uid() = owner_id);

-- ─── Triggers: updated_at ────────────────────────────────────────────
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger update_projects_updated_at before update on projects
  for each row execute function update_updated_at();
create trigger update_tasks_updated_at before update on tasks
  for each row execute function update_updated_at();
create trigger update_ideas_updated_at before update on ideas
  for each row execute function update_updated_at();
create trigger update_notes_updated_at before update on notes
  for each row execute function update_updated_at();
create trigger update_calendar_events_updated_at before update on calendar_events
  for each row execute function update_updated_at();
create trigger update_weekly_focus_updated_at before update on weekly_focus
  for each row execute function update_updated_at();
create trigger update_daily_focus_updated_at before update on daily_focus
  for each row execute function update_updated_at();
