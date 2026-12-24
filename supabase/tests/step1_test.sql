-- Run after baseline.sql and the step 1 migration. Any failure raises an error.
\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-00000000000a', 'admin@example.com'),
                              ('00000000-0000-0000-0000-00000000000b', 'stranger@example.com');
insert into public.admin_users (user_id) values ('00000000-0000-0000-0000-00000000000a');

do $$
declare n int; ok boolean;
begin
  -- Existing data kept, published posts marked as already sent.
  select count(*) into n from posts; assert n = 3, 'posts kept';
  select count(*) into n from posts where status = 'published' and published_at is null; assert n = 0, 'published_at backfilled';
  select count(*) into n from posts where status = 'draft' and published_at is not null; assert n = 0, 'drafts not marked published';
  select count(*) into n from subscribers where unsubscribe_token is null; assert n = 0, 'tokens set';

  -- Status is limited.
  begin
    insert into posts (title, slug, status) values ('x', 'x', 'weird');
    raise exception 'bad status accepted';
  exception when check_violation then null; end;
end $$;

-- The browser roles can no longer touch the tables.
set role anon;
do $$ begin
  begin perform 1 from public.posts; raise exception 'anon read posts';
  exception when insufficient_privilege then null; end;
  begin perform 1 from public.subscribers; raise exception 'anon read subscribers';
  exception when insufficient_privilege then null; end;
  begin delete from public.posts; raise exception 'anon deleted posts';
  exception when insufficient_privilege then null; end;
end $$;
-- Images: anon can view but not upload or delete.
do $$ declare n int; begin
  select count(*) into n from storage.objects; assert n = 1, 'anon can view images';
  begin insert into storage.objects (bucket_id, name) values ('post-images', 'evil.png'); raise exception 'anon uploaded';
  exception when insufficient_privilege then null; end;
  delete from storage.objects; get diagnostics n = row_count; assert n = 0, 'anon deleted images';
end $$;
reset role;

set role authenticated;
-- A signed-in non-admin: same as anon.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', false);
do $$ declare n int; begin
  begin perform 1 from public.posts; raise exception 'user read posts';
  exception when insufficient_privilege then null; end;
  begin insert into storage.objects (bucket_id, name) values ('post-images', 'evil.png'); raise exception 'non-admin uploaded';
  exception when insufficient_privilege then null; end;
  delete from storage.objects; get diagnostics n = row_count; assert n = 0, 'non-admin deleted images';
end $$;
-- The admin: may upload and delete images.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', false);
do $$ declare n int; begin
  insert into storage.objects (bucket_id, name) values ('post-images', 'ok.png');
  delete from storage.objects where name = 'ok.png'; get diagnostics n = row_count; assert n = 1, 'admin delete';
  begin insert into storage.objects (bucket_id, name) values ('other-bucket', 'x.png'); raise exception 'admin wrote other bucket';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Old open policies are gone.
do $$ declare n int; begin
  select count(*) into n from pg_policies where schemaname = 'storage' and policyname like 'Allow all operations%';
  assert n = 0, 'old storage policies dropped';
end $$;
select 'step 1 tests passed' as result;
