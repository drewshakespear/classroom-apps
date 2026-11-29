# Classroom Apps (student-facing)

Web apps my students use in lessons. **Completely separate** from my personal Teacher Hub:

- separate GitHub repository
- separate Cloudflare Pages project and domain
- separate Supabase project
- no shared code and no shared keys

## Non-negotiable rules for every student app

1. **No personal information is required**, including names.
2. **No personally identifiable information is stored.**
3. **Everything is appropriate for high school students.**

Check every new app against [`PRIVACY-CHECKLIST.md`](PRIVACY-CHECKLIST.md) before students see it.

## Student Supabase project setup (one time)

1. supabase.com → **New project** → name it something like `classroom-apps`. Don't use your name or the school's name.
2. **SQL Editor → New query** → paste all of `supabase/student-schema.sql` → **Run**.
   - If you get an error about `pg_cron`, go to **Database → Extensions**, enable **pg_cron**, and run the file again. It's safe to re-run.
3. **Authentication → Sign In / Providers**:
   - turn **off** "Allow new users to sign up"
   - make sure **Anonymous sign-ins** is **off** (students never sign in at all)
4. **Authentication → Users → Add user → Create new user** with *your* email (tick *Auto confirm*). This is the teacher login.
5. Back in the **SQL Editor**, register yourself as the teacher (change the email):
   ```sql
   insert into public.teacher_accounts (user_id)
   select id from auth.users where email = 'you@yourschool.org';
   ```
6. **Project Settings → API**: the **Project URL** and **anon public** key are what student apps use. Never put the `service_role` key in any app.

## How the database protects students

| Protection | How |
|---|---|
| No names | Students enter a class code and the database assigns a random nickname ("Brave Otter"). Students can't choose or type a nickname. |
| No direct data access | Students' browsers can't read or write any table. They can only call 4 functions: `join_session`, `session_status`, `submit_response`, `approved_responses`. |
| Personal info blocked | Every answer is scanned. Emails, phone numbers, links, @handles, street addresses, and ID-number patterns are rejected with a friendly "please revise" message. |
| Inappropriate words blocked | Whole-word blocked-word list, which also catches tricks like `sh1t`. History words like "Dickens" or "Tricky Dick" are *not* blocked. |
| Teacher moderation | New answers are `pending`. Classmates see only answers you mark `approved`. |
| Automatic deletion | Each session expires after 7 days by default (30 days max). A daily job deletes expired sessions **and every nickname and answer in them**. |
| Spam limits | Up to 200 participants per session and 100 answers per participant. |

**Not caught automatically:** a student typing a classmate's *name* inside an answer. Moderation covers this, since nothing is shown to the class until you approve it. Hide or delete anything like that.

## Teacher tasks (SQL Editor, for now)

```sql
-- Start a session: app name, label, days until it auto-deletes (1–30)
select * from public.create_class_session('timeline-sort', 'Period 3 – Causes of WWI', 3);
--  → gives you a 6-character join code, e.g.  K7QM2X

-- See answers
select r.id, p.nickname, r.prompt_key, r.payload, r.status, r.created_at
from public.responses r join public.participants p on p.id = r.participant_id
join public.class_sessions s on s.id = r.session_id
where s.join_code = 'K7QM2X' order by r.created_at;

-- Approve, hide, or delete
update public.responses set status = 'approved' where id in (12, 13, 15);
update public.responses set status = 'hidden'   where id = 14;
delete from public.responses where id = 16;

-- Close a session early, or delete it (and everything in it) right now
update public.class_sessions set is_open = false where join_code = 'K7QM2X';
delete from public.class_sessions where join_code = 'K7QM2X';

-- Add words to the blocked list (lowercase)
insert into public.blocked_terms (term) values ('someword') on conflict do nothing;
```

A point-and-click teacher view (`/teacher`, protected by Cloudflare Access) can be added to this repo later so you don't need SQL.

## Calling the database from a student app

```html
<script src="vendor/supabase-js-2.45.4.js"></script>
<script type="module">
  // STUDENT project values only
  const db = supabase.createClient("https://YOUR-STUDENT-PROJECT.supabase.co", "STUDENT-ANON-KEY", {
    auth: { persistSession: false },            // students never sign in
  });

  // 1. Join with the code on the board
  const { data, error } = await db.rpc("join_session", { p_code: "K7QM2X" });
  const me = data[0];   // { participant_token, nickname, app_slug, session_label }
  sessionStorage.setItem("token", me.participant_token);  // gone when the tab closes

  // 2. Submit an answer (any small JSON)
  const res = await db.rpc("submit_response", {
    p_token: me.participant_token, p_prompt_key: "q1", p_payload: { text: "The assassination of..." },
  });
  if (res.error) alert(res.error.message);   // friendly message, e.g. "can't include links"

  // 3. Show classmates' approved answers
  const shared = await db.rpc("approved_responses", { p_token: me.participant_token, p_prompt_key: "q1" });
</script>
```

Many activities (sorting, timelines, self-checking quizzes) **need no database at all**. That's the safest option, so use it whenever you can.

## Hosting

- Cloudflare Pages project connected to this repo, on its **own** domain (not a subdomain of your personal one, and without your name in it).
- Don't add Google Analytics or similar trackers. If you want visit counts, use Cloudflare Web Analytics, which doesn't use cookies.
- Ask your school's IT department to allow the domain on the student web filter **before** the first lesson.
- Check with your district about any approval process for classroom web tools.
