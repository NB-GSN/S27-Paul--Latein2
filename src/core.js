/* ================================================================
   Spielstand, Töne, Bausteine für die Oberfläche
   ================================================================ */
const KEY = "gladiator-formarum-paul-v1";
const fresh = () => ({
  v:1, started:false, mode:"tiro", won:{}, denare:0, potions:1,
  gear:{crest:null, shield:null, sword:null, pulla:null, tunic:null}, owned:[],
  skill:{}, revenge:[], errors:[], vocabBad:{}, placement:null, trainDays:[], exam:null, examBest:null,
  time:0, sound:true, bossWon:false, seenTraining:false, created:Date.now(),
});
let S = fresh();
function load(){
  try{ const raw = localStorage.getItem(KEY); if(raw){ S = Object.assign(fresh(), JSON.parse(raw)); } }catch(e){}
}
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
function arenaIndex(id){ return ARENAS.findIndex(a => a.id === id); }
function unlockedUpTo(){ let i = 0; while(i < ARENAS.length && S.won[ARENAS[i].id]) i++; return i; } // Index der nächsten offenen Arena
const today = () => { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
function daysLeft(){
  const t = new Date(CLASS_TEST + "T08:00:00"), n = new Date();
  return Math.ceil((t - n) / 864e5);
}

/* ---------- Lernstand ---------- */
function rec(sk, ok){
  const s = S.skill[sk] || (S.skill[sk] = {ok:0, bad:0, hist:""});
  ok ? s.ok++ : s.bad++;
  s.hist = (s.hist + (ok ? "1" : "0")).slice(-12);
}
function mastery(sk){
  const s = S.skill[sk]; if(!s || !s.hist) return null;
  const h = s.hist; return h.split("").filter(c => c === "1").length / h.length;
}
function weakness(sk){ const m = mastery(sk); return m == null ? .5 : 1 - m; }
function logError(sk, txt){
  S.errors.unshift({sk, txt, t:Date.now()});
  S.errors = S.errors.slice(0, 80);
}
function addRevenge(q){
  if(!q || !q.seed) return;
  const k = q.sk + "|" + q.mode + "|" + JSON.stringify(q.seed);
  const ex = S.revenge.find(r => r.k === k);
  if(ex) ex.need = 2; else S.revenge.push({k, sk:q.sk, mode:q.mode, seed:q.seed, need:2});
  S.revenge = S.revenge.slice(-40);
}
function revengeHit(q){
  if(!q || !q._rev) return;
  const r = S.revenge.find(x => x.k === q._rev);
  if(r){ r.need--; if(r.need <= 0) S.revenge = S.revenge.filter(x => x !== r); }
}

/* ---------- Töne (Web Audio, ohne Dateien) ---------- */
let AC = null;
function ac(){ if(!AC){ try{ AC = new (window.AudioContext || window.webkitAudioContext)(); }catch(e){} } if(AC && AC.state === "suspended") AC.resume(); return AC; }
function tone(freq, dur, type = "square", vol = .08, when = 0, slide = 0){
  const a = ac(); if(!a || !S.sound) return;
  const t = a.currentTime + when, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, vol = .2, when = 0, hp = 800){
  const a = ac(); if(!a || !S.sound) return;
  const t = a.currentTime + when, len = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, len, a.sampleRate), d = buf.getChannelData(0);
  for(let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  src.buffer = buf; f.type = "highpass"; f.frequency.value = hp; g.gain.value = vol;
  src.connect(f); f.connect(g); g.connect(a.destination); src.start(t);
}
const SFX = {
  click(){ tone(660, .05, "square", .04); },
  hit(){ noise(.18, .35, 0, 300); tone(140, .2, "sawtooth", .12, 0, -90); },
  big(){ noise(.35, .45, 0, 150); tone(90, .4, "sawtooth", .16, 0, -60); tone(400, .3, "square", .06, .05, -300); },
  block(){ tone(1400, .08, "triangle", .1); tone(2100, .12, "triangle", .06, .03); noise(.06, .12, 0, 3000); },
  whoosh(){ noise(.22, .12, 0, 1500); },
  ok(){ tone(880, .08, "square", .05); tone(1320, .12, "square", .05, .07); },
  bad(){ tone(220, .25, "sawtooth", .07, 0, -80); },
  combo(){ [660, 880, 1100].forEach((f, i) => tone(f, .07, "square", .05, i * .05)); },
  charge(){ tone(300, .5, "sawtooth", .06, 0, 900); },
  ko(){ tone(200, .9, "sawtooth", .12, 0, -150); noise(.8, .2, .05, 200); },
  win(){ [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, i > 3 ? .35 : .14, "square", .06, i * .13)); },
  crowd(){ noise(1.2, .08, 0, 600); noise(1, .06, .3, 900); },
  coin(){ tone(988, .06, "square", .05); tone(1319, .15, "square", .05, .06); },
  heal(){ [523, 659, 784].forEach((f, i) => tone(f, .12, "triangle", .07, i * .08)); },
};
function sfx(n){ try{ SFX[n] && SFX[n](); }catch(e){} }

/* ---------- Oberfläche ---------- */
const APP = () => document.getElementById("app");
function el(tag, cls, html){ const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; }
function btn(label, cls, fn){ const b = el("button", "btn " + (cls || ""), label); b.onclick = e => { sfx("click"); fn && fn(e); }; return b; }
let timers = [];
function later(fn, ms){ const t = setTimeout(fn, ms); timers.push(t); return t; }
function clearTimers(){ timers.forEach(clearTimeout); timers = []; }
function screen(cls){
  clearTimers();
  const a = APP(); a.innerHTML = ""; window.scrollTo(0, 0);
  const s = el("div", "screen " + (cls || "")); a.append(s); return s;
}
function modal(html, buttons = [["OK", "gold"]], sticky = false){
  const m = el("div", "modal"), c = el("div", "card");
  c.innerHTML = html; const row = el("div", "row"); row.style.justifyContent = "center"; row.style.marginTop = "14px";
  buttons.forEach(([lab, cls, fn]) => row.append(btn(lab, cls, () => { m.remove(); fn && fn(); })));
  c.append(row); m.append(c); document.body.append(m);
  if(!sticky) m.addEventListener("click", e => { if(e.target === m){ m.remove(); } });
  return m;
}
function toast(txt){
  const t = el("div", "modal", `<div class="card center" style="max-width:420px">${txt}</div>`);
  t.style.pointerEvents = "none"; t.style.background = "transparent"; document.body.append(t);
  setTimeout(() => t.remove(), 1600);
}
function confirm2(b, label, fn){
  // zweistufiger Knopf statt confirm()
  let armed = false; const orig = b.innerHTML;
  b.onclick = () => { if(!armed){ armed = true; b.innerHTML = label; setTimeout(() => { armed = false; b.innerHTML = orig; }, 3500); } else fn(); };
}

/* ---------- Dialogszene ---------- */
function scene(bgId, lines, done, opts = {}){
  const s = screen("scene");
  s.style.padding = "0";
  const bg = el("div", "bgwrap", arenaBG(bgId)); s.append(bg, el("div", "shade"));
  if(opts.title){ const t = el("div", "", `<div class="title-logo" style="padding-top:24px"><span class="l2">${opts.title}</span>${opts.sub ? `<span class="l3">${opts.sub}</span>` : ""}</div>`); t.style.position = "relative"; s.append(t); }
  const spk = el("div", "speaker"); s.append(spk);
  const d = el("div", "dlg"); s.append(d);
  let lastWho = null;
  const showSpeaker = who => {
    if(who === lastWho) return; lastWho = who;
    let art;
    if(who === "paul") art = fighterSVG("paul", paulGear());
    else if(FIGHTERS[who]) art = `<div class="flip">${fighterSVG(who)}</div>`;
    else if(who === "pulla") art = `<div class="round pl">${pullaSVG({helm:S.gear.pulla === "helm"})}</div>`;
    else art = `<div class="round">${portraitSVG(who)}</div>`;
    spk.innerHTML = `<div class="sp-art ${FIGHTERS[who] && who !== "paul" ? "foe" : ""}">${art}</div>`;
  };
  let i = 0;
  const nextBtn = btn("Weiter ▶", "gold", () => step());
  const skip = el("button", "small", "überspringen"); skip.style.cssText = "align-self:flex-end;padding:6px 10px;color:#c8b8e0";
  skip.onclick = () => { i = lines.length; step(); };
  const row = el("div", "row"); row.style.justifyContent = "space-between"; row.append(skip, nextBtn);
  function step(){
    if(i >= lines.length){ done(); return; }
    const [who, txt] = lines[i++];
    const c = CAST[who] || {name:who, col:"#999"};
    showSpeaker(who);
    const ln = el("div", "line", `<div class="av">${portraitSVG(who)}</div><div class="bub"><span class="nm" style="color:${c.col}">${c.name}</span>${txt.replace(/Paulus\b/g, "Paulus").replace(/\{N\}/g, daysLeft())}</div>`);
    d.insertBefore(ln, row);
    const all = d.querySelectorAll(".line"); if(all.length > 3) all[0].remove();
    if(i >= lines.length) nextBtn.innerHTML = opts.last || "Los geht's! ▶";
    ln.scrollIntoView({behavior:"smooth", block:"end"});
  }
  d.append(row); step();
}
