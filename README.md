# MESS EASY

A vanilla HTML/CSS/JavaScript hostel mess preference app for NSSCE. Supabase stores preferences; the app generates separate Excel workbooks for Second, Third, and Fourth Year for a selected date.

## Included

- Academic year, room, and individual student preference selection.
- Daily menus Sunday–Saturday.
- Monday/Wednesday main-dish and bakery choices.
- Thursday Chicken/Veg plus one combined Appam / Pathiri / Porotta quantity.
- Supabase save/load/update via an Edge Function.
- Separate year-specific Excel files with Student Preferences, Food Summary, and Submission Status sheets.
- ZIP download containing all three workbooks.
- Password-protected Clear All Submissions action, seven-day password expiry, administrator-authorized renewal, audit logging, and failed-attempt rate limiting.
- Responsive layout and placeholder roster.

## Important: replace the sample roster

Edit `students.js`. Give every student a unique, stable ID. The roster is delivered to the browser and is therefore public. Do not put private student information in it.

## 1. Create a Supabase project

Create a project at Supabase. In `supabase.js`, replace:

- `https://YOUR-PROJECT.supabase.co`
- `YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY`

Use only the project URL and publishable/anon key in frontend code. **Never place the service-role key in frontend files.**

## 2. Create database tables

Run `supabase/schema.sql` in Supabase SQL Editor. It creates the preference, admin settings, audit, and rate-limit tables. RLS is enabled and no public table policies are added; the Edge Function is the database API.

## 3. Deploy the Edge Function

Install the Supabase CLI and sign in, then from the project folder:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase functions deploy mess-admin
```

Set the secrets for the function:

```bash
supabase secrets set MESS_ADMIN_RENEWAL_SECRET="a-long-random-admin-renewal-secret"
```

Supabase provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to deployed Edge Functions. Verify these are available in the function environment. Do not expose the service-role key in the frontend.

The `MESS_ADMIN_RENEWAL_SECRET` is a separate administrative secret used to renew the weekly clear password. Store it in a password manager; do not commit it to Git.

## 4. Set the initial weekly clear password

1. Serve the app locally or deploy it.
2. Open the Clear All Submissions dialog.
3. Choose **Set / renew password**.
4. Enter the `MESS_ADMIN_RENEWAL_SECRET` configured in Supabase.
5. Set a strong weekly password (at least 12 characters).
6. The backend stores a PBKDF2 hash and an expiry timestamp, and sets the password to expire after seven days.

Renewal invalidates the previous weekly password. The backend enforces expiry; browser clocks are not trusted.

## 5. Run locally

Use a local static server rather than opening `index.html` as a file. For example, with Python installed:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

The HTML uses CDN links for Supabase JS, SheetJS, and JSZip, so an internet connection is required.

## 6. Deploy the frontend

Deploy `index.html`, `styles.css`, `students.js`, `app.js`, `supabase.js`, and `reports.js` to a static host such as Netlify, Vercel static hosting, or GitHub Pages. Keep the Supabase Edge Function deployed separately.

## How the weekly clear password works

- Password status is checked by the server.
- The weekly password is stored as a PBKDF2 hash in `mess_admin_settings`.
- It expires after exactly seven days.
- Renewal requires the separate `MESS_ADMIN_RENEWAL_SECRET`.
- Clearing requires password verification and a second explicit confirmation.
- The backend clears only `mess_preferences`.
- Audit records and admin settings are preserved.
- Failed attempts are limited to five per source in a 15-minute window.

## Security limitations and production checklist

**This application does not authenticate students.** A selected name is not proof of identity. Anyone who can reach the public app can potentially submit or update a record for a known roster ID. This design follows the no-student-login requirement, but it cannot provide strong per-student identity assurance.

Before production use:
- Review and test Edge Function rate limiting and logging.
- Restrict report access if preference data should not be public.
- Consider adding an authenticated mess-secretary role for reports and password renewal.
- Set CORS `Access-Control-Allow-Origin` to the actual deployed origin instead of `*` if appropriate.
- Back up data before using Clear All Submissions.
- Test the clear workflow in a non-production Supabase project first.
- Do not share the admin renewal secret or weekly password in group chats.
- Check the Edge Function logs after deployment.

## Reporting behavior

For the selected date, the report dashboard offers:
- `MESS_EASY_Second_Year_Report_YYYY-MM-DD.xlsx`
- `MESS_EASY_Third_Year_Report_YYYY-MM-DD.xlsx`
- `MESS_EASY_Fourth_Year_Report_YYYY-MM-DD.xlsx`

Each workbook has:
1. Student Preferences
2. Food Summary
3. Submission Status

The optional ZIP contains these three workbooks separately. Thursday's combined quantity is summed separately from Chicken/Veg counts.

## Roster edits

`students.js` is the source of truth for the roster used to show students and calculate missing submissions. Use stable IDs, and keep IDs unchanged across room/name changes where possible. A public JavaScript roster is visible to all visitors.
