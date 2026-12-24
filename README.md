# ContentCMS

A small magazine-style publishing system: a public front page and story pages for readers,
and a signed-in admin area for writing, editing and publishing stories, with a newsletter
that emails subscribers when a story is first published.

Built with Next.js (App Router), Supabase (Postgres, Auth, Storage), Tiptap and Resend,
and deployed on Vercel.

## Pages

| Address | Who | What |
| --- | --- | --- |
| `/` | everyone | Front page: lead story, more stories, search, newsletter signup |
| `/category/<name>` | everyone | Every story in one section |
| `/blog/<slug>` | everyone | A story (admins can also preview drafts here) |
| `/unsubscribe?token=…` | subscribers | The link at the foot of every newsletter |
| `/login` | admins | Sign in |
| `/admin/dashboard` | admins | All stories, drafts and published, with views and likes |
| `/admin/posts/new`, `/admin/posts/<id>` | admins | The editor |

## Running it locally

1. Install packages: `pnpm install`
2. Copy `.env.example` to `.env.local` and fill it in (see below).
3. Start: `pnpm dev`, then open http://localhost:3000
4. Before pushing: `pnpm lint` and `pnpm build`

## Settings (`.env.local` locally, Environment Variables in Vercel)

| Name | What it is |
| --- | --- |
| `DATABASE_URL` | Supabase Postgres connection string (server only) |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase project address and public key |
| `NEXT_PUBLIC_SITE_URL` | The site's public address, used in share previews and newsletter links |
| `NEXT_PUBLIC_SITE_NAME` | Optional. The publication's name (defaults to ContentCMS) |
| `RESEND_API_KEY` | Resend key for the newsletter |
| `NEWSLETTER_FROM` | Sender, on a domain verified in Resend, e.g. `Blog <news@example.com>` |
| `ADMIN_NOTIFY_EMAIL` | Optional. Where "new subscriber" notices go |

## Admins

An admin is a Supabase Auth user listed in the `admin_users` table. To add one:
create the user in Supabase (Authentication → Users → Add user), then run
`insert into admin_users (user_id) values ('<the user id>');` in the SQL editor.
Keep "Allow new users to sign up" off in Supabase Auth.

## Database

Migrations live in `supabase/migrations`. Tests for them run against a local Postgres:
`supabase/tests/baseline.sql` builds a copy of the starting schema, then run the migrations and
`supabase/tests/step1_test.sql`. Each phase-1 step has a rollout note in `docs/`.

## Design

Colours and fonts are defined once in `app/globals.css` (`@theme`): brown inks on a warm,
brownish-white paper, Bodoni Moda for headlines and Newsreader for reading text.
See `docs/step-3-rollout.md`.
