# Classroom Apps — instructions for Claude

This repo holds **student-facing** web apps for a high school social studies class, plus the
teacher's moderation page. It is deliberately **completely separate** from the teacher's private
`teacher-hub` repo: no shared code, keys, links or databases.

## Non-negotiable rules (apply to every change)

1. Student apps must **never require personal information**: no names, emails, student IDs,
   birthdays, photos, locations, or accounts. Students join only with a class code.
2. Student apps must **never store personally identifiable information**: no cookies, no
   analytics/trackers, no third-party embeds that track, no IP/device logging, no camera, microphone,
   location or file uploads. Only `sessionStorage` for the random participant token.
3. Everything must be **appropriate for high school students**: no open chat or direct
   messaging between students; student answers are hidden from classmates until the teacher approves them.

If a request would break a rule, stop and explain why instead of building it.

## Architecture

- Plain HTML/CSS/JS, nothing is compiled. Hosted on Cloudflare Pages (output dir `/`). The Pages **build command is
  `node tools/privacy-check.mjs`**, the privacy gate: if it fails, nothing is published.
- **Privacy enforcement (never weaken it):** the `/*` rule in `_headers` is the site-wide security policy (only this site
  + the student Supabase project, no frames, no camera/mic/location). `tools/privacy-check.mjs` refuses to publish if
  that rule changes or is overridden, and scans every app. Never edit the `/*` rule, the checker's rules, or the
  vendor hashes to make an app pass. Change the app instead. If a change to the policy seems truly needed, stop and
  ask the teacher, and explain the privacy impact. Other `_headers` rules may only add X-Robots-Tag,
  X-Frame-Options or Cache-Control; per-app restrictions go in a `<meta http-equiv="Content-Security-Policy">` tag.
- Code rules the gate enforces: all JS in `.js` files (no inline `<script>`, no `onclick=`); no `fetch`/XHR/WebSocket
  (bundle data as `.js` files); no localStorage/cookies; no iframes or outside URLs for scripts, styles, images or
  fonts; no `innerHTML` in student apps; no `window.open` or `location.href =`.
- `config.js` (root): the **student** Supabase URL + anon key, and the `CLASSROOM_APPS` list.
  Never put a `service_role`/secret key anywhere. Never use the teacher's personal Supabase project.
- `vendor/`: local copies of `supabase-js-2.45.4.js` and `qrcode-generator-1.4.4.js`.
  Do not load scripts from CDNs.
- `supabase/student-schema.sql`: the database. Students (role `anon`) have **no table access**.
  They can only call four RPC functions:
  `join_session(p_code)`, `session_status(p_token)`,
  `submit_response(p_token, p_prompt_key, p_payload jsonb)`, `approved_responses(p_token, p_prompt_key)`.
  Submissions are screened server-side, stored as `pending`, and deleted when the session expires.
- `teacher/`: the teacher's page (locked by Cloudflare Access on the `/teacher` path).
- `quick-response/`: the reference student app. Copy its patterns.

## Adding a new student app

1. Create a folder named with the app's slug, e.g. `timeline-sort/`, containing `index.html`
   (+ optional `app.js`). Load `../config.js` and `../vendor/supabase-js-2.45.4.js` only if it
   needs the database.
2. **Prefer no database at all** (sorting, timelines, self-checking quizzes work fully in the browser).
3. If it needs saved answers, use only the four RPC functions above with
   `createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })`.
   Store answers as small JSON in `p_payload`; use `p_prompt_key` (`^[a-z0-9_-]{1,40}$`) per question.
   Read `?code=` from the URL to prefill the join code (the teacher's QR code links there).
4. Add the app to `window.CLASSROOM_APPS` in `config.js` (`slug`, `name`, `path`, `description`, `group`, `icon`).
   That list drives the student home page (`index.html` + `home/home.js`), so the app appears there automatically.
   Add `usesSessions: true` only if it uses class codes (then the teacher can start sessions for it); use
   `hidden: true` to keep it off the home page. The privacy check fails if an app folder is missing from the list.
5. Prefer multiple choice, sliders, drag-and-drop over free text; limit any free text length.
6. Make it work on a phone-sized screen and a school Chromebook; support light and dark mode.
7. Build all DOM from user/student data with `textContent` (never `innerHTML`).
8. Do **not** change the database schema to store anything about students. If a schema change is
   truly needed, add a new file `supabase/NNN-description.sql` (never edit tables in place) and
   tell the teacher to run it in the **student** project's SQL Editor.
9. Run `node tools/privacy-check.mjs` and `node tools/privacy-browser-test.mjs`; both must pass.
10. Walk through `PRIVACY-CHECKLIST.md` and report the result.
11. Test it (Playwright + Chromium are available in cloud sessions).

## When you finish

Always end your final message with a **"Add to your Teacher Hub dashboard"** block the teacher
can copy into the dashboard's **＋ Add app** form:

- **Name:** …
- **Link:** `https://<student site>/<slug>/`  (ask for the student site address if unknown)
- **Who is this for:** Student-facing
- **Suggested group / icon / tags:** …
- **Description:** one short sentence

Never edit the `teacher-hub` repository from a classroom-apps task.
