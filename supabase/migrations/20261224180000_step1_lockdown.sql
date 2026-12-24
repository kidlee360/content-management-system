-- Step 1: lock the CMS down.
-- The app talks to the database on the server with DATABASE_URL (the postgres
-- role, which owns these tables), so nothing here changes what the app can do.
-- It closes the public Supabase REST/GraphQL door that the anon key opened.

-- 1. Who is an admin: one row per Supabase Auth user allowed to write.
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

-- 2. Row level security on every public table, and no direct access for the
--    browser roles. The app reads and writes through its own API routes.
alter table public.posts enable row level security;
alter table public.subscribers enable row level security;
alter table public.users enable row level security;
alter table public.admin_users enable row level security;

revoke all on table public.posts, public.subscribers, public.users, public.admin_users
  from anon, authenticated;
revoke all on sequence public.posts_id_seq, public.subscribers_id_seq, public.users_id_seq
  from anon, authenticated;

-- 3. Helper used by the storage policies below.
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users a where a.user_id = auth.uid());
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

-- 4. Images: anyone may view (the bucket is public), only admins may
--    upload, replace or delete.
drop policy if exists "Allow all operations 1hys5dx_0" on storage.objects;
drop policy if exists "Allow all operations 1hys5dx_1" on storage.objects;
drop policy if exists "Allow all operations 1hys5dx_2" on storage.objects;
drop policy if exists "Allow all operations 1hys5dx_3" on storage.objects;

drop policy if exists "post-images: anyone can view" on storage.objects;
create policy "post-images: anyone can view"
  on storage.objects for select
  using (bucket_id = 'post-images');

drop policy if exists "post-images: admins can upload" on storage.objects;
create policy "post-images: admins can upload"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'post-images' and private.is_admin());

drop policy if exists "post-images: admins can replace" on storage.objects;
create policy "post-images: admins can replace"
  on storage.objects for update to authenticated
  using (bucket_id = 'post-images' and private.is_admin())
  with check (bucket_id = 'post-images' and private.is_admin());

drop policy if exists "post-images: admins can delete" on storage.objects;
create policy "post-images: admins can delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'post-images' and private.is_admin());

-- 5. Unsubscribe links use a private token instead of the bare email.
alter table public.subscribers
  add column if not exists unsubscribe_token uuid not null default gen_random_uuid();
create unique index if not exists subscribers_unsubscribe_token_key
  on public.subscribers (unsubscribe_token);

-- 6. Remember when a post was first published, so the newsletter goes out
--    once, on first publish. Posts already live count as already sent.
alter table public.posts add column if not exists published_at timestamptz;
update public.posts
  set published_at = created_at
  where status = 'published' and published_at is null;

-- Only the two statuses the app knows about.
update public.posts set status = 'draft' where status is null;
alter table public.posts alter column status set not null;
alter table public.posts drop constraint if exists posts_status_check;
alter table public.posts add constraint posts_status_check
  check (status in ('draft', 'published'));
