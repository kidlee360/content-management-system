-- Local stand-in for the live database before step 1, for testing migrations.
-- Mirrors the live public tables and the Supabase pieces they touch.
do $$ begin create role anon nologin; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated nologin; exception when duplicate_object then null; end $$;
create schema auth; create schema storage;
create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as
  $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth, storage to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create table storage.buckets (id text primary key, public boolean);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
grant all on storage.objects to anon, authenticated;
insert into storage.buckets values ('post-images', true);
create policy "Allow all operations 1hys5dx_0" on storage.objects for insert to public with check (true);
create policy "Allow all operations 1hys5dx_1" on storage.objects for update to public using (true);
create policy "Allow all operations 1hys5dx_2" on storage.objects for select to public using (true);
create policy "Allow all operations 1hys5dx_3" on storage.objects for delete to public using (true);

create table public.users (id serial primary key, user_name varchar unique, email varchar, password varchar, role varchar);
create table public.posts (
  id serial primary key, title varchar not null, slug varchar not null unique, content text,
  featured_image_url text, status varchar default 'draft', author_id int references public.users(id),
  created_at timestamp default now(), updated_at timestamp default now(), category varchar,
  likes int default 0, views int default 0);
create table public.subscribers (id serial primary key, email text not null unique, created_at timestamptz default current_timestamp);
-- Supabase grants everything on public tables to the API roles by default.
grant all on all tables in schema public to anon, authenticated;
grant all on all sequences in schema public to anon, authenticated;

insert into public.posts (title, slug, content, status, category, created_at) values
  ('Live one', 'live-one', '<p>hi</p>', 'published', 'Tech', '2026-01-10 10:00'),
  ('Live two', 'live-two', '<p>hi</p>', 'published', 'Tech', '2026-01-11 10:00'),
  ('Secret draft', 'secret-draft', '<p>wip</p>', 'draft', 'Tech', '2026-01-12 10:00');
insert into public.subscribers (email) values ('reader@example.com');
insert into storage.objects (bucket_id, name) values ('post-images', 'a.png');
