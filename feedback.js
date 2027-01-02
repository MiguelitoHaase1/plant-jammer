// The "Change this app" button of a variant, and the welcome that introduces it. Off in the core itself. It sends what someone types to `url`
// on the same address and shows what became of it. It lives in a closed shadow root, so a variant's own style can't hide or bend it.
//   GET url → { build, changes: [{ id, kind, text, status, note, undoable, n, made, at }] }, newest first. n: its number, made: how many are live, at: when. All three may be left out. GET url?log=1: all of them. build: what is live now. Another one than this page's: "Update" · POST url { request, text, about } or { request, undo: id } · 401: go to `login`
// extras: what an extension adds, each with a switch in the welcome and in the settings (the sliders in the top bar). window.PlantJammerExtras keeps what is on.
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
.back{position:fixed;inset:0;padding-top:env(safe-area-inset-top);z-index:60;display:flex;align-items:flex-end;justify-content:center;pointer-events:none}.alone-back{background:#CFF5E8;align-items:flex-start;pointer-events:auto}
.pack{position:relative;width:100%;max-width:520px;max-height:100%;padding-top:58px;display:flex;flex-direction:column}.alone-back .pack{padding-top:0;max-width:640px;max-height:none}
.lem{display:block;aspect-ratio:400/311;background:var(--lemon) center/contain no-repeat;position:relative}
.pack>.lem{position:absolute;top:0;left:22px;width:88px}.alone-back .pack>.lem{display:none}
.lem s{position:absolute;left:88%;top:36%;font-size:24px;line-height:1;font-weight:600;color:#fff;text-decoration:none;opacity:0}
.sheet{position:relative;pointer-events:auto;outline:0;min-height:0;max-height:66dvh;margin:0 10px max(10px,env(safe-area-inset-bottom));padding:14px 16px;overflow-y:auto;overscroll-behavior:contain;border-radius:32px;border:1px solid #ffffffc9;background:linear-gradient(155deg,#ffffffeb,#ffffffd6 42%,#ffffffe3);-webkit-backdrop-filter:blur(22px) saturate(1.9);backdrop-filter:blur(22px) saturate(1.9);box-shadow:inset 0 2px 2px #fff,inset 0 -2px 6px #ffffff8c,0 16px 48px #06392e66}
@media(prefers-reduced-transparency:reduce){.sheet,.aim{background:#fff}}
.alone-back .sheet{min-height:100dvh;max-height:none;margin:0;padding:20px 20px max(20px,env(safe-area-inset-bottom));border-radius:0;background:#fff}
.aim{position:absolute;right:20px;top:12px;max-width:calc(100% - 140px);padding:8px 16px;border-radius:20px;background:#0B5A49e6;color:#fff;font-size:14px;font-weight:600;line-height:1.3;white-space:nowrap;box-shadow:0 4px 16px #06392e55}.alone-back .aim{display:none}
.mark{position:fixed;z-index:58;pointer-events:none;border-radius:16px;box-shadow:0 0 0 3px #F7C948,0 0 0 6px #06392ecc,0 0 26px 8px #F7C94888;transition:left .18s,top .18s,width .18s,height .18s}
.head{display:flex;justify-content:space-between;align-items:center}h2{font-size:23px;font-weight:600}.sheet h2{flex:1;font:600 24px/1.1 "Fraunces",Georgia,serif}.bk{width:40px;font-size:30px;line-height:1;color:#0B5A49;margin-left:-10px}.x{width:44px;font-size:26px;color:#44504D;margin-right:-10px}.alone-back .x{display:none}
p{margin-top:6px;color:#44504D}textarea{display:block;width:100%;min-height:60px;margin-top:6px;padding:11px 14px;border:2px solid #8FA39D;border-radius:20px;resize:none;field-sizing:content;max-height:132px;background:#ffffffd9;transition:border-color .2s,box-shadow .2s}
textarea::placeholder{color:#44504D}textarea:focus{outline:0;border-color:#0B5A49;box-shadow:0 0 0 4px #45DFB155}
.send{width:100%;min-height:52px;margin-top:8px;border-radius:27px;background:#0B5A49;color:#fff;font-size:17px;font-weight:600;transition:transform .15s,opacity .2s}.send:active{transform:scale(.97)}.send:disabled{opacity:.45}
.mic{width:100%;min-height:52px;margin-top:8px;border-radius:26px;background:#45DFB1;color:#06392E;font-size:17px;font-weight:600;display:flex;align-items:center;justify-content:center;gap:10px;transition:transform .15s}.mic:active{transform:scale(.97)}.mic svg{width:26px;height:26px;stroke:#06392E}.mic.on{background:#F7C948}.mic span{font:inherit;color:inherit}
.box{display:flex;flex-wrap:wrap;gap:0 8px;align-items:flex-end}.box textarea{flex:1 0 100%}
.box.slim textarea{flex:1 1 0;width:0}.slim .mic:not(.on){width:52px;flex:none;margin-bottom:4px}.slim .mic:not(.on) span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.rail{display:flex;gap:10px;margin:0 -16px;padding:4px 16px 8px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}.rail .idea{flex:none;width:min(214px,62vw);min-height:84px;scroll-snap-align:center}
.thing{display:flex;align-items:center;gap:8px;max-width:100%;min-height:44px;margin-top:4px;padding:0 14px;border-radius:22px;background:#FFF3C4;box-shadow:inset 0 0 0 2px #F7C948;font-weight:600}.thing span{font:inherit;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.thing i{font-style:normal;font-size:20px}
.cats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}.cats button{min-height:84px;padding:8px 2px;border-radius:22px;background:#ffffffb8;box-shadow:inset 0 1px 1px #fff,0 2px 8px #06392e24;font-size:14px;font-weight:600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;transition:transform .15s}.cats button:active,.opts button:active{transform:scale(.95)}.cats svg{width:34px;height:34px;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.opts{display:grid;gap:8px;margin-top:10px}.opts p{margin:0;font-size:15px}.idea{width:100%;min-height:52px;padding:8px 16px;border-radius:20px;background:#ffffffb8;box-shadow:inset 0 1px 1px #fff,0 2px 8px #06392e1f;text-align:left;line-height:1.25;font-weight:600;overflow-wrap:anywhere;transition:transform .15s}.idea small{display:block;margin-top:2px;font:italic 500 16px/1.3 "Fraunces",Georgia,serif;color:#0B5A49}
.bits{display:grid;grid-auto-flow:column;grid-template-rows:auto auto;grid-auto-columns:max-content;gap:8px;margin:0 -16px;padding:4px 16px;overflow-x:auto;scrollbar-width:none}.bit{padding:0 16px;border-radius:22px;background:#ffffffb8;box-shadow:inset 0 0 0 1.5px #0B5A4966;font-weight:600}.bit[data-t=love]{background:#45DFB1;box-shadow:none}.bit[data-t=love]:before{content:"♥ "}.bit[data-t=hate]{background:#06392E;color:#fff;box-shadow:none;text-decoration:line-through}
.looks{display:flex;gap:10px;margin:0 -16px;padding:4px 16px 8px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}.look{flex:none;width:116px;height:136px;padding:10px;border-radius:22px;scroll-snap-align:center;text-align:left;display:flex;flex-direction:column;justify-content:space-between;box-shadow:0 3px 10px #06392e40;transition:transform .15s}.look b{font:inherit;color:inherit;line-height:1.05;font-size:18px}.look small{font:500 13px/1.2 "Work Sans",sans-serif;color:inherit}.look i{display:flex;gap:5px}.look u{width:20px;height:20px;border-radius:50%}
.idea[aria-pressed=true],.look[aria-pressed=true]{outline:3px solid #0B5A49;outline-offset:1px}
.past{width:100%;display:flex;align-items:center;gap:10px;min-height:48px;margin-top:8px;padding:0 4px;text-align:left;border-top:1px solid #06392e26}.past b{font:600 26px/1 "Fraunces",Georgia,serif;color:#0B5A49}.past span{flex:1}.past u{font-weight:600;color:#0B5A49;text-underline-offset:3px}
.say:empty{display:none}.say{color:#8A1A2E}.say.ok{color:#0B5A49}.new{width:100%;margin-bottom:6px;border-radius:27px;min-height:56px;background:#45DFB1;font-size:17px;font-weight:600;color:#06392E}
.stage{margin:12px 0 2px;padding:14px 12px 12px;border-radius:16px;background:#E4F9F1}.stage ol{list-style:none;padding:0;display:grid;grid-template-columns:repeat(4,1fr);position:relative}
.stage li{border:0;padding:0;display:block;text-align:center;font-size:14px;color:#4A5553;position:relative}.stage li::before{content:"";display:block;width:16px;height:16px;margin:4px auto 8px;border-radius:50%;background:#fff;box-shadow:inset 0 0 0 2px #7FA99B;position:relative;z-index:1}
.stage li+li::after{content:"";position:absolute;top:11px;right:50%;width:100%;height:2px;background:#A9CFC1}
.stage .did::before{background:#0F7F6B;box-shadow:none}.stage .did+li::after{background:#0F7F6B}.stage .now{font-weight:600;color:#06392E}.stage .now::before{background:#F7C948;box-shadow:0 0 0 3px #0B5A49}
.stage p{font-size:15px;text-align:center;margin-top:8px;color:#3C4846}
ul{list-style:none;padding:0;margin-top:14px}ul li{border-top:1px solid #DDE3E1;padding:12px 0;display:grid;grid-template-columns:1fr auto;gap:2px 12px;align-items:center}
li b{font-weight:500;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}li span{grid-column:1/-1;font-size:15px;color:#44504D;overflow-wrap:anywhere}
li b s{display:inline-block;min-width:26px;margin-right:8px;padding:0 7px;border-radius:13px;background:#0B5A49;color:#fff;font-size:14px;line-height:26px;font-weight:600;text-align:center;text-decoration:none}li time{font:inherit;color:inherit}
.rank{display:grid;grid-template-columns:auto 1fr;gap:0 14px;align-items:center;margin-top:18px;padding:14px 16px;border-radius:16px;background:#0B5A49}.rank *{color:#fff}.rank>b{font:600 46px/1 "Fraunces",Georgia,serif;color:#45DFB1}.rank strong{display:block;font-weight:600}.rank small{display:block;font-size:14px;line-height:1.3;color:#E9FBF4}
.bar{grid-column:1/-1;height:10px;margin-top:12px;border-radius:5px;background:#ffffff2e;overflow:hidden}.bar i{display:block;height:100%;border-radius:5px;background:#F7C948}.all{width:100%;color:#0B5A49;font-weight:600;border-top:1px solid #DDE3E1}
.yay .won{width:fit-content;margin:12px auto 0;padding:7px 16px;border-radius:18px;background:#F7C948;color:#06392E;font-weight:600}.yay .won.small{padding:0;background:none;color:#45DFB1}
li span.busy{color:#8A3C04}li span.live{color:#0B5A49}li span.failed{color:#A3243A}.undo,.again{color:#0B5A49;font-weight:600;padding:0 6px}
.hi{position:fixed;inset:0;z-index:62;overflow-y:auto;overscroll-behavior:contain;background:#0B5A49;outline:0;text-align:center;display:flex;padding:max(14px,env(safe-area-inset-top)) 20px max(14px,env(safe-area-inset-bottom))}.hi :focus-visible{outline-color:#fff}
.hi>div{width:100%;max-width:400px;margin:auto;display:flex;flex-direction:column;align-items:center}.hi .lem{width:min(210px,23vh)}
.hi h2{font:600 clamp(31px,5vh,40px)/1.06 "Fraunces",Georgia,serif;letter-spacing:-.01em;margin-top:10px;color:#fff;text-wrap:balance}.hi h2 em{font:italic 500 1em/1.06 "Fraunces",Georgia,serif;color:#45DFB1}
.hi p{color:#E9FBF4;font-size:17px;margin-top:10px;text-wrap:balance}
.meet{display:flex;align-items:center;gap:14px;text-align:left;margin-top:clamp(14px,2.6vh,24px)}.meet .pen{flex:none;box-shadow:0 0 0 5px #45DFB155}.meet p{margin:0;text-wrap:pretty}
.extras{width:100%;display:grid;gap:8px;margin-top:14px}.extra{width:100%;display:grid;grid-template-columns:34px 1fr 50px;gap:0 12px;align-items:center;min-height:68px;padding:10px 14px;border-radius:16px;background:#fff;text-align:left}
.extra svg{width:32px;height:32px;stroke:#B8327A;fill:none;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.extra b{display:block;font-weight:600}.extra small{display:block;font-size:14px;line-height:1.3;color:#4A5553}
.extra u{width:50px;height:30px;border-radius:15px;background:#8A9995;position:relative;transition:background .2s;text-decoration:none}.extra u::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px #0005;transition:transform .28s cubic-bezier(.3,1.7,.5,1)}
.extra[aria-checked=true] u{background:#0F7F6B}.extra[aria-checked=true] u::after{transform:translateX(20px)}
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
<div class="mark" hidden></div>
<div class="back" hidden><div class="pack"><span class="lem" aria-hidden="true"><s>♪</s><s>♫</s><s>♪</s></span><span class="aim">Or tap anything on the screen</span><div class="sheet" tabindex="-1" role="dialog" aria-labelledby="t"><div class="head"><button class="bk" aria-label="Back" hidden>‹</button><h2 id="t">What should change?</h2><button class="x" aria-label="Close">×</button></div>
<button class="new" hidden>Update to your new version</button>
<div class="stage" role="status" hidden><ol><li>Got it</li><li>Building</li><li>Testing</li><li>Live</li></ol><p></p></div>
<button class="thing" hidden><span></span><i aria-hidden="true">×</i></button>
<div class="box"><textarea maxlength="2000" rows="1" aria-label="What should change?"></textarea>
<button class="mic"><svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/></svg><span>Tap and say it</span></button>
<button class="send" disabled hidden>Make it happen</button></div><p class="say" role="status"></p>
<div class="cats"></div><div class="opts" hidden></div><button class="past" hidden><b></b><span></span><u>See more</u></button>
<div class="log" hidden><div class="rank" hidden><b></b><div><strong></strong><small></small></div><div class="bar" aria-hidden="true"><i></i></div></div><ul></ul><button class="all" hidden></button></div></div></div></div>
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
  const WISHES = welcome.wishes ?? ["Give my kids a job in every recipe", "I love garlic. Get rid of coriander", "Turn it into a neon night market"];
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
    box.querySelector("h2").textContent = undo ? "Back to how it was" : first ? "Your first change is live!" : n ? `Change number ${n} is live!` : "It’s live!"; box.querySelector("p").textContent = undo ? brief(c.text) : c.note || brief(c.text); box.hidden = false;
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
    const asked = changes.filter(c => c.kind !== "undo" && (busy(c) || c.status === "live")).map(c => brief(c.text) + " " + c.note).join("\n"); if (asked !== wished) { wished = asked; if (!worn) suggest(); }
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
      const li = document.createElement("li"), what = document.createElement("b"), how = document.createElement("span"), act = (name, text, label, fn) => { const b = document.createElement("button"); b.className = name; b.textContent = text; b.setAttribute("aria-label", label + brief(c.text)); b.onclick = fn; li.append(b); };
      const words = brief(c.text); what.textContent = c.kind === "undo" ? "Undo: " + words : words; if (c.n) { const s = document.createElement("s"); s.textContent = c.n; s.setAttribute("aria-label", `Change ${c.n}:`); what.prepend(s); } how.textContent = WORDS[c.status] + (c.at && !busy(c) ? ` ${new Date(c.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : "") + (c.note ? ". " + c.note : "");
      how.className = busy(c) ? "busy" : c.status; li.append(what);
      if (c.undoable && !now) act("undo", "Undo", "Undo: ", () => send({ undo: c.id }));
      else if (c.status === "failed" && c.kind !== "undo") act("again", "Say it again", "Say it again: ", () => { hush(true); begin(brief(c.text)); go("main"); $("textarea").focus(); });
      li.append(how); return li;
    }));
    $(".past b").textContent = made || ""; $(".past span").textContent = made ? (made === 1 ? "change" : "changes") + " made" : "Earlier wishes"; tell();
    return !!now;
  }
  async function look() {
    clearTimeout(timer); let next = $(".back").hidden ? 0 : 15000;
    try { if (show(await call())) next = 4000; if ($(".say").dataset.net) { say(""); delete $(".say").dataset.net; } }
    catch (e) { if (!$(".back").hidden) { say(e.out ? e.message : navigator.onLine === false ? "You're offline. Changes need the internet." : e.message, e.out); $(".say").dataset.net = "1"; } if (e.out) next = 0; }
    clearTimeout(timer); if (next && !document.hidden) timer = setTimeout(look, next);
  }
  $(".all").onclick = async () => { $(".all").disabled = true; try { const all = await call(null, "?log=1"); log = all.changes; show(all); } catch (e) { say(e.out ? e.message : "The log didn't come through. Try again.", e.out); } $(".all").disabled = false; };
  const slim = () => $(".box").classList.toggle("slim", !alone && (view !== "main" || !!thing || !!$("textarea").value.trim()));
  const ready = () => { const empty = !$("textarea").value.trim(); $(".send").disabled = sending || empty; $(".send").hidden = empty; slim(); };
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
  // What the panel shows: main, one of the four kinds of ideas, or the log. The box stays on top, except over the log.
  const KINDS = {
    looks: ["Look & name", "Who should it become?", "#B8327A", '<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="9.5" r="1.3"/><circle cx="14" cy="8" r="1.3"/><circle cx="16.5" cy="12.5" r="1.3"/><path d="M12 21c-2-2 1-3.500-1-5.500s-4 0-6.500-1"/>'],
    words: ["Words", "How should it talk?", "#0F8571", '<path d="M4 5h16v11h-9l-4.500 4v-4H4z"/><path d="M8 9h8M8 12h5"/>'],
    food: ["My taste", "Love it or hate it?", "#D9620B", '<path d="M12 21C6 18 5 11 8 8c1.500-1.500 3-1 4 0 1-1 2.500-1.500 4 0 3 3 2 10-4 13z"/><path d="M12 8c0-3 1.500-5 4-5"/>'],
    more: ["Something new", "Teach it a new trick", "#E0445C", '<path d="M12 3l2.300 6.200L21 12l-6.700 2.800L12 21l-2.300-6.200L3 12l6.700-2.800z"/>'],
  };
  // Each look can be tried on: its css goes over the live app while the panel is open. What was seen goes along with the wish.
  const LOOKS = [
    ["Night market", "dark violet, hot pink light and icons that glow", ["#150F2B", "#FF5FA8", "#6FF2C2"], "600 18px 'Fraunces',serif", ":root{--mint:#FF5FA8;--pale:#2B2150;--deep:#5B2FD0;--teal:#8BF0E0;--ink:#F6F0FF;--soft:#C3B8E6;--c0:#6FF2C2;--c1:#FF8D9C;--c2:#F29BFF;--c3:#FFB35C}body,.t,.picks,.tile,.alt,.dishp,select,.find input,.add.pick{background-color:#150F2B!important}#start h2,#start-all,.alt b,.t.good small,.steps li:before{color:#8BF0E0!important}#start-grid button,.others,.add,.alt,.tile,.add.pick svg{color:#F6F0FF}#start-grid button,.tile{box-shadow:0 0 0 1.5px #FF5FA8,0 0 16px #FF5FA866}.t.low{background:#1D1638}.t.bad small,.duo.bad{color:#FF9AAA}.none{color:#C3B8E6}.also,.near,.t.wild{color:#221440}.ring .bed{fill:#2B2150}.ring .hub{fill:#150F2B}.ring .bed,.ring .lv{stroke:#150F2B}.ring .ico{color:#F6F0FF}.p,.p svg,.add.pick[aria-pressed=true],.add.pick[aria-pressed=true] svg{color:#22103C!important}.add.pick[aria-pressed=true]{background:#FF5FA8!important}", "Midnight Wok", ["Wok", "Drizzle", "Fire", "Sparks"]],
    ["Grandma’s cookbook", "old paper, gingham and handwriting", ["#FBF1DC", "#C8402F", "#5B7B3A"], "italic 500 18px 'Fraunces',serif", ":root{--mint:#F3B9A7;--pale:#F7E4C8;--deep:#9A2F22;--teal:#7A5A2E;--ink:#3B2618;--soft:#6F5744;--c0:#4F7331;--c1:#B3372A;--c2:#8A3F6B;--c3:#B0601A}body,.t,.picks,.tile,.alt,.sheet{background-color:#FBF1DC!important}body{font-family:Georgia,serif}.bar,.cols,.counter,.steps3{background:repeating-linear-gradient(0deg,#c8402f40 0 11px,#0000 11px 22px),repeating-linear-gradient(90deg,#c8402f40 0 11px,#0000 11px 22px),#FDE9DC!important;color:#3B2618!important}.recipe .steps3 *{color:#3B2618}#start h2,#cook h2,.steps h3,.say{font-family:'Fraunces',serif!important;font-style:italic;font-weight:600}#start-grid button,.tile,.alt{border:1.5px dashed #9A2F22;border-radius:6px;color:#3B2618}.t.low{background:#F4E8D0!important}.t.good{background:#F7E4C8!important}.hero{border-block:6px double #F3B9A7}", "Granny Knows Best", ["Pot", "Pour", "Pinch", "Crown"]],
    ["Comic book", "thick black lines, bright yellow and POW", ["#FFE14A", "#111111", "#E5262B"], "900 19px 'Arial Black',Impact,sans-serif", ":root{--mint:#FFD91F;--pale:#FFF2A8;--deep:#1638D6;--teal:#C4161C;--ink:#111;--soft:#444;--c0:#0B8A3E;--c1:#D9161C;--c2:#8B1FC9;--c3:#D9590B}#start h2,#cook h2,.steps h3,.cols span,.cta{font-family:'Arial Black',Impact,sans-serif!important;text-transform:uppercase;font-style:normal!important;letter-spacing:-.03em!important}#start h2{font-size:29px;transform:rotate(-2deg);color:#111}#cook .hero h2{font-size:36px}#start-grid button,.tile,.p,.alt,.cta,.add{border:3px solid #111!important;border-radius:8px!important;box-shadow:4px 4px 0 #111!important;color:#111}.cta{color:#fff}.bar,.picks,.dishp{border-bottom:4px solid #111}body{background:radial-gradient(#1638d62e 1.5px,#0000 1.6px) 0 0/9px 9px,#fff}svg *{stroke-width:2.6px}.steps li:before{background:#D9161C;color:#fff;border-radius:8px}", "KAPOW!", ["Bam", "Splat", "Zap", "Ta-da"]],
    ["Drawn by the kids", "crayons, wobbly boxes and sunshine", ["#BFE8FF", "#FF7A45", "#FFD64D"], "700 19px 'Chalkboard SE','Comic Sans MS',cursive", ":root{--mint:#8ED6FF;--pale:#FFF1B3;--deep:#C93C1B;--teal:#1667A8;--ink:#26324A;--soft:#4D5A75;--c0:#2C9A3F;--c1:#E23B5A;--c2:#9440C9;--c3:#DD6A00}body,button,input,select,#start h2,#cook h2,.steps h3,#cook .hero h2,.alt b,.alt em,#cook .hero h2 em{font-family:'Chalkboard SE','Comic Sans MS',cursive!important}#start-grid button,.tile,.alt,.p,.add{border:3px solid #26324A;border-radius:38px 22px 44px 18px/20px 40px 24px 42px!important;color:#26324A}#start-grid button:nth-child(odd),.tile:nth-child(odd){transform:rotate(-1.800deg);background:#D9F5C9}#start-grid button:nth-child(3n){transform:rotate(1.500deg);background:#FFD9E4}.bar{border-bottom:5px dotted #FFD64D}#start h2{transform:rotate(-2deg)}svg *{stroke-width:2.8px}", "Yum or Yuck", ["Big", "Juicy", "Magic", "Sprinkle"]],
    ["Poster", "white space, huge letters and one red", ["#FFFFFF", "#111111", "#E2231A"], "800 19px Helvetica,Arial,sans-serif", ":root{--mint:#fff;--pale:#F1F1F1;--deep:#C9160E;--teal:#C9160E;--ink:#111;--soft:#555;--c0:#111;--c1:#C9160E;--c2:#555;--c3:#C9160E}body,button,input,select,#start h2,#cook h2,#cook .hero h2,.alt b,.alt em,#cook .hero h2 em{font-family:Helvetica,Arial,sans-serif!important;font-style:normal!important;letter-spacing:-.03em}#start h2{text-align:left;font-size:58px;line-height:.9;font-weight:800;color:#111}#start p{text-align:left;margin-left:0}#start-grid{gap:2px}#start-grid button,.tile,.p,.alt,.add,.cta,.also,.picks .none{border-radius:0!important}#start-grid button,.tile{background:#F1F1F1;color:#111}.bar,.steps3,.cols{border-bottom:3px solid #111;color:#111!important}.recipe .steps3 *{color:#fff}.recipe .steps3{background:#111}.p{background:#111;color:#fff}.p svg{color:#fff}#cook .hero h2{font-size:60px;font-weight:800;line-height:.88}.ring .lv{fill:#C9160E}.ring .bed{fill:#eee}.ring .ico{color:#fff}", "EAT", ["More", "Wet", "Loud", "Last"]],
  ];
  const VOICES = [
    ["Cook with my kids", "“You’re the pea captain. Count ten into the bowl!”", "Make every recipe in a way that children can join and take part in the cooking. Every step gets a real job for a small child, in easy words, and something to guess, count, smell or taste together. Hot and sharp things stay with the grown-up.", /kids|child/i],
    ["The bank robbery", "“18:04. The garlic goes in. Nobody panics.”", "Write every recipe as the plan for a bank robbery: the crew, the clock, and the moment it nearly goes wrong. What to cook and for how long stays exact.", /robbery/i],
    ["The furious head chef", "“Did you chop that onion or insult it? Again!”", "Write every recipe like a furious head chef who secretly loves me. What to cook and for how long stays exact.", /furious/i],
    ["A first date", "“Pour the wine. Stir. Look up and smile.”", "Write every recipe for a first date at my place: what to do before the doorbell rings, when to pour a drink, and something to talk about while it cooks.", /first date/i],
    ["Nature documentary", "“Here we see the shy leek, entering the warm oil.”", "Write every recipe like a hushed nature documentary, with the ingredients as the animals. What to cook and for how long stays exact.", /documentary/i],
  ];
  // Ingredients people love or can't stand. Only the ones this version still has are shown.
  const TASTES = ["garlic", "chili", "coriander", "mushroom", "lemon", "black_olives", "blue_cheese", "ginger", "beetroot", "peanut", "anchovy", "aubergine", "fennel", "coconut", "tofu", "capers"];
  const PAIRINGS = [
    ["Dare me", "“Strawberries and black pepper. Trust me.”", "Change the food pairing so every meal gets one daring match I’d never think of, and say in one line why it works", /daring/i],
    ["Street food in Bangkok", "“Sour, salty, sweet and hot. All at once.”", "Change the food pairing so it thinks like a street kitchen in Bangkok: every plate should end up sour, salty, sweet and hot", /bangkok/i],
    ["Get me out of my rut", "“Pasta again? I hid the tomatoes.”", "Remember what I cook, and move the things I always pick further down, so I keep finding new ones", /always pick/i],
  ];
  const tasteful = () => { const of = k => Object.keys(taste).filter(n => taste[n] === k), love = of("love"), hate = of("hate"); return !love.length && !hate.length ? "" : ["Change the food pairing to my taste.", love.length ? `I love ${listed(love)}: move ${love.length > 1 ? "them" : "it"} up and pair more things with ${love.length > 1 ? "them" : "it"}.` : "", hate.length ? `I can’t stand ${listed(hate)}: take ${hate.length > 1 ? "them" : "it"} out everywhere.` : ""].filter(Boolean).join(" "); };
  let view = "main", wished = "", ideas = {}, thing = null, worn = null, taste = {};
  const app = () => window.PlantJammer, now = () => app()?.state?.(), make = (tag, name, text) => Object.assign(document.createElement(tag), { className: name, textContent: text ?? "" });
  const listed = l => l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l.at(-1) : l[0];
  // An idea goes into the box, so it can still be changed. Another idea of the same kind takes its place; the rest and his own words stay.
  function put(kind, text, from) { if (sending) return; hush(true); const is = $("textarea").value.trim(), old = ideas[kind]; ideas[kind] = text; fill(old && is.includes(old) ? is.replace(old, () => text).replace(/\n{2,}/g, "\n").trim() : [is, text].filter(Boolean).join("\n")); root.querySelectorAll(".idea,.look").forEach(x => x.setAttribute("aria-pressed", x === from)); say(""); }
  const card = (kind, title, text, quote) => { const b = make("button", "idea", title); if (quote) b.append(make("small", "", quote)); b.setAttribute("aria-pressed", text === ideas[kind]); b.onclick = () => put(kind, text, b); return b; };
  const ask = l => `Turn the whole app into “${l[5]}”. That’s its new name. Call the columns ${listed(l[6])}. The look: ${l[0]}, ${l[1]}.`;
  // The new name over the first page, and the new words over the columns. Only for the trial: the wish says them in words.
  const named = l => `#start:before{content:${JSON.stringify(l[5])};display:block;text-align:${l[0] === "Poster" ? "left" : "center"};color:var(--teal);font:${l[3].replace(/\d+px/, "50px/1.1")}}.cols span{font-size:0!important}${l[6].map((c, i) => `.cols span:nth-child(${i + 1}):after{content:"${c}";font-size:14px}`).join("")}`;
  // The look over the live app. null: back to how it was.
  function wear(l) { worn = l; dress(l); }
  function dress(l) { document.getElementById("look-on-trial")?.remove(); if (l) document.head.append(Object.assign(document.createElement("style"), { id: "look-on-trial", textContent: l[4] + named(l) })); }
  const OPTS = {
    looks: () => { const row = make("div", "looks"); row.append(...LOOKS.map(l => { const b = make("button", "look"), dots = make("i"); b.style.cssText = `background:${l[2][0]};color:${l[0] === "Night market" ? "#fff" : "#111"};font:${l[3]}`; b.append(make("b", "", l[5]), make("small", "", l[0]), dots); for (const c of l[2]) { const u = make("u"); u.style.cssText = `background:${c};box-shadow:0 0 0 1px #8888`; dots.append(u); } b.setAttribute("aria-pressed", worn === l); b.onclick = () => { if (sending) return; wear(l); put("looks", ask(l), b); confetti(...middle(b), { n: 24, power: 9, wide: 1.2 }); }; return b; })); return [make("p", "", "A new name, a new face. Tap one to try it on."), row]; },
    words: () => { let tongue = ""; try { const l = (navigator.languages ?? []).find(l => !/^(en|de)\b/i.test(l)); tongue = l ? new Intl.DisplayNames("en", { type: "language" }).of(l.split("-")[0]) : ""; } catch {} return [...VOICES, ...(tongue ? [[`In ${tongue}`, "", `Write the recipes in ${tongue}`, new RegExp(tongue, "i")]] : [])].filter(v => !v[3].test(wished)).map(v => card("words", v[0], v[2], v[1])); },
    food: () => {
      const list = app()?.ingredients ?? [], last = now()?.picks?.at(-1)?.name.toLowerCase(), row = make("div", "bits");
      row.append(...TASTES.map(id => list.find(x => x.id === id)?.name).filter(Boolean).map(n => {
        const b = make("button", "bit", n), low = n.toLowerCase(), paint = () => { const t = taste[low]; b.dataset.t = t ?? ""; b.setAttribute("aria-pressed", !!t); b.setAttribute("aria-label", t ? `${n}: ${t === "love" ? "I love it" : "take it out"}` : n); };
        paint(); b.onclick = () => { if (sending) return; const next = { love: "hate", hate: null }; taste[low] = taste[low] ? next[taste[low]] : "love"; paint(); put("food", tasteful()); }; return b;
      }));
      return [make("p", "", "Tap once: I love it. Twice: get it out."), row, ...PAIRINGS.filter(v => !v[3].test(wished)).map(v => card("pairing", v[0], v[2], v[1])), ...(last ? [card("pairing", `Too much ${last}`, `I have far too much ${last}. Give me three completely different dinners that use it up`, "“Three dinners. Nobody will notice.”")] : [])];
    },
    more: () => { const s = now(), dish = s?.page === "recipe" && s.recipe?.real ? s.recipe.name.toLowerCase() : ""; return [
      ["The cook-off", "“Two cooks. One clock. The loser washes up.”", "Make a cook-off out of every recipe: split the steps between two cooks, with a clock, points and a winner", /cook-off/i],
      ["Plan my week", "“One trip to the shop. Five dinners.”", "Plan five dinners for my week that share ingredients, with one shopping list for all of them", /five dinners/i],
      ["Read it to me", "“Hands full of dough? I’ll talk.”", "Read each step out loud while I cook, with one huge button for the next step", /out loud/i],
      ["My own cookbook", "“Page 12: the one Mum asked for twice.”", dish ? `Start my own cookbook with this ${dish}. I can add any dish, give it stars and write a note` : "Give me my own cookbook: I can add any dish, give it stars and write a note", /cookbook: |own cookbook/i],
    ].filter(v => !v[3].test(wished)).map(v => card("more", v[0], v[2], v[1])); },
  };
  function suggest() { const list = thing ? thing.ideas.map(t => card("thing", t, t)) : OPTS[view]?.() ?? []; $(".opts").hidden = !list.length || view === "log"; const rail = make("div", "rail"), cards = list.filter(x => x.matches(".idea")); rail.append(...cards); $(".opts").replaceChildren(...list.filter(x => !cards.includes(x)), ...(cards.length ? [rail] : [])); }
  function go(to) {
    view = to; const main = to === "main", past = to === "log"; $("#t").textContent = KINDS[to]?.[1] ?? (past ? "Your changes" : "What should change?"); $(".bk").hidden = main || !!alone; $(".box").hidden = past && !alone; $(".log").hidden = !past && !alone; $(".cats").hidden = !main || !!thing || !!alone; $(".past").classList.toggle("off", !main || !!alone); if (past) { hush(true); say(""); } suggest(); tell(); slim(); hints(); $(".sheet").scrollTop = 0;
  }
  const tell = () => { $(".past").hidden = $(".past").classList.contains("off") || !$("ul").children.length; $(".aim").hidden = view === "log" || !!thing; };
  $(".cats").append(...Object.entries(KINDS).map(([id, [name, , hue, art]]) => { const b = document.createElement("button"); b.innerHTML = `<svg viewBox="0 0 24 24" style="stroke:${hue}" aria-hidden="true">${art}</svg>`; b.append(name); b.dataset.go = id; b.onclick = () => { go(id); $(".sheet").focus({ preventScroll: true }); }; return b; }));
  $(".bk").onclick = () => { go("main"); $(".sheet").focus({ preventScroll: true }); }; $(".past").onclick = () => { go("log"); $(".sheet").focus({ preventScroll: true }); };

  // While the panel is open, a tap on the app chooses what to talk about. Nothing in the app itself reacts to it.
  const editing = () => html.classList.contains("editing"), short = t => t.replace(/[\u00AD\n\s]+/g, m => m === "\u00AD" ? "" : " ").trim().slice(0, 44);
  const PARTS = [
    [".t,#start-grid button,.p,.tile,.uses li,.add,.chip,.duo", e => { const n = short((e.querySelector("b,span") ?? e).textContent), low = n.toLowerCase(); return [n, `the ingredient “${n}”`, [`I can’t stand ${low}. Take it out everywhere`, `I love ${low}. Pair more things with it`, `Give ${low} a story my kids will laugh at`]]; }],
    [".steps li", e => { const n = short(e.querySelector("h3")?.textContent ?? "step"); return [n, `the step “${n}” in the recipe`, ["Give a small child a job in this step", "Read this out loud while I cook", "Say this like a furious head chef"]]; }],
    [".ring", () => ["The flavour wheel", "the flavour wheel", ["Explain this so a child gets it", "Let me tap a taste to get more of it", "Make it more colourful"]]],
    [".hero,.alt", e => { const n = short((e.querySelector("h2,b") ?? e).firstChild?.textContent ?? "dish"); return [n, `the dish “${n}”`, ["Start my own cookbook with this dish", "Give every dish a name nobody forgets", "Make it a cook-off for two"]]; }],
    [".logo", () => ["The lemon", "the lemon logo", ["Make the lemon dance when I tap it", "Draw me another mascot", "Put my name next to it"]]],
    [".cols", () => ["The column names", "the names of the four columns", ["Give the columns funnier names", "Make the names bigger", "Explain a column when I tap its name"]]],
    ["button,select,input", e => { const n = short(e.getAttribute("aria-label") || e.textContent || "button"); return [n, `the button “${n}”`, ["Make this bigger", "Change the colour of this", "Hide this"]]; }],
    ["h1,h2,h3,p,li,small,footer,[data-slot]>*", e => { const n = short(e.textContent); return [n, `the text “${n}”`, ["Say this in a funnier way", "Make this bigger", "Hide this"]]; }],
  ];
  function place() { const m = $(".mark"), e = thing?.el; m.hidden = !e?.isConnected || !e.getClientRects().length; if (m.hidden) return; const r = e.getBoundingClientRect(); m.style.cssText = `left:${r.left - 2}px;top:${r.top - 2}px;width:${r.width + 4}px;height:${r.height + 4}px`; }
  // What was tapped moves out from behind the panel, but not under the bar at the top.
  function clear(e) { if (!e) return; const a = e.getBoundingClientRect(), low = $(".sheet").getBoundingClientRect().top - 64, bar = document.querySelector(".dock"), head = e.closest(".dock") || !bar ? 0 : Math.max(0, bar.getBoundingClientRect().bottom), by = Math.min(a.bottom - low, a.top - head - 6); if (by > 0) scrollBy({ top: by, behavior: calm.matches ? "auto" : "smooth" }); }
  // Another thing: the ideas for the last one go, his own words stay.
  function drop() { const t = $("textarea"), left = Object.values(ideas).filter(Boolean).reduce((v, i) => v.replace(i, ""), t.value).replace(/\n{2,}/g, "\n").trim(); left !== t.value.trim() ? fill(left) : draft(); ideas = {}; taste = {}; wear(null); }
  function choose(el) {
    hush(true); let hit = null, tells = null; for (const [css, fn] of PARTS) if ((hit = el?.closest?.(css))) { tells = fn; break; }
    const [name, about, ideas] = hit ? tells(hit) : el ? ["This page", "the whole page", ["Make this page calmer", "Make everything here bigger", "Put the most important thing first"]] : [];
    thing = el ? { el: hit, name, about: about + ` on the ${now()?.page ?? "pick"} page`, ideas } : null; drop();
    $(".thing").hidden = !thing; $(".thing span").textContent = name ?? ""; $(".thing").setAttribute("aria-label", `About ${name}. Tap to let go`); place(); go("main"); if (thing) { clear(hit); $(".thing").focus({ preventScroll: true }); confetti(...middle($(".thing")), { n: 12, power: 6, wide: 1.4 }); }
  }
  $(".thing").onclick = () => { choose(null); $(".sheet").focus({ preventScroll: true }); };
  addEventListener("click", e => { if (!editing() || e.composedPath().includes(host)) return; e.preventDefault(); e.stopImmediatePropagation(); if (!sending) choose(FIELDS().find(f => { if (!e.target.contains(f)) return false; const r = f.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; }) ?? e.target); }, true);
  // A list or a search field would open before the click comes, so a tap goes through it and the keys don't reach it.
  const FIELDS = () => [...document.querySelectorAll("select,input")].filter(f => f.getClientRects().length);
  addEventListener("keydown", e => { if (!editing() || e.composedPath().includes(host) || /^(Tab|Escape)$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.target.matches?.("select,input")) { e.preventDefault(); if (/^(Enter| )$/.test(e.key) && !sending) choose(e.target); } }, true);
  for (const on of ["scroll", "resize"]) addEventListener(on, () => { if (thing) place(); }, { capture: true, passive: true });
  // What goes out: what was tapped, the words, and the look he had on.
  const BRACKET = /\n\n\[[\s\S]*$/, brief = t => t.replace(BRACKET, "");
  // Kept for next time, with what it's about: after a reload nothing is chosen any more.
  const draft = () => { const v = $("textarea").value; store.set(DRAFT, v.trim() ? about(v) : null); };
  const about = text => thing ? `${thing.about[0].toUpperCase() + thing.about.slice(1)}: ${text}` : text;
  function whole(text) { const said = about(text), seen = worn && text.includes(worn[0]) ? `\n\n[This look was tried on in the app, and it was liked. Start from its css and finish it on every page: ${worn[4]}]` : ""; return (said + (said.length + seen.length <= 2000 ? seen : "")).slice(0, 2000); }
  $(".mic").onclick = listen;
  // His words fold up into a note and fly into the lemon, who plays them on.
  function fly(text) {
    const lem = $(".pack .lem"); if (calm.matches || alone || !lem.animate) return;
    const a = $("textarea").getBoundingClientRect(), [x, y] = middle(lem), note = Object.assign(document.createElement("div"), { className: "note", textContent: text }); note.style.cssText = `left:${a.left + 14}px;top:${a.top + 14}px`; root.append(note);
    const r = note.getBoundingClientRect(), dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2;
    note.animate([{ transform: "none" }, { transform: `translate(${dx * .25 + 30}px,${dy * .5 - 40}px) rotate(7deg) scale(.9)`, offset: .45 }, { transform: `translate(${dx}px,${dy}px) rotate(-20deg) scale(.08)`, opacity: .6 }], { duration: 720, easing: "cubic-bezier(.5,0,.3,1)" }).finished.catch(() => {}).then(() => { note.remove(); blow(lem, { n: 46, power: 12, way: -.8, wide: .8 }); });
  }
  async function send(what, typed = what.text) {
    if (sending) return; hush(true); sending = true; $(".send").disabled = true; say("");
    const key = JSON.stringify(what); if (from !== key) { from = key; request = crypto.randomUUID(); } // the same request twice is one change
    const s = window.PlantJammer?.state?.();
    try {
      await call({ request, ...what, ...(what.text ? { about: { page: s?.page ?? "", picks: (s?.picks ?? []).map(x => x.name).slice(0, 30), dish: s?.recipe?.title ?? "" } } : {}) });
      from = null; watched.add(request); keep(); if (what.text) { fly(typed); const same = $("textarea").value.trim() === typed; ideas = {}; choose(null); if (same) { $("textarea").value = ""; store.set(DRAFT, null); } ready(); $("textarea").blur(); $(".sheet").scrollTo({ top: 0, behavior: calm.matches ? "auto" : "smooth" }); }
    } catch (e) { say(e instanceof TypeError ? "No connection. Your words are still here." : e.message, e.out); sending = false; ready(); return; }
    sending = false; ready(); look();
  }
  // The empty box types out wishes, so you see what you can ask for. Once it's about something, it asks about that.
  const LEADS = { looks: "Or make up your own look and name", words: "Or say how it should sound", food: "Or say what you love and hate", more: "Or say what it should do" };
  function hints() {
    clearInterval(hint); let w = 0, k = 0, rest = 0; const box = $("textarea"), lead = thing ? "What should change here?" : LEADS[view]; if (lead) { box.placeholder = lead; return; } if (calm.matches) { box.placeholder = "Like: " + WISHES[0]; return; } box.placeholder = "";
    hint = setInterval(() => { if (box.value || rest-- > 0) return; const text = WISHES[w % WISHES.length]; if (k > text.length) { k = 0; w++; box.placeholder = ""; return; } box.placeholder = text.slice(0, k++); if (k > text.length) rest = 36; }, 50);
  }
  const others = () => [...document.body.children].filter(e => e !== host && e.tagName !== "SCRIPT"), locks = [];
  const lock = () => locks.push(others().map(e => [e, e.inert, e.inert = true])), unlock = () => locks.pop()?.forEach(([e, was]) => { e.inert = was; });
  const fit = () => { const v = window.visualViewport, b = $(".back"); if (alone || !v) return; b.style.top = v.offsetTop + "px"; b.style.bottom = "auto"; b.style.height = v.height + "px"; }; // the sheet stays above the keyboard
  let drawn = false;
  // A fresh start with these words. If a look is in them, it comes back on.
  function begin(text) { ideas = {}; taste = {}; thing = null; $(".thing").hidden = true; const l = alone ? null : LOOKS.find(l => text.includes(ask(l))); wear(l); if (l) ideas.looks = ask(l); fill(text); place(); }
  function open(text, past) {
    if (!$(".back").hidden) return; if (!alone) confetti(...middle($(".open")), { n: 26, power: 9, way: -1.05, wide: .9 });
    $(".back").hidden = false; $(".open").hidden = $(".tip").hidden = true; $(".yay").hidden = true; fit(); say(""); if (typeof text === "string" || !$("textarea").value.trim()) begin(typeof text === "string" ? text : store.get(DRAFT) ?? ""); else dress(worn); go(past ? "log" : "main"); look();
    if (alone) return; html.classList.add("editing"); place(); if (!drawn && app()) { drawn = true; app().onDraw(() => { if (thing) requestAnimationFrame(place); }); }
    $(typeof text === "string" ? "textarea" : ".sheet").focus({ preventScroll: true }); // no keyboard yet: it would cover the ideas
  }
  function close() { hush(true); clearInterval(hint); html.classList.remove("editing"); dress(null); $(".mark").hidden = true; $(".back").hidden = true; $(".open").hidden = false; $(".open").focus({ preventScroll: true }); look(); }

  // A switch works at once: the app behind it is drawn again.
  const switches = () => [...root.querySelectorAll(".extra"), ...document.querySelectorAll("#settings [data-extra]")].forEach(b => b.setAttribute("aria-checked", PlantJammerExtras.on(b.dataset.id ?? b.dataset.extra)));
  for (const box of root.querySelectorAll(".extras")) box.append(...extras.map(x => {
    const b = document.createElement("button"), text = document.createElement("span"), name = document.createElement("b"), about = document.createElement("small"); b.className = "extra"; b.dataset.id = x.id; b.setAttribute("role", "switch"); b.setAttribute("aria-label", x.name);
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${x.icon}</svg>`; name.textContent = x.name; about.textContent = x.about; text.append(name, about); b.append(text, document.createElement("u"));
    b.onclick = () => { const on = !PlantJammerExtras.on(x.id); PlantJammerExtras.set(x.id, on); switches(); if (on) confetti(...middle(b.lastChild), { n: 18, power: 7, wide: 1.4 }); }; return b;
  }));
  // After the welcome they live in the settings, with the language and the filters.
  const tune = document.getElementById("tunebox");
  if (extras.length && tune && !alone) {
    const box = make("div"); box.id = "settings"; box.setAttribute("data-as-is", ""); box.append(make("b", "", "Your extras"), ...extras.map(x => { const b = make("button", "wild-switch"), text = make("span", "", x.name); text.append(make("small", "", x.about)); b.append(text, make("i")); b.dataset.extra = x.id; b.setAttribute("role", "switch"); b.setAttribute("aria-label", x.name); b.onclick = () => { PlantJammerExtras.set(x.id, !PlantJammerExtras.on(x.id)); switches(); }; return b; })); tune.append(box);
  }
  if (extras.length) switches();
  // With extras the welcome has two steps: what you get, and how to ask for more. Without, it's all on one.
  const step = n => { root.querySelectorAll(".hi [data-step]").forEach(e => { e.hidden = extras.length ? +e.dataset.step !== n : e.matches(".gift,.extras,.next,.more"); }); $(".hi").scrollTop = 0; };
  $(".next").onclick = () => { step(2); $(".hi").focus({ preventScroll: true }); blow($(".hi .lem"), { n: 50, power: 13, way: -1.3, wide: 1 }); };

  // The welcome of a personal version. Once per phone. html.yours: it's open.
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
  $(".open").onclick = () => open(); $(".x").onclick = close; $(".new").onclick = fresh; $(".tip").onclick = () => $(".tip").classList.contains("up") ? fresh() : open(null, true); $(".yay button").onclick = () => { $(".yay").hidden = true; };
  $("textarea").oninput = e => { if (e.isTrusted) hush(true); const v = e.target.value; if (worn && !v.includes(worn[0])) { wear(null); ideas.looks = ""; root.querySelectorAll(".look").forEach(x => x.setAttribute("aria-pressed", false)); } if (ideas.food && !v.includes(ideas.food)) { ideas.food = ""; taste = {}; if (view === "food") suggest(); } ready(); draft(); };
  $(".send").onclick = () => { const typed = $("textarea").value.trim(); send({ text: whole(typed) }, typed); };
  const escape = e => { if (e.key !== "Escape" || alone) return; if (!$(".hi").hidden) { e.stopPropagation(); leave(); } else if (!$(".back").hidden) { e.stopPropagation(); close(); } };
  root.addEventListener("keydown", e => { escape(e); e.stopPropagation(); }); document.addEventListener("keydown", escape); // the button that had the focus may be gone
  document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); else hush(); }); window.visualViewport?.addEventListener("resize", fit); window.visualViewport?.addEventListener("scroll", fit);
  // The last line of each page must not end up under the button.
  if (!alone) document.head.append(Object.assign(document.createElement("style"), { textContent: "#cook .foot,#pick footer{padding-bottom:104px}html.editing body{padding-bottom:66vh}html.editing :is(body,body *){cursor:pointer}html.editing :is(select,input){pointer-events:none}#settings{grid-column:1/-1;display:grid;gap:4px;padding-top:8px;border-top:1px solid #06392E33}#settings b{font-weight:600}#settings .wild-switch{width:100%;justify-content:space-between;text-align:left;line-height:1.2}#settings small{display:block;font-size:14px}" }));
  document.body.append(host); if (alone) { $(".back").classList.add("alone-back"); return open(); }
  if (store.get(SEEN)) html.classList.remove("yours"); else greet(); look();
});
