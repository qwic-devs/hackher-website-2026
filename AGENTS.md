# AGENTS.md

Instructions for AI coding agents working in this repo. Humans should read it too.

## Project

Website for hackHer 2027, Queen's Women in Computing's hackathon: public event info, plus login and applications.

- **In the MVP (opens Jan 6, 2027):** title screen, login by email and password, application form with saved drafts, About/FAQ, Sponsors.
- **Not in the MVP:** teams, project submissions, judging, avatars. Don't build or prepare for these unless a developer asks.

- **Team:** 3 developers at most, all students, with turnover every year. For 2027, Manreet leads backend and product, and Audree leads frontend and Figma.
- **Priority order:** participant data safety, then working on event day, then easy to understand, then everything else.
- **Default to the simplest thing that works.** A new student should be able to follow any file without a walkthrough.

## Stack

| Area | Choice |
| --- | --- |
| Frontend | React + Vite, client-rendered single-page app |
| Language | JavaScript (`.js`, `.jsx`), HTML, CSS |
| Routing | React Router |
| Backend | Supabase: PostgreSQL, Auth, Storage |
| Hosting | Vercel |
| Package manager | npm |

Do not introduce any of these without a developer's approval:

- TypeScript, Next.js, or another framework
- Tailwind, Sass, CSS-in-JS, or a component library
- Redux or another state library
- An ORM or a separate backend server

Ask before adding any other dependency. Say what it does and why existing code or the browser can't do it.

## Commands

```bash
npm install            # install dependencies
npm run dev            # local dev server
npm run build          # production build
npm run preview        # serve the production build locally
```

There is no lint or test script yet. Check `package.json` before running a script. If one is missing, say so rather than inventing a replacement.

Without a `.env.local`, the dev server uses the pretend backend in `src/lib/fake.js`. The login code is always `123456`, and nothing leaves the browser.

## Structure

```text
public/               Static files served as is
src/
  components/         Shared UI, used by two or more pages
  data/content.js     Event dates, FAQ, sponsors, links and other copy
  lib/
    supabase.js       The only place the Supabase client is created
    auth.js           Login and logout
    applications.js   Drafts, resumes and applications
    fake.js           Pretend backend for working without Supabase
    result.js         The { data, error } helpers
  pages/              One file per route, with its CSS beside it
  styles.css          Global styles and CSS variables
supabase/
  schema.sql          Tables, security rules and the resume bucket
vercel.json           Sends every route to index.html
```

Create folders when they are first needed, not in advance.

## Code conventions

### JavaScript and React

- Function components and hooks only. One main component per file.
- `PascalCase.jsx` for components, `useThing.js` for hooks, `camelCase.js` for everything else.
- Pages and components never import `supabase`. They call a function in `src/lib/`.
- Functions in `src/lib/` check `error` on every Supabase call. They return `{ data, error }` and never throw. `error` is `{ code, message }`, and `message` is written for students to read.
- Pages check `error` every time, and show `error.message`.
- Every view that loads data handles four states: loading, error, empty, and loaded.
- Disable submit buttons while a request is in flight to prevent double submissions.
- Keep state local. Lift it only when two components need it.
- Don't use `useEffect` for values that can be calculated during render.
- Above each function in `src/lib/`, say what `data` holds and which error codes it can return.
- When you change a function in `auth.js` or `applications.js`, change `fake.js` to match.
- Never use `dangerouslySetInnerHTML` with user-supplied content.

Pattern:

```js
import { getUser } from './auth.js'
import { fail, ok, unknownError } from './result.js'
import { supabase } from './supabase.js'

// data: { submitted_at }, or null if they haven't submitted
// Errors: not_logged_in
export async function getSubmission() {
  const { data: user } = await getUser()
  if (!user) return fail('not_logged_in', 'Log in to continue.')
  const { data, error } = await supabase.from('applications').select('submitted_at').maybeSingle()
  return error ? unknownError(error) : ok(data)
}
```

### HTML and CSS

- Use semantic HTML: `button` for actions, `a` for navigation, one `h1` per page.
- Plain CSS. Page styles go in a file beside the page, like `pages/menu.css`, with class names that start with the page name.
- Follow the Figma file. Colours come from its "typography + colours" board, as CSS variables in `src/styles.css`.
- Write mobile styles first. Every page must work at 360px wide.
- Target WCAG 2.2 AA: labelled inputs, visible focus, keyboard access, alt text, sufficient contrast.
- Respect `prefers-reduced-motion`.

### Event details

Dates, deadlines, team size, and sponsor links live in `src/data/content.js`. Do not hardcode them in components, and **do not make them up**. If a detail is unknown, use an obvious `TODO` and mention it.

The event is February 27-28, 2027.

Rules that must hold, such as the application deadline, belong in the database too. When one changes, update both places.

TODO: when applications close. Nothing enforces a closing date yet.

## Database

- `supabase/schema.sql` is the source of truth. A developer runs it in the Supabase SQL Editor. Never change tables or policies by clicking around the dashboard.
- **Once applications open,** stop editing `schema.sql`. Put each change in a new numbered file in `supabase/migrations/`, and never edit one that has been merged.
- Tables and columns use `snake_case`. Store times as `timestamptz` and display them in the event timezone.
- Use constraints (`not null`, `unique`, `check`, foreign keys) rather than trusting the frontend.
- Select only the columns you need. Avoid `select('*')`, especially on tables with personal data.
- Let the database settle races with constraints, such as one application per student. Don't rely on checking in the browser and then inserting.

### Row Level Security

The browser talks directly to the database, so **RLS is the security boundary**. Hiding a button or route protects nothing.

- Whenever you create a table, also enable RLS, add policies, and set explicit grants.
- Write separate policies for select, insert, update, and delete, using `auth.uid()`.
- Update policies need both `using` and `with check`.
- Organizers read applications in the Supabase dashboard, so there are no roles yet. If you add them, use a table that users cannot write to. Never authorize from `user_metadata`, because users can edit it.
- Never let users change a submitted application, or their own role or application status.
- Enforce deadlines in the database using `now()`, not the visitor's clock.
- `security definer` functions must set `search_path = ''`, use fully qualified names, check the caller's permissions, and revoke `execute` from roles that don't need it.
- Never disable RLS or add `using (true)` to fix a permission error. Find the missing policy. `using (true)` is only for data that is meant to be public.

Test each policy as: signed out, the owner, and a different student.

## Secrets and personal data

| Variable | Where | Safe in browser? |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | Yes |
| `VITE_SUPABASE_ANON_KEY` | Frontend. Holds the publishable key (`sb_publishable_...`) | Yes, with correct RLS |
| `VITE_FAKE_BACKEND` | Preview deployments only, set to `true` | Yes, but never set it in Production |
| Secret key (`sb_secret_...`) | Not used in this project | **Never** |

- Vite puts every `VITE_` variable into the public bundle. Never give a secret that prefix.
- The secret key bypasses RLS. Nothing here needs it, so ask before adding anything that would.
- Commit `.env.example` with names only. Never commit `.env` or `.env.local`.
- If a secret is committed, tell the team at once so it can be rotated. Deleting the commit is not enough.
- Collect only the personal data the event needs. Applications are visible only to their owner and organizers.
- Give sponsors a resume only if `agreed_to_share` is true.
- Store resumes in a private bucket and share them through short-lived signed URLs. Limit file type and size on the bucket.
- Never put real participant data in seeds, tests, logs, screenshots, issues, or AI prompts.

## Vercel

- `main` deploys to production. Pull requests get preview deployments.
- Previews use the pretend backend (`VITE_FAKE_BACKEND=true`) and no Supabase variables, so testing never touches real applications.
- Environment variable changes need a redeploy to take effect.
- `vercel.json` must send every route to `index.html`, or refreshing a page such as `/apply` returns a 404.
- Set Supabase Auth's Site URL to the live site.
- Apply database changes before deploying code that needs them. Remove old columns in a later release.

## Git workflow

- Branch from `main`: `feat/login-screen`, `fix/phone-menu`, `docs/setup`.
- Keep each pull request to one change. Aim for under 300 changed lines. Open it as a draft until it's ready for review.
- Rebase on `main` before marking it ready.
- One approval from another developer is required. Changes to auth, RLS, or personal data need a careful line-by-line review.
- Coordinate before changing the database, so two people don't change the same table at once.
- Use short, imperative commit messages: `Add login screen`.
- Do not push to `main`, force-push a branch someone else is using, or merge without an approval. After a rebase, use `git push --force-with-lease` on your own branch.

## Testing

Test what would hurt most if it broke, not for a coverage number:

1. RLS policies
2. Login, saving a draft, and submitting an application
3. Deadline and validation logic

Simple presentational components don't need tests. There is no test setup yet, so until there is, check these by hand and write what you checked in the pull request.

## Agent rules

**Before coding:** read the relevant files and follow the patterns already there. If a request is ambiguous and a wrong guess would affect data, auth, or the schema, ask first.

**While coding:**

- Make the smallest change that solves the task. No unrelated refactors or reformatting.
- Don't add abstractions for possible future needs.
- Don't silence lint rules, delete failing tests, or swallow errors to get a passing result.

**Always ask before:**

- Running anything against a remote Supabase project, including `db push` or `db reset --linked`
- Deleting data, tables, or storage files
- Changing auth settings, roles, or existing RLS policies
- Deploying to production or changing environment variables
- Sending email to participants

**Done means:**

- [ ] `npm run build` passes, along with lint and tests once they exist
- [ ] UI changes checked at 360px and desktop widths, and by keyboard
- [ ] New tables have RLS, policies, and grants
- [ ] No secrets or personal data in the diff
- [ ] `.env.example` and docs updated if setup changed

Finish by stating what changed, what you verified, and what you could not verify. Never claim a check passed if you didn't run it.

## Event week

- **Two feature freezes:** January 3, 2027, until applications open, and February 20, 2027, until the event ends. During a freeze, only fix bugs and update content.
- During the event, prefer reverting to a known good deployment over a rushed fix. Rolling back Vercel does not roll back the database.
- Avoid schema changes while applications are open. If one is unavoidable, back up first and have a second developer present.
- Before applications open, and again before the event, confirm that:
  - the Supabase project is active, not paused, and within its plan limits
  - auth emails use custom SMTP and can handle a signup rush
  - a recent database backup exists and someone has tested restoring it
  - at least two people have access to Vercel, Supabase, and the domain