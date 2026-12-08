/* ================================================================
   KAMPF-ENGINE: Parieren (Form bestimmen), Angreifen (Form bilden),
   Combo, Kampfruf (Übersetzung), Boss-Phasen, Übungsplatz
   ================================================================ */
let F = null;

function startFight(o){
  const foe = o.foe;
  F = Object.assign({
    paulMax:100, foeMax:100, meter:0, combo:0, errors:0, correct:0, qn:0, turn:"foe", saved:false, phase:1,
    usedCries:[], storm:0, log:[], start:Date.now(),
  }, o);
  F.orig = o; if(!o.training) F.paulMax += S.hpExtra || 0; F.paulHP = F.paulMax; F.foeHP = F.foeMax;
  if(o.resumed){ RESUME_KEYS.forEach(k => { if(o.resumed[k] !== undefined) F[k] = o.resumed[k]; }); F.start = Date.now() - (o.resumed.secs || 0) * 1000; }
  const s = screen("fight"); s.style.padding = "0";
  const fight = el("div", "fight"); s.append(fight);
  const st = el("div", "stage"); fight.append(st);
  st.append(el("div", "bg", arenaBG(o.bg)));
  AMB.start(o.bg);
  // HUD
  const foeName = o.foeName || CAST[foe].name;
  const hud = el("div", "hud", `
    <div class="hp l"><div class="nm">Paulus</div><div class="bar" id="bp"><div class="lag"></div><div class="fill"></div></div><div class="num" id="np"></div></div>
    <div class="mid"><div class="ko-badge">${o.training ? "⏱" : "KO"}</div></div>
    <div class="hp r"><div class="nm">${foeName}</div><div class="bar" id="bf"><div class="lag"></div><div class="fill"></div></div><div class="num" id="nf"></div></div>`);
  st.append(hud);
  st.append(el("div", "meter " + (o.training ? "hidden" : ""), `<span class="lab">Kampfruf</span><span class="seg"></span><span class="seg"></span><span class="seg"></span>`));
  st.append(el("div", "combo"));
  const gear = S.gear;
  const p1 = el("div", "fighter p1", `<div class="flip">${fighterSVG("paul", {crest:gear.crest || undefined, shieldGold:gear.shield === "gold", swordGold:gear.sword === "gold", tunic:gear.tunic || undefined, pullaOnHelm:false})}</div>`);
  const p2 = el("div", "fighter p2" + (foe === "palus" ? " post" : ""), `<div class="flip">${fighterSVG(foe)}</div>`);
  st.append(p1, p2);
  if(o.bg !== "colosseum"){ const pb = el("div", "pulla-box", pullaSVG({helm:gear.pulla === "helm"})); st.append(pb); }
  const panel = el("div", "panel"); fight.append(panel);
  F.el = {st, p1, p2, panel, hud, foeName};
  updateBars(true);
  // VS-Intro
  if(!o.training && !o.noIntro){
    const vi = el("div", "vs-intro", `<div class="nm l">Paulus</div><div class="nm r">${foeName}</div>
      <div class="side l">${fighterSVG("paul", {crest:gear.crest || undefined, shieldGold:gear.shield === "gold", swordGold:gear.sword === "gold", tunic:gear.tunic || undefined})}</div>
      <div class="side r"><div class="flip">${fighterSVG(foe)}</div></div><div class="vs">VS</div>
      <div class="sty l">Gladiator der Formen</div><div class="sty r">${o.style || ""}</div>`);
    document.body.append(vi); sfx("charge");
    later(() => vi.remove(), 2500);
    later(() => { callout(o.boss ? "Ultima pugna!" : "Pugna!", "", 1); sfx("crowd"); }, 2600);
    later(nextTurn, 3700);
  } else if(o.resumed){
    callout("Weiter geht's!", "", 1);
    later(F.phase === 3 ? finaleSentence : nextTurn, 1100);
  } else later(nextTurn, 500);
}

/* ---------- Laufenden Kampf speichern (iPad schließt Safari-Tabs gern) ---------- */
const RESUME_KEYS = ["paulHP","foeHP","paulMax","foeMax","meter","combo","errors","correct","qn","turn","saved","phase","storm","stormDmg","sent","finDmg"];
function saveFightState(){
  if(!F || F.training || F.ended || !F.arenaId) return;
  const R = {arenaId:F.arenaId, mode:arenaMode || S.mode, date:today(), secs:Math.round((Date.now() - F.start) / 1000)};
  RESUME_KEYS.forEach(k => { if(F[k] !== undefined) R[k] = F[k]; });
  S.resume = R; save();
}
function clearFightState(){ if(S.resume){ S.resume = null; save(); } }

/* ---------- Anzeige ---------- */
function updateBars(instant){
  const set = (id, v, max) => {
    const b = document.getElementById(id); if(!b) return;
    const pct = Math.max(0, v) / max * 100;
    b.querySelector(".fill").style.width = pct + "%";
    if(instant) b.querySelector(".lag").style.width = pct + "%"; else later(() => b.querySelector(".lag").style.width = pct + "%", 60);
    b.classList.toggle("low", pct < 30);
  };
  set("bp", F.paulHP, F.paulMax);
  set("bf", F.foeHP, F.foeMax);
  const np = document.getElementById("np"), nf = document.getElementById("nf");
  if(np) np.textContent = `${Math.max(0, Math.round(F.paulHP))} / ${F.paulMax}`;
  if(nf) nf.textContent = F.training ? `Aufgabe ${Math.min(F.qn + 1, F.total)} von ${F.total}` : `${Math.max(0, Math.round(F.foeHP))} / ${F.foeMax}`;
  const segs = F.el.st.querySelectorAll(".meter .seg");
  segs.forEach((sg, i) => sg.classList.toggle("on", i < F.meter));
  F.el.st.querySelector(".meter").classList.toggle("full", F.meter >= 3);
}
function callout(txt, cls = "", big){
  const c = el("div", "callout " + cls, txt); F.el.st.append(c); later(() => c.remove(), 1250);
}
function spark(who, dmg, heal){
  const f = who === "foe" ? F.el.p2 : F.el.p1;
  const r = f.getBoundingClientRect(), sr = F.el.st.getBoundingClientRect();
  const x = r.left - sr.left + r.width * (who === "foe" ? .35 : .55), y = r.top - sr.top + r.height * .35;
  if(!heal){
    const sp = el("div", "fx", `<svg class="spark" viewBox="-50 -50 100 100"><path d="M0 -48 L10 -12 L46 -16 L16 6 L34 40 L0 18 L-34 40 L-16 6 L-46 -16 L-10 -12Z" fill="#fff59d" stroke="#ff6f00" stroke-width="5"/></svg>`);
    sp.style.left = (x - 75) + "px"; sp.style.top = (y - 60) + "px"; F.el.st.append(sp); later(() => sp.remove(), 450);
  }
  if(dmg){ const d = el("div", "fx dmg" + (heal ? " heal" : ""), (heal ? "+" : "-") + Math.round(dmg)); d.style.left = (x - 10) + "px"; d.style.top = (y - 20) + "px"; F.el.st.append(d); later(() => d.remove(), 1000); }
}
function anim(f, cls, ms = 450){ f.classList.remove(cls); void f.offsetWidth; f.classList.add(cls); later(() => f.classList.remove(cls), ms); }
function bubble(side, txt){
  F.el.st.querySelectorAll(".bubble").forEach(b => b.remove());
  if(!txt) return;
  const b = el("div", "bubble " + side, txt); F.el.st.append(b);
}
/* Pulla steht hinter Paulus und gibt Tipps per Sprechblase */
function pullaSay(txt, stay){
  if(!F || !F.el) return;
  F.el.st.querySelectorAll(".ptip").forEach(b => b.remove());
  const b = el("div", "bubble ptip" + (F.el.st.querySelector(".pulla-box") ? "" : " box"), `<b>Pulla:</b> ${txt}`);
  b.onclick = () => b.remove();
  F.el.st.append(b);
  const pb = F.el.st.querySelector(".pulla-box"); if(pb) anim(pb, "talk", 900);
  sfx("click");
  if(!stay) later(() => b.remove(), 2600);
}
function cheer(){
  const pb = F.el.st.querySelector(".pulla-box"); if(pb) anim(pb, "cheer", 1300);
  F.el.st.classList.add("cheering"); later(() => F.el.st.classList.remove("cheering"), 1500);
  AMB.swell();
}
function setCombo(){
  const c = F.el.st.querySelector(".combo");
  if(F.combo >= 2){ c.innerHTML = `${F.combo} Hits<small>Combo!</small>`; c.classList.remove("on"); void c.offsetWidth; c.classList.add("on"); }
  else c.classList.remove("on");
}

/* ---------- Damage ---------- */
function hurtFoe(dmg, big){
  F.foeHP = Math.max(0, F.foeHP - dmg);
  anim(F.el.p1, "lunge", 420);
  later(() => { anim(F.el.p2, "hit", 450); spark("foe", dmg); sfx(big ? "big" : "hit"); F.el.st.classList.remove("shake"); void F.el.st.offsetWidth; F.el.st.classList.add("shake"); updateBars(); }, 180);
}
function hurtPaul(dmg){
  F.paulHP = Math.max(0, F.paulHP - dmg);
  anim(F.el.p2, "lunge", 420);
  later(() => { anim(F.el.p1, "hit", 450); spark("paul", dmg); sfx("hit"); F.el.st.classList.remove("shake"); void F.el.st.offsetWidth; F.el.st.classList.add("shake"); updateBars(); }, 180);
}

/* ---------- Aufgabe auswählen ---------- */
function pickQ(mode){
  const typed = S.mode === "gladiator";
  if(F.seq){ const [sk, m] = F.seq[F.qn % F.seq.length]; return genQuestion(sk, m, null, {typed:typed && m === "attack"}); }
  const pool = F.skills.map(sk => [sk, 1 + weakness(sk) * 2]).concat((F.review || []).map(sk => [sk, (.35 + weakness(sk)) * .8]));
  const allowed = new Set(F.skills.concat(F.review || []));
  const revs = S.revenge.filter(r => allowed.has(r.sk) && r.mode === mode);
  if(revs.length && Math.random() < (F.training && F.revengeOnly ? 1 : .3)){
    const r = rnd(revs); const q = genQuestion(r.sk, r.mode, r.seed, {typed:typed && mode === "attack"});
    if(q){ q._rev = r.k; return q; }
  }
  let tot = pool.reduce((a, b) => a + b[1], 0), x = Math.random() * tot, sk = pool[0][0];
  for(const [k, w] of pool){ x -= w; if(x <= 0){ sk = k; break; } }
  // nicht zweimal dieselbe Aufgabe direkt hintereinander
  let q, tries = 0;
  do{ q = genQuestion(sk, mode, null, {typed:typed && mode === "attack"}); tries++; }
  while(tries < 6 && F.lastKey === JSON.stringify(q.seed));
  F.lastKey = JSON.stringify(q.seed);
  return q;
}

/* ---------- Ablauf ---------- */
function nextTurn(){
  bubble();
  if(F.foeHP <= 0) return victory();
  if(F.paulHP <= 0) return paulDown();
  saveFightState();
  if(F.training){
    if(F.qn >= F.total) return trainingDone();
    F.turn = F.seq ? F.seq[F.qn % F.seq.length][1] : (F.qn % 2 ? "attack" : "parry");
    return ask(pickQ(F.turn), F.turn);
  }
  if(F.boss && F.phase === 1 && F.foeHP <= F.foeMax * .72) return startStorm();
  if(F.boss && F.phase === 2){ if(F.storm >= 8) return startFinale(); return ask(pickQ("parry"), "parry"); }
  if(F.boss && F.phase === 3) return;
  if(F.turn === "foe") ask(pickQ("parry"), "parry");
  else ask(pickQ("attack"), "attack");
}

function ask(q, mode){
  F.q = q; F.busy = false; q.helped = false; q.t0 = Date.now();
  const P = F.el.panel; P.innerHTML = "";
  const card = el("div", "qcard"); P.append(card);
  const tag = mode === "parry" ? (F.training ? "Abwehr" : `${F.el.foeName} greift an!`) : "Dein Angriff!";
  const sub = mode === "parry" ? "Pariere: " : "";
  card.append(el("div", "qhead", `<span class="qtag ${mode === "attack" ? "atk" : ""}">${F.phase === 2 ? "Formen-Sturm " + (F.storm + 1) + "/8" : tag}</span><span class="qtitle">${sub}${q.title}</span>`));
  if(mode === "parry" && !F.training){
    anim(F.el.p2, "lunge", 300);
    bubble("r", q.form || "!");
  }
  if(q.form) card.append(el("div", "qform", q.form));
  if(q.sub) card.append(el("div", "qsub", q.sub));
  if(q.prompt) card.append(el("div", "qprompt", q.prompt));
  if(q.extra) card.append(el("div", "", q.extra));
  const fb = el("div", "fb hidden");
  const body = el("div"); card.append(body);
  renderAnswer(q, body, fb, ok => resolve(q, mode, ok, fb));
  card.append(fb);
  // Aktionen
  const act = el("div", "actions");
  const tip = el("button", "abtn", `<span class="ic">🐔</span>Pullas Tipp`);
  tip.onclick = () => { sfx("click"); q.helped = true; pullaSay(q.hint, true); };
  const tab = el("button", "abtn", `<span class="ic">📜</span>Tabula`);
  tab.onclick = () => { sfx("click"); q.helped = true; modal(`<h2>Tabula</h2>${(TABULA[q.sk] || TABULA.ao)()}`, [["Zurück in den Kampf", "gold"]]); };
  act.append(tip, tab);
  if(!F.training){
    const pot = el("button", "abtn", `<span class="ic">${ico("potion")}</span>Heiltrank (${S.potions})`);
    pot.disabled = !S.potions || F.paulHP >= F.paulMax;
    pot.onclick = () => { if(!S.potions) return; S.potions--; save(); const h = Math.min(40, F.paulMax - F.paulHP); F.paulHP += h; spark("paul", h, true); sfx("heal"); updateBars(); pot.innerHTML = `<span class="ic">${ico("potion")}</span>Heiltrank (${S.potions})`; pot.disabled = !S.potions || F.paulHP >= F.paulMax; };
    act.append(pot);
    if(mode === "attack" && F.meter >= 3 && F.phase === 1){
      const sup = el("button", "abtn super", `⚡ Kampfruf!`);
      sup.onclick = () => { sfx("charge"); special(); };
      act.prepend(sup);
    }
  }
  card.append(act);
  const inp = card.querySelector("input"); if(inp) later(() => { try{ inp.focus({preventScroll:true}); }catch(e){} }, 200);
}

/* Antwortbausteine */
function renderAnswer(q, body, fb, done){
  if(q.kind === "choice"){
    const box = el("div", "opts" + (q.opts.some(o => o.length > 24) ? " one" : ""));
    q.opts.forEach(o => {
      const b = el("button", "opt" + (/^[a-z -]+$/.test(o) && !PRON_DE.includes(o) && !/^(Nom|Akk|Vok|Imp)/.test(o) ? " la" : ""), o);
      b.onclick = () => {
        if(F.busy) return; F.busy = true;
        const ok = q.ans.includes(o);
        b.classList.add(ok ? "right" : "wrong");
        if(!ok) box.querySelectorAll(".opt").forEach(x => { if(q.ans.includes(x.textContent)) x.classList.add("right"); });
        done(ok);
      };
      box.append(b);
    });
    body.append(box);
  }
  if(q.kind === "multi"){
    const box = el("div", "opts"), picked = new Set();
    q.opts.forEach(o => {
      const b = el("button", "opt", o);
      b.onclick = () => { if(F.busy) return; sfx("click"); picked.has(o) ? (picked.delete(o), b.classList.remove("on")) : (picked.add(o), b.classList.add("on")); };
      box.append(b);
    });
    body.append(box);
    if(q.ans.length > 1 && S.mode === "tiro") body.append(el("p", "small center", `Tipp: Hier gibt es <b>${q.ans.length}</b> richtige Antworten.`));
    else body.append(el("p", "small center", "Wähle alle passenden Antworten."));
    const go = btn(q.mode === "parry" ? "🛡️ Parieren!" : "Prüfen", "gold", () => {
      if(F.busy || !picked.size) return; F.busy = true;
      const ok = picked.size === q.ans.length && q.ans.every(a => picked.has(a));
      box.querySelectorAll(".opt").forEach(x => { const t = x.textContent; if(q.ans.includes(t)) x.classList.add("right"); else if(picked.has(t)) x.classList.add("wrong"); });
      go.disabled = true; done(ok);
    });
    const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px"; r.append(go); body.append(r);
  }
  if(q.kind === "type"){
    const r = el("div", "typerow");
    const inp = el("input", "txt"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("spellcheck", "false");
    inp.placeholder = "Form eintippen …";
    const go = btn("⚔️ Los", "gold", () => submit());
    const submit = () => {
      if(F.busy || !inp.value.trim()) return; F.busy = true;
      const ok = checkTyped(q, inp.value);
      inp.classList.add(ok ? "ok" : "bad"); inp.disabled = true; go.disabled = true; done(ok);
    };
    inp.addEventListener("keydown", e => { if(e.key === "Enter") submit(); });
    r.append(inp, go); body.append(r);
  }
  if(q.kind === "tap"){
    const box = el("div", "tokens");
    q.tokens.forEach((w, i) => {
      const b = el("button", "tok", w);
      b.onclick = () => {
        if(F.busy) return; F.busy = true;
        const ok = q.ans.includes(String(i));
        b.classList.add(ok ? "right" : "wrong");
        if(!ok) box.querySelectorAll(".tok").forEach((x, j) => { if(q.ans.includes(String(j))) x.classList.add("miss"); });
        done(ok);
      };
      box.append(b);
    });
    body.append(box);
  }
}

function resolve(q, mode, ok, fb){
  F.qn++;
  rec(q.sk, ok);
  if(ok) revengeHit(q);
  const fast = Date.now() - q.t0 < 8000;
  if(ok){
    F.correct++;
    sfx("ok");
    if(!q.helped){ F.combo++; F.meter = Math.min(3, F.meter + 1); }
    if(F.combo >= 2) sfx("combo");
    setCombo();
    if(F.training){
      hurtFoe(F.foeMax / F.total);
      callout(rnd(["Bene!","Optime!","Recte!"]), "small");
    } else if(F.phase === 2){
      const d = F.stormDmg + (fast ? 2 : 0); F.storm++;
      anim(F.el.p1, "block", 500); sfx("block"); later(() => hurtFoe(d), 250);
      callout(fast ? "Blitzschnell!" : "Pariert!", "blue small");
    } else if(mode === "parry"){
      anim(F.el.p1, "block", 600); sfx("block");
      callout("Pariert!", "blue small");
      later(() => hurtFoe(5), 450);
    } else {
      const dmg = 12 + Math.min(8, (F.combo - 1) * 2) + (q.kind === "type" ? 4 : 0);
      hurtFoe(dmg);
      callout(F.combo >= 3 ? `Combo x${F.combo}!` : rnd(["Treffer!","Ictus!","Bene!"]), "small");
      if(F.combo === 3 || F.meter === 3) later(() => { cheer(); }, 400);
    }
    const amb = q.ans.length > 1 ? `<b>Stark, auch die Mehrdeutigkeit erkannt!</b> ` : "";
    fb.className = "fb ok sheet"; fb.innerHTML = `<div class="sh-head"><span class="sh-x ok">✓</span><div>${amb || "<b>Richtig!</b>"} ${q.explain.replace(/<table[\s\S]*<\/table>/, "")}</div></div>`;
    showStage();
    F.turn = mode === "parry" ? "paul" : "foe";
    const wait = q.ans.length > 1 ? 2200 : 1300;
    later(() => { if(F.meter >= 3 && !F.training && F.phase === 1 && !F._toldSuper){ F._toldSuper = true; bubble("l", "Kampfruf bereit! ⚡"); } nextTurn(); }, wait);
  } else {
    F.errors++;
    sfx("bad");
    F.combo = 0; F.meter = Math.max(0, F.meter - 1); setCombo();
    addRevenge(q);
    const ansTxt = q.kind === "tap" ? q.ans.map(i => q.tokens[+i]).join(" ") : q.ans.join(" / ");
    const what = q.form || (q.prompt ? q.prompt : (q.tokens || []).join(" ") + " – " + (q.title || "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    logError(q.sk, what + " → " + ansTxt);
    if(F.training){ callout(rnd(["Bonk! Der Palus schlägt zurück!","Daneben!","Autsch!"]), "small"); hurtPaul(F.seq ? 10 : 20); }
    else if(F.phase === 2){ F.storm++; hurtPaul(8); }
    else if(mode === "parry"){ hurtPaul(S.mode === "gladiator" ? 14 : 12); }
    else { anim(F.el.p1, "lunge", 400); later(() => { callout("Daneben!", "small"); hurtPaul(6); }, 350); }
    pullaSay(rnd(["Gack! Nicht schlimm, schau dir die Lösung an!", "Kopf hoch, Paule! Gleich nochmal!", "Gack! Die merken wir uns!", "Das war knapp! Beim nächsten Mal sitzt es."]));
    fb.className = "fb bad sheet";
    fb.innerHTML = `<div class="sh-head"><span class="sh-x">✗</span><div><small>Richtig wäre</small><b class="la">${ansTxt}</b></div></div>` + foldTables(q.explain) + `<p class="small">Diese Form kommt später als Rache-Gegner zurück. 💪</p>`;
    const go = el("div", "go"); go.append(btn("Weiter ▶", "gold", () => { fb.className = "fb hidden"; nextTurn(); }));
    fb.append(go);
    F.turn = mode === "parry" ? "paul" : "foe";
    save();
    showStage();
  }
  save();
}

/* ---------- Spezialangriff: Kampfruf übersetzen ---------- */
function special(){
  const list = CRIES[F.arenaId] || CRIES.capua;
  let pool = list.filter(c => !F.usedCries.includes(c.la)); if(!pool.length){ F.usedCries = []; pool = list; }
  const c = rnd(pool); F.usedCries.push(c.la); F.cry = c;
  const P = F.el.panel; P.innerHTML = "";
  const card = el("div", "qcard"); P.append(card);
  card.append(el("div", "qhead", `<span class="qtag sp">⚡ Kampfruf</span><span class="qtitle">Übersetze deinen Kampfruf, dann schlägst du zu!</span>`));
  card.append(el("div", "latin-box", c.la));
  const fb = el("div", "fb hidden");
  const body = el("div"); card.append(body, fb);
  bubble("l", c.la);
  translateTask(c, body, ok => {
    F.meter = 0; updateBars();
    rec("trans", ok);
    if(ok){
      const sb = el("div", "superbg"); F.el.st.append(sb); later(() => sb.remove(), 1700);
      callout(c.la.split(/[ ,!.]/)[0] + "!", "", 1);
      later(() => { F.el.st.append(Object.assign(el("div", "flash"), {})); hurtFoe(28, true); cheer(); }, 700);
      fb.className = "fb ok"; fb.innerHTML = `<b>Kritischer Treffer!</b> ${c.o[0]}`;
      later(() => { F.turn = "foe"; nextTurn(); }, 2600);
    } else {
      logError("trans", c.la + " → " + c.o[0]);
      callout("Verpufft …", "small");
      fb.className = "fb bad"; fb.innerHTML = `Der Kampfruf verpufft. Richtig heißt es: <b>${c.o[0]}</b>`;
      const go = el("div", "go"); go.append(btn("Weiter ▶", "gold", () => { F.turn = "foe"; nextTurn(); })); fb.append(go);
    }
  });
}

/* Übersetzungsaufgabe: Auswahl (Tiro) oder Wortkarten (Gladiator) */
function translateTask(item, body, done, forceChoice){
  window.__tt = item;
  if(S.mode === "tiro" || forceChoice){
    const box = el("div", "opts one");
    shuffle(item.o).forEach(o => {
      const b = el("button", "opt", o);
      b.onclick = () => {
        if(box.dataset.done) return; box.dataset.done = 1;
        const ok = o === item.o[0];
        b.classList.add(ok ? "right" : "wrong");
        if(!ok){ sfx("bad"); box.querySelectorAll(".opt").forEach(x => { if(x.textContent === item.o[0]) x.classList.add("right"); }); } else sfx("ok");
        done(ok);
      };
      box.append(b);
    });
    body.append(box);
    return;
  }
  // Wortkarten
  body.append(el("p", "small center", "Tippe die deutschen Wörter in der richtigen Reihenfolge an. Achtung: Es sind falsche Wörter dabei!"));
  const built = el("div", "built"), pool = el("div", "pool");
  const tiles = buildTiles(item);
  const clean = t => t.replace(/[.,!?:;„“"]/g, "");
  tiles.forEach(t => {
    const b = el("button", "tok", clean(t));
    b.onclick = () => { if(body.dataset.done) return; sfx("click"); (b.parentNode === pool ? built : pool).append(b); };
    pool.append(b);
  });
  let tries = 0;
  const go = btn("Prüfen", "gold", () => {
    if(body.dataset.done) return;
    const words = [...built.children].map(b => b.textContent);
    if(!words.length) return;
    const ok = checkBuild(item, words);
    if(ok){ body.dataset.done = 1; sfx("ok"); built.querySelectorAll(".tok").forEach(b => b.classList.add("right")); done(true); }
    else {
      tries++; sfx("bad"); built.classList.add("shake"); later(() => built.classList.remove("shake"), 400);
      if(tries >= 2){ body.dataset.done = 1; done(false); }
      else { const h = el("p", "small center", `Noch nicht. Der Satz beginnt mit „${clean(tokensOf(item.o[0])[0])} ${clean(tokensOf(item.o[0])[1] || "")} …“`); body.append(h); }
    }
  });
  const r = el("div", "row"); r.style.justifyContent = "center"; r.append(go);
  body.append(built, pool, r);
}

/* ---------- Boss ---------- */
function startStorm(){
  F.phase = 2; F.storm = 0;
  F.stormDmg = Math.max(4, Math.round((F.foeHP - F.foeMax * .32) / 8) - 1);
  F.el.panel.innerHTML = "";
  bubble("r", "Formen-Sturm!!!");
  const sb = el("div", "superbg"); F.el.st.append(sb); later(() => sb.remove(), 1700);
  callout("Formen-Sturm!", "", 1); sfx("charge");
  const card = el("div", "qcard center", `<h2 class="arc" style="color:var(--gold)">Phase 2: Formen-Sturm</h2><p>Invictus wirbelt dir 8 Formen hintereinander entgegen! Bestimme sie so schnell du kannst. Wer schneller als 8 Sekunden ist, macht Extra-Schaden.</p>`);
  const r = el("div", "row"); r.style.justifyContent = "center"; r.append(btn("Bereit! ⚔️", "gold", () => nextTurn())); card.append(r);
  F.el.panel.append(card);
}
function startFinale(){
  F.phase = 3;
  bubble("r", "Das war noch nicht alles!");
  callout("Letzter Schlag!", "", 1); sfx("charge");
  F.sent = 0; F.finDmg = F.foeHP / BOSS_TEXT.sents.length;
  const P = F.el.panel; P.innerHTML = "";
  const card = el("div", "qcard", `<h2 class="arc" style="color:var(--gold)">Phase 3: Der letzte Schlag</h2>
    <p>Invictus ruft seine Rede in die Arena. Wie in der Klausur: Erst <b>die Prädikate markieren</b>, dann <b>übersetzen</b>. Jeder richtige Satz ist ein Treffer!</p>`);
  const r = el("div", "row"); r.style.justifyContent = "center"; r.append(btn("Los! ⚔️", "gold", () => finaleSentence())); card.append(r);
  P.append(card);
}
function finaleSentence(){
  const s = BOSS_TEXT.sents[F.sent];
  if(!s){ return; }
  saveFightState();
  const P = F.el.panel; P.innerHTML = "";
  const card = el("div", "qcard"); P.append(card);
  card.append(el("div", "qhead", `<span class="qtag sp">Satz ${F.sent + 1}/${BOSS_TEXT.sents.length}</span><span class="qtitle">Aufgabe 1: Tippe alle Prädikate an</span>`));
  const toks = tokensOf(s.la);
  const preds = new Set(s.preds.map(lnorm));
  const want = toks.map((t, i) => preds.has(lnorm(t)) ? i : -1).filter(i => i >= 0);
  const box = el("div", "ttext"); const picked = new Set();
  toks.forEach((t, i) => { const w = el("span", "w", t); w.onclick = () => { if(box.dataset.done) return; sfx("click"); picked.has(i) ? (picked.delete(i), w.classList.remove("on")) : (picked.add(i), w.classList.add("on")); }; box.append(w, document.createTextNode(" ")); });
  card.append(box);
  const gl = Object.entries(BOSS_TEXT.gloss).filter(([k]) => s.la.includes(k)).map(([, v], i) => v);
  if(gl.length) card.append(el("div", "gloss", gl.join(" · ")));
  const fb = el("div", "fb hidden");
  const go = btn("Prädikate prüfen", "gold", () => {
    if(box.dataset.done) return; box.dataset.done = 1; go.disabled = true;
    const ok = want.length === picked.size && want.every(i => picked.has(i));
    rec("satz", ok);
    [...box.querySelectorAll(".w")].forEach((w, i) => { if(want.includes(i)) w.classList.add(picked.has(i) ? "right" : "miss"); else if(picked.has(i)) w.classList.add("wrong"); });
    if(ok){ sfx("ok"); F.combo++; setCombo(); hurtFoe(F.finDmg * .3); }
    else { sfx("bad"); F.errors++; F.combo = 0; setCombo(); logError("satz", "Prädikate in: " + s.la); }
    fb.className = "fb " + (ok ? "ok" : "bad"); fb.innerHTML = ok ? "Alle Prädikate gefunden!" : `Die Prädikate sind: <b>${want.map(i => toks[i].replace(/[.,!?:;„“]/g, "")).join(", ")}</b>`;
    later(() => step2(), ok ? 900 : 1800);
  });
  const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px"; r.append(go); card.append(r, fb);
  function step2(){
    card.append(el("div", "qhead", `<span class="qtag atk">Aufgabe 2</span><span class="qtitle">Übersetze den Satz</span>`));
    const body = el("div"); card.append(body);
    const fb2 = el("div", "fb hidden"); card.append(fb2);
    translateTask({la:s.la, o:s.o, alt:s.alt}, body, ok => {
      rec("trans", ok);
      if(ok){ F.correct++; F.combo++; setCombo(); hurtFoe(F.finDmg * .7, F.sent === BOSS_TEXT.sents.length - 1); callout(rnd(["Treffer!","Optime!","Ictus!"]), "small"); }
      else { F.errors++; F.combo = 0; setCombo(); hurtPaul(6); logError("trans", s.la + " → " + s.de); }
      fb2.className = "fb " + (ok ? "ok" : "bad"); fb2.innerHTML = (ok ? "<b>Richtig!</b> " : "<b>Musterübersetzung:</b> ") + s.de;
      F.sent++;
      const last = F.sent >= BOSS_TEXT.sents.length;
      const go2 = el("div", "go"); go2.append(btn(last ? "Finale! ⚡" : "Nächster Satz ▶", "gold", () => {
        if(!last) return finaleSentence();
        if(F.foeHP > 0){ callout("Gaaack!!!", "", 1); bubble("l", "Pulla, jetzt!"); later(() => { F.el.st.append(el("div", "flash")); hurtFoe(F.foeHP, true); }, 600); later(victory, 1500); }
        else victory();
      }));
      fb2.append(go2);
      fb2.scrollIntoView({behavior:"smooth", block:"nearest"});
    });
    body.scrollIntoView({behavior:"smooth", block:"nearest"});
  }
}

/* Rückmeldung als Karte am unteren Rand; die Arena bleibt oben sichtbar */
function foldTables(html){
  return html.replace(/(<table[\s\S]*<\/table>)/, `<details class="fold"><summary>📜 Tabelle ansehen</summary>$1</details>`);
}
function showStage(){
  const st = F && F.el && F.el.st; if(!st) return;
  const top = st.getBoundingClientRect().top + window.scrollY;
  if(window.scrollY > top + 10) window.scrollTo({top, behavior:"smooth"});
}

/* ---------- Kampfende ---------- */
function paulDown(){
  if(!F.saved){
    F.saved = true;
    callout("Pulla hilft!", "blue small");
    bubble("l", "Gack! Ein Heiltrank für dich!");
    later(() => { F.paulHP = Math.round(F.paulMax * .5); spark("paul", F.paulHP, true); sfx("heal"); updateBars(); }, 700);
    later(nextTurn, 1800);
    return;
  }
  if(!F.training) clearFightState();
  sfx("ko"); F.el.p1.classList.add("ko"); F.el.p2.classList.add("win");
  callout("K.O.", "", 1);
  if(F.training){
    later(() => modal(`<h2>Erschöpft!</h2><p>Der Holzpfahl hat dich diesmal geschafft. Atme durch, schau dir im Liber die Tabelle an und versuch es noch einmal.</p><p class="small">Deine Fehler kommen als Rache-Gegner zurück, bis sie sitzen.</p>`,
      [["Nochmal", "gold", () => startFight(Object.assign({}, F.orig))], ["Zum Übungsplatz", "ghost", () => trainingMenu()]], true), 1600);
    save(); return;
  }
  later(() => modal(`<h2>Niederlage – diesmal!</h2><p>${F.el.foeName} war heute stärker. Kein Problem: Jede Form, die du falsch hattest, kommt als Rache-Gegner zurück, bis sie sitzt.</p><p class="small">Tipp: Auf dem Übungsplatz kannst du mit Asinus gezielt trainieren.</p>`,
    [["Nochmal kämpfen", "gold", () => startFight(Object.assign({}, F.orig, {noIntro:true}))], ["Zur Karte", "ghost", () => mapScreen()]], true), 1600);
  save();
}
function victory(){
  if(F.ended) return; F.ended = true;
  if(!F.training) clearFightState();
  bubble();
  F.el.panel.innerHTML = "";
  if(!F.training){ sfx("ko"); F.el.p2.classList.add("ko"); later(() => { callout("Victoria!", "", 1); sfx("win"); F.el.p1.classList.add("win"); cheer(); }, 900); }
  const res = {win:true, errors:F.errors, correct:F.correct, hp:F.paulHP, max:F.paulMax, secs:Math.round((Date.now() - F.start) / 1000)};
  S.time += res.secs; save();
  later(() => F.onEnd(res), F.training ? 600 : 2600);
}
function trainingDone(){
  victory();
}
