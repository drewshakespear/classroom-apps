/* Quick Response — anonymous student app.
   Stores NOTHING about the student except a random token in sessionStorage
   (cleared when the tab closes). No names, no cookies, no analytics. */
(() => {
  "use strict";
  const CFG = window.CLASSROOM_CONFIG || {};
  const SLUG = "quick-response";
  const PROMPT = "answer";
  const TOKEN_KEY = "qr-token";
  const $ = (s) => document.querySelector(s);

  if (!CFG.supabaseUrl || !CFG.supabaseAnonKey) {
    $("#join-msg").textContent = "This app isn't connected yet. Tell your teacher.";
    $("#join-msg").hidden = false;
    return;
  }

  // Students never sign in: no session is saved, no auth cookies or storage.
  const db = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  let token = null;
  let pollTimer = null;

  function store(key, value) {
    try { value == null ? sessionStorage.removeItem(key) : sessionStorage.setItem(key, value); } catch {}
  }
  function read(key) { try { return sessionStorage.getItem(key); } catch { return null; } }

  function friendly(error) {
    const m = (error && error.message) || "";
    if (/fetch|network/i.test(m)) return "Can't reach the server. Check your internet and try again.";
    return m || "Something went wrong. Try again.";
  }

  function showJoin(message) {
    clearInterval(pollTimer);
    token = null; store(TOKEN_KEY, null);
    $("#answer").hidden = true;
    $("#join").hidden = false;
    $("#join-msg").hidden = !message;
    $("#join-msg").textContent = message || "";
  }

  function showAnswer(info) {
    $("#join").hidden = true;
    $("#answer").hidden = false;
    $("#nick").textContent = info.nickname;
    $("#question").textContent = info.session_label || "Answer your teacher's question.";
    loadShared();
    clearInterval(pollTimer);
    pollTimer = setInterval(() => { if (!document.hidden) loadShared(); }, 10000);
  }

  async function loadShared() {
    const { data, error } = await db.rpc("approved_responses", { p_token: token, p_prompt_key: PROMPT });
    if (error) return;
    const box = $("#shared");
    if (!data.length) { box.replaceChildren(Object.assign(document.createElement("p"), { className: "muted", textContent: "Approved answers will show up here." })); return; }
    box.replaceChildren(...data.map((r) => {
      const d = document.createElement("div");
      const who = document.createElement("b");
      who.textContent = r.nickname;
      d.append(who, document.createTextNode(String(r.payload?.text ?? "")));
      return d;
    }));
  }

  // Join with a class code
  $("#join").addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = e.submitter || $("#join button");
    btn.disabled = true;
    const { data, error } = await db.rpc("join_session", { p_code: $("#code").value.trim() });
    btn.disabled = false;
    if (error) { showJoin(friendly(error)); return; }
    const info = data[0];
    if (info.app_slug !== SLUG) { showJoin("That code is for a different activity. Check the link with your teacher."); return; }
    token = info.participant_token;
    store(TOKEN_KEY, token);
    history.replaceState(null, "", location.pathname); // remove ?code= from the address bar
    showAnswer(info);
  });

  // Send an answer
  const text = $("#text");
  text.addEventListener("input", () => { $("#count").textContent = `${text.value.length} / 500`; });
  $("#send").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("#send-msg");
    const btn = e.submitter || $("#send button");
    btn.disabled = true;
    const { error } = await db.rpc("submit_response", { p_token: token, p_prompt_key: PROMPT, p_payload: { text: text.value.trim() } });
    btn.disabled = false;
    msg.hidden = false;
    if (error) {
      if (/session has ended|closed/i.test(error.message)) { showJoin(error.message); return; }
      msg.className = "msg err"; msg.textContent = friendly(error); return;
    }
    msg.className = "msg ok";
    msg.textContent = "Sent! Your teacher will review it.";
    text.value = ""; $("#count").textContent = "0 / 500";
  });

  $("#leave").addEventListener("click", () => showJoin());

  // Start: resume after a refresh, or prefill the code from the QR link
  (async () => {
    const saved = read(TOKEN_KEY);
    if (saved) {
      const { data } = await db.rpc("session_status", { p_token: saved });
      if (data && data.length && data[0].is_open) { token = saved; showAnswer(data[0]); return; }
      store(TOKEN_KEY, null);
    }
    const code = new URLSearchParams(location.search).get("code");
    if (code) $("#code").value = code.toUpperCase().slice(0, 6);
    $("#code").focus();
  })();
})();
