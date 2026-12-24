# Step 1: lock the CMS down

Branch: `step-1-lock-down`

## Why

Before this step, anyone could create, edit or delete posts, read drafts, and read or
change the database and image storage directly with the public Supabase key.

## What changes

**Sign-in and admin access**
- `/login` is a real admin sign-in (Supabase Auth, email and password).
- Admins are the users listed in the new `admin_users` table. Being signed in is not enough.
- `/admin/*` pages redirect to `/login` unless an admin is signed in.
- The editor moved from `/` to `/admin/editor` (`/admin/editor?id=…` to edit). `/` now sends
  readers to the blog, and an old `/?id=…` link goes on to the editor.
- The nav shows Dashboard, New post and Sign out to a signed-in user, and "Admin sign in" otherwise.

**API**
- Create, update, delete, the admin post list and the editor's post load need an admin.
- Public pages only see published posts: drafts return "not found" (an admin can preview them).
- Likes and views only count on published posts.
- `/api/test-email` is removed. `/api/unsuscribe` (typo) is replaced by `/api/unsubscribe`.

**Newsletter**
- Goes out once, the first time a post is published (new `posts.published_at`), never for drafts.
- If sending fails, the post is still saved and the editor shows how many emails failed.
- Uses `NEXT_PUBLIC_SITE_URL` for links and `NEWSLETTER_FROM` as the sender. If either is
  missing, nothing is sent and the editor says so.
- Each email has a private unsubscribe link (`subscribers.unsubscribe_token`) instead of the
  bare email address, so nobody can unsubscribe someone else.
- Post titles are escaped in the email.
- The "new subscriber" notice goes to `ADMIN_NOTIFY_EMAIL` if set, and never breaks a signup.

**Database** (`supabase/migrations/20261224180000_step1_lockdown.sql`)
- New `admin_users` table.
- Row level security on `posts`, `subscribers`, `users`, `admin_users`, and no table access for
  the `anon` and `authenticated` roles. The app is not affected: it uses `DATABASE_URL` on the
  server, which owns the tables.
- Storage: the four "Allow all operations" policies on `post-images` are replaced. Anyone can
  view images; only admins can upload, replace or delete them.
- `subscribers.unsubscribe_token`, `posts.published_at` (set to `created_at` for posts that are
  already published, so they don't email again), and `posts.status` limited to draft/published.

**Editor**
- Saving no longer goes ahead if an image fails to upload (it used to save the image inside the
  post as a huge block of text).
- Toasts instead of pop-up alerts for save results.
- Featured image upload uses the admin's session and shows an error if it fails.
- Unused `app/editor.tsx` mock removed. Embedded iframes are no longer allowed in post HTML.

## Rollout, in this order

1. **Back up and run the migration** on Supabase project "Content Management System"
   (`movxdftqozwqnblnxmvf`). Claude does this with your yes. While the old code is still live,
   the only difference is that image uploads in the old editor stop working.
2. **Create your admin login**: in Supabase, Authentication > Users > Add user, with your email
   and a password. Then Claude adds that user to `admin_users` with your yes.
3. **Turn off public sign-ups**: Authentication > Sign In / Providers > "Allow new users to sign
   up" off. (Strangers who sign up still aren't admins, but there's no reason to let them.)
4. **Vercel environment variables** (project content-management-system):
   - `NEXT_PUBLIC_SITE_URL`: the site's address, such as `https://content-management-system-….vercel.app`
   - `NEWSLETTER_FROM`: a sender on a domain verified in Resend, such as `Blog <news@yourdomain.com>`.
     Until you have one, leave it unset and the newsletter just won't send.
   - optional `ADMIN_NOTIFY_EMAIL`
   - `JWT_SECRET` is not used and can be deleted.
5. **Merge** `step-1-lock-down` into `main`. Vercel deploys it.
6. **Check**: sign in at `/login`, open the dashboard, edit and save a post, upload an image.

## Tests

- `supabase/tests/baseline.sql` builds a local copy of the live schema; then run the migration and
  `supabase/tests/step1_test.sql`. It checks data is kept, the browser roles can't read or change
  tables, only admins can write images, and the migration can be run twice.
- The API was run against that local database with a stand-in sign-in server: all admin routes
  refuse visitors and non-admins, drafts stay hidden, slugs stay unique, the newsletter goes out
  once on first publish, and a failed send doesn't fail the save.
