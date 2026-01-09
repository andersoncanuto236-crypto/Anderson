-- Enable extensions
create extension if not exists "uuid-ossp";

-- Plan enum
create type plan_t as enum ('free', 'premium');
create type provider_t as enum ('gemini', 'openai');

create table if not exists workspaces (
  id uuid primary key default uuid_generate_v4(),
  owner_user_id uuid not null,
  plan plan_t not null default 'free',
  created_at timestamptz not null default now()
);

create table if not exists profiles (
  user_id uuid primary key,
  workspace_id uuid not null references workspaces(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists templates (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  title text not null,
  instructions text not null,
  output_format text not null default 'markdown',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reports (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  template_id uuid references templates(id) on delete set null,
  mode text not null,
  raw_input_text text not null,
  report_output text,
  teleprompter_script text,
  provider text,
  created_at timestamptz not null default now()
);

create table if not exists api_keys (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  provider provider_t not null,
  encrypted_key text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, provider)
);

create table if not exists usage_daily (
  id uuid primary key default uuid_generate_v4(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  day date not null,
  runs integer not null default 0,
  input_chars integer not null default 0,
  output_chars integer not null default 0,
  unique (workspace_id, day)
);

-- Enable RLS
alter table workspaces enable row level security;
alter table profiles enable row level security;
alter table templates enable row level security;
alter table reports enable row level security;
alter table api_keys enable row level security;
alter table usage_daily enable row level security;

-- Policies
create policy "workspace_owner_select" on workspaces
  for select using (owner_user_id = auth.uid());
create policy "workspace_owner_modify" on workspaces
  for all using (owner_user_id = auth.uid())
  with check (owner_user_id = auth.uid());

create policy "profile_owner_select" on profiles
  for select using (user_id = auth.uid());
create policy "profile_owner_modify" on profiles
  for all using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "workspace_scoped_select" on templates
  for select using (
    exists (
      select 1 from workspaces where id = templates.workspace_id and owner_user_id = auth.uid()
    )
  );
create policy "workspace_scoped_modify" on templates
  for all using (
    exists (
      select 1 from workspaces where id = templates.workspace_id and owner_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from workspaces where id = templates.workspace_id and owner_user_id = auth.uid()
    )
  );

create policy "workspace_scoped_reports" on reports
  for all using (
    exists (
      select 1 from workspaces where id = reports.workspace_id and owner_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from workspaces where id = reports.workspace_id and owner_user_id = auth.uid()
    )
  );

create policy "workspace_scoped_api_keys" on api_keys
  for all using (
    exists (
      select 1 from workspaces where id = api_keys.workspace_id and owner_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from workspaces where id = api_keys.workspace_id and owner_user_id = auth.uid()
    )
  );

create policy "workspace_scoped_usage" on usage_daily
  for all using (
    exists (
      select 1 from workspaces where id = usage_daily.workspace_id and owner_user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from workspaces where id = usage_daily.workspace_id and owner_user_id = auth.uid()
    )
  );

-- Updated timestamps
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger templates_updated_at
  before update on templates
  for each row execute function update_updated_at();

create trigger api_keys_updated_at
  before update on api_keys
  for each row execute function update_updated_at();
