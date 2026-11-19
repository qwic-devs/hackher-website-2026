# hackher-website-2026

Website and application form for HackHer 2027, Queen's Women in Computing's hackathon.
React + Vite, with applications stored in Supabase (Postgres + Storage).

```sh
npm install
cp .env.example .env.local   # then fill in your Supabase URL and anon key
npm run dev
```

## Setting up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste in [`supabase/schema.sql`](supabase/schema.sql), and run it.
   This creates:
   - an `applications` table
   - a private `resumes` storage bucket (PDF only, 5 MB max)
   - security rules that let visitors **submit** an application and upload a resume, but not read, edit or list anyone's data
3. Copy **Project Settings → API → Project URL** and **anon public key** into `.env.local`.

### Viewing applications

- **Applications**: Table Editor → `applications`. Export to CSV from there.
- **Resumes**: Storage → `resumes`. Each file is in a folder named after the application's `id`. The `resume_path` column gives the exact path.
- Only share resumes with sponsors when `agreed_to_share` is true.

Never put the **service_role** key in the website or in a `VITE_` variable. It bypasses all security rules.

## Deploying to Vercel

1. Import this repo in Vercel. It detects Vite automatically (build `npm run build`, output `dist`).
2. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Environment Variables**, then redeploy.

`vercel.json` makes `/apply` work when someone opens or refreshes it directly.

## Where things are

| What | File |
|---|---|
| All text, photos, sponsors, FAQ, social links | [`src/data/content.js`](src/data/content.js) |
| Application form | [`src/pages/Apply.jsx`](src/pages/Apply.jsx) |
| Database schema | [`supabase/schema.sql`](supabase/schema.sql) |
| Landing page sections | [`src/components/`](src/components/) |
| Colours, fonts, layout | [`src/styles.css`](src/styles.css) (tokens at the top) |

### Adding photos and sponsor logos

Put images in `public/photos/` or `public/sponsors/`, then set `src` / `logo` in `content.js`,
e.g. `src: '/photos/opening.jpg'`. Without an image, the placeholder card from the Figma shows instead.

### Changing the form questions

Adding or renaming a question means changing three places:
1. the field in `Apply.jsx` (and its check in `validate`),
2. the column in the `insert({...})` call in `Apply.jsx`,
3. the column in the database: `alter table applications add column ... ;` in the SQL Editor.
