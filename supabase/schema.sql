-- ============================================================
-- LEAD GENERATION TOOL — Multi-Tenant Schema v2
-- Run this as a NEW query in Supabase SQL Editor
-- This replaces the previous schema (drops all old tables)
-- ============================================================

-- Clean slate
drop table if exists tasks cascade;
drop table if exists activities cascade;
drop table if exists leads cascade;
drop table if exists org_members cascade;
drop table if exists organizations cascade;
drop function if exists update_updated_at cascade;
drop function if exists get_my_org_id cascade;

-- ============================================================
-- ORGANIZATIONS (one per business)
-- ============================================================
create table organizations (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  name text not null,
  invite_code uuid default gen_random_uuid() unique not null
  -- share this code with teammates so they can join your org
);

-- ============================================================
-- ORG MEMBERS (links Supabase auth users to orgs)
-- ============================================================
create table org_members (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  user_id uuid references auth.users(id) on delete cascade not null,
  org_id uuid references organizations(id) on delete cascade not null,
  role text default 'member', -- 'admin' | 'member'
  unique(user_id, org_id)
);

-- ============================================================
-- LEADS
-- ============================================================
create table leads (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now(),
  org_id uuid references organizations(id) on delete cascade not null,
  first_name text not null,
  last_name text not null,
  business_name text,
  email text,
  phone text,
  industry text,
  city text,
  state text,
  source text default 'manual',
  stage text default 'new',
  notes text
);

-- ============================================================
-- ACTIVITIES
-- ============================================================
create table activities (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  org_id uuid references organizations(id) on delete cascade not null,
  lead_id uuid references leads(id) on delete cascade not null,
  type text not null,
  description text not null,
  outcome text
);

-- ============================================================
-- TASKS
-- ============================================================
create table tasks (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default now(),
  org_id uuid references organizations(id) on delete cascade not null,
  lead_id uuid references leads(id) on delete cascade not null,
  title text not null,
  due_date timestamp with time zone,
  completed boolean default false,
  completed_at timestamp with time zone
);

-- ============================================================
-- FUNCTIONS
-- ============================================================

-- Auto-update updated_at on leads
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger leads_updated_at
  before update on leads
  for each row execute procedure update_updated_at();

-- Get current user's org_id (used by RLS policies)
create or replace function get_my_org_id()
returns uuid as $$
  select org_id from org_members where user_id = auth.uid() limit 1;
$$ language sql security definer stable;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table organizations enable row level security;
alter table org_members enable row level security;
alter table leads enable row level security;
alter table activities enable row level security;
alter table tasks enable row level security;

-- Organizations
create policy "See own org" on organizations
  for select using (id = get_my_org_id());

create policy "Admin can update org" on organizations
  for update using (
    id in (select org_id from org_members where user_id = auth.uid() and role = 'admin')
  );

-- Allow authenticated users to create an org
create policy "Authenticated users can create an org" on organizations
  for insert to authenticated with check (true);

-- Org members
create policy "See members of own org" on org_members
  for select using (org_id = get_my_org_id());

create policy "Join an org" on org_members
  for insert to authenticated with check (user_id = auth.uid());

create policy "Leave or be removed" on org_members
  for delete using (user_id = auth.uid() or org_id in (
    select org_id from org_members where user_id = auth.uid() and role = 'admin'
  ));

-- Leads
create policy "Org leads" on leads
  for all using (org_id = get_my_org_id())
  with check (org_id = get_my_org_id());

-- Activities
create policy "Org activities" on activities
  for all using (org_id = get_my_org_id())
  with check (org_id = get_my_org_id());

-- Tasks
create policy "Org tasks" on tasks
  for all using (org_id = get_my_org_id())
  with check (org_id = get_my_org_id());
