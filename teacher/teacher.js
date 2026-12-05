/* =====================================================================
   Classroom Control — teacher page for the STUDENT Supabase project
   ===================================================================== */
(() => {
  "use strict";

  const CFG = window.CLASSROOM_CONFIG || {};
  const APPS = window.CLASSROOM_APPS || [];
  const REFRESH_MS = 8000;

  // ------------------------------------------------------------------
  // Helpers
  // ------------------------------------------------------------------
  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === "class") el.className = v;
      else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
    }
    return el;
  }
  const $ = (s) => document.querySelector(s);
  const main = $("#main");

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 3000);
  }
  function fail(error, what) {
    if (!error) return false;
    console.error(error);
    toast(`${what || "Something went wrong"}: ${error.message || error}`);
    return true;
  }
  const appInfo = (slug) => APPS.find((a) => a.slug === slug) || { slug, name: slug, path: "/" + slug + "/" };
  const joinUrl = (s) => new URL(appInfo(s.app_slug).path + "?code=" + s.join_code, location.origin).href;
  const isLive = (s) => s.is_open && new Date(s.expires_at) > new Date();

  function timeUntil(date) {
    const ms = new Date(date) - new Date();
    if (ms <= 0) return "expired";
    const hrs = ms / 36e5;
    if (hrs < 1) return Math.ceil(ms / 6e4) + " min";
    if (hrs < 48) return Math.round(hrs) + " hours";
    return Math.round(hrs / 24) + " days";
  }
  function timeAgo(date) {
    const s = (new Date() - new Date(date)) / 1000;
    if (s < 60) return "just now";
    if (s < 3600) return Math.floor(s / 60) + " min ago";
    if (s < 86400) return Math.floor(s / 3600) + " h ago";
    return new Date(date).toLocaleDateString();
  }

  // ------------------------------------------------------------------
  // Supabase
  // ------------------------------------------------------------------
  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) {
    main.replaceChildren(h("div", { class: "center" }, h("div", { class: "card stack" },
      h("h2", {}, "Not connected yet"),
      h("p", { class: "muted" }, "Add your STUDENT Supabase project's URL and anon key to config.js at the top of this repository."))));
    return;
  }

  const sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
    auth: { storageKey: "classroom-teacher-auth", persistSession: true, detectSessionInUrl: true },
  });

  let user = null;
  let view = "sessions";
  let detailId = null;
  let statusFilter = "pending";
  let promptFilter = "all";
  let autoRefresh = true;
  let timer = null;
  let renderSeq = 0; // newer renders cancel older, still-loading ones

  // ------------------------------------------------------------------
  // Sign in
  // ------------------------------------------------------------------
  function showSignIn(message) {
    $("#tabs").hidden = true;
    $("#account").hidden = true;
    const msg = h("p", { class: "muted", role: "status" }, message || "");
    const email = h("input", { type: "email", required: true, autocomplete: "email" });
    const form = h("form", { class: "stack" },
      h("label", {}, "Teacher email", email),
      h("button", { class: "btn primary", type: "submit" }, "Send sign-in link"));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.textContent = "Sending…";
      const { error } = await sb.auth.signInWithOtp({
        email: email.value.trim(),
        options: { shouldCreateUser: false, emailRedirectTo: location.origin + location.pathname },
      });
      msg.textContent = error ? "Couldn't send link: " + error.message : "Check your email for the sign-in link.";
    });
    main.replaceChildren(h("div", { class: "center" }, h("div", { class: "card stack" },
      h("h2", {}, "Teacher sign-in"),
      h("p", { class: "muted" }, "We'll email you a one-time sign-in link."),
      form, msg)));
  }

  async function start(session) {
    user = session ? session.user : null;
    if (!user) { stopTimer(); showSignIn(); return; }
    const { data: ok, error } = await sb.rpc("is_teacher");
    if (fail(error, "Couldn't check your account")) return;
    if (!ok) {
      main.replaceChildren(h("div", { class: "center" }, h("div", { class: "card stack" },
        h("h2", {}, "Almost there"),
        h("p", {}, "You're signed in as ", h("b", {}, user.email), ", but this account isn't registered as the teacher yet."),
        h("p", { class: "muted" }, "In the student project's SQL Editor, run:"),
        h("pre", { class: "sql" }, `insert into public.teacher_accounts (user_id)\nselect id from auth.users where email = '${user.email}';`),
        h("div", { class: "row" },
          h("button", { class: "btn primary", type: "button", onclick: () => start({ user }) }, "I ran it — check again"),
          h("button", { class: "btn", type: "button", onclick: () => sb.auth.signOut() }, "Sign out")))));
      return;
    }
    $("#tabs").hidden = false;
    $("#account").hidden = false;
    $("#account-email").textContent = user.email;
    render();
  }

  $("#btn-signout").addEventListener("click", () => sb.auth.signOut());
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => {
    view = t.dataset.view; detailId = null; render();
  }));

  // ------------------------------------------------------------------
  // Router
  // ------------------------------------------------------------------
  function render() {
    stopTimer();
    document.querySelectorAll(".tab").forEach((t) =>
      t.setAttribute("aria-pressed", String(t.dataset.view === (view === "detail" ? "sessions" : view))));
    if (view === "words") return renderWords();
    if (view === "detail" && detailId) return renderDetail();
    return renderSessions();
  }
  function stopTimer() { clearInterval(timer); timer = null; }

  // ------------------------------------------------------------------
  // Sessions list
  // ------------------------------------------------------------------
  async function renderSessions() {
    const seq = ++renderSeq;
    const appSelect = h("select", { name: "app" }, APPS.filter((a) => a.usesSessions).map((a) => h("option", { value: a.slug }, a.name)));
    const label = h("input", { type: "text", name: "label", maxlength: "80", required: true,
      placeholder: "e.g. Period 3 – What caused WWI?" });
    const counter = h("span", { class: "hint" }, "0 / 80");
    label.addEventListener("input", () => { counter.textContent = `${label.value.length} / 80`; });
    const days = h("select", { name: "days" },
      [[1, "1 day"], [2, "2 days"], [3, "3 days"], [7, "1 week"], [14, "2 weeks"], [30, "30 days (max)"]]
        .map(([v, t]) => h("option", { value: v, selected: v === 3 ? true : null }, t)));
    const max = h("input", { type: "number", name: "max", min: "1", max: "500", value: "200", style: "width:110px" });

    const form = h("form", { class: "card stack" },
      h("h2", {}, "Start a class session"),
      h("div", { class: "row" },
        h("label", {}, "App", appSelect),
        h("label", { class: "grow" }, h("span", {}, "Label or question ", counter), label),
        h("label", {}, "Auto-delete after", days),
        h("label", {}, "Max students", max),
        h("button", { class: "btn primary", type: "submit" }, "Create session")),
      h("p", { class: "hint" }, "Students see the label. When the session expires, it is deleted along with every nickname and answer in it."));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      const { data, error } = await sb.rpc("create_class_session", {
        p_app_slug: appSelect.value, p_label: label.value.trim(), p_days: Number(days.value),
      });
      btn.disabled = false;
      if (fail(error, "Couldn't create session")) return;
      const created = data[0];
      const m = Math.min(500, Math.max(1, Number(max.value) || 200));
      if (m !== 200) await sb.from("class_sessions").update({ max_participants: m }).eq("id", created.session_id);
      toast("Session created — code " + created.join_code);
      renderSessions();
    });

    const list = h("div", { class: "sessions" }, h("p", { class: "muted" }, "Loading…"));
    main.replaceChildren(form,
      h("div", { class: "section-title" }, h("h2", {}, "Your sessions"),
        h("button", { class: "btn small", type: "button", onclick: renderSessions }, "↻ Refresh")),
      list);

    const { data: sessions, error } = await sb.from("class_sessions")
      .select("id, join_code, app_slug, label, is_open, max_participants, created_at, expires_at, participants!participants_session_id_fkey(count), responses(status)")
      .order("created_at", { ascending: false });
    if (seq !== renderSeq) return;
    if (fail(error, "Couldn't load sessions")) { list.replaceChildren(h("p", { class: "muted" }, "Couldn't load sessions.")); return; }

    if (!sessions.length) {
      list.replaceChildren(h("div", { class: "card empty" }, "No sessions yet. Create one above, then show the code to your class."));
      return;
    }
    sessions.sort((a, b) => Number(isLive(b)) - Number(isLive(a)));
    list.replaceChildren(...sessions.map(sessionCard));
  }

  function sessionCard(s) {
    const live = isLive(s);
    const students = s.participants?.[0]?.count ?? 0;
    const statuses = (s.responses || []).map((r) => r.status);
    const pending = statuses.filter((x) => x === "pending").length;
    return h("article", { class: "card session" },
      h("div", { class: "session-top" },
        h("div", {}, h("div", { class: "code" }, s.join_code), h("div", { class: "muted", style: "font-size:13px;margin-top:4px" }, appInfo(s.app_slug).name)),
        h("span", { class: "pill " + (live ? "open" : "closed") }, live ? "Open" : new Date(s.expires_at) <= new Date() ? "Expired" : "Closed")),
      h("div", { class: "session-label" }, s.label || h("span", { class: "muted" }, "(no label)")),
      h("div", { class: "stats" },
        h("span", {}, h("b", {}, students), ` / ${s.max_participants} students`),
        h("span", {}, h("b", {}, statuses.length), " answers"),
        pending ? h("span", { class: "pill pending" }, `${pending} to review`) : null,
        h("span", {}, "Deletes in ", h("b", {}, timeUntil(s.expires_at)))),
      h("div", { class: "actions" },
        h("button", { class: "btn small primary", type: "button", onclick: () => { view = "detail"; detailId = s.id; statusFilter = "pending"; promptFilter = "all"; render(); } }, "Review answers"),
        h("button", { class: "btn small", type: "button", onclick: () => showProjector(s) }, "Show code"),
        sessionControls(s, renderSessions)));
  }

  function sessionControls(s, after) {
    const live = isLive(s);
    const maxExpiry = new Date(new Date(s.created_at).getTime() + 30 * 864e5);
    const canExtend = new Date(s.expires_at) < maxExpiry - 60e3;
    return [
      new Date(s.expires_at) > new Date()
        ? h("button", { class: "btn small", type: "button", onclick: async () => {
            const { error } = await sb.from("class_sessions").update({ is_open: !s.is_open }).eq("id", s.id);
            if (!fail(error, "Couldn't update")) { toast(s.is_open ? "Session closed — students can't join or answer" : "Session reopened"); after(); }
          } }, live ? "Close" : "Reopen")
        : null,
      canExtend ? h("button", { class: "btn small", type: "button", title: "Keep this session 2 more days (30 days max)", onclick: async () => {
        const next = new Date(Math.min(maxExpiry.getTime() - 1000, Math.max(Date.now(), new Date(s.expires_at).getTime()) + 2 * 864e5));
        const { error } = await sb.from("class_sessions").update({ expires_at: next.toISOString() }).eq("id", s.id);
        if (!fail(error, "Couldn't extend")) { toast("Extended — now deletes in " + timeUntil(next)); after(); }
      } }, "+2 days") : null,
      h("button", { class: "btn small danger", type: "button", onclick: async () => {
        if (!confirm(`Delete session ${s.join_code} now? Every nickname and answer in it will be permanently deleted.`)) return;
        const { error } = await sb.from("class_sessions").delete().eq("id", s.id);
        if (!fail(error, "Couldn't delete")) { toast("Session deleted"); view = "sessions"; detailId = null; render(); }
      } }, "Delete now"),
    ];
  }

  // ------------------------------------------------------------------
  // Session detail: moderation
  // ------------------------------------------------------------------
  async function renderDetail() {
    const seq = ++renderSeq;
    const [{ data: s, error: e1 }, { data: responses, error: e2 }, { data: people, error: e3 }] = await Promise.all([
      sb.from("class_sessions").select("*").eq("id", detailId).maybeSingle(),
      sb.from("responses").select("id, prompt_key, payload, status, created_at, participant_id, participants(nickname)")
        .eq("session_id", detailId).order("created_at", { ascending: true }),
      sb.from("participants").select("id, nickname, created_at").eq("session_id", detailId).order("nickname"),
    ]);
    if (seq !== renderSeq || view !== "detail") return;
    if (fail(e1 || e2 || e3, "Couldn't load session")) return;
    if (!s) { toast("That session no longer exists."); view = "sessions"; return render(); }

    const prompts = [...new Set(responses.map((r) => r.prompt_key))];
    if (promptFilter !== "all" && !prompts.includes(promptFilter)) promptFilter = "all";
    const inPrompt = responses.filter((r) => promptFilter === "all" || r.prompt_key === promptFilter);
    const counts = { pending: 0, approved: 0, hidden: 0 };
    inPrompt.forEach((r) => { counts[r.status]++; });
    const shown = inPrompt.filter((r) => statusFilter === "all" || r.status === statusFilter);
    const live = isLive(s);

    const chip = (value, text) => h("button", { class: "chip", type: "button", "aria-pressed": String(statusFilter === value),
      onclick: () => { statusFilter = value; renderDetail(); } }, text);

    const answersPerPerson = {};
    responses.forEach((r) => { answersPerPerson[r.participant_id] = (answersPerPerson[r.participant_id] || 0) + 1; });

    main.replaceChildren(
      h("div", { class: "section-title" },
        h("button", { class: "btn small", type: "button", onclick: () => { view = "sessions"; detailId = null; render(); } }, "← All sessions")),
      h("div", { class: "card stack" },
        h("div", { class: "detail-head" },
          h("div", {},
            h("div", { style: "display:flex;gap:12px;align-items:center;flex-wrap:wrap" },
              h("span", { class: "code" }, s.join_code),
              h("span", { class: "pill " + (live ? "open" : "closed") }, live ? "Open" : "Closed")),
            h("div", { class: "session-label", style: "margin-top:6px" }, s.label || "(no label)"),
            h("div", { class: "muted", style: "font-size:13px" },
              `${appInfo(s.app_slug).name} · ${people.length} students · deletes in ${timeUntil(s.expires_at)}`)),
          h("div", { class: "actions" },
            h("button", { class: "btn small", type: "button", onclick: () => showProjector(s) }, "Show code"),
            sessionControls(s, renderDetail)))),

      h("div", { class: "section-title" },
        h("div", { class: "filters" },
          chip("pending", `To review (${counts.pending})`),
          chip("approved", `Approved (${counts.approved})`),
          chip("hidden", `Hidden (${counts.hidden})`),
          chip("all", `All (${inPrompt.length})`),
          prompts.length > 1 ? h("select", { "aria-label": "Question", onchange: (e) => { promptFilter = e.target.value; renderDetail(); } },
            h("option", { value: "all" }, "All questions"),
            prompts.map((p) => h("option", { value: p, selected: p === promptFilter ? true : null }, p))) : null),
        h("div", { class: "filters" },
          h("label", { class: "refresh" }, h("input", { type: "checkbox", checked: autoRefresh ? true : null,
            onchange: (e) => { autoRefresh = e.target.checked; renderDetail(); } }), "Auto-refresh"),
          counts.pending ? h("button", { class: "btn small ok", type: "button", onclick: () =>
            setStatus(inPrompt.filter((r) => r.status === "pending").map((r) => r.id), "approved") }, `✓ Approve all ${counts.pending}`) : null)),

      shown.length
        ? h("div", { class: "responses" }, shown.map(responseRow))
        : h("div", { class: "card empty" }, statusFilter === "pending" ? "Nothing waiting for review." : "No answers here."),

      h("div", { class: "section-title" }, h("h2", {}, `Students (${people.length})`),
        h("span", { class: "hint" }, "Removing a student deletes all of their answers.")),
      people.length
        ? h("div", { class: "participants" }, people.map((p) => h("span", { class: "participant" },
            p.nickname, h("span", { class: "hint" }, `· ${answersPerPerson[p.id] || 0}`),
            h("button", { type: "button", title: "Remove", "aria-label": "Remove " + p.nickname, onclick: async () => {
              if (!confirm(`Remove ${p.nickname} and all of their answers?`)) return;
              const { error } = await sb.from("participants").delete().eq("id", p.id);
              if (!fail(error, "Couldn't remove")) { toast(p.nickname + " removed"); renderDetail(); }
            } }, "×"))))
        : h("p", { class: "muted" }, "No one has joined yet. Click “Show code” to put the code on the board."));

    stopTimer();
    if (autoRefresh) timer = setInterval(() => {
      if (!document.hidden && !document.querySelector("#projector:not([hidden])") && view === "detail") renderDetail();
    }, REFRESH_MS);
  }

  function renderAnswer(payload) {
    if (payload && typeof payload === "object" && !Array.isArray(payload)) {
      const keys = Object.keys(payload);
      if (keys.length === 1 && typeof payload[keys[0]] === "string") return h("div", { class: "answer" }, payload[keys[0]]);
      return h("div", { class: "answer" }, h("dl", {}, keys.map((k) => [
        h("dt", {}, k),
        h("dd", {}, typeof payload[k] === "string" ? payload[k] : JSON.stringify(payload[k])),
      ])));
    }
    return h("div", { class: "answer" }, JSON.stringify(payload));
  }

  function responseRow(r) {
    return h("div", { class: "card response status-" + r.status },
      h("div", {},
        h("div", { class: "who" },
          h("b", {}, r.participants?.nickname || "Student"),
          h("span", {}, timeAgo(r.created_at)),
          h("span", { class: "pill " + r.status }, r.status === "pending" ? "to review" : r.status),
          h("span", { class: "hint" }, r.prompt_key)),
        renderAnswer(r.payload)),
      h("div", { class: "actions" },
        r.status !== "approved" ? h("button", { class: "btn small ok", type: "button", onclick: () => setStatus([r.id], "approved") }, "✓ Approve") : null,
        r.status !== "hidden" ? h("button", { class: "btn small", type: "button", onclick: () => setStatus([r.id], "hidden") }, "Hide") : null,
        r.status !== "pending" ? h("button", { class: "btn small", type: "button", onclick: () => setStatus([r.id], "pending") }, "Undo") : null,
        h("button", { class: "btn small danger", type: "button", onclick: async () => {
          if (!confirm("Permanently delete this answer?")) return;
          const { error } = await sb.from("responses").delete().eq("id", r.id);
          if (!fail(error, "Couldn't delete")) renderDetail();
        } }, "Delete")));
  }

  async function setStatus(ids, status) {
    if (!ids.length) return;
    const { error } = await sb.from("responses").update({ status }).in("id", ids);
    if (fail(error, "Couldn't update")) return;
    toast(`${ids.length} answer${ids.length > 1 ? "s" : ""} ${status === "approved" ? "approved — visible to the class" : status === "hidden" ? "hidden" : "moved back to review"}`);
    renderDetail();
  }

  // ------------------------------------------------------------------
  // Projector: join code + QR
  // ------------------------------------------------------------------
  function showProjector(s) {
    const url = joinUrl(s);
    const base = new URL(appInfo(s.app_slug).path, location.origin);
    const qr = window.qrcode(0, "M");
    qr.addData(url);
    qr.make();
    const box = h("div", { class: "qr", role: "img", "aria-label": "QR code to join" });
    box.innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true }); // library-generated SVG
    const ov = $("#projector");
    const close = () => { ov.hidden = true; ov.replaceChildren(); document.removeEventListener("keydown", onKey); if (document.fullscreenElement) document.exitFullscreen(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    ov.replaceChildren(
      h("div", { class: "tools" },
        h("button", { class: "btn", type: "button", onclick: () => ov.requestFullscreen && ov.requestFullscreen() }, "⛶ Full screen"),
        h("button", { class: "btn", type: "button", onclick: close }, "✕ Close")),
      h("div", {},
        s.label ? h("h2", {}, s.label) : null,
        h("div", { class: "layout" },
          box,
          h("div", {},
            h("div", { class: "step" }, "Scan the code, or go to"),
            h("div", { class: "url" }, base.host + base.pathname),
            h("div", { class: "step", style: "margin-top:24px" }, "and enter"),
            h("div", { class: "big-code" }, s.join_code)))));
    ov.hidden = false;
    document.addEventListener("keydown", onKey);
  }

  // ------------------------------------------------------------------
  // Blocked words
  // ------------------------------------------------------------------
  async function renderWords() {
    const seq = ++renderSeq;
    const input = h("input", { type: "text", maxlength: "40", placeholder: "word to block", required: true });
    const addForm = h("form", { class: "row" }, h("label", { class: "grow" }, "Add a blocked word", input),
      h("button", { class: "btn primary", type: "submit" }, "Add"));
    addForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const term = input.value.trim().toLowerCase();
      if (term.length < 2 || /\s/.test(term)) { toast("Enter a single word (2+ letters, no spaces)."); return; }
      const { error } = await sb.from("blocked_terms").insert({ term });
      if (error && error.code === "23505") { toast("Already on the list"); return; }
      if (!fail(error, "Couldn't add")) { toast(`“${term}” blocked`); renderWords(); }
    });

    const testInput = h("textarea", { placeholder: "Type a sample answer to see if it would be accepted…" });
    const result = h("div", { role: "status" });
    const testForm = h("form", { class: "stack" }, h("label", {}, "Test a sentence", testInput),
      h("div", {}, h("button", { class: "btn", type: "submit" }, "Check")), result);
    testForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const { data, error } = await sb.rpc("screen_text", { p_text: testInput.value });
      if (fail(error, "Couldn't check")) return;
      result.className = "result " + (data ? "bad" : "ok");
      result.textContent = data ? `Would be blocked: contains ${data}.` : "Would be accepted.";
    });

    const list = h("div", { class: "words" }, h("span", { class: "muted" }, "Loading…"));
    main.replaceChildren(
      h("div", { class: "card stack" },
        h("h2", {}, "Blocked words"),
        h("p", { class: "muted" }, "Answers containing these whole words are rejected, including common disguises like sh1t or $hit. " +
          "Emails, phone numbers, links, @handles, street addresses and ID numbers are always blocked automatically."),
        addForm, list),
      h("div", { class: "card stack", style: "margin-top:14px" }, testForm));

    const { data, error } = await sb.from("blocked_terms").select("term").order("term");
    if (seq !== renderSeq) return;
    if (fail(error, "Couldn't load words")) return;
    list.replaceChildren(...(data.length ? data.map((w) => h("span", { class: "participant" }, w.term,
      h("button", { type: "button", "aria-label": "Unblock " + w.term, title: "Remove", onclick: async () => {
        const { error: e } = await sb.from("blocked_terms").delete().eq("term", w.term);
        if (!fail(e, "Couldn't remove")) renderWords();
      } }, "×"))) : [h("span", { class: "muted" }, "No blocked words yet.")]));
  }

  // ------------------------------------------------------------------
  // Start
  // ------------------------------------------------------------------
  sb.auth.onAuthStateChange((event, session) => {
    if (event === "SIGNED_IN" && !user) start(session);
    if (event === "SIGNED_OUT") start(null);
  });
  sb.auth.getSession().then(({ data }) => start(data.session));
})();
