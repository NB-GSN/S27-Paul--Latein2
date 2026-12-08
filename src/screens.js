/* ================================================================
   BILDSCHIRME: Start, Prolog, Eignungsprüfung, Karte, Arena-Ablauf,
   Herold, Aufwärmen, Übungsplatz, Taberna, Liber, Generalprobe, Finale
   ================================================================ */

function paulGear(extra = {}){
  const g = S.gear;
  return Object.assign({crest:g.crest || undefined, shieldGold:g.shield === "gold", swordGold:g.sword === "gold", tunic:g.tunic || undefined}, extra);
}
function countdownText(){
  const d = daysLeft();
  if(d > 1) return `Noch ${d} Tage bis zur Klausur`;
  if(d === 1) return "Morgen ist Klausur – du schaffst das!";
  if(d === 0) return "Heute ist Klausur – viel Erfolg!";
  return "Klausur geschafft – weiter trainieren!";
}

function banner(bgId, left, right, h = 250){
  const b = el("div", "banner"); b.style.height = h + "px";
  b.innerHTML = `<div class="bg">${arenaBG(bgId)}</div>` + (left ? `<div class="bl">${left}</div>` : "") + (right ? `<div class="br">${right}</div>` : "");
  return b;
}
const foeArt = k => `<div class="flip">${fighterSVG(k)}</div>`;
const roundArt = k => `<div class="round">${k === "pulla" && !IMGURL["p-pulla"] ? pullaSVG({helm:S.gear.pulla === "helm"}) : portraitSVG(k, true)}</div>`;

/* ---------- Start ---------- */
function startScreen(){
  const s = screen("start");
  s.append(el("div", "title-logo", `<span class="l1">Gladiator</span><span class="l2">der Formen</span><span class="l3">Ein Latein-Kampfspiel für Paul</span>`));
  s.append(el("div", "vs-art" + (IMGURL.titel ? " pic" : ""), `${IMGURL.titel ? `<img class="bgimg" src="${IMGURL.titel}" alt="">` : ""}<div class="fl">${fighterSVG("paul", paulGear({pullaOnHelm:true, pullaHelm:S.gear.pulla === "helm"}))}</div><div class="fr">${fighterSVG("invictus")}</div><div class="vs">VS</div>`));
  s.append(el("div", "countdown", "⏳ " + countdownText()));
  if(S.started){
    const r = el("div", "row"); r.style.justifyContent = "center";
    r.append(btn("▶ Weiterspielen", "gold pulse", () => mapScreen()));
    s.append(r);
  }
  const c = el("div", "card"); s.append(c);
  c.append(el("h2", "", S.started ? "Spielstand" : "Bereit, Gladiator?"));
  c.append(el("p", "small", S.started ? "Dein Fortschritt ist auf diesem Gerät gespeichert." : "Vor jeder Arena wählst du deinen Kampfstil: <b>Tiro</b> (Antworten antippen) oder <b>Gladiator</b> (selbst eintippen, wie in der Klausur). Als Gladiator gibt es doppelte Denare und den goldenen Lorbeer."));
  const r2 = el("div", "row"); r2.style.justifyContent = "center"; r2.style.marginTop = "10px";
  if(!S.started) r2.append(btn("⚔️ Abenteuer starten", "gold pulse", () => { ac(); S.started = true; save(); prolog(); }));
  else { const nb = btn("Neues Spiel", "ghost small"); confirm2(nb, "Wirklich alles löschen? Nochmal tippen", () => { localStorage.removeItem(KEY); S = fresh(); startScreen(); }); r2.append(nb); }
  c.append(r2);
  if(!S.started && isApp()){
    const ic = el("div", "card");
    ic.append(el("h2", "", "Spielstand aus Safari holen"));
    ic.append(el("p", "small", "Schon in Safari gespielt? Dort im Elternbereich unter <b>Einstellungen</b> den Sicherungscode erzeugen und hier einfügen."));
    const ta = el("textarea", "savecode"); ta.rows = 3; ta.placeholder = "Sicherungscode hier einfügen …";
    const ri = el("div", "row"); ri.style.justifyContent = "center"; ri.append(btn("📥 Spielstand übernehmen", "blue small", () => importSave(ta.value)));
    ic.append(ta, ri); s.append(ic);
  }
  const cc = el("div", "card");
  cc.append(el("h2", "", "Arena-Code"));
  cc.append(el("p", "small", "Spielstand weg? Gib den Code ein, den du nach einer gewonnenen Arena bekommen hast."));
  const inp = el("input", "code"); inp.placeholder = "CODE"; inp.setAttribute("autocapitalize", "characters"); inp.setAttribute("autocorrect", "off");
  const go = btn("Los", "blue small", () => {
    const v = inp.value.trim().toUpperCase(); const i = ARENAS.findIndex(a => a.code === v);
    if(i < 0){ toast("Diesen Code kenne ich nicht."); return; }
    for(let k = 0; k <= i; k++) if(!S.won[ARENAS[k].id]) S.won[ARENAS[k].id] = {stars:1, errors:0};
    if(ARENAS[i].boss) S.bossWon = true;
    S.started = true; if(!S.placement) S.placement = {done:true}; save(); toast("Willkommen zurück, Gladiator!"); setTimeout(mapScreen, 900);
  });
  const rr = el("div", "row"); rr.append(inp, go); cc.append(rr); s.append(cc);
  s.append(el("p", "small center", "Tipp: Mit dem Tablet quer oder hochkant spielen. Ton an für Kampfgeräusche! 🔊"));
}

/* ---------- Prolog & Eignungsprüfung ---------- */
function prolog(){
  scene("rome", [
    ["pulla", "Paule! Paule! Hörst du mich? Ich bin's, Pulla! Ich spreche durch die goldene Sanduhr zu dir."],
    ["pulla", "Seit unserem letzten Abenteuer lebe ich bei Kaiser <b>Titus</b> in Rom. Im Jahr 80 eröffnet er sein riesiges neues Amphitheater, das <b>Kolosseum</b>!"],
    ["pulla", "Aber ein maskierter Champion namens <b>INVICTUS</b> besiegt dort jeden. Sein Trick: Er verdreht die Endungen, bis seine Gegner nicht mehr wissen, wer hier wen angreift."],
    ["paul", "Endungen? Formen bestimmen und bilden? Das ist ausgerechnet meine Achillesferse …"],
    ["pulla", "Genau deshalb! Wer Invictus besiegt, ist auch bereit für die Lateinklausur. Noch <b>{N} Tage</b>! Dein Weg führt durch sechs Arenen des Reiches. Ab in die Sanduhr!"],
  ], () => scene("capua", [
    ["rufus", "Ave, Paulus! Ich bin <b>Magister Rufus</b>, der <b>lanista</b> dieser Gladiatorenschule in Capua."],
    ["rufus", "Bevor du kämpfst, mache ich eine kleine <b>Eignungsprüfung</b>: 9 Aufgaben am Holzpfahl. Hier kann man nicht verlieren. Ich will nur sehen, wo du stark bist und wo wir trainieren müssen."],
  ], placement, {last:"Zur Prüfung ▶"}), {title:"Gladiator der Formen", sub:"Prolog"});
}
function placement(){
  const seq = [["ao","parry"],["esse","attack"],["verb","parry"],["praep","attack"],["pron","parry"],["dek3","parry"],["vok","attack"],["imp","parry"],["velle","parry"]];
  const before = JSON.parse(JSON.stringify(S.skill));
  startFight({bg:"training", foe:"palus", foeName:"Holzpfahl", training:true, seq, total:seq.length, skills:[], arenaId:"capua", onEnd:res => {
    const rows = seq.map(([sk]) => { const b = before[sk] ? before[sk].ok : 0, a = S.skill[sk] ? S.skill[sk].ok : 0; return [sk, a > b]; });
    S.placement = {done:true, rows, date:today()}; save();
    const strong = rows.filter(r => r[1]).map(r => SKILLS[r[0]].name), weak = rows.filter(r => !r[1]).map(r => SKILLS[r[0]].name);
    const s = screen();
    const c = el("div", "card"); s.append(c);
    c.innerHTML = `<h2>Ergebnis der Eignungsprüfung</h2><div class="stars-big">${res.correct} / ${seq.length}</div>
      ${strong.length ? `<h3>💪 Das sitzt schon</h3><p>${strong.join(", ")}</p>` : ""}
      ${weak.length ? `<h3>🎯 Hier trainieren wir gezielt</h3><p>${weak.join(", ")}</p><p class="small">In den Kämpfen kommen diese Bereiche jetzt häufiger dran. Wenn etwas sitzt, wird es wieder seltener.</p>` : `<p>Wow, alles richtig! Die Gegner werden dich trotzdem fordern.</p>`}`;
    const r = el("div", "row"); r.style.justifyContent = "center"; r.append(btn("Zur Karte des Imperiums ▶", "gold", () => mapScreen())); c.append(r);
  }});
}

/* ---------- Karte ---------- */
function mapScreen(){
  const s = screen("map");
  const next = unlockedUpTo();
  const top = el("div", "topbar");
  top.append(el("span", "chip", `${ico("coin")} ${S.denare} Denare`), el("span", "chip", `${ico("potion")} ${S.potions}`), el("span", "sp"), el("span", "chip", `${ico("laurel")} ${ARENAS.filter(x => S.won[x.id] && S.won[x.id].gold).length}/${ARENAS.length}`));
  const snd = el("button", "chip", S.sound ? "🔊" : "🔇"); snd.onclick = () => { S.sound = !S.sound; save(); snd.textContent = S.sound ? "🔊" : "🔇"; };
  top.append(snd);
  s.append(top);
  s.append(el("div", "countdown center", "⏳ " + countdownText()));
  const mw = el("div", "mapwrap"); s.append(mw);
  mw.innerHTML = mapSVG();
  // Route zwischen den echten Orten, Abzeichen daneben mit Verbindungslinie
  const pts = ARENAS.map(a => MAP_POS[a.id]);
  let route = `<svg class="route" viewBox="0 0 800 900" preserveAspectRatio="none">`;
  for(let i = 1; i < pts.length; i++){
    const [x1, y1] = pts[i - 1], [x2, y2] = pts[i];
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, bend = Math.min(90, L * .35) * (i % 2 ? 1 : -1);
    const mx = (x1 + x2) / 2 - dy / L * bend, my = (y1 + y2) / 2 + dx / L * bend;
    const done = S.won[ARENAS[i - 1].id];
    route += `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${done ? "#ffe066" : "#fdf6e3"}" stroke-width="${done ? 6 : 4}" fill="none" stroke-dasharray="${done ? "0" : "10 9"}" opacity=".9"/>`;
  }
  ARENAS.forEach(a => { const [x, y] = MAP_POS[a.id], [px, py] = MAP_PIN[a.id];
    route += `<path d="M${x} ${y} L${px} ${py}" stroke="#2b1a0f" stroke-width="3" opacity=".7"/>`; });
  ARENAS.forEach(a => { const [x, y] = MAP_POS[a.id];
    route += `<circle cx="${x}" cy="${y}" r="7" fill="${S.won[a.id] ? "#ffe066" : "#c0392b"}" stroke="#fff" stroke-width="2.5"/>`; });
  route += "</svg>"; mw.insertAdjacentHTML("beforeend", route);
  ARENAS.forEach((a, i) => {
    const [x, y] = MAP_PIN[a.id];
    const won = S.won[a.id], locked = i > next, isNext = i === next;
    const n = el("button", "node" + (locked ? " locked" : "") + (isNext ? " next" : ""));
    n.style.left = (x / 8) + "%"; n.style.top = (y / 9) + "%";
    n.innerHTML = `<div class="pin">${pinSVG(a.boss ? "invictus" : a.foe)}</div><div class="lbl">${i + 1}.<span class="nm"> ${a.name}</span></div>${won ? `<div class="stars">${won.gold ? ico("laurel") : ""}${"★".repeat(won.stars)}${"☆".repeat(3 - won.stars)}</div>` : ""}`;
    n.onclick = () => { sfx("click"); if(locked){ toast(`🔒 Besiege erst ${CAST[ARENAS[i - 1].foe].name} in ${ARENAS[i - 1].name}!`); return; } arenaMenu(a); };
    mw.append(n);
  });
  // Hauptknopf
  const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "12px";
  const ra = resumeArena(); let rline = null;
  if(ra){
    const R = S.resume;
    r.append(btn(`⚔️ Kampf gegen ${CAST[ra.foe].name} fortsetzen`, "gold pulse", resumeFight));
    rline = el("p", "small center resumeline", `Gespeichert${R.date !== today() ? " am " + fmtDay(R.date) : ""}: Paulus ❤️ ${Math.round(R.paulHP)} · ${CAST[ra.foe].name} ❤️ ${Math.round(R.foeHP)}${ra.boss && R.phase > 1 ? " · Phase " + R.phase + " von 3" : ""}`);
  }
  const main = ra ? "ghost" : "gold pulse";
  if(next < ARENAS.length){ if(!ra || ra.id !== ARENAS[next].id) r.append(btn(`⚔️ ${next + 1}. Arena: ${ARENAS[next].name}`, main, () => arenaMenu(ARENAS[next]))); }
  else r.append(btn("🏆 Generalprobe für die Klausur", main, () => examStart()));
  s.append(r); if(rline) s.append(rline);
  const g = el("div", "menu-grid"); s.append(g);
  const mb = (ic, tx, fn, hot) => { const b = el("button", "mbtn" + (hot ? " hot" : ""), `<span class="ic">${ic}</span><span class="tx">${tx}</span>`); b.onclick = () => { sfx("click"); fn(); }; return b; };
  const trainedToday = S.trainDays.includes(today());
  g.append(mb(badge("uebung"), "Übungsplatz", trainingMenu, !trainedToday && next > 0),
           mb(badge("taberna"), "Taberna", shopScreen),
           mb(badge("liber"), "Liber", liberScreen),
           mb(badge("probe"), "Generalprobe", examStart, S.bossWon && !S.exam),
           mb(badge("plan"), "Fahrplan", planScreen),
           mb(badge("eltern"), "Eltern", () => parentScreen("over")));
  g.classList.add("six");
  if(S.revenge.length) s.append(el("p", "small center", `👊 ${S.revenge.length} Rache-Gegner warten auf dich (Formen, die du schon einmal falsch hattest).`));
}

/* ---------- Arena-Ablauf ---------- */
function arenaMenu(a){
  const s = screen();
  const won = S.won[a.id];
  const c = el("div", "card center"); s.append(c);
  c.innerHTML = `<h2>${arenaIndex(a.id) + 1}. ${a.name} – ${a.sub}</h2>`;
  c.append(banner(a.boss ? "colosseum" : a.id, fighterSVG("paul", paulGear()), foeArt(a.foe), 300));
  c.insertAdjacentHTML("beforeend", `
    <p><b style="font-family:var(--arcade);font-size:26px;color:#ffe066;text-transform:uppercase;font-style:italic">${CAST[a.foe].name}</b> · ${a.style}</p>
    <p class="small">${a.foeLine}</p>
    <p>Schwerpunkt: <b>${a.skills.map(k => SKILLS[k].name).join(" · ")}</b>${a.review.length ? `<br><span class="small">Wiederholung: ${a.review.map(k => SKILLS[k].short).join(", ")}</span>` : ""}</p>
    ${won ? `<div class="stars-big">${"★".repeat(won.stars)}${"☆".repeat(3 - won.stars)}</div><p class="small">Schon gewonnen! Nochmal kämpfen bringt Denare und Übung.</p>` : ""}`);
  c.append(modePicker(a));
  const r = el("div", "row"); r.style.justifyContent = "center";
  const res = S.resume && S.resume.arenaId === a.id;
  if(res) r.append(btn("💾 Kampf fortsetzen", "gold pulse", resumeFight));
  r.append(btn(res ? "Neu beginnen" : "⚔️ In die Arena", res ? "ghost" : "gold pulse", () => { arenaMode = S.mode; arenaIntro(a); }), btn("◀ Karte", "ghost", () => mapScreen()));
  c.append(r);
}
let arenaMode = null;
function modePicker(a){
  const w = el("div", "pick");
  const won = S.won[a.id];
  w.append(el("h3", "", "Wie kämpfst du?"));
  const modes = el("div", "modes");
  const mk = (id, name, txt) => { const b = el("button", "mode" + (S.mode === id ? " on" : ""), `<b>${name}</b><span>${txt}</span>`); b.onclick = () => { S.mode = id; save(); modes.querySelectorAll(".mode").forEach(x => x.classList.remove("on")); b.classList.add("on"); sfx("click"); }; return b; };
  modes.append(mk("tiro", "🗡️ Tiro", "Antworten aus einer Auswahl antippen. Gut für neuen Stoff."),
               mk("gladiator", `${ico("laurel")} Gladiator`, "Formen selbst eintippen, Übersetzung aus Wortkarten bauen, wie in der Klausur. <strong>Doppelte Denare + goldener Lorbeer!</strong>"));
  w.append(modes);
  let tip;
  if(won && won.gold) tip = `Hier hast du den goldenen Lorbeer schon. ${ico("laurel")}`;
  else if(won) tip = "Rufus rät: Du kennst diese Arena schon. Hol dir als Gladiator den goldenen Lorbeer!";
  else if(daysLeft() <= 3) tip = "Rufus rät: Die Klausur ist nah. Kämpfe als Gladiator, dann bist du das Eintippen gewohnt.";
  else tip = "Rufus rät: Neue Arena? Erst als Tiro kämpfen, später als Gladiator wiederholen.";
  w.append(el("p", "small center rtip", tip));
  return w;
}
function arenaIntro(a){
  if(a.boss) return scene("colosseum", a.intro, () => fightArena(a, {meter:1, hpBonus:0, foeMalus:0}), {title:"Das Kolosseum", sub:"Der Endkampf", last:"Kampf! ⚔️"});
  scene(a.id, a.intro, () => herold(a), {title:a.name, sub:a.sub, last:"Zum Herold ▶"});
}

function herold(a){
  const s = screen();
  const c = el("div", "card"); s.append(c);
  c.append(banner(a.id, roundArt("herold"), foeArt(a.foe), 220));
  c.append(el("div", "line", `<div class="av">${portraitSVG("herold")}</div><div class="bub"><span class="nm" style="color:#6c3483">Der Herold</span>Hört, hört! Bevor der Kampf beginnt, verkünde ich die Ansage. Übersetze sie Satz für Satz. <b>Jeder richtige Satz lädt deine Kampfruf-Leiste auf.</b></div>`));
  const txt = el("div", "ttext"); c.append(txt);
  a.herold.forEach((h, i) => { txt.append(el("span", "", `<span class="num">${i + 1}</span>${h.la} `)); });
  const gl = Object.values(a.gloss || {});
  if(gl.length) c.append(el("div", "gloss", gl.map((g, i) => `${"¹²³⁴"[i]} ${g}`).join(" · ")));
  const work = el("div"); c.append(work);
  let i = 0, right = 0;
  const spans = txt.querySelectorAll("span:not(.num)");
  function nextS(){
    spans.forEach((sp, k) => sp.style.background = k === i ? "#ffe066" : "");
    work.innerHTML = "";
    if(i >= a.herold.length) return finish();
    const h = a.herold[i];
    work.append(el("div", "qhead", `<span class="qtag sp">Satz ${i + 1} / ${a.herold.length}</span><span class="qtitle">Übersetze</span>`), el("div", "latin-box", h.la));
    const body = el("div"); work.append(body);
    const fb = el("div", "fb hidden"); work.append(fb);
    translateTask(h, body, ok => {
      rec("trans", ok); if(ok) right++; else logError("trans", h.la + " → " + h.o[0]);
      fb.className = "fb " + (ok ? "ok" : "bad"); fb.innerHTML = (ok ? "<b>Richtig!</b> " : "<b>So heißt es:</b> ") + h.o[0];
      const g = el("div", "go"); g.append(btn(i < a.herold.length - 1 ? "Nächster Satz ▶" : "Fertig ▶", "gold", () => { i++; nextS(); })); fb.append(g);
      save(); fb.scrollIntoView({behavior:"smooth", block:"nearest"});
    });
  }
  function finish(){
    const meter = right >= 5 ? 3 : right >= 4 ? 2 : right >= 2 ? 1 : 0;
    const malus = right === a.herold.length ? 10 : 0;
    work.append(el("div", "fb ok", `<b>${right} von ${a.herold.length}</b> Sätzen richtig! Deine Kampfruf-Leiste startet mit <b>${meter} von 3</b>.${malus ? " Und weil du alles verstanden hast, verrät der Herold die Schwäche des Gegners: <b>−10 Lebenspunkte für " + CAST[a.foe].name + "</b>!" : ""}`));
    const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px";
    r.append(btn("Weiter zum Aufwärmen ▶", "gold", () => warmup(a, {meter, foeMalus:malus})));
    work.append(r);
  }
  nextS();
}

function vocabPool(maxLesson){
  return VOC.filter(v => v.l <= maxLesson && !/^(-que)$/.test(v.la));
}
function pickVocab(n, maxLesson = 4, focus){
  const pool = vocabPool(maxLesson);
  const w = v => 1 + (S.vocabBad[v.la] || 0) * 3 + (focus && v.l === focus ? 2 : 0);
  const out = [];
  const cand = pool.slice();
  while(out.length < n && cand.length){
    const tot = cand.reduce((a, v) => a + w(v), 0); let x = Math.random() * tot;
    const i = cand.findIndex(v => (x -= w(v)) <= 0); out.push(cand.splice(i < 0 ? 0 : i, 1)[0]);
  }
  return out;
}
const ARENA_LESSON = {capua:1, ostia:2, pompeji:2, karthago:3, germania:4, palatium:3};
function vocabRound(container, words, onDone, opts = {}){
  let i = 0, right = 0;
  const box = el("div"); container.append(box);
  const typed = opts.typed != null ? opts.typed : S.mode === "gladiator";
  function nextW(){
    box.innerHTML = "";
    if(i >= words.length) return onDone(right);
    const v = words[i];
    window.__voc = v;
    box.append(el("div", "progress-dots", words.map((_, k) => `<i class="${k < i ? "done" : k === i ? "cur" : ""}"></i>`).join("")));
    box.append(el("div", "qform", v.la), el("div", "qsub", LNAME[v.l]));
    const fb = el("div", "fb hidden");
    const finish = ok => {
      if(ok){ right++; sfx("ok"); if(S.vocabBad[v.la]) S.vocabBad[v.la] = Math.max(0, S.vocabBad[v.la] - 1); }
      else { sfx("bad"); S.vocabBad[v.la] = (S.vocabBad[v.la] || 0) + 1; logError("vocab", v.la + " = " + v.de); }
      rec("vocab", ok); save();
      fb.className = "fb " + (ok ? "ok" : "bad"); fb.innerHTML = `<span class="la">${v.la}</span> = ${v.de}`;
      if(ok) later(() => { i++; nextW(); }, 1000);
      else { const g = el("div", "go"); g.append(btn("Weiter ▶", "gold", () => { i++; nextW(); })); fb.append(g); }
    };
    if(typed){
      const r = el("div", "typerow"), inp = el("input", "txt");
      inp.placeholder = "deutsche Bedeutung"; inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("spellcheck", "false");
      let tries = 0;
      const go = btn("Prüfen", "gold", () => {
        if(!inp.value.trim() || inp.disabled) return;
        const res = vocabCheck(inp.value, v.de);
        if(res.ok){ inp.classList.add("ok"); inp.disabled = true; finish(true); }
        else if(++tries < 2){ inp.classList.add("bad"); later(() => inp.classList.remove("bad"), 400); sfx("bad"); fb.className = "fb bad"; fb.innerHTML = `Nicht ganz. Tipp: Das Wort beginnt mit „${v.de[0]}“.`; inp.select(); }
        else { inp.disabled = true; finish(false); }
      });
      inp.addEventListener("keydown", e => { if(e.key === "Enter") go.onclick(); });
      r.append(inp, go); box.append(r);
      later(() => { try{ inp.focus({preventScroll:true}); }catch(e){} }, 150);
    } else {
      const others = shuffle(VOC.filter(x => x !== v && x.de !== v.de)).slice(0, 2).map(x => x.de);
      const opts2 = el("div", "opts one");
      shuffle([v.de].concat(others)).forEach(o => {
        const b = el("button", "opt", o);
        b.onclick = () => { if(opts2.dataset.d) return; opts2.dataset.d = 1; const ok = o === v.de; b.classList.add(ok ? "right" : "wrong"); if(!ok) opts2.querySelectorAll(".opt").forEach(x => { if(x.textContent === v.de) x.classList.add("right"); }); finish(ok); };
        opts2.append(b);
      });
      box.append(opts2);
    }
    box.append(fb);
  }
  nextW();
}
function warmup(a, buff){
  const s = screen();
  const c = el("div", "card"); s.append(c);
  c.append(banner(a.id, fighterSVG("paul", paulGear()), roundArt("rufus"), 220));
  c.append(el("div", "line", `<div class="av">${portraitSVG("rufus")}</div><div class="bub"><span class="nm" style="color:#8e5a2b">Magister Rufus</span>Aufwärmen! 6 Vokabeln. <b>Jede richtige gibt dir 3 Extra-Lebenspunkte</b> für den Kampf.</div>`));
  const words = pickVocab(6, ARENA_LESSON[a.id] || 4, ARENA_LESSON[a.id]);
  vocabRound(c, words, right => {
    c.append(el("div", "fb ok", `<b>${right} von 6</b> gewusst: <b>+${right * 3} Lebenspunkte!</b>`));
    const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px";
    r.append(btn("⚔️ Kampf beginnt!", "gold pulse", () => fightArena(a, Object.assign(buff, {hpBonus:right * 3}))));
    c.append(r);
  });
}
function fightArena(a, buff, resumed){
  startFight({bg:a.id, foe:a.foe, style:a.style, arenaId:a.id, skills:a.skills, review:a.review, boss:!!a.boss,
    foeMax:a.hp, paulMax:100 + (buff.hpBonus || 0), meter:buff.meter || 0, noIntro:!!resumed, resumed,
    onEnd:res => arenaWon(a, res)});
  if(buff.foeMalus && !resumed){ F.foeHP -= buff.foeMalus; updateBars(true); }
  if(!resumed) saveFightState();
}
function resumeArena(){ return S.resume && ARENAS.find(x => x.id === S.resume.arenaId) || null; }
function resumeFight(){
  const R = S.resume, a = resumeArena(); if(!a) return clearFightState();
  arenaMode = R.mode; S.mode = R.mode; save();
  fightArena(a, {}, R);
}
function arenaWon(a, res){
  const stars = res.errors <= 2 ? 3 : res.errors <= 6 ? 2 : 1;
  const prev = S.won[a.id];
  const first = !prev;
  const hard = (arenaMode || S.mode) === "gladiator";
  const newGold = hard && !(prev && prev.gold);
  S.won[a.id] = {stars:Math.max(stars, prev ? prev.stars : 0), errors:res.errors, date:today(), gold:!!(hard || (prev && prev.gold))};
  const coins = ((a.boss ? 40 : 10) + stars * 5) * (hard ? 2 : 1);
  S.denare += coins;
  if(a.boss) S.bossWon = true;
  save();
  const s = screen();
  const c = el("div", "card center"); s.append(c);
  c.innerHTML = `<h2>Victoria!</h2><p>${CAST[a.foe].name} ist besiegt!</p>
    <div class="stars-big">${"★".repeat(stars)}${"☆".repeat(3 - stars)}</div>
    <p>✅ ${res.correct} richtig · ❌ ${res.errors} Fehler · ❤️ ${Math.round(res.hp)} Lebenspunkte übrig</p>
    <p style="font-size:24px">${ico("coin")} +${coins} Denare${hard ? " <small>(doppelt als Gladiator)</small>" : ""}</p>
    ${newGold ? `<div class="goldwin">${ico("laurel")}<b>Goldener Lorbeer!</b><span>Du hast als Gladiator gesiegt.</span></div>` : !hard ? `<p class="small">Als Gladiator gibt es hier noch den goldenen Lorbeer ${ico("laurel")} und doppelte Denare.</p>` : ""}
    ${!a.boss ? `<div class="tip">Dein <b>Arena-Code</b> (falls der Spielstand verloren geht): <b style="font-size:24px;letter-spacing:3px">${a.code}</b></div>` : ""}
    <p class="small">${stars < 3 ? "Für 3 Sterne: höchstens 2 Fehler. Du kannst jede Arena wiederholen." : "Perfekt gekämpft!"}</p>`;
  sfx("coin");
  const r = el("div", "row"); r.style.justifyContent = "center";
  r.append(btn("Weiter ▶", "gold", () => {
    if(a.boss) return finale();
    if(first || a.outro.length) scene(a.id, a.outro, () => mapScreen(), {last:"Zur Karte ▶"});
    else mapScreen();
  }));
  c.append(r);
}

/* ---------- Übungsplatz mit Asinus ---------- */
function availableSkills(){
  const n = Math.min(unlockedUpTo() + 1, ARENAS.length);
  const set = [];
  ARENAS.slice(0, n).forEach(a => a.skills.concat(a.review).forEach(k => { if(!set.includes(k)) set.push(k); }));
  return set;
}
function trainingMenu(){
  const s = screen();
  const c = el("div", "card"); s.append(c);
  c.append(banner("training", fighterSVG("paul", paulGear()), `<div style="display:flex;align-items:flex-end;gap:6px"><div class="round" style="width:120px">${portraitSVG("asinus", true)}</div><div style="width:120px">${palusSVG()}</div></div>`, 230));
  c.append(el("div", "line", `<div class="av">${portraitSVG("asinus")}</div><div class="bub"><span class="nm" style="color:#7b7d7d">Asinus</span>${S.seenTraining ? "I-aah! Schön, dass du wieder trainierst. Was üben wir heute?" : "I-aah! Ich bin Asinus, früher Lateinlehrer, heute Trainer am <b>palus</b>, dem Holzpfahl. Hier kannst du nichts verlieren. 10 Aufgaben pro Runde, am besten jeden Tag eine."}</div>`));
  S.seenTraining = true; save();
  const days = S.trainDays.length;
  c.append(el("p", "small", `📅 Trainingstage bisher: <b>${days}</b>${S.trainDays.includes(today()) ? " · heute schon trainiert ✅" : " · heute noch nicht trainiert"}`));
  const skills = availableSkills();
  const weakest = skills.slice().sort((x, y) => weakness(y) - weakness(x)).slice(0, 3);
  const g = el("div", "menu-grid"); c.append(g);
  const mb = (ic, tx, fn, hot) => { const b = el("button", "mbtn" + (hot ? " hot" : ""), `<span class="ic">${ic}</span><span class="tx">${tx}</span>`); b.onclick = () => { sfx("click"); fn(); }; return b; };
  g.append(mb(badge("mix"), "Schwächen-Mix", () => training(weakest, "Schwächen-Mix"), true));
  if(S.revenge.length) g.append(mb(badge("rache"), `Rache-Gegner (${S.revenge.length})`, () => training(uniq(S.revenge.map(r => r.sk)), "Rache-Gegner", true), true));
  g.append(mb(badge("vokabel"), "Vokabel-Drill", vocabMenu), mb(badge("trans"), "Übersetzen", transDrill), mb(badge("papier"), "Auf Papier übersetzen", paperMenu, !(S.paperHist || []).some(h => h.date === today())));
  c.append(el("h3", "", "Oder ein Bereich gezielt:"));
  const g2 = el("div", "menu-grid"); c.append(g2);
  const allSk = [];
  ARENAS.forEach(a => a.skills.concat(a.review).forEach(k => { if(!allSk.includes(k)) allSk.push(k); }));
  const skBtn = (k, grid) => { const m = mastery(k);
    grid.append(mb(badge(k), `${SKILLS[k].short}${m != null ? `<br><small>${Math.round(m * 100)} %</small>` : ""}`, () => training([k], SKILLS[k].name))); };
  skills.forEach(k => skBtn(k, g2));
  const later2 = allSk.filter(k => !skills.includes(k));
  if(later2.length){
    c.append(el("h3", "", "Schon vorüben (kommt in späteren Arenen):"));
    const g3 = el("div", "menu-grid"); c.append(g3); later2.forEach(k => skBtn(k, g3));
  }
  const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "12px"; r.append(btn("◀ Karte", "ghost", () => mapScreen())); c.append(r);
}
function training(skills, name, revengeOnly){
  startFight({bg:"training", foe:"palus", foeName:"Palus", training:true, total:10, skills, review:[], revengeOnly, arenaId:"capua", onEnd:res => {
    if(!S.trainDays.includes(today())) S.trainDays.push(today());
    S.denare += 5; save();
    const s = screen(); const c = el("div", "card center"); s.append(c);
    c.innerHTML = `<h2>Training beendet!</h2><div class="stars-big">${res.correct} / 10</div><p>${name}</p><p style="font-size:22px">${ico("coin")} +5 Denare</p>
      <div class="line" style="text-align:left"><div class="av">${portraitSVG("asinus")}</div><div class="bub"><span class="nm" style="color:#7b7d7d">Asinus</span>${res.correct >= 9 ? "I-aah! Hervorragend! Das sitzt." : res.correct >= 6 ? "Gut gemacht! Noch eine Runde und es sitzt." : "Kopf hoch! Genau dafür ist der Übungsplatz da. Schau dir die Tabula an und versuch es nochmal."}</div></div>`;
    const r = el("div", "row"); r.style.justifyContent = "center";
    r.append(btn("Nochmal", "gold", () => training(skills, name, revengeOnly)), btn("Übungsplatz", "ghost", () => trainingMenu()), btn("Karte", "ghost", () => mapScreen()));
    c.append(r);
  }});
}
function vocabMenu(){
  const s = screen(); const c = el("div", "card"); s.append(c);
  c.append(el("h2", "hbadge", `${badge("vokabel")} Vokabel-Drill`));
  c.append(el("p", "", "10 Vokabeln. Wörter, die du falsch hattest, kommen öfter dran."));
  const g = el("div", "menu-grid"); c.append(g);
  [[1, "Lektion 1"], [2, "Lektion 2"], [3, "Lektion 3"], [4, "Lesetext I"], [0, "Alle"]].forEach(([l, n]) => {
    const b = el("button", "mbtn", `<span class="ic">${badge("lek", ["", "L1", "L2", "L3", "LT I"][l] || "ALLE")}</span><span class="tx">${n}</span>`);
    b.onclick = () => {
      const pool = l ? VOC.filter(v => v.l === l) : VOC;
      const w = v => 1 + (S.vocabBad[v.la] || 0) * 3;
      const words = []; const cand = pool.slice();
      while(words.length < 10 && cand.length){ const tot = cand.reduce((a, v) => a + w(v), 0); let x = Math.random() * tot; const i = cand.findIndex(v => (x -= w(v)) <= 0); words.push(cand.splice(i < 0 ? 0 : i, 1)[0]); }
      const s2 = screen(); const c2 = el("div", "card"); s2.append(c2); c2.append(el("h2", "", n));
      vocabRound(c2, words, right => {
        if(!S.trainDays.includes(today())) S.trainDays.push(today());
        S.denare += 3; save();
        c2.append(el("div", "fb ok", `<b>${right} von ${words.length}</b> gewusst! ${ico("coin")} +3 Denare`));
        const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px";
        r.append(btn("Nochmal", "gold", () => b.onclick()), btn("Übungsplatz", "ghost", trainingMenu)); c2.append(r);
      });
    };
    g.append(b);
  });
  const r = el("div", "row"); r.style.marginTop = "12px"; r.append(btn("◀ Zurück", "ghost", trainingMenu)); c.append(r);
}
/* ---------- Übersetzungswerkstatt: auf Papier übersetzen, dann mit Muster und Checkliste selbst prüfen ---------- */
function paperMenu(){
  const s = screen(); const c = el("div", "card"); s.append(c);
  c.append(el("h2", "hbadge", `${badge("papier")} Auf Papier übersetzen`));
  c.append(el("p", "", "Wie in der Klausur: Du übersetzt einen ganzen Text <b>auf Papier</b>. Danach zeigt dir das Spiel die Musterübersetzung und eine Checkliste mit den typischen Stolperstellen. Du hakst ehrlich ab, was du richtig hattest."));
  c.append(el("p", "small", "Leg dir Papier und Stift bereit. Pro Text etwa 10–15 Minuten."));
  const list = el("div", "menu-list"); c.append(list);
  PAPER.forEach(t => {
    const h = (S.paperHist || []).filter(x => x.id === t.id), best = h.length ? Math.max(...h.map(x => Math.round(x.pts / x.max * 100))) : null;
    const b = el("button", "mitem", `<span class="ic">${badge("papier")}</span><span><b>${t.title}</b><small>${t.lesson} · ${t.sents.length} Sätze${best != null ? ` · bisher bestes Ergebnis ${best} %` : ""}</small></span>`);
    b.onclick = () => { sfx("click"); paperRun(t); }; list.append(b);
  });
  const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "12px"; r.append(btn("◀ Übungsplatz", "ghost", trainingMenu)); c.append(r);
}
function paperRun(t){
  const s = screen("exam"); const c = el("div", "card"); s.append(c);
  c.append(el("div", "exam-part", "Übersetzen auf Papier"), el("h3", "", `„${t.title}“`), el("p", "small", t.intro));
  const box = el("div", "ttext"); c.append(box);
  t.sents.forEach((st, k) => box.append(el("span", "num", String(k + 1)), document.createTextNode(st.la + " ")));
  const gl = Object.values(t.gloss || {}); if(gl.length) c.append(el("div", "gloss", gl.join(" · ")));
  c.append(el("p", "", "<b>Schreib jetzt deine Übersetzung auf Papier</b>, Satz für Satz mit Nummer. Tipp: Erst das Prädikat suchen, dann das Subjekt, dann den Rest."));
  const t0 = Date.now();
  const r = el("div", "row"); r.style.justifyContent = "center";
  r.append(btn("Fertig, vergleichen ▶", "gold", () => check()), btn("◀ Zurück", "ghost", paperMenu)); c.append(r);
  function check(){
    const s2 = screen("exam"); const c2 = el("div", "card"); s2.append(c2);
    c2.append(el("div", "exam-part", "Selbstcheck"), el("p", "", "Vergleiche jeden Satz mit deinem Papier. Hake nur ab, was bei dir <b>wirklich</b> stimmt."));
    const boxes = [];
    t.sents.forEach((st, k) => {
      const card = el("div", "pcheck");
      card.append(el("div", "latin-box", `${k + 1}. ${st.la}`), el("div", "muster", `<b>Muster:</b> ${st.de}`));
      [["Der Sinn des Satzes stimmt", "sinn"]].concat(st.checks.map(x => [x, "chk"])).forEach(([txt, kind]) => {
        const lab = el("label", "pc-item", `<input type="checkbox"><span>${txt}</span>`);
        card.append(lab); boxes.push({inp:lab.querySelector("input"), st, txt, kind});
      });
      c2.append(card);
    });
    const fb = el("div", "fb hidden");
    const go = btn("Auswerten", "gold", () => {
      if(go.disabled) return; go.disabled = true;
      const pts = boxes.filter(b => b.inp.checked).length, max = boxes.length;
      boxes.forEach(b => { b.inp.disabled = true; if(!b.inp.checked && b.kind === "chk") logError("trans", b.st.la + " → " + b.txt); });
      t.sents.forEach(st => { const mine = boxes.filter(b => b.st === st); rec("trans", mine.every(b => b.inp.checked)); });
      S.paperHist = (S.paperHist || []).concat([{id:t.id, title:t.title, pts, max, date:today(), mins:Math.round((Date.now() - t0) / 60000)}]).slice(-20);
      S.denare += 8; save(); sfx("coin");
      const pct = Math.round(pts / max * 100);
      fb.className = "fb ok"; fb.innerHTML = `<b>${pts} von ${max} Punkten (${pct} %)</b> · ${ico("coin")} +8 Denare<br>${pct >= 85 ? "Stark übersetzt! So kann die Klausur kommen." : pct >= 60 ? "Gute Arbeit! Schau dir die nicht abgehakten Punkte noch einmal an." : "Da steckt noch Übung drin. Die offenen Punkte landen in deiner Fehlerliste im Liber."}`;
      const g = el("div", "go"); g.append(btn("Anderen Text", "gold", paperMenu), btn("Übungsplatz", "ghost", trainingMenu)); fb.append(g);
      fb.scrollIntoView({behavior:"smooth", block:"nearest"});
    });
    const r2 = el("div", "row"); r2.style.justifyContent = "center"; r2.style.marginTop = "12px"; r2.append(go); c2.append(r2, fb);
  }
}

function transDrill(){
  const n = Math.min(unlockedUpTo() + 1, ARENAS.length);
  let pool = [];
  ARENAS.slice(0, n).forEach(a => { pool = pool.concat(CRIES[a.id] || [], a.herold || []); });
  const items = shuffle(pool).slice(0, 6);
  const s = screen(); const c = el("div", "card"); s.append(c);
  c.append(el("h2", "hbadge", `${badge("trans")} Übersetzungstraining`));
  let i = 0, right = 0;
  const work = el("div"); c.append(work);
  function nx(){
    work.innerHTML = "";
    if(i >= items.length){
      if(!S.trainDays.includes(today())) S.trainDays.push(today());
      S.denare += 4; save();
      work.append(el("div", "fb ok", `<b>${right} von ${items.length}</b> Sätzen richtig! ${ico("coin")} +4 Denare`));
      const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px";
      r.append(btn("Nochmal", "gold", transDrill), btn("Übungsplatz", "ghost", trainingMenu)); work.append(r);
      return;
    }
    const it = items[i];
    work.append(el("div", "progress-dots", items.map((_, k) => `<i class="${k < i ? "done" : k === i ? "cur" : ""}"></i>`).join("")), el("div", "latin-box", it.la));
    const body = el("div"); work.append(body); const fb = el("div", "fb hidden"); work.append(fb);
    translateTask(it, body, ok => {
      rec("trans", ok); if(ok) right++; else logError("trans", it.la + " → " + it.o[0]); save();
      fb.className = "fb " + (ok ? "ok" : "bad"); fb.innerHTML = (ok ? "<b>Richtig!</b> " : "<b>So heißt es:</b> ") + it.o[0];
      const g = el("div", "go"); g.append(btn("Weiter ▶", "gold", () => { i++; nx(); })); fb.append(g);
    });
  }
  nx();
}

/* ---------- Taberna ---------- */
function shopBadge(it){
  if(it.id === "potion") return badge("potion");
  if(it.slot === "crest") return badge("crest", it.val);
  if(it.slot === "shield") return badge("shieldg");
  if(it.slot === "sword") return badge("swordg");
  if(it.slot === "pulla") return badge("pulla");
  if(it.slot === "tunic") return badge("tunic", it.val);
  return it.icon;
}
function shopScreen(){
  const s = screen();
  const c = el("div", "card"); s.append(c);
  c.append(el("h2", "hbadge", `${badge("taberna")} Taberna`));
  c.append(el("div", "topbar", `<span class="chip">${ico("coin")} ${S.denare} Denare</span><span class="chip">${ico("potion")} ${S.potions} Heiltränke</span>`));
  c.append(el("div", "", `<div style="width:200px;margin:0 auto">${fighterSVG("paul", paulGear({pullaOnHelm:true, pullaHelm:S.gear.pulla === "helm"}))}</div>`));
  const g = el("div", "shop"); c.append(g);
  SHOP.forEach(it => {
    const owned = S.owned.includes(it.id), equipped = it.slot && S.gear[it.slot] === it.val;
    const d = el("div", "item", `<div class="top"><span class="ic">${shopBadge(it)}</span>${it.name}</div><p>${it.desc}</p>`);
    let b;
    if(it.id === "potion"){
      b = btn(`Kaufen · ${it.price} ${ico("coin")}`, "gold small", () => { if(S.denare < it.price || S.potions >= it.stack) return toast(S.potions >= it.stack ? "Du trägst schon 3 Tränke." : "Nicht genug Denare."); S.denare -= it.price; S.potions++; save(); sfx("coin"); shopScreen(); });
    } else if(!owned){
      b = btn(`Kaufen · ${it.price} ${ico("coin")}`, "gold small", () => { if(S.denare < it.price) return toast("Nicht genug Denare. Kämpfe und trainiere!"); S.denare -= it.price; S.owned.push(it.id); S.gear[it.slot] = it.val; save(); sfx("coin"); shopScreen(); });
    } else {
      b = btn(equipped ? "Ablegen" : "Anlegen", "blue small", () => { S.gear[it.slot] = equipped ? null : it.val; save(); shopScreen(); });
    }
    d.append(b); g.append(d);
  });
  c.append(el("p", "small", "Denare bekommst du für Siege (mehr Sterne = mehr Denare), für jede Trainingsrunde und für die Generalprobe."));
  const r = el("div", "row"); r.append(btn("◀ Karte", "ghost", () => mapScreen())); c.append(r);
}

/* ---------- Liber (Lernbuch) ---------- */
function liberScreen(tab = "tab"){
  const s = screen();
  const c = el("div", "card"); s.append(c);
  c.append(el("h2", "", "📜 Liber – dein Lernbuch"));
  const bar = el("div", "tabsbar noprint"); c.append(bar);
  [["tab","Tabellen"],["voc","Vokabeln"],["err","Meine Fehler"],["prog","Fortschritt"]].forEach(([k, n]) => {
    const b = el("button", k === tab ? "on" : "", n); b.onclick = () => liberScreen(k); bar.append(b);
  });
  const body = el("div"); c.append(body);
  if(tab === "tab"){
    body.append(el("p", "small noprint", "Alle Endungen auf einen Blick. Mit „Drucken“ wird daraus ein Spickzettel zum Lernen (nicht für die Klausur 😉)."));
    [["a- und o-Deklination","ao"],["3. Deklination","dek3"],["esse, adesse, abesse","esse"],["Verben: Personalendungen","verb"],["Imperativ","imp"],["velle und nolle","velle"],["Personalpronomen","pron"],["Präpositionen","praep"],["Vokativ","vok"],["Satzglieder","satz"]].forEach(([n, k]) => {
      body.append(el("h3", "", n), el("div", "", TABULA[k]()));
    });
    const r = el("div", "row noprint"); r.style.justifyContent = "center"; r.append(btn("🖨️ Drucken", "blue", () => window.print())); body.append(r);
  }
  if(tab === "voc"){
    [1, 2, 3, 4].forEach(l => {
      body.append(el("h3", "", LNAME[l]));
      body.append(el("table", "ptab", VOC.filter(v => v.l === l).map(v => `<tr><td style="text-align:left">${v.la}</td><th style="text-align:left;font-weight:normal">${v.de}${S.vocabBad[v.la] ? ` <span style="color:#c0392b">●${S.vocabBad[v.la]}</span>` : ""}</th></tr>`).join("")));
    });
    body.append(el("p", "small", "● = so oft falsch beantwortet."));
  }
  if(tab === "err"){
    const bad = Object.entries(S.vocabBad).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
    body.append(el("h3", "", "Vokabeln zum Wiederholen"));
    body.append(el("p", "", bad.length ? bad.map(([la, n]) => { const v = VOC.find(x => x.la === la); return `<span class="la">${la}</span> = ${v ? v.de : ""}`; }).join(" · ") : "Keine! 🎉"));
    body.append(el("h3", "", "Zuletzt falsch (Formen und Sätze)"));
    body.append(S.errors.length ? el("ul", "errlist", S.errors.slice(0, 40).map(e => `<li><small>${SKILLS[e.sk] ? SKILLS[e.sk].short : ""}:</small> ${e.txt}</li>`).join("")) : el("p", "", "Noch keine Fehler gesammelt."));
    body.append(el("p", "small", `👊 Rache-Gegner offen: ${S.revenge.length}. Jeder muss zweimal richtig beantwortet werden.`));
  }
  if(tab === "prog"){
    body.append(el("p", "small", "Wie sicher sitzen die Bereiche? (Grundlage: die letzten 12 Antworten je Bereich)"));
    Object.keys(SKILLS).forEach(k => {
      const m = mastery(k), st = S.skill[k];
      body.append(el("div", "skillbar", `<span>${SKILLS[k].icon} ${SKILLS[k].short}</span><span class="track"><i style="width:${m == null ? 0 : Math.round(m * 100)}%"></i></span><span>${m == null ? "–" : Math.round(m * 100) + " %"}</span>`));
    });
    body.append(el("h3", "", "Arenen"));
    body.append(el("p", "", ARENAS.map(a => `${a.name}: ${S.won[a.id] ? "★".repeat(S.won[a.id].stars) : "–"}`).join(" · ")));
    const rp = el("div", "row"); rp.append(btn("🧭 Mein Fahrplan", "gold small", planScreen), btn("👪 Elternbereich", "ghost small", () => parentScreen("over"))); body.append(rp);
    if(S.exam) body.append(el("p", "", `📝 Generalprobe: zuletzt <b>${S.exam.pts} / ${S.exam.max}</b> Punkte (${S.exam.date}), bestes Ergebnis ${S.examBest} Punkte.`));
  }
  if(tab === "par"){
    const tot = Object.values(S.skill).reduce((a, s) => a + s.ok + s.bad, 0), ok = Object.values(S.skill).reduce((a, s) => a + s.ok, 0);
    body.append(el("div", "parent", `<table>
      <tr><th>Spielzeit (Kämpfe)</th><td>${Math.round(S.time / 60)} Minuten</td></tr>
      <tr><th>Beantwortete Aufgaben</th><td>${tot} (davon ${tot ? Math.round(ok / tot * 100) : 0} % richtig)</td></tr>
      <tr><th>Trainingstage</th><td>${S.trainDays.length ? S.trainDays.join(", ") : "–"}</td></tr>
      <tr><th>Arenen gewonnen</th><td>${Object.keys(S.won).length} von ${ARENAS.length}</td></tr>
      <tr><th>Schwächste Bereiche</th><td>${Object.keys(SKILLS).filter(k => mastery(k) != null).sort((a, b) => mastery(a) - mastery(b)).slice(0, 3).map(k => SKILLS[k].name + " (" + Math.round(mastery(k) * 100) + " %)").join(", ") || "–"}</td></tr>
      <tr><th>Generalprobe</th><td>${S.exam ? `${S.exam.pts} / ${S.exam.max} Punkte am ${S.exam.date}` : "noch nicht gemacht"}</td></tr>
    </table>`));
    body.append(el("h3", "", "Kampfstil"));
    const r = el("div", "row");
    [["tiro","🗡️ Tiro (Auswahl)"],["gladiator","⚔️ Gladiator (Eintippen)"]].forEach(([m, n]) => { const b = btn(n, S.mode === m ? "gold small" : "ghost small", () => { S.mode = m; save(); liberScreen("par"); }); r.append(b); });
    body.append(r);
    body.append(el("h3", "", "Ton"));
    const r2 = el("div", "row"); r2.append(btn(S.sound ? "🔊 Töne an" : "🔇 Töne aus", "ghost small", () => { S.sound = !S.sound; save(); liberScreen("par"); }),
      btn(S.amb !== false ? "🏟️ Arena-Hintergrundton an" : "🏟️ Arena-Hintergrundton aus", "ghost small", () => { S.amb = S.amb === false; save(); liberScreen("par"); })); body.append(r2);
    body.append(el("h3", "", "Spielstand"));
    body.append(el("p", "small", "Der Spielstand liegt nur im Browser dieses Geräts. Arena-Codes helfen beim Wiedereinstieg."));
    const rb = btn("Spielstand löschen", "ghost small"); confirm2(rb, "Wirklich? Nochmal tippen", () => { localStorage.removeItem(KEY); S = fresh(); startScreen(); });
    body.append(rb);
  }
  const r = el("div", "row noprint"); r.style.marginTop = "12px"; r.append(btn("◀ Karte", "ghost", () => mapScreen())); c.append(r);
}

/* ---------- Generalprobe (Probeklausur) ---------- */
function examStart(){
  const s = screen(); const c = el("div", "card"); s.append(c);
  c.innerHTML = `<h2>📝 Generalprobe</h2>
    <p>Eine Probeklausur wie die echte: <b>Teil A Vokabeln</b>, <b>Teil B Übersetzung</b> (mit Aufgabe vor der Übersetzung) und <b>Teil C Grammatik</b>. Etwa 35–45 Minuten.</p>
    <p class="small">Tipp: Leg dir Papier bereit. Du kannst die Übersetzung auch auf Papier schreiben und dich dann mit der Musterlösung selbst bewerten, wie mit einem Erwartungshorizont.</p>
    ${S.exam ? `<p>Letztes Ergebnis: <b>${S.exam.pts} / ${S.exam.max}</b> Punkte (${S.exam.date}).</p>` : ""}`;
  const r = el("div", "row"); r.style.justifyContent = "center";
  r.append(btn("Generalprobe starten", "gold pulse", () => exam()), btn("◀ Karte", "ghost", () => mapScreen()));
  c.append(r);
}
function exam(){
  const E = {a:0, b1:0, b2:0, c:0};
  const MAX = {a:10, b1:4, b2:EXAM.sents.length * 2, c:EXAM.analyze.length + EXAM.build.length};
  const s = screen("exam"); const c = el("div", "card"); s.append(c);
  // Teil A
  c.append(el("div", "exam-part", "Teil A: Vokabeln"), el("p", "", "Schreibe die deutsche Bedeutung."));
  const words = pickVocab(10, 4, 3);
  vocabRound(c, words, right => { E.a = right; partB(); }, {typed:true});
  function partB(){
    const s2 = screen("exam"); const c2 = el("div", "card"); s2.append(c2);
    c2.append(el("div", "exam-part", "Teil B: Übersetzung"), el("h3", "", `„${EXAM.title}“`), el("p", "small", EXAM.intro));
    c2.append(el("p", "", "<b>Aufgabe vor der Übersetzung:</b> Markiere im Text alle Prädikate."));
    const box = el("div", "ttext"); c2.append(box);
    const want = new Set(), picked = new Set(); let idx = 0; const spans = [];
    EXAM.sents.forEach((st, k) => {
      box.append(el("span", "num", String(k + 1)));
      const preds = new Set(st.preds.map(lnorm));
      tokensOf(st.la).forEach(t => {
        const i = idx++; if(preds.has(lnorm(t))) want.add(i);
        const w = el("span", "w", t); w.onclick = () => { if(box.dataset.done) return; sfx("click"); picked.has(i) ? (picked.delete(i), w.classList.remove("on")) : (picked.add(i), w.classList.add("on")); };
        spans.push(w); box.append(w, document.createTextNode(" "));
      });
    });
    c2.append(el("div", "gloss", Object.values(EXAM.gloss).map((g, i) => `${"¹²"[i]} ${g}`).join(" · ")));
    const fb = el("div", "fb hidden");
    const go = btn("Prädikate abgeben", "gold", () => {
      if(box.dataset.done) return; box.dataset.done = 1; go.disabled = true;
      let hit = 0, wrong = 0;
      spans.forEach((w, i) => { if(want.has(i)){ if(picked.has(i)){ hit++; w.classList.add("right"); } else w.classList.add("miss"); } else if(picked.has(i)){ wrong++; w.classList.add("wrong"); } });
      const score = Math.max(0, hit - wrong) / want.size;
      E.b1 = Math.round(score * MAX.b1 * 2) / 2;
      rec("satz", score > .8);
      fb.className = "fb ok"; fb.innerHTML = `${hit} von ${want.size} Prädikaten gefunden, ${wrong} falsch markiert → <b>${E.b1} / ${MAX.b1} Punkte</b>. (Grün = richtig, gestrichelt = übersehen)`;
      const g = el("div", "go"); g.append(btn("Weiter zur Übersetzung ▶", "gold", () => partB2())); fb.append(g);
    });
    const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "10px"; r.append(go); c2.append(r, fb);
  }
  function partB2(){
    const s3 = screen("exam"); const c3 = el("div", "card"); s3.append(c3);
    c3.append(el("div", "exam-part", "Teil B: Übersetzung"), el("p", "", "Übersetze Satz für Satz (hier oder auf Papier). Dann vergleiche mit der Musterlösung und bewerte dich ehrlich: <b>2</b> = alles richtig, <b>1</b> = kleine Fehler, <b>0</b> = Sinn falsch."));
    let k = 0;
    const work = el("div"); c3.append(work);
    function nx(){
      work.innerHTML = "";
      if(k >= EXAM.sents.length) return partC();
      const st = EXAM.sents[k];
      work.append(el("div", "progress-dots", EXAM.sents.map((_, j) => `<i class="${j < k ? "done" : j === k ? "cur" : ""}"></i>`).join("")));
      work.append(el("div", "latin-box", `${k + 1}. ${st.la}`));
      const gl = Object.entries(EXAM.gloss).filter(([w]) => st.la.includes(w)).map(([, g]) => g); if(gl.length) work.append(el("div", "gloss", gl.join(" · ")));
      const ta = el("textarea"); ta.placeholder = "Deine Übersetzung (freiwillig, du kannst auch auf Papier schreiben)"; ta.setAttribute("spellcheck", "false"); work.append(ta);
      const fb = el("div", "fb hidden");
      const show = btn("Musterlösung zeigen", "blue", () => {
        show.remove();
        fb.className = "fb ok"; fb.innerHTML = `<b>Musterlösung:</b> ${st.de}<br><span class="small">Achte auf: ${st.key}</span><p>Wie viele Punkte gibst du dir?</p>`;
        const sc = el("div", "score");
        [2, 1, 0].forEach(p => { const b = el("button", "", p + " P."); b.onclick = () => { E.b2 += p; rec("trans", p === 2); if(p < 2) logError("trans", st.la + " → " + st.de); save(); k++; nx(); }; sc.append(b); });
        fb.append(sc);
      });
      const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "8px"; r.append(show);
      work.append(r, fb);
    }
    nx();
  }
  function partC(){
    const s4 = screen("exam"); const c4 = el("div", "card"); s4.append(c4);
    c4.append(el("div", "exam-part", "Teil C: Grammatik"));
    c4.append(el("h3", "", "1. Bestimme Kasus und Numerus. Gib bei mehrdeutigen Formen alle Möglichkeiten an."));
    const rows = [];
    EXAM.analyze.forEach(it => {
      const r = el("div", "", `<div class="qform" style="font-size:30px;text-align:left">${it.f}</div>`);
      const box = el("div", "opts"); box.style.gridTemplateColumns = "repeat(4,1fr)";
      const picked = new Set();
      ["Nom. Sg.","Akk. Sg.","Nom. Pl.","Akk. Pl."].forEach(L => { const b = el("button", "opt", L); b.style.fontSize = "17px"; b.onclick = () => { if(c4.dataset.done) return; picked.has(L) ? (picked.delete(L), b.classList.remove("on")) : (picked.add(L), b.classList.add("on")); }; box.append(b); });
      r.append(box); c4.append(r); rows.push({it, box, picked});
    });
    c4.append(el("h3", "", "2. Bilde die verlangte Form."));
    const ins = [];
    EXAM.build.forEach(it => {
      const r = el("div", "row", `<span style="flex:0 0 220px">${it.q}</span>`); r.style.margin = "6px 0";
      const inp = el("input", "txt"); inp.setAttribute("autocomplete", "off"); inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "off"); inp.setAttribute("spellcheck", "false"); inp.style.fontSize = "20px"; inp.style.maxWidth = "240px";
      r.append(inp); c4.append(r); ins.push({it, inp});
    });
    const fb = el("div", "fb hidden");
    const go = btn("Teil C abgeben", "gold", () => {
      if(c4.dataset.done) return; c4.dataset.done = 1; go.disabled = true;
      let pts = 0;
      rows.forEach(({it, box, picked}) => {
        const ok = picked.size === it.a.length && it.a.every(a => picked.has(a)); if(ok) pts++;
        rec(NOUN[it.lex] && NOUN[it.lex].d === "k" ? "dek3" : "ao", ok);
        if(!ok) logError(NOUN[it.lex] && NOUN[it.lex].d === "k" ? "dek3" : "ao", it.f + " → " + it.a.join(" / "));
        box.querySelectorAll(".opt").forEach(b => { if(it.a.includes(b.textContent)) b.classList.add("right"); else if(picked.has(b.textContent)) b.classList.add("wrong"); });
      });
      ins.forEach(({it, inp}) => {
        const ok = it.a.map(lnorm).includes(lnorm(inp.value)); if(ok) pts++;
        inp.classList.add(ok ? "ok" : "bad"); inp.disabled = true;
        if(!ok){ inp.value = inp.value + "  → " + it.a[0]; logError("ao", it.q + " → " + it.a[0]); }
      });
      E.c = pts; save();
      fb.className = "fb ok"; fb.innerHTML = `<b>${pts} / ${MAX.c} Punkte</b> in Teil C.`;
      const g = el("div", "go"); g.append(btn("Zur Auswertung ▶", "gold", () => result())); fb.append(g);
      fb.scrollIntoView({behavior:"smooth"});
    });
    const r = el("div", "row"); r.style.justifyContent = "center"; r.style.marginTop = "12px"; r.append(go); c4.append(r, fb);
  }
  function result(){
    const pts = E.a + E.b1 + E.b2 + E.c, max = MAX.a + MAX.b1 + MAX.b2 + MAX.c;
    S.exam = {pts, max, date:today(), parts:E};
    S.examBest = Math.max(S.examBest || 0, pts);
    S.examHist = (S.examHist || []).concat([{pts, max, date:today()}]).slice(-10);
    S.denare += 20; save();
    const pct = Math.round(pts / max * 100);
    const s5 = screen(); const c5 = el("div", "card"); s5.append(c5);
    const part = (n, v, m) => `<div class="skillbar"><span>${n}</span><span class="track"><i style="width:${Math.round(v / m * 100)}%"></i></span><span>${v}/${m}</span></div>`;
    const weak = Object.keys(SKILLS).filter(k => mastery(k) != null).sort((a, b) => mastery(a) - mastery(b)).slice(0, 3);
    c5.innerHTML = `<h2>Auswertung der Generalprobe</h2><div class="stars-big">${pts} / ${max}</div><p class="center">${pct} % der Punkte · ${ico("coin")} +20 Denare</p>
      ${part("A Vokabeln", E.a, MAX.a)}${part("B Prädikate", E.b1, MAX.b1)}${part("B Übersetzung", E.b2, MAX.b2)}${part("C Grammatik", E.c, MAX.c)}
      <h3>${pct >= 85 ? "🏆 Klausurreif! Super vorbereitet." : pct >= 65 ? "💪 Gute Basis! Mit etwas Training wird's richtig stark." : "🎯 Da geht noch was – genau dafür ist die Generalprobe da!"}</h3>
      <p>Bis zur Klausur am besten noch üben: <b>${weak.map(k => SKILLS[k].name).join(", ") || "alles gleichmäßig"}</b>. Auf dem Übungsplatz gibt es dafür den Schwächen-Mix.</p>
      <p class="small">Die Generalprobe kannst du beliebig oft wiederholen. Die Vokabeln wechseln jedes Mal.</p>`;
    const r = el("div", "row"); r.style.justifyContent = "center";
    r.append(btn("Zum Übungsplatz", "gold", trainingMenu), btn("Karte", "ghost", mapScreen)); c5.append(r);
  }
}

/* ---------- Finale nach dem Boss ---------- */
function finale(){
  scene("colosseum", [
    ["invictus", "Unmöglich … Ich … bin … besiegt? Du kennst ja wirklich jede Endung!"],
    ["titus", "Römer! Paulus hat INVICTUS besiegt! Als Zeichen der Ehre erhält er die <b>rudis</b>, das hölzerne Schwert der freien Gladiatoren."],
    ["pulla", "GAAACK! Ich wusste es! Ich habe es allen gesagt! Ich habe es sogar dem Kaiser gesagt!"],
    ["titus", "Und was wünschst du dir, Paulus?"],
    ["paul", "Eine gute Lateinklausur! Und vielleicht … dass Pulla mich manchmal besuchen darf."],
    ["pulla", "Eine Sache noch, Paule: Mach vor der Klausur die <b>Generalprobe</b>. Dann weißt du genau, was schon sitzt. <i>Vale!</i>"],
  ], certificate, {title:"Victoria!", sub:"Invictus ist besiegt", last:"Zur Urkunde ▶"});
}
function certificate(){
  const s = screen(); const c = el("div", "cert"); s.append(c);
  const tot = Object.values(S.skill).reduce((a, x) => a + x.ok + x.bad, 0), ok = Object.values(S.skill).reduce((a, x) => a + x.ok, 0);
  const stars = ARENAS.reduce((a, x) => a + (S.won[x.id] ? S.won[x.id].stars : 0), 0);
  const weak = Object.keys(SKILLS).filter(k => mastery(k) != null).sort((a, b) => mastery(a) - mastery(b)).slice(0, 3);
  if(IMGURL.urkunde) c.classList.add("pic");
  c.innerHTML = `<div class="trophy">🏆</div><div class="small" style="color:#6a4a20">Imperator Titus verleiht</div>
    <div class="big"><span class="la">Paulus</span></div><h1>Gladiator Formarum</h1>
    <p>die <b>rudis</b> für den Sieg über INVICTUS im Kolosseum.</p>
    <p>⭐ ${stars} von ${ARENAS.length * 3} Sternen · ✅ ${ok} von ${tot} Aufgaben richtig</p>
    <p style="font-style:italic">„Ave, Paule! Viel Erfolg in der Klausur!“ – Pulla 🐔</p>`;
  const c2 = el("div", "card"); s.append(c2);
  c2.innerHTML = `<h2>Dein Lernzettel</h2>
    <p>Diese Bereiche solltest du bis zur Klausur noch einmal üben:</p><p><b>${weak.map(k => SKILLS[k].icon + " " + SKILLS[k].name).join("<br>") || "Alles sitzt!"}</b></p>
    ${S.errors.length ? `<h3>Zuletzt falsch</h3><ul class="errlist">${S.errors.slice(0, 12).map(e => `<li>${e.txt}</li>`).join("")}</ul>` : ""}`;
  const r = el("div", "row noprint"); r.style.justifyContent = "center";
  r.append(btn("📝 Generalprobe", "gold pulse", examStart), btn("🖨️ Drucken", "blue", () => window.print()), btn("Karte", "ghost", mapScreen));
  c2.append(r);
  sfx("win");
}

/* ---------- Boot ---------- */
function boot(){
  load();
  initActivity();
  if(S.started){
    // Spielstand vorhanden: direkt zur Karte statt zum Titelbildschirm
    mapScreen();
    const n = Object.keys(S.won).length;
    const ra = resumeArena();
    setTimeout(() => toast(ra ? `Willkommen zurück! Dein Kampf gegen ${CAST[ra.foe].name} wartet auf dich.` : n ? `Willkommen zurück! Spielstand geladen: ${n} von ${ARENAS.length} Arenen.` : "Willkommen zurück! Spielstand geladen."), 400);
  } else startScreen();
  document.addEventListener("pointerdown", () => ac(), {once:true});
}
boot();
