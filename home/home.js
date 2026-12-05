/* Student home page: lists every app in window.CLASSROOM_APPS (config.js),
   grouped by `group` in the order the apps are listed. Apps marked
   hidden: true are left off. Built with createElement/textContent only. */
(function () {
  "use strict";
  const root = document.getElementById("apps");
  const apps = (window.CLASSROOM_APPS || []).filter((a) => a && !a.hidden && typeof a.path === "string" && a.path.startsWith("/"));

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  const groups = new Map();
  for (const a of apps) {
    const g = a.group || "More apps";
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(a);
  }

  for (const [group, list] of groups) {
    root.append(el("h2", null, group));
    const ul = el("ul", "grid");
    for (const a of list) {
      const link = el("a");
      link.href = a.path;
      const icon = el("span", "icon", a.icon || "📘");
      icon.setAttribute("aria-hidden", "true");
      const body = el("span");
      body.append(el("span", "name", a.name), el("span", "desc", a.description || ""));
      link.append(icon, body);
      const li = el("li");
      li.append(link);
      ul.append(li);
    }
    root.append(ul);
  }

  if (!apps.length) root.append(el("p", null, "No apps are listed yet."));
})();
