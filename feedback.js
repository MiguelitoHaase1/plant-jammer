// The "Change this app" button of a variant, and the welcome that introduces it. Off in the core itself. It sends what someone types to `url`
// on the same address and shows what became of it. It lives in a closed shadow root, so a variant's own style can't hide or bend it.
//   GET url → { build, changes: [{ id, kind, text, status, note, undoable, n, made, at }] }, newest first. n: its number, made: how many are live, at: when. All three may be left out. GET url?log=1: all of them. build: what is live now. Another one than this page's: "Update" · POST url { request, text, about } or { request, undo: id } · 401: go to `login`
// extras: what an extension adds, each with a switch here and in the welcome. window.PlantJammerExtras keeps what is on.
// The lemon comes from the page's own --lemon. Everything that moves stands still when the phone asks for less motion.
(function ({ url, login, build, core = "", news = "", welcome = {}, extras = [], open: alone }) {
  const host = document.createElement("div"), root = host.attachShadow({ mode: "closed" }), html = document.documentElement;
  host.id = "change-this-app"; host.style.cssText = "all:initial;display:block!important;visibility:visible!important;opacity:1!important";
  const PENCIL = `<svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/></svg>`;
  root.innerHTML = `<style>
*{box-sizing:border-box;margin:0;font:16px/1.4 "Work Sans",-apple-system,sans-serif;color:#17211F;-webkit-tap-highlight-color:transparent}[hidden]{display:none!important}
button{border:0;background:none;cursor:pointer;min-height:44px}:focus-visible{outline:3px solid #0B5A49;outline-offset:2px}
.pen{width:56px;height:56px;border-radius:50%;background:#fff;box-shadow:0 4px 16px #06392e55,inset 0 0 0 2px #0B5A49;display:grid;place-items:center}.pen svg{width:26px;height:26px;stroke:#0B5A49}
.open{position:fixed;left:max(18px,env(safe-area-inset-left),calc(50vw - 302px));bottom:max(32px,calc(env(safe-area-inset-bottom) + 6px));z-index:6;transition:transform .15s}.open:active{transform:scale(.86) rotate(-12deg)}
.open i{position:absolute;right:-2px;top:-2px;width:18px;height:18px;border-radius:50%;background:#D9620B;border:3px solid #fff}.open i.ready{background:#0F7F6B}
.open.busy::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:3px solid #45DFB1;border-right-color:transparent}
.open.ready{background:#FFF3C4 var(--lemon) center/92% no-repeat}.open.ready svg{opacity:0}
.tip{position:fixed;left:max(84px,calc(env(safe-area-inset-left) + 66px),calc(50vw - 236px));right:84px;bottom:max(32px,calc(env(safe-area-inset-bottom) + 6px));min-height:56px;z-index:6;display:flex;align-items:center;justify-content:center;max-width:270px;padding:8px 18px;border-radius:28px;background:#0B5A49;color:#fff;font-weight:600;line-height:1.25;text-align:left;box-shadow:0 4px 16px #06392e55}
.tip.up{right:104px;max-width:300px;gap:10px;justify-content:space-between;padding:6px 6px 6px 16px;font-size:15px}.up u{flex:none;min-height:44px;padding:0 16px;border-radius:22px;background:#45DFB1;color:#06392E;font-weight:600;text-decoration:none;display:grid;place-items:center}
.back{position:fixed;inset:0;padding-top:env(safe-area-inset-top);z-index:60;background:#06392e80;display:flex;align-items:flex-end;justify-content:center}.alone-back{background:#CFF5E8;align-items:flex-start}
.pack{position:relative;width:100%;max-width:640px;max-height:100%;padding-top:84px;display:flex;flex-direction:column}.alone-back .pack{padding-top:0;max-height:none}
.lem{display:block;aspect-ratio:400/311;background:var(--lemon) center/contain no-repeat;position:relative}
.pack>.lem{position:absolute;top:0;left:16px;width:124px;pointer-events:none}.alone-back .pack>.lem{display:none}
.lem s{position:absolute;left:88%;top:36%;font-size:24px;line-height:1;font-weight:600;color:#fff;text-decoration:none;opacity:0}
.sheet{position:relative;outline:0;overflow-y:auto;overscroll-behavior:contain;background:#fff;border-radius:22px 22px 0 0;padding:20px 20px max(20px,env(safe-area-inset-bottom))}.alone-back .sheet{min-height:100dvh;border-radius:0}
.head{display:flex;justify-content:space-between;align-items:center}h2{font-size:23px;font-weight:600}.sheet h2{font:600 28px/1.1 "Fraunces",Georgia,serif}.x{width:44px;font-size:26px;color:#5B6664;margin-right:-10px}.alone-back .x{display:none}
p{margin-top:6px;color:#5B6664}textarea{display:block;width:100%;min-height:84px;margin-top:10px;padding:12px 14px;border:2px solid #B9C6C2;border-radius:14px;resize:vertical;background:#fff;transition:border-color .2s,box-shadow .2s}
textarea::placeholder{color:#5B6664}textarea:focus{outline:0;border-color:#0B5A49;box-shadow:0 0 0 4px #45DFB155}
.send{width:100%;min-height:54px;margin-top:12px;border-radius:27px;background:#0B5A49;color:#fff;font-size:17px;font-weight:600;transition:transform .15s,opacity .2s}.send:active{transform:scale(.97)}.send:disabled{opacity:.45}
.mic{width:100%;min-height:60px;margin-top:12px;border-radius:30px;background:#45DFB1;color:#06392E;font-size:18px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px;transition:transform .15s}.mic:active{transform:scale(.97)}.mic svg{width:26px;height:26px;stroke:#06392E}.mic.on{background:#F7C948}.mic span{font:inherit;color:inherit}
.ideas{margin-top:6px}.ideas div{display:grid;gap:8px;margin-top:8px}.idea{width:100%;min-height:58px;padding:8px 16px;border-radius:16px 16px 16px 4px;background:#E4F9F1;text-align:left;line-height:1.25;font-weight:500;overflow-wrap:anywhere;transition:transform .15s}.idea:active{transform:scale(.97)}.idea small{display:block;font-size:14px;font-weight:400;color:#0B5A49}.idea[aria-pressed=true]{box-shadow:inset 0 0 0 2px #0B5A49}
.others{width:100%;color:#0B5A49;font-weight:600}.say{min-height:22px;color:#A3243A}.say.ok{color:#0B5A49}.new{width:100%;margin-bottom:6px;border-radius:27px;min-height:56px;background:#45DFB1;font-size:17px;font-weight:600;color:#06392E}
.stage{margin:12px 0 2px;padding:14px 12px 12px;border-radius:16px;background:#E4F9F1}.stage ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);position:relative}
.stage li{border:0;padding:0;display:block;text-align:center;font-size:14px;color:#4A5553;position:relative}.stage li::before{content:"";display:block;width:16px;height:16px;margin:4px auto 8px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #7FA99B;position:relative;z-index:1}
.stage li+li::after{content:"";position:absolute;top:11px;right:50%;width:100%;height:2px;background:#A9CFC1}
.stage .did::before{background:#0F7F6B;box-shadow:none}.stage .did+li::after{background:#0F7F6B}.stage .now{font-weight:600;color:#06392E}.stage .now::before{background:#F7C948;box-shadow:0 0 0 3px #0B5A49}
.stage p{font-size:15px;text-align:center;margin-top:8px;color:#3C4846}
ul{list-style:none;padding:0;margin-top:14px}ul li{border-top:1px solid #DDE3E1;padding:12px 0;display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center}
li b{font-weight:500;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}li span{grid-column:1/-1;font-size:15px;color:#5B6664;overflow-wrap:anywhere}
li b s{display:inline-block;min-width:26px;margin-right:8px;padding:0 7px;border-radius:13px;background:#0B5A49;color:#fff;font-size:14px;line-height:26px;font-weight:600;text-align:center;text-decoration:none}li time{font:inherit;color:inherit}
.rank{display:grid;grid-template-columns:auto 1fr;gap:0 14px;align-items:center;margin-top:18px;padding:14px 16px;border-radius:16px;background:#0B5A49}.rank *{color:#fff}.rank>b{font:600 46px/1 "Fraunces",Georgia,serif;color:#45DFB1}.rank strong{display:block;font-weight:600}.rank small{display:block;font-size:14px;line-height:1.3;color:#E9FBF4}
.bar{grid-column:1/-1;height:10px;margin-top:12px;border-radius:5px;background:#ffffff2e;overflow:hidden}.bar i{display:block;height:100%;border-radius:5px;background:#F7C948}.all{width:100%;color:#0B5A49;font-weight:600;border-top:1px solid #DDE3E1}
.yay .won{width:fit-content;margin:12px auto 0;padding:7px 16px;border-radius:18px;background:#F7C948;color:#06392E;font-weight:600}.yay .won.small{padding:0;background:none;color:#45DFB1}
li span.busy{color:#A34A08}li span.live{color:#0F7F6B}li span.failed{color:#A3243A}.undo,.again{color:#0B5A49;font-weight:600;padding:0 6px}
.hi{position:fixed;inset:0;z-index:62;overflow-y:auto;overscroll-behavior:contain;background:#0B5A49;outline:0;text-align:center;display:flex;padding:max(14px,env(safe-area-inset-top)) 20px max(14px,env(safe-area-inset-bottom))}.hi :focus-visible{outline-color:#fff}
.hi>div{width:100%;max-width:400px;margin:auto;display:flex;flex-direction:column;align-items:center}.hi .lem{width:min(210px,23vh)}
.hi h2{font:600 clamp(31px,5vh,40px)/1.06 "Fraunces",Georgia,serif;letter-spacing:-.01em;margin-top:10px;color:#fff;text-wrap:balance}.hi h2 em{font:italic 500 1em/1.06 "Fraunces",Georgia,serif;color:#45DFB1}
.hi p{color:#E9FBF4;font-size:17px;margin-top:10px;text-wrap:balance}
.meet{display:flex;align-items:center;gap:14px;text-align:left;margin-top:clamp(14px,2.6vh,24px)}.meet .pen{flex:none;box-shadow:0 0 0 5px #45DFB155}.meet p{margin:0;text-wrap:pretty}
.extras{width:100%;display:grid;gap:8px;margin-top:14px}.extra{width:100%;display:grid;grid-template-columns:34px 1fr 50px;gap:0 12px;align-items:center;min-height:68px;padding:10px 14px;border-radius:16px;background:#fff;text-align:left}.sheet .extra{background:#E4F9F1}
.extra svg{width:32px;height:32px;stroke:#B8327A;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.extra b{display:block;font-weight:600}.extra small{display:block;font-size:14px;line-height:1.3;color:#4A5553}
.extra u{width:50px;height:30px;border-radius:15px;background:#8A9995;position:relative;transition:background .2s;text-decoration:none}.extra u::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0005;transition:transform .28s cubic-bezier(.3,1.7,.5,1)}
.extra[aria-checked=true] u{background:#0F7F6B}.extra[aria-checked=true] u::after{transform:translateX(20px)}.sheet h3{font-weight:600;margin-top:16px}.sheet h3+.extras{margin-top:8px}
.wish{width:100%;display:grid;gap:8px;margin-top:clamp(12px,2.2vh,20px)}.wish button{width:100%;min-height:48px;padding:8px 16px;border-radius:16px 16px 16px 4px;background:#fff;text-align:left;font-weight:500;line-height:1.25;transition:transform .15s}.wish button:active{transform:scale(.96)}
.hi .small{font-size:15px}.first{width:100%;min-height:54px;margin-top:clamp(12px,2.4vh,22px);border-radius:27px;background:#45DFB1;color:#06392E;font-size:17px;font-weight:600}.cook{color:#fff;margin-top:4px;padding:0 16px;font-weight:500;text-decoration:underline;text-underline-offset:3px}
.yay{position:fixed;z-index:64;left:50%;bottom:24px;translate:-50% 0;width:min(440px,100% - 24px);padding:56px 20px 18px;border-radius:24px;background:#0B5A49;color:#fff;text-align:center;box-shadow:0 14px 44px #06392e88}
.yay .lem{position:absolute;left:50%;top:-92px;width:180px;margin-left:-90px}.yay h2{font:600 30px/1.1 "Fraunces",Georgia,serif;color:#fff}.yay p{color:#E9FBF4;overflow-wrap:anywhere}.yay button{min-height:48px;margin-top:12px;padding:0 28px;border-radius:24px;background:#45DFB1;color:#06392E;font-weight:600}
canvas{position:fixed;inset:0;width:100%;height:100%;z-index:70;pointer-events:none}
.note{position:fixed;z-index:66;padding:8px 14px;border-radius:12px;background:#FFF3C4;box-shadow:0 6px 18px #06392e55;max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
@media(prefers-reduced-motion:no-preference){.sheet{animation:up .42s cubic-bezier(.2,1.25,.4,1)}@keyframes up{from{transform:translateY(60px);opacity:0}}
.pack>.lem{animation:peek .55s .12s cubic-bezier(.2,1.5,.4,1) backwards}@keyframes peek{from{transform:translateY(90px) rotate(-14deg)}}
.lem.play s{animation:toot 1.8s ease-out infinite}.lem.play s+s{animation-delay:.6s}.lem.play s+s+s{animation-delay:1.2s}@keyframes toot{0%{opacity:0;transform:translate(0,6px) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(46px,-54px) rotate(18deg) scale(1.15)}}
.open.busy::before{animation:spin 1.1s linear infinite}@keyframes spin{to{transform:rotate(1turn)}}
.open.ready,.open.hop{animation:hop 1.9s ease-in-out infinite}.open.hop{animation-iteration-count:2}@keyframes hop{0%,44%,100%{transform:none}10%{transform:scale(1.12,.86)}24%{transform:translateY(-20px) rotate(-9deg)}36%{transform:scale(1.1,.9)}}
.mic.on svg{animation:beat .6s ease-in-out infinite alternate}
.stage .now::before{animation:beat 1s ease-in-out infinite alternate}@keyframes beat{to{transform:scale(1.3)}}
.hi>div>*{animation:rise .5s cubic-bezier(.2,.8,.2,1) backwards}.hi>div>:nth-child(2){animation-delay:.08s}.hi>div>:nth-child(3){animation-delay:.16s}.hi>div>:nth-child(4){animation-delay:.5s}.hi>div>:nth-child(5){animation-delay:.7s}.hi>div>:nth-child(n+6){animation-delay:.9s}.hi>div>[data-step="2"]{animation-delay:.08s}.hi>div>.meet~[data-step="2"]{animation-delay:.2s}@keyframes rise{from{opacity:0;transform:translateY(16px)}}
.hi .lem{animation:bob 3.2s ease-in-out infinite alternate}@keyframes bob{from{transform:translateY(2px) rotate(-2.5deg)}to{transform:translateY(-3px) rotate(2deg)}}
.meet .pen{animation:ring 1.8s 1.2s ease-out infinite}@keyframes ring{from{box-shadow:0 0 0 0 #45DFB1}to{box-shadow:0 0 0 20px #45DFB100}}
.hi.bye{transition:transform .44s cubic-bezier(.6,0,.2,1);transform:translateY(-104%)}.yay{animation:land .6s cubic-bezier(.2,1.4,.4,1)}@keyframes land{from{transform:translateY(160%)}}.tip{animation:rise .35s cubic-bezier(.2,.8,.2,1)}}</style>
<button class="open pen" aria-label="Change this app">${PENCIL}<i hidden></i></button><button class="tip" hidden></button>
<div class="back" hidden><div class="pack"><span class="lem" aria-hidden="true"><s>♪</s><s>♫</s><s>♪</s></span><div class="sheet" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="t"><div class="head"><h2 id="t">What should change?</h2><button class="x" aria-label="Close">×</button></div>
<button class="new" hidden>Update to your new version</button>
<div class="stage" role="status" hidden><ol><li>Got it</li><li>Building</li><li>Testing</li><li>Live</li></ol><p></p></div>
<button class="mic"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg><span>Tap and say it</span></button>
<textarea maxlength="2000" aria-label="What should change?"></textarea>
<button class="send" disabled>Make it happen</button><p class="say" role="status"></p><div class="ideas" hidden><h3>Or start from an idea</h3><div></div><button class="others">Show me others</button></div><div class="rank" hidden><b></b><div><strong></strong><small></small></div><div class="bar" aria-hidden="true"><i></i></div></div><div class="mine" hidden><h3>Your extras</h3><div class="extras"></div></div><ul></ul><button class="all" hidden></button></div></div></div>
<div class="hi" role="dialog" aria-modal="true" aria-labelledby="hi-t" tabindex="-1" hidden><div><span class="lem" role="img" aria-label="A lemon in sunglasses, playing the trumpet"><s>♪</s><s>♫</s><s>♪</s></span>
<h2 id="hi-t" data-step="1">Welcome to your <em>personal version</em> of Plant Jammer</h2><p class="text" data-step="1">This one is yours. If you want it different, just say so.</p>
<p class="gift" data-step="1">And you get something right away. Keep these extras on, or switch them off.</p><div class="extras" data-step="1"></div><button class="first next" data-step="1">Next: make it yours</button>
<h2 class="more" data-step="2">Want something else? <em>Just say so</em></h2>
<div class="meet" data-step="2"><span class="pen">${PENCIL}</span><p>Tap the pencil and say what you want, in your own words. Try one:</p></div>
<div class="wish" data-step="2"></div><p class="small" data-step="2">Claude builds it, tests it and puts it live, often in a minute or two. You can always undo it.</p>
<button class="first go" data-step="2">Make my first change</button><button class="cook" data-step="2">Start cooking</button></div></div>
<div class="yay" role="status" hidden><span class="lem play" aria-hidden="true"><s>♪</s><s>♫</s><s>♪</s></span><h2></h2><p></p><div class="won" hidden></div><button>Lovely</button></div>`;
  const $ = s => root.querySelector(s), calm = matchMedia("(prefers-reduced-motion:reduce)"), busy = c => ["queued", "working", "testing"].includes(c.status), store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
  const WORDS = { queued: "Waiting its turn", working: "Claude is building it", testing: "Testing it", live: "Live", failed: "Not changed", undone: "Undone" };
  const STAGE = { queued: [0, "The lemon has your note. You can go on cooking."], working: [1, "Claude is building it. You can go on cooking."], testing: [2, "Tasting it before you get it."] };
  // What the changes add up to. Ranks from a kitchen.
  const RANKS = [[1, "Apprentice"], [3, "Kitchen hand"], [5, "Line cook"], [10, "Sous-chef"], [25, "Head chef"], [50, "Star chef"], [100, "Kitchen legend"]];
  const rank = n => { const i = RANKS.findLastIndex(([from]) => n >= from), next = RANKS[i + 1]; return { name: RANKS[i]?.[1] ?? "", from: RANKS[i]?.[0] ?? 0, next, more: next ? `${next[0] - n} more to ${next[1]}` : "The highest rank there is" }; };
  const WISHES = welcome.wishes ?? ["Never show me mushrooms", "Write the steps so my kids can help", "Make it look like a summer evening"];
  const DRAFT = "plantjammer-change-draft", WATCH = "plantjammer-watching", SEEN = "plantjammer-yours", FIRST = "plantjammer-cheered", FROM = "plantjammer-updated-from";
  const before = new Set((() => { try { return JSON.parse(store.get(WATCH)) ?? []; } catch { return []; } })()), watched = new Set(before); // changes under way, also from an earlier visit
  const keep = () => store.set(WATCH, watched.size ? JSON.stringify([...watched].slice(-20)) : null);
  let timer = 0, sending = false, request = "", from = null, looked = false, log = null, tipFor = null, hint = 0;
  const say = (text, link, ok) => { $(".say").textContent = text; $(".say").classList.toggle("ok", !!ok); if (link) { const a = document.createElement("a"); a.href = login; a.textContent = "Sign in"; $(".say").append(" ", a); } };

  // Confetti in the colours of the four columns, with lemon slices and leaves in it. (x, y): where from. way: the middle of the spray, in radians.
  function confetti(x, y, { n = 110, power = 15, way = -Math.PI / 2, wide = 1.1 } = {}) {
    if (calm.matches) return;
    const c = document.createElement("canvas"), g = c.getContext("2d"), d = Math.min(devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight, TAU = Math.PI * 2; if (!g) return;
    c.width = W * d; c.height = H * d; g.scale(d, d); root.append(c);
    const bits = Array.from({ length: n }, (_, i) => { const a = way + (Math.random() - .5) * 2 * wide, v = power * (.45 + Math.random() * .75); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * TAU, vr: (Math.random() - .5) * .3, s: 5 + Math.random() * 6, f: Math.random() * TAU, kind: i % 6 === 0 ? "slice" : i % 6 === 1 ? "leaf" : "strip", hue: ["#45DFB1", "#F7C948", "#E0445C", "#B8327A", "#D9620B", "#0F8571"][i % 6] }; });
    let last = performance.now(), life = 0;
    requestAnimationFrame(function frame(now) {
      const t = Math.min((now - last) / 16.7, 3); last = now; life += t; g.clearRect(0, 0, W, H); let left = 0;
      for (const b of bits) {
        const drag = .975 ** t; b.vx *= drag; b.vy = b.vy * drag + .3 * t; b.x += (b.vx + Math.sin(life / 14 + b.f) * .7) * t; b.y += b.vy * t; b.r += b.vr * t; if (b.y > H + 20) continue; left++;
        g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.globalAlpha = Math.max(0, Math.min(1, (230 - life) / 40)); g.fillStyle = b.hue;
        if (b.kind === "slice") { g.fillStyle = "#F7C948"; g.beginPath(); g.arc(0, 0, b.s, 0, TAU); g.fill(); g.fillStyle = "#FFF3C4"; g.beginPath(); g.arc(0, 0, b.s * .78, 0, TAU); g.fill(); g.strokeStyle = "#F7C948"; g.lineWidth = 1.4; g.beginPath(); for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; g.moveTo(Math.cos(a) * b.s, Math.sin(a) * b.s); g.lineTo(-Math.cos(a) * b.s, -Math.sin(a) * b.s); } g.stroke(); }
        else if (b.kind === "leaf") { g.fillStyle = "#0F8571"; g.beginPath(); g.moveTo(-b.s * 1.2, 0); g.quadraticCurveTo(0, -b.s, b.s * 1.2, 0); g.quadraticCurveTo(0, b.s, -b.s * 1.2, 0); g.fill(); }
        else { g.scale(1, Math.cos(life / 7 + b.f)); g.fillRect(-b.s * .8, -b.s * .4, b.s * 1.6, b.s * .8); }
        g.restore();
      }
      if (left && life < 230) requestAnimationFrame(frame); else c.remove();
    });
  }
  const bell = lem => { const r = lem.getBoundingClientRect(); return [r.left + r.width * .93, r.top + r.height * .5]; }; // where the trumpet ends
  const blow = (lem, o) => { confetti(...bell(lem), o); if (!calm.matches) lem.animate([{ scale: "1" }, { scale: "1.16 .9", offset: .25 }, { scale: ".94 1.1", offset: .55 }, { scale: "1" }], { duration: 420, easing: "ease-out" }); };
  const middle = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  async function call(body, more = "") {
    const res = await fetch(url + more, body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : { cache: "no-store" });
    if (res.status === 401) throw Object.assign(new Error("You're signed out."), { out: true });
    const data = await res.json().catch(() => null);
    if (!res.ok || !data) throw new Error(data?.error ?? "That didn't get through. Try again.");
    return data;
  }
  const tip = (text, id) => { if (tipFor === id) return; tipFor = id; $(".tip").classList.remove("up"); $(".tip").textContent = text; $(".tip").hidden = !$(".back").hidden; };
  // The Update button. It stays until it's tapped, also after the panel was open.
  function offer(text) {
    const t = $(".tip"); if (!text) { if (t.classList.contains("up")) { t.classList.remove("up"); t.hidden = true; } return; }
    if (!t.classList.contains("up") || t.firstChild.textContent !== text) { const what = document.createElement("span"), up = document.createElement("u"); what.textContent = text; up.textContent = "Update"; what.style.cssText = "color:inherit;font:inherit"; t.replaceChildren(what, " ", up); t.classList.add("up"); tipFor = null; }
    t.hidden = !$(".back").hidden;
  }
  // The change is in the page you are looking at: this is the moment to celebrate.
  function reveal(c, many = 1) {
    const n = c.kind === "undo" ? 0 : c.n ?? 0, r = rank(n), up = n > 0 && r.from > n - many, undo = c.kind === "undo", first = !undo && (n ? n === 1 : !store.get(FIRST)), box = $(".yay"); if (!undo) store.set(FIRST, "1");
    box.querySelector("h2").textContent = undo ? "Back to how it was" : first ? "Your first change is live!" : n ? `Change number ${n} is live!` : "It’s live!"; box.querySelector("p").textContent = undo ? c.text : c.note || c.text; box.hidden = false;
    const won = box.querySelector(".won"); won.hidden = !n; won.classList.toggle("small", !up); won.textContent = up ? `New rank: ${r.name}` : r.more;
    if (!undo) for (const wait of up ? [350, 900, 1500, 2100, 2700] : [350, 900]) setTimeout(() => { if (!box.hidden) blow(box.querySelector(".lem"), { n: 90, power: 19, way: -Math.PI / 2 + (wait % 200 ? -.3 : .25), wide: .9 }); }, wait);
    setTimeout(() => { box.hidden = true; }, 12000);
  }
  // After an update that wasn't his own change: say what is new, without the confetti.
  function updated() {
    let was = null; try { was = sessionStorage.getItem(FROM); sessionStorage.removeItem(FROM); } catch {} if (was === null || alone || !$(".yay").hidden) return;
    const box = $(".yay"); box.querySelector("h2").textContent = "Updated"; box.querySelector("p").textContent = was !== core && news || "You’re on the newest version."; box.querySelector(".won").hidden = true; box.hidden = false; setTimeout(() => { box.hidden = true; }, 12000);
  }
  function show({ changes, build: live }) {
    const asked = changes.filter(c => c.kind !== "undo" && (busy(c) || c.status === "live")).map(c => c.text + " " + c.note).join("\n"); if (asked !== wished) { wished = asked; suggest(); }
    const newer = !!live && !!build && live !== build, mine = changes.findIndex(c => c.id === build), done = []; let ready = null;
    changes.forEach((c, i) => {
      if (busy(c)) return watched.add(c.id); if (!watched.has(c.id)) return;
      if (c.status !== "live") { watched.delete(c.id); if (c.status === "failed") tip("That one didn’t work. See why", c.id); return; }
      // Live since before this page was loaded, and no sign that the page is older: it's in here.
      if (mine >= 0 ? mine <= i : live && build ? !newer : !looked && before.has(c.id)) { done.push(c); return; }
      ready ??= c;
    });
    if (done.length && $(".hi").hidden && !alone) { done.forEach(c => watched.delete(c.id)); if (!ready) reveal(done[0], done.filter(c => c.n).length); } else if (alone) done.forEach(c => watched.delete(c.id));
    keep();
    const now = changes.filter(busy).at(-1), pen = $(".open");
    if (!looked) updated(); looked = true;
    if (ready && $(".new").hidden) { if ($(".back").hidden) { confetti(...middle(pen), { n: 40, power: 11, way: -1.1, wide: .8 }); } else blow($(".pack .lem"), { n: 80, way: -1, wide: .9 }); }
    const fresher = !!ready || newer && !now; $(".new").hidden = !fresher; offer(ready ? "Your change is ready" : fresher ? "New version" : ""); $(".stage").hidden = !now || !!ready;
    if (now) { const [at, text] = STAGE[now.status]; [...$(".stage ol").children].forEach((li, i) => { li.className = i < at ? "did" : i === at ? "now" : ""; }); if ($(".stage p").textContent !== text) $(".stage p").textContent = text; }
    $(".pack .lem").classList.toggle("play", !!now); pen.classList.toggle("busy", !!now && !ready); pen.classList.toggle("ready", fresher);
    $(".open i").hidden = !now && !fresher; $(".open i").className = fresher ? "ready" : "";
    pen.setAttribute("aria-label", "Change this app" + (fresher ? ", a new version is ready" : now ? ", a change is on its way" : ""));
    const made = changes[0]?.made ?? 0, r = rank(made); $(".rank").hidden = !made;
    if (made) { $(".rank>b").textContent = made; $(".rank strong").textContent = (made === 1 ? "change" : "changes") + " made · " + r.name; $(".rank small").textContent = r.more; $(".bar i").style.width = (r.next ? 100 * (made - r.from + .15) / (r.next[0] - r.from) : 100) + "%"; }
    if (log) log = [...changes, ...log.filter(c => !changes.some(x => x.id === c.id))]; const rows = log ?? changes;
    $(".all").hidden = !!log || !made || rows.filter(c => c.n).length >= made; $(".all").textContent = `See all ${made} changes`;
    $("ul").replaceChildren(...rows.map(c => {
      const li = document.createElement("li"), what = document.createElement("b"), how = document.createElement("span"), act = (name, text, label, fn) => { const b = document.createElement("button"); b.className = name; b.textContent = text; b.setAttribute("aria-label", label + c.text); b.onclick = fn; li.append(b); };
      what.textContent = c.kind === "undo" ? "Undo: " + c.text : c.text; if (c.n) { const s = document.createElement("s"); s.textContent = c.n; s.setAttribute("aria-label", `Change ${c.n}:`); what.prepend(s); } how.textContent = WORDS[c.status] + (c.at && !busy(c) ? ` ${new Date(c.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "") + (c.note ? ". " + c.note : "");
      how.className = busy(c) ? "busy" : c.status; li.append(what);
      if (c.undoable && !now) act("undo", "Undo", "Undo: ", () => send({ undo: c.id }));
      else if (c.status === "failed" && c.kind !== "undo") act("again", "Say it again", "Say it again: ", () => { hush(true); fill(c.text); $("textarea").focus(); });
      li.append(how); return li;
    }));
    return !!now;
  }
  async function look() {
    clearTimeout(timer); let next = $(".back").hidden ? 0 : 15000;
    try { if (show(await call())) next = 4000; if ($(".say").dataset.net) { say(""); delete $(".say").dataset.net; } }
    catch (e) { if (!$(".back").hidden) { say(e.out ? e.message : navigator.onLine === false ? "You're offline. Changes need the internet." : e.message, e.out); $(".say").dataset.net = "1"; } if (e.out) next = 0; }
    clearTimeout(timer); if (next && !document.hidden) timer = setTimeout(look, next);
  }
  $(".all").onclick = async () => { $(".all").disabled = true; try { const all = await call(null, "?log=1"); log = all.changes; show(all); } catch (e) { say(e.out ? e.message : "The log didn't come through. Try again.", e.out); } $(".all").disabled = false; };
  const fill = text => { $("textarea").value = text; $("textarea").dispatchEvent(new Event("input")); };
  // Talking is easier than typing on a phone. The phone turns the words into text, and they land in the box, to read before they go.
  const Ear = window.SpeechRecognition ?? window.webkitSpeechRecognition; let ear = null, deaf = !Ear;
  const typed = () => { say("Tap the box, then the microphone on your keyboard, and talk.", null, true); $("textarea").focus(); };
  function hush(drop) { const e = ear; if (!e) return; if (drop) { ear = null; heard(); e.abort(); } else e.stop(); }
  const heard = () => { $(".mic").classList.toggle("on", !!ear); $(".mic span").textContent = ear ? "Listening. Tap when you’re done" : "Tap and say it"; };
  function listen() {
    if (sending) return; if (ear) return hush(); if (deaf) return typed();
    const before = $("textarea").value.trim(), e = new Ear(); let words = "", wrong = ""; say("");
    e.lang = navigator.language; e.interimResults = true; e.continuous = !/android/i.test(navigator.userAgent); // on Android the long kind says everything twice
    e.onresult = ({ results }) => { if (ear !== e) return; words = [...results].map(r => r[0].transcript.trim()).join(" ").trim(); fill([before, words].filter(Boolean).join(" ").slice(0, 2000)); };
    e.onerror = x => { wrong = x.error; };
    e.onend = () => {
      if (ear !== e) return; ear = null; heard();
      if (words) say("Read it through, then make it happen.", null, true); else if (wrong === "not-allowed") say("The microphone is off for this app. You can switch it on in your phone’s settings.");
      else if (/^(service-not-allowed|language-not-supported)$/.test(wrong)) { deaf = true; typed(); } else say(wrong && wrong !== "no-speech" ? "The listening stopped. Try again, or type it." : "I didn’t hear anything. Try again, or type it."); // some phones have the button but not the ears, in an app on the home screen for one
    };
    try { e.start(); ear = e; heard(); } catch { deaf = true; typed(); }
  }
  // Ideas that fit this person: what the app doesn't have yet, what is picked right now, the phone's language. What was asked for already stays away.
  let round = 0, wished = "", idea = "";
  function ideas() {
    const app = window.PlantJammer, s = app?.state?.(), has = new Set((app?.ingredients ?? []).map(x => x.name.toLowerCase())), ids = new Set((app?.ingredients ?? []).map(x => x.id)), plants = !["egg", "butter", "feta"].some(id => ids.has(id));
    const last = s?.picks?.at(-1)?.name.toLowerCase(), dish = s?.page === "recipe" && s.recipe?.real ? s.recipe.name.toLowerCase() : "", tongue = (navigator.languages ?? []).find(l => !/^(en|de)\b/i.test(l)); let speaks = ""; try { speaks = tongue ? new Intl.DisplayNames("en", { type: "language" }).of(tongue.split("-")[0]) : ""; } catch {}
    const free = (...l) => l.filter(([, done]) => !done.test(wished)).map(([text]) => text);
    return [
      ["Ingredients", [...(last ? [`Add three more things that go well with ${last}`] : []), ...["Smoked tofu", ...(plants ? [] : ["Halloumi"]), "Harissa", "Jackfruit", "Sauerkraut", "Dates", ...(plants ? [] : ["Burrata"]), "Gochujang", "Seitan"].filter(n => !has.has(n.toLowerCase()) && !wished.toLowerCase().includes(n.toLowerCase())).map(n => `Add ${n.toLowerCase()} to the ingredients`)]],
      ["Words", free(...(speaks ? [[`Write the recipes in ${speaks}`, new RegExp(speaks, "i")]] : []), ["Explain each step as if I’ve never cooked before", /never cooked|beginner/i], ["Make the steps shorter", /short/i], ["Write the recipes like a cheerful Italian grandmother", /grandm/i])],
      ["Looks", free(["Make the text in the recipes bigger", /bigger|larger/i], ["Give it a dark look for the evening", /dark/i], ["Use warmer colours, like a summer evening", /colou?r|summer/i])],
      ["Something new", free([dish ? `Let me save this ${dish} and find it again` : "Let me save the recipes I like", /\bsave|favou?rite/i], ["Make a shopping list of what I don’t have", /shopping/i], ["Put a timer on the steps that need one", /timer/i], ["Ask how many people are eating, and give amounts", /how many|people|amount/i])],
    ].filter(([, list]) => list.length);
  }
  function suggest() {
    if (alone) return; const sets = ideas(); $(".ideas").hidden = !sets.length; $(".others").hidden = !sets.some(([, l]) => l.length > 1);
    $(".ideas div").replaceChildren(...sets.map(([kind, list]) => {
      const text = list[round % list.length], b = document.createElement("button"), k = document.createElement("small"); b.className = "idea"; k.textContent = kind; b.append(k, text); b.setAttribute("aria-pressed", "false");
      // It goes into the box, so it can still be changed. Another idea takes its place; his own words stay.
      b.onclick = () => { if (sending) return; hush(true); const now = $("textarea").value.trim(), own = idea && now.endsWith(idea) ? now.slice(0, -idea.length).trim() : now; idea = text; fill([own, text].filter(Boolean).join("\n")); root.querySelectorAll(".idea").forEach(x => x.setAttribute("aria-pressed", x === b)); say("Change the words if you like, then make it happen.", null, true); $(".sheet").scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); }; return b;
    }));
  }
  $(".mic").onclick = listen; $(".others").onclick = () => { round++; suggest(); };
  // His words fold up into a note and fly into the lemon, who plays them on.
  function fly(text) {
    const lem = $(".pack .lem"); if (calm.matches || alone || !lem.animate) return;
    const a = $("textarea").getBoundingClientRect(), [x, y] = middle(lem), note = Object.assign(document.createElement("div"), { className: "note", textContent: text }); note.style.cssText = `left:${a.left + 14}px;top:${a.top + 14}px`; root.append(note);
    const r = note.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2;
    note.animate([{ transform: "none" }, { transform: `translate(${dx * .25 + 30}px,${dy * .5 - 40}px) rotate(7deg) scale(.9)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) rotate(-20deg) scale(.08)`, opacity: .6 }], { duration: 720, easing: "cubic-bezier(.5,0,.3,1)" }).finished.catch(() => {}).then(() => { note.remove(); blow(lem, { n: 46, power: 12, way: -.8, wide: .8 }); });
  }
  async function send(what) {
    if (sending) return; hush(true); sending = true; $(".send").disabled = true; say("");
    const key = JSON.stringify(what); if (from !== key) { from = key; request = crypto.randomUUID(); } // the same request twice is one change
    const s = window.PlantJammer?.state?.();
    try {
      await call({ request, ...what, ...(what.text ? { about: { page: s?.page ?? "", picks: (s?.picks ?? []).map(x => x.name).slice(0, 30), dish: s?.recipe?.title ?? "" } } : {}) });
      from = null; watched.add(request); keep(); if (what.text) { fly(what.text); if ($("textarea").value.trim() === what.text) { $("textarea").value = ""; store.set(DRAFT, null); } $("textarea").blur(); $(".sheet").scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); }
    } catch (e) { say(e instanceof TypeError ? "No connection. Your words are still here." : e.message, e.out); sending = false; $(".send").disabled = !$("textarea").value.trim(); return; }
    sending = false; $(".send").disabled = !$("textarea").value.trim(); look();
  }
  // The empty box types out wishes, so you see what you can ask for.
  function hints() {
    clearInterval(hint); let w = 0, k = 0, rest = 0; const box = $("textarea"); if (calm.matches) { box.placeholder = "Like: " + WISHES[0]; return; } box.placeholder = "";
    hint = setInterval(() => { if (box.value || rest-- > 0) return; const text = WISHES[w % WISHES.length]; if (k > text.length) { k = 0; w++; box.placeholder = ""; return; } box.placeholder = text.slice(0, k++); if (k > text.length) rest = 36; }, 50);
  }
  const others = () => [...document.body.children].filter(e => e !== host && e.tagName !== "SCRIPT"), locks = [];
  const lock = () => locks.push(others().map(e => [e, e.inert, e.inert = true])), unlock = () => locks.pop()?.forEach(([e, was]) => { e.inert = was; });
  const fit = () => { const v = window.visualViewport, b = $(".back"); if (alone || !v) return; b.style.top = v.offsetTop + "px"; b.style.bottom = "auto"; b.style.height = v.height + "px"; }; // the sheet stays above the keyboard
  function open(text) {
    if (!$(".back").hidden) return; if (!alone) confetti(...middle($(".open")), { n: 26, power: 9, way: -1.05, wide: .9 });
    $(".back").hidden = false; $(".open").hidden = $(".tip").hidden = true; $(".yay").hidden = true; lock(); fit(); hints(); suggest(); say(""); fill(typeof text === "string" ? text : $("textarea").value || (store.get(DRAFT) ?? "")); look(); if (!alone) $(typeof text === "string" ? "textarea" : ".sheet").focus({ preventScroll: true }); // no keyboard yet: it would cover the ideas
  }
  function close() { hush(true); clearInterval(hint); $(".back").hidden = true; $(".open").hidden = false; unlock(); $(".open").focus({ preventScroll: true }); look(); }

  // A switch works at once: the app behind it is drawn again.
  const switches = () => root.querySelectorAll(".extra").forEach(b => b.setAttribute("aria-checked", PlantJammerExtras.on(b.dataset.id)));
  for (const box of root.querySelectorAll(".extras")) box.append(...extras.map(x => {
    const b = document.createElement("button"), text = document.createElement("span"), name = document.createElement("b"), about = document.createElement("small"); b.className = "extra"; b.dataset.id = x.id; b.setAttribute("role", "switch"); b.setAttribute("aria-label", x.name);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${x.icon}</svg>`; name.textContent = x.name; about.textContent = x.about; text.append(name, about); b.append(text, document.createElement("u"));
    b.onclick = () => { const on = !PlantJammerExtras.on(x.id); PlantJammerExtras.set(x.id, on); switches(); if (on) confetti(...middle(b.lastChild), { n: 18, power: 7, wide: 1.4 }); }; return b;
  }));
  if (extras.length) { switches(); $(".mine").hidden = !!alone; }
  // With extras the welcome has two steps: what you get, and how to ask for more. Without, it's all on one.
  const step = n => { root.querySelectorAll(".hi [data-step]").forEach(e => { e.hidden = extras.length ? +e.dataset.step !== n : e.matches(".gift,.extras,.next,.more"); }); $(".hi").scrollTop = 0; };
  $(".next").onclick = () => { step(2); $(".hi").focus({ preventScroll: true }); blow($(".hi .lem"), { n: 50, power: 13, way: -1.3, wide: 1 }); };

  // The welcome of a personal version. Once per phone, and again when the lemon in the top bar is tapped. html.yours: it's open.
  const intro = () => html.classList.contains("intro");
  function greet() { if (!$(".hi").hidden) return; html.classList.add("yours"); host.inert = false; lock(); step(1); const hi = $(".hi"); hi.classList.remove("bye"); hi.hidden = false; hi.scrollTop = 0; hi.focus({ preventScroll: true }); setTimeout(() => { if (!hi.hidden) blow(hi.querySelector(".lem"), { n: 90, power: 14, way: -1.3, wide: 1 }); }, 650); }
  function leave(then) {
    const hi = $(".hi"), pen = $(".open"); if (hi.hidden || hi.classList.contains("bye")) return; store.set(SEEN, "1"); unlock(); html.classList.remove("yours");
    const a = hi.querySelector(".pen").getBoundingClientRect(), b = pen.getBoundingClientRect(), end = () => { hi.hidden = true; look(); };
    if (then) { if (intro()) document.getElementById("intro-skip")?.click(); host.inert = false; end(); return then(); }
    host.inert = intro(); if (calm.matches) return end(); hi.classList.add("bye"); setTimeout(end, 460);
    if (intro()) return; document.querySelector("h1")?.focus({ preventScroll: true });
    // The pencil goes to the place where it lives, so you know where to find it.
    pen.animate([{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(1.1)`, zIndex: 63 }, { transform: `translate(${(a.left - b.left) / 2 + 60}px,${(a.top - b.top) / 2}px) rotate(200deg) scale(1.25)`, zIndex: 63, offset: .5 }, { transform: "rotate(360deg)", zIndex: 63 }], { duration: 900, easing: "cubic-bezier(.5,0,.2,1)" }).finished.catch(() => {}).then(() => { confetti(...middle(pen), { n: 24, power: 8, way: -1.1, wide: .9 }); pen.classList.add("hop"); setTimeout(() => pen.classList.remove("hop"), 3800); });
  }
  if (welcome.title) $("#hi-t").textContent = welcome.title; if (welcome.text) $(".hi .text").textContent = welcome.text;
  $(".wish").append(...WISHES.map(w => { const b = document.createElement("button"); b.textContent = w; b.onclick = () => leave(() => open(w)); return b; }));
  $(".go").onclick = () => leave(() => open()); $(".cook").onclick = () => leave();

  const fresh = () => { if ($(".tip.up span")?.textContent.startsWith("New")) try { sessionStorage.setItem(FROM, core); } catch {} alone ? location.assign("./") : location.reload(); };
  $(".open").onclick = () => open(); $(".x").onclick = close; $(".new").onclick = fresh; $(".tip").onclick = () => $(".tip").classList.contains("up") ? fresh() : open(); $(".yay button").onclick = () => { $(".yay").hidden = true; };
  $(".back").onclick = e => { if (!alone && (e.target === e.currentTarget || e.target === $(".pack"))) close(); };
  $("textarea").oninput = e => { if (e.isTrusted) hush(true); $(".send").disabled = sending || !e.target.value.trim(); store.set(DRAFT, e.target.value || null); };
  $(".send").onclick = () => send({ text: $("textarea").value.trim() });
  const escape = e => { if (e.key !== "Escape" || alone) return; if (!$(".hi").hidden) { e.stopPropagation(); leave(); } else if (!$(".back").hidden) { e.stopPropagation(); close(); } };
  root.addEventListener("keydown", e => { escape(e); e.stopPropagation(); }); document.addEventListener("keydown", escape); // the button that had the focus may be gone
  document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); else hush(); }); window.visualViewport?.addEventListener("resize", fit); window.visualViewport?.addEventListener("scroll", fit);
  // The last line of each page must not end up under the button.
  if (!alone) document.head.append(Object.assign(document.createElement("style"), { textContent: "#cook .foot,#pick footer{padding-bottom:104px}" }));
  document.body.append(host); if (alone) { $(".back").classList.add("alone-back"); return open(); }
  document.getElementById("again")?.addEventListener("click", greet); if (store.get(SEEN)) html.classList.remove("yours"); else greet(); look();
});
