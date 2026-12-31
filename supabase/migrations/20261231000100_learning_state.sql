-- Progress in the guided course (what you remember and when to ask again), one row per account and
-- course. The review schedule spans weeks, longer than some phones keep a website's local data.
-- Additive: nothing existing changes.
create table if not exists public.learning_state (
  user_id    uuid not null references auth.users (id) on delete cascade,
  key        text not null check (key ~ '^[a-z0-9_-]{1,40}$'),
  data       jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);
alter table public.learning_state enable row level security;
revoke all on public.learning_state from anon, authenticated;
create policy "own learning state: read" on public.learning_state for select to authenticated using (user_id = (select public.app_uid()));
create policy "own learning state: create" on public.learning_state for insert to authenticated with check (user_id = (select public.app_uid()));
create policy "own learning state: update" on public.learning_state for update to authenticated
  using (user_id = (select public.app_uid())) with check (user_id = (select public.app_uid()));
grant select, insert, update on public.learning_state to authenticated;
