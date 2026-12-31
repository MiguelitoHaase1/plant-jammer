// The "Change this app" button of a variant. Off in the core itself. It sends what someone types to `url` on the same address and shows
// what became of it. It lives in a closed shadow root, so a variant's own style can't hide or bend it.
//   GET url → { changes: [{ id, kind, text, status, note, undoable }] } · POST url { request, text, about } or { request, undo: id } · 401: go to `login`
(function ({ url, login, open: alone }) {
  const host = document.createElement("div"), root = host.attachShadow({ mode: "closed" });
  host.id = "change-this-app"; host.style.cssText = "all:initial;display:block!important;visibility:visible!important;opacity:1!important";
  root.innerHTML = `<style>
*{box-sizing:border-box;margin:0;font:16px/1.4 "Work Sans",-apple-system,sans-serif;color:#17211F}[hidden]{display:none!important}
button{border:0;background:none;cursor:pointer;min-height:44px}:focus-visible{outline:3px solid #0B5A49;outline-offset:2px}
.open{position:fixed;left:max(18px,calc(50vw - 302px));bottom:32px;z-index:6;width:56px;height:56px;border-radius:50%;background:#fff;box-shadow:0 4px 16px #06392e55,inset 0 0 0 2px #0B5A49;display:grid;place-items:center}
.open svg{width:26px;height:26px;stroke:#0B5A49}.open i{position:absolute;right:-2px;top:-2px;width:18px;height:18px;border-radius:50%;background:#D9620B;border:3px solid #fff}.open i.ready{background:#0F7F6B}
.back{position:fixed;inset:0;z-index:60;background:#06392e80;display:flex;align-items:flex-end;justify-content:center}.alone-back{background:#CFF5E8;align-items:flex-start}
.sheet{width:100%;max-width:640px;max-height:88dvh;overflow-y:auto;overscroll-behavior:contain;background:#fff;border-radius:22px 22px 0 0;padding:20px 20px max(20px,env(safe-area-inset-bottom))}.alone-back .sheet{max-height:none;min-height:100dvh;border-radius:0}
.head{display:flex;justify-content:space-between;align-items:center}h2{font-size:23px;font-weight:600}.x{width:44px;font-size:26px;color:#5B6664;margin-right:-10px}.alone-back .x{display:none}
p{margin-top:6px;color:#5B6664}textarea{display:block;width:100%;min-height:112px;margin-top:14px;padding:12px 14px;border:2px solid #B9C6C2;border-radius:14px;resize:vertical;background:#fff}
textarea:focus{outline:0;border-color:#0B5A49}.send{width:100%;min-height:52px;margin-top:12px;border-radius:26px;background:#0B5A49;color:#fff;font-size:17px;font-weight:600}.send:disabled{opacity:.45}
.say{min-height:22px;color:#A3243A}.new{width:100%;margin-top:12px;border-radius:26px;min-height:52px;background:#45DFB1;font-weight:600;color:#06392E}
ul{list-style:none;padding:0;margin-top:18px}li{border-top:1px solid #DDE3E1;padding:12px 0;display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center}
li b{font-weight:500;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}li span{grid-column:1/-1;font-size:15px;color:#5B6664;overflow-wrap:anywhere}
li span.busy{color:#A34A08}li span.live{color:#0F7F6B}li span.failed{color:#A3243A}.undo{color:#0B5A49;font-weight:600;padding:0 6px}
@media(prefers-reduced-motion:no-preference){.sheet{animation:up .25s cubic-bezier(.2,.8,.2,1)}@keyframes up{from{transform:translateY(30px);opacity:0}}}</style>
<button class="open" aria-label="Change this app"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/></svg><i hidden></i></button>
<div class="back" hidden><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="t"><div class="head"><h2 id="t">Change this app</h2><button class="x" aria-label="Close">×</button></div>
<p>Say what you want. Claude builds it, tests it and puts it live.</p><textarea maxlength="2000" aria-label="What should change?" placeholder="Like: add a wine tip to every recipe"></textarea>
<button class="send" disabled>Change it</button><p class="say" role="status"></p><button class="new" hidden>Your new version is ready. Reload</button><ul></ul></div></div>`;
  const $ = s => root.querySelector(s), busy = c => ["queued", "working", "testing"].includes(c.status), store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  const WORDS = { queued: "Waiting its turn", working: "Claude is building it", testing: "Testing it", live: "Live", failed: "Not changed", undone: "Undone" };
  const DRAFT = "plantjammer-change-draft", watched = new Set();
  let timer = 0, sending = false, request = "", from = null;
  const say = (text, link) => { $(".say").textContent = text; if (link) { const a = document.createElement("a"); a.href = login; a.textContent = "Sign in"; $(".say").append(" ", a); } };
  async function call(body) {
    const res = await fetch(url, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
    if (res.status === 401) throw Object.assign(new Error("You're signed out."), { out: true });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error(data?.error ?? "That didn't get through. Try again.");
    return data;
  }
  function show(changes) {
    for (const c of changes) if (busy(c)) watched.add(c.id); else if (c.status === "live" && watched.has(c.id)) $(".new").hidden = false;
    const active = changes.some(busy), ready = !$(".new").hidden;
    $(".open i").hidden = !active && !ready; $(".open i").className = ready ? "ready" : "";
    $(".open").setAttribute("aria-label", "Change this app" + (ready ? ", a new version is ready" : active ? ", a change is on its way" : ""));
    $("ul").replaceChildren(...changes.map(c => {
      const li = document.createElement("li"), what = document.createElement("b"), how = document.createElement("span");
      what.textContent = c.kind === "undo" ? "Undo: " + c.text : c.text; how.textContent = WORDS[c.status] + (c.note ? ". " + c.note : "");
      how.className = busy(c) ? "busy" : c.status; li.append(what);
      if (c.undoable && !active) { const b = document.createElement("button"); b.className = "undo"; b.textContent = "Undo"; b.setAttribute("aria-label", "Undo: " + c.text); b.onclick = () => send({ undo: c.id }); li.append(b); }
      li.append(how); return li;
    }));
    return active;
  }
  async function look() {
    clearTimeout(timer); let next = $(".back").hidden ? 0 : 15000;
    try { if (show((await call()).changes)) next = 4000; if ($(".say").dataset.net) { say(""); delete $(".say").dataset.net; } }
    catch (e) { if (!$(".back").hidden) { say(e.out ? e.message : navigator.onLine === false ? "You're offline. Changes need the internet." : e.message, e.out); $(".say").dataset.net = "1"; } if (e.out) next = 0; }
    if (next && !document.hidden) timer = setTimeout(look, next);
  }
  async function send(what) {
    if (sending) return; sending = true; $(".send").disabled = true; say("");
    const key = JSON.stringify(what); if (from !== key) { from = key; request = crypto.randomUUID(); } // the same request twice is one change
    const s = window.PlantJammer?.state?.();
    try {
      await call({ request, ...what, ...(what.text ? { about: { page: s?.page ?? "", picks: (s?.picks ?? []).map(x => x.name).slice(0, 30), dish: s?.recipe?.title ?? "" } } : {}) });
      from = null; if (what.text) { $("textarea").value = ""; store.set(DRAFT, null); }
    } catch (e) { say(e instanceof TypeError ? "No connection. Your words are still here." : e.message, e.out); sending = false; $(".send").disabled = !$("textarea").value.trim(); return; }
    sending = false; $(".send").disabled = !$("textarea").value.trim(); look();
  }
  const rest = () => [...document.body.children].filter(e => e !== host && e.tagName !== "SCRIPT");
  function open() { $(".back").hidden = false; $(".open").hidden = true; rest().forEach(e => { e.inert = true; }); $("textarea").value ||= store.get(DRAFT) ?? ""; $(".send").disabled = !$("textarea").value.trim(); look(); if (!alone) $("textarea").focus({ preventScroll: true }); }
  function close() { $(".back").hidden = true; $(".open").hidden = false; rest().forEach(e => { e.inert = false; }); $(".open").focus({ preventScroll: true }); look(); }
  $(".open").onclick = open; $(".x").onclick = close; $(".new").onclick = () => alone ? location.assign("./") : location.reload();
  $(".back").onclick = e => { if (!alone && e.target === e.currentTarget) close(); };
  $("textarea").oninput = e => { $(".send").disabled = sending || !e.target.value.trim(); store.set(DRAFT, e.target.value || null); };
  $(".send").onclick = () => send({ text: $("textarea").value.trim() });
  root.addEventListener("keydown", e => { e.stopPropagation(); if (e.key === "Escape" && !alone) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !alone && !$(".back").hidden) close(); }); // the button that had the focus may be gone
  document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); });
  // The last line of each page must not end up under the button.
  if (!alone) document.head.append(Object.assign(document.createElement("style"), { textContent: "#cook .foot,#pick footer{padding-bottom:104px}" }));
  document.body.append(host); if (alone) { $(".back").classList.add("alone-back"); open(); } else look();
});
