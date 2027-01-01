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

## What's in this repo

| Folder / file | What it is | Who uses it |
|---|---|---|
| `index.html` | **Student home page**: lists every student app from `CLASSROOM_APPS` in `config.js`, grouped by topic (no sign-in, no network access, no link to the teacher page) | Students |
| `teacher/` | **Classroom Control**: create sessions, show join codes, review answers, manage blocked words | Only you (locked with Cloudflare Access) |
| `quick-response/` | **Quick Response**: students join with a code and answer one question; approved answers appear for the class | Students |
| `japan-resources/` | **Japan's Resource Problem Before WWII**: short starter activity for a lesson on the rise of Japanese militarism. Map of Asia in 1935 (hover or click a country for its raw materials; resource buttons draw arrows from Japan's suppliers), a chart of how much of each resource Japan imported, a chart of its eight biggest suppliers and what it bought from each, three context facts and five discussion questions. Trade figures come from the 1936 *Statistical Yearbook of Imperial Japan*. Content is in `data.js`; rebuild the map with `tools/build_map.py`. No database, no sign-in | Students |
| `pacific-war-map/` | **Island Hopping in the Pacific**: interactive 1939-borders map with a Dec 1941 – Sep 1945 timeline of Pacific War battles. No database, no sign-in | Students |
| `mediterranean-war-map/` | **War in the Mediterranean & North Africa**: interactive 1939-borders map with a September 1939 – May 1945 timeline of 140 land, sea, air, amphibious and political events in 12 campaigns (Western Desert, East Africa, Malta, the Balkans, the Middle East, Vichy vs. Free French, Torch & Tunisia, Italy, the Aegean, southern France). The land is shaded month by month by who controlled it; defensive lines and supply routes appear when in use. Includes event search, a "big picture" summary for each stage of the war, key people, a glossary and a self-checking quiz. No database, no sign-in | Students |
| `europe-war-map/` | **World War II in Europe**: interactive 1939-borders map with an August 1939 – May 1945 timeline of 277 land, sea, air, amphibious and political events in 16 campaigns (Poland & the West 1940, Scandinavia & Finland, the Battle of Britain & Blitz, the Atlantic & Arctic, the strategic bombing of Germany, four stages of the Eastern Front, the Siege of Leningrad, the Mediterranean, Italy, D-Day to the Bulge, the invasion of Germany, and occupation, resistance & the Holocaust). The land is shaded month by month by who controlled it; defensive lines, front lines and convoy/supply routes appear when in use. Includes a guided tour, event search, "big picture" stages, key people, glossary, the war in numbers and a self-checking quiz. No database, no sign-in | Students |
| `wwii-timeline/` | **World War II: Three Theaters Timeline**: three stacked timelines (Pacific, European, Mediterranean & North African, 1931–1946) with 628 color-coded political, military and other events, each with a full date. Timelines move together or separately (master switch plus a link button on each), category and "key events only" filters per timeline or for all three, a "meanwhile in the other theaters" view for every event, search, jump-to-date, zoom, and a printable list. Most battles come from the three WWII map apps (rebuild with `node wwii-timeline/tools/build-base-data.mjs`); extra events are in `wwii-timeline/data-*.js`. No database, no sign-in | Students |
| `wwii-people/` | **People of World War II**: illustrated encyclopedia of 180 leaders, commanders, resisters, scientists, victims and witnesses, with key events, loyalties and beliefs, life before and after the war, facts, battles with commanders and units, themed collections, events list, compare, table, quiz and glossary. No database, no sign-in | Students |
| `presidents/` | **U.S. Presidents Reference**: encyclopedia of all 45 presidents (47 presidencies) with elections, Congress control, cabinet, Supreme Court appointments, policies, events, laws, fun facts, plus timeline, compare, sortable table, self-checking quiz and glossary. Portraits stored locally. No database, no sign-in | Students |
| `us-government/` | **How the U.S. Government Works**: interactive diagram of the federal, state, local, tribal and territorial governments (the People and Constitution; Congress, its leaders, committees and agencies; the president, EOP, all executive departments and independent agencies; the federal courts; state branches; counties, cities, townships, school and special districts) with lines for hierarchy, who chooses whom, checks and balances and federalism. Click any box for its role, powers, how it is chosen, term, qualifications, size, connections and history. A 1781–2026 year slider (with play and 76 turning points) adds and removes offices, renames departments and updates selection methods and sizes for that year, including the Articles of Confederation government. Also: color by branch / selection method / level, outline view, "who's chosen how" table, seven step-by-step processes traced on the diagram, then-and-now comparison, timeline, glossary and quiz. Settings are kept only in the page address. No database, no sign-in | Students |
| `nazi-government/` | **How the Nazi State Worked, 1933–1945**: interactive diagram of 110 offices and bodies of Nazi Germany (legal basis, Hitler's offices, ministries and special authorities, courts, Nazi Party, SS and police, armed forces, regional and local government, occupied Europe) with lines for hierarchy, appointment, control, shared officeholders and rivalry. Click any box for its role, powers, how it was filled, officeholders with dates, law and reading. A January 1933 – June 1945 date slider (with play and 54 dated changes) adds, removes and renames offices and officeholders. Also: outline, "who's chosen how" table with CSV download, people, six step-by-step processes, date comparison, timeline, historians' debates, glossary, quiz and sources. Kept off the student home page with `hidden: true` in `config.js` (anyone with the link can still open it). Settings are kept only in the page address. No database, no sign-in | Teacher (safe for students) |
| `d-day-normandy/` | **D-Day & the Battle for Normandy**: map of southern England, the Channel and Normandy with the five beaches and assault units, airborne drop zones, Allied plan and German defense tabs, an Omaha Beach close-up (clickable cross-section of the layered defenses with a tide slider, plus sectors, draws and strongpoints), a D-Day and campaign timeline and a 12-question self-check quiz. No database, no sign-in | Students |
| `battle-of-the-bulge/` | **The Battle of the Bulge, 1944–45**: map from Antwerp to the German border with front lines for ten dates traced from U.S. Army campaign maps, four battle-plan maps (German goal, order of battle on December 16, Allied answer, closing the bulge), the battle in 15 steps with "What would you do?" decisions, two side views (roadblock, thin front line), tabs for context, strength, tactics and challenges, and outcome, a student guide and a 12-question quiz. Base map built by `tools/build_map.py`. No database, no sign-in | Students |
| `battle-of-berlin/` | **The Battle of Berlin, 1945**: map from the Elbe to the Oder that zooms down to the streets around the Reichstag, with front lines for ten dates (April 15 and 25 traced from a U.S. Army map, the others estimated), six plan maps (Soviet plan, German plan, order of battle on April 16, Seelow close-up, Americans at the Elbe, inside Berlin), the battle in 15 steps with "What would you do?" decisions, two side views (Seelow Heights, street fight), tabs for context, strength, tactics and challenges, and outcome, a student guide and a 12-question quiz. Base map and front lines built by `tools/build_map.py` and `tools/build_fronts.py`. No database, no sign-in | Students |
| `battle-of-el-alamein/` | **The Second Battle of El Alamein, 1942**: map from Mersa Matruh to Alexandria with front lines for nine dates and the minefields (after a CC BY map), four battle-plan maps with German, Italian and Allied orders of battle, thirteen battle steps with "What would you do?" questions, three side views, strength, tactics, outcome, student guide and quiz. No database. |
| `battle-of-peleliu/` | **The Battle of Peleliu**: map of the island and its reef traced from a Marine Corps map, with clickable Japanese defenses, the U.S. order of battle, the five landing beaches and the beaches planners rejected, three side views (the reef and beach with five moments to step through, the Point, and a cutaway of a fortified ridge), a 12-step battle walk-through (the first three days in detail, then stages to November 27, 1944), context, strength and outcome pages, glossary, printable student guide and a 12-question self-check quiz. No database, no sign-in | Students |
| `battle-of-iwo-jima/` | **The Battle of Iwo Jima**: map of the island traced from the Marine Corps landing-plan map, with clickable Japanese defenses, the U.S. order of battle and color-coded landing beaches, two side views (the landing beach with a D-Day clock slider, and a cutaway of a fortified hill), an 11-step battle walk-through (the first three days in detail, then stages to March 26, 1945), context, strength and outcome pages, glossary and a 12-question self-check quiz. No database, no sign-in | Students |
| `nation-on-the-move/` | **A Nation on the Move: Immigration, Cities & the West, 1850–1920**: interactive U.S. map for every census 1850–1920, colored by population, density, growth, region share, urban %, foreign-born % or number, where 12 immigrant groups settled, enslaved population (1850/1860) or state/territory status, with overlays for the largest cities, arrows sized by immigrant arrivals from each world region, and the moving center of population. Charts: arrivals by decade and origin (with key events), immigrants living here by birthplace, growth of the largest cities, westward movement, a state comparison tool and a sortable table. Also: study guide with 12 questions that set up the map, a 10-question self-checking quiz, glossary and data notes (U.S. Census / DHS figures). Play button animates the decades. No database, no sign-in | Students |
| `ww1-trenches/` | **The Trenches of the Western Front**: draggable, zoomable trench map of a representative British and German sector (1915, 1916 and 1917–18 versions) in the style of a 1916 British trench map, with aerial-photo and modern styles. Click any feature (front, support, reserve, communication trenches and saps; no man's land, craters, mine craters and wire; machine guns, pillboxes, mortars and snipers; artillery, observation posts and balloons; company to division HQs and telephone lines; dugouts, aid posts and dressing stations; dumps, railways and roads; mine tunnels; contours and grid references) for an explanation, facts and primary-source quotes. Also: layer key, five guided tours, a 1916 vs 1917–18 attack simulator, distance measuring, a find-it challenge, time of day, rain, optional generated sound, clickable cross-sections (British and German) and a plan of a fire trench, background reading, daily routine, glossary, quiz and sources. No database, no sign-in | Students |
| `ww1-western-front/` | **The Western Front, 1914–1918**: interactive map of western Europe with the borders of 1 August 1914 (CShapes 2.0) and a monthly timeline from August 1914 to the Armistice. 33 dated front lines (with the previous line shown dashed and enemy-held land hatched), alliance colours that change as countries join or leave the war, and 120 events placed where they happened, coloured by 14 campaigns and shaped by type, each with dates, place, nations, commanders, result, approximate casualties, description and significance. Includes search, filters (campaign, type, nation, importance), layers (rivers, 1914 border, Alsace-Lorraine, today's borders, grid), three map styles, km/miles, play-through animation, a 29-stop guided tour, world-events markers, campaign summaries, a table of all events, glossary and sources. No database, no sign-in | Students |
| `battle-of-britain/` | **Battle of Britain Simulation**: students choose how many raids to fight (1–10) and run the Dowding System for each (Filter Room → Group 11 HQ → Sector Station → Squadrons) using randomly generated raid cards (the 5 handout cards are still available), the 11 Group map, squadron tote board and dice rules from the handouts; builds printable Raid Reports. No database, no sign-in | Students |
| `battle-of-the-atlantic/` | **Battle of the Atlantic**: students command the escorts of ten real convoys from 1940 to 1944 (SC 7, HX 84, HX 112, HG 76, SC 107, HX 229, ONS 5, ONS 18/ON 202, WEP 3 and a December 1944 HX convoy) with the escort technology, aircraft, intelligence and U-boats of each date. They hunt submerged U-boats on an interactive Asdic (sonar) plot (with depth-finding Type 147B and Squid in 1944), pick surfaced U-boats out of the clutter on a night radar plot, fight gun actions against U-boats forced to the surface (starshell, ramming, boarding), and defend HX 84 against the surface raider Admiral Scheer. A **U-boat side** lets them command a real U-boat of the pack against the same convoys (shadowing, radio reports and HF/DF, night attacks, torpedo fans, Metox, escaping depth-charge hunts), with the computer running era-accurate Allied escorts; tracks ships and tonnage sunk and U-boats sunk against history, with a logbook, technology timeline and yearly-losses charts. No database, no sign-in | Students |
| `nuclear-deterrence/` | **Balance of Terror: Cold War Nuclear Strategy**: students play the Deterrence Game (DISARM / ARM / RETALIATE point matrix with signaling, vs. a mystery computer leader or a classmate on one device), advise Eisenhower through seven real Massive Retaliation crises (1953–58) during nuclear asymmetry, explore a 1945–1991 warhead chart from asymmetry to parity, and command forces in the Strike Room (Round 1: one exposed silo each → first strike; Round 2: + hidden submarine and bombers → second strike; Round 3: full triad → MAD; Round 4: the 1983 false alarm). Ends with a concept chain, term matching, self-checking quiz and printable report. No database, no sign-in | Students |
| `korean-war/` | **You Decide: Intervening in Korea**: role-play simulation in groups of 4 (Diplomat, General, Intelligence Analyst, Politician) advising Truman through three decisions (June 1950 invasion, crossing the 38th parallel, the MacArthur crisis) with the class primary sources, then what actually happened on maps of each stage of the war. Ends with after-the-war consequences, a self-check and a worksheet summary students can copy. No database, no sign-in | Students |
| `korean-war-map/` | **The Korean War, 1945–1953**: interactive map and timeline (Aug 1945 – Jul 1953). Territory shaded by who controlled it, with front lines that change on key dates (38th parallel, Pusan Perimeter, Inchon, the Yalu, Hungnam, the stalemate, the DMZ); country and zone names that change with the date (Manchukuo, occupation zones, ROK/DPRK, PRC, occupied Japan); about 150 land, sea, air and political events by official campaign; troop-movement arrows, MiG Alley, guided tour, search and filters, nations and people, a self-check quiz and glossary. No database | Students |
| `cold-war-map/` | **The Cold War World, 1939–2001**: world map whose borders change month by month (CShapes 2.0 historical borders), with a timeline slider, 276 events in 15 categories, countries colored by Cold War alignment (with notes explaining each judgment), NATO / Warsaw Pact overlays, ten other alliances (SEATO, CENTO, ANZUS, Rio Pact, COMECON, Non-Aligned Movement …), the Iron Curtain, nuclear-armed states, leaders and the Doomsday Clock. No database, no sign-in | Students |
| `cold-war-espionage/` | **Cold War Espionage Atlas**: world map (with Europe, Germany and a Berlin diagram) and a linked timeline of 108 espionage events, 1943–2001, tagged by discipline (HUMINT, SIGINT, IMINT, technical, covert action, active measures, counterintelligence, liaison missions) and by side; intelligence HQs, listening stations and liaison-mission sites; reference sections on the CIA, KGB, other services, military liaison missions and tradecraft; 32 spy files with motive/fate charts and side-by-side comparison; glossary, sources, guided tours, quiz, and shareable lesson links. Base map generated from `cold-war-map` data by `tools/build_basemap.mjs`. No database, no sign-in | Students |
| `config.js` | Student Supabase URL + anon key, and the list of student apps | Everything |
| `supabase/student-schema.sql` | Database setup for the **student** project | — |
| `vendor/` | Local copies of the Supabase and QR-code libraries | — |

## Putting it online (one time)

1. **Connect the student Supabase project.** Put the **student** project's Project URL and anon key into `config.js`. Don't include `/rest/v1/` at the end of the URL.
2. **Cloudflare Pages:** go to **Workers & Pages → Create → Pages → Connect to Git** and choose `classroom-apps`.
   - Framework preset: **None**. Build command: `node tools/privacy-check.mjs`. Output directory: `/`.
   - The build command is the privacy gate: if any app breaks the privacy rules, the build fails and Cloudflare keeps the last good version live. **Don't remove it.**
   - Add your student domain under **Custom domains**, if you have one.
3. **Lock only the teacher page** with Cloudflare Access, using the same steps as Teacher Hub:
   - Go to **Zero Trust → Access → Applications → Add → Self-hosted**.
   - Add each address for this site **with the path `teacher`**, e.g. domain `classroom-xyz.pages.dev`, path `teacher`. Also add your custom domain with path `teacher`.
   - Policy: **Allow** → **Emails** → your email. Login method: **One-time PIN**.
   - Test in a private window: `/teacher/` should ask for a code, but `/quick-response/` must open **without** any login.
   - Don't lock the whole site. Students must be able to open the apps.
4. **Student Supabase project → Authentication → URL Configuration:**
   - **Site URL**: `https://YOUR-STUDENT-SITE/teacher/`
   - **Redirect URLs**: add that same address.

## Running a class activity

1. Open `https://YOUR-STUDENT-SITE/teacher/` and sign in. You'll enter the Cloudflare code, then click the Supabase email link the first time.
2. **Start a class session**: pick the app, type the question as the label, and choose when it auto-deletes (1–30 days).
3. Click **Show code** and project it. Students scan the QR code or type the address and 6-letter code.
4. Click **Review answers**. New answers show under **To review** and refresh every 8 seconds.
   - **✓ Approve** shares an answer with the class. **Hide** keeps it from the class. **Delete** removes it permanently.
   - **Approve all** approves everything waiting.
   - Removing a student under **Students** deletes all of their answers.
5. When you're done, click **Close** so no one else can join or answer. Use **Delete now** to erase everything immediately; otherwise it's deleted automatically when it expires.
6. **Blocked words** tab: add or remove words, and test a sentence to see whether it would be accepted.

### Doing the same things in the SQL Editor (backup option)

```sql
select * from public.create_class_session('quick-response', 'Period 3 – Causes of WWI', 3);
update public.responses set status = 'approved' where id in (12, 13, 15);
update public.class_sessions set is_open = false where join_code = 'K7QM2X';
delete from public.class_sessions where join_code = 'K7QM2X';
insert into public.blocked_terms (term) values ('someword') on conflict do nothing;
```

## Adding a new student app

1. Create a folder, e.g. `timeline-sort/`, with an `index.html` and an `app.js` (all code goes in `.js` files; inline `<script>` and `onclick=` are blocked). If it needs the database, load `../config.js` and `../vendor/supabase-js-2.45.4.js`. Use `quick-response/` as a starting point.
2. Add it to the `CLASSROOM_APPS` list in `config.js` (`slug`, `name`, `path`, `description`, `group`, `icon`). It then appears on the student home page automatically. Add `usesSessions: true` only if it uses class codes, so it appears in the teacher page's **App** menu. Use `hidden: true` to keep it off the home page until it's ready. The privacy check refuses to publish if an app folder is missing from this list.
3. Run `node tools/privacy-check.mjs` and `node tools/privacy-browser-test.mjs`. Both must pass.
4. Go through `PRIVACY-CHECKLIST.md` before students use it.

## Calling the database from a student app

In `index.html`: `<script src="../config.js"></script>`, `<script src="../vendor/supabase-js-2.45.4.js"></script>`, `<script src="app.js"></script>`. Then in `app.js`:

```js
  // STUDENT project values only (from config.js)
  const cfg = window.CLASSROOM_CONFIG;
  const db = supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },  // students never sign in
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
```

Many activities (sorting, timelines, self-checking quizzes) **need no database at all**. That's the safest option, so use it whenever you can.

## Privacy enforcement (automatic)

Every app on this site is held to the privacy rules automatically. Nothing depends on remembering a checklist.

1. **Site-wide security policy (`_headers`, the `/*` rule).** Every page, including apps not yet built, gets headers that make the student's browser:
   - load scripts, styles, images and fonts **only from this site**
   - connect **only to this site and the student Supabase project**
   - block iframes, embeds, plug-ins and form submissions to other sites
   - turn off camera, microphone, location, USB, payment and similar features, and send no referrer
   A page can add restrictions of its own (the offline apps add `connect-src 'none'`) but can never remove these.
2. **Privacy gate (`tools/privacy-check.mjs`)** runs as Cloudflare's build command and on every GitHub push. It refuses to publish the site if:
   - the site-wide headers are missing, changed, removed, or overridden by another rule
   - there is any server-side code (Pages Functions, workers, proxies) or an unapproved file type
   - any page uses trackers, cookies, localStorage, outside scripts/styles/images/fonts, iframes, inline scripts, direct network calls, redirects from code, or `innerHTML`
   - a student page asks for an email, phone number, password, file, camera, or personal-information autofill
   - a student app touches the database other than through the four student functions, or keeps a login
   - a `vendor/` library differs from the reviewed copy, a secret database key appears anywhere, or a database script gives students table access or adds a personal-information column
3. **Browser test (`tools/privacy-browser-test.mjs`).** Serves the site with the real headers, opens every app in Chromium, and fails on any outside connection, policy violation, cookie, localStorage use or JavaScript error. It also proves on each page that an outside script, an outside data request and an iframe are blocked.

When you add the Supabase URL to `config.js`, also add it to `connect-src` in `_headers`. The privacy gate prints the exact line.

## Hosting

- Cloudflare Pages project connected to this repo, on its **own** domain (not a subdomain of your personal one, and without your name in it).
- No analytics of any kind, including Cloudflare Web Analytics. Leave it **off** in the Cloudflare dashboard (the site-wide security policy would block its script anyway).
- Ask your school's IT department to allow the domain on the student web filter **before** the first lesson.
- Check with your district about any approval process for classroom web tools.
