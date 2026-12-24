# Step 4: polish

Branch: `step-4-polish`. No database change.

- **Section pages:** each category has its own page at `/category/<name>`, with a large section
  title, its story count and its stories. The section names under the masthead, the category on
  a story, and old `/?category=…` links all lead there.
- **Search:** the front page search box now shows "N stories match" above the results, and
  searches every published story's title and opening text.
- **Share buttons** build the story's full address when pressed, so shares carry the real link
  even before `NEXT_PUBLIC_SITE_URL` is set.
- **Dates** are shown the same way on the server and in the browser (no flicker).
- **Tidy-up:** removed packages the app no longer uses (Material UI, next-themes, dotenv, the
  Tailwind typography plugin) and the old Tailwind config file; the database connection no longer
  logs on every start; the code passes `pnpm lint` with no errors or warnings; README rewritten
  with pages, settings and how to add an admin.

Rollout: merge `step-4-polish`; Vercel deploys it. Check the front page, a section page and a story.
