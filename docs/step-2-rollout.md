# Step 2: connect the pages

Branch: `step-2-connected-pages` (built on `step-1-lock-down`, so merge step 1 first)

No database change in this step.

## What readers see

- **`/` is the front page.** The newest story leads, the rest follow in a grid, with category
  buttons and a search box (searches titles and story text). The newsletter signup sits at the
  bottom (`/#newsletter`).
- **Stories have clean links: `/blog/my-story`.** The page is built on the server, so share
  previews (title, summary, featured image) and search engines see the real story.
- Each story shows its category (which links back to that category on the front page), date,
  featured image, likes, share buttons (X, LinkedIn, WhatsApp, copy link), more stories in the
  same category, and the newsletter signup.
- Old links still work: `/blog?slug=my-story` and `/blogDisplay` redirect.
- A missing or unpublished story shows "Story not found" with a link home.
- Views count once per browser session, after two seconds on the page.

## What admins see

- One admin area with its own header: **Stories** (dashboard), **New story**, **View site**, **Sign out**.
- **Dashboard** (`/admin/dashboard`): published, drafts and total views; filter by status; each row
  shows category, publish or last-edit date, views and likes, and links to view, edit and delete.
- **Editor** at `/admin/posts/new` and `/admin/posts/<id>`. Old `/admin/editor?id=…` and `/?id=…`
  links redirect.
  - Shows whether the story is a draft or published, and when there are unsaved changes.
  - Buttons fit the state: Save draft and Publish for drafts; Update and Unpublish for published stories.
  - Preview opens a draft as readers would see it (only you can see it).
  - Discard changes, and a warning before closing the tab with unsaved work.
  - The web address (slug) can be edited. It follows the title only for a new story; an existing
    story keeps its address unless you change it, with a warning for published ones.
  - Category and featured image now load correctly when editing; the image can be replaced or removed.
  - After the first save, the editor stays on the story instead of jumping to the dashboard.
- The publication name is in one place, `lib/site.ts` (or the `NEXT_PUBLIC_SITE_NAME` setting).
  It is "ContentCMS" for now.

## Removed

The theme toggle (it was switched off) and the unused dark-mode setup, the old list page, and
the old editor pieces it replaced.

## Rollout

1. Merge step 1 first and finish its rollout.
2. Merge `step-2-connected-pages`. Vercel deploys it.
3. Check: the front page lists your stories, a story opens at `/blog/…`, and editing a story keeps
   its category and image.
