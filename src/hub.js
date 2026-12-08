/* ================================================================
   Menü-Knopf, Fahrplan für Paul, Elternbereich mit Einstellungen,
   Aufzeichnung der Lernzeit pro Tag
   ================================================================ */

/* ---------- Datum & Aktivität ---------- */
function testDate(){ return S.testDate || CLASS_TEST; }
function isoDate(d){ return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function fmtDay(iso, long){
  const d = new Date(iso + "T12:00:00");
  return d.toLocaleDateString("de-DE", long ? {weekday:"long", day:"numeric", month:"long"} : {weekday:"short", day:"numeric", month:"numeric"});
}
function dayRec(d = today()){ S.days = S.days || {}; return S.days[d] || (S.days[d] = {s:0, a:0, ok:0}); }
let lastInput = 0;
function initActivity(){
  ["pointerdown", "keydown"].forEach(e => document.addEventListener(e, () => { lastInput = Date.now(); }, {passive:true}));
  // aktive Zeit: nur wenn in den letzten 90 Sekunden getippt wurde und die Seite sichtbar ist
  setInterval(() => { if(S.started && document.visibilityState === "visible" && Date.now() - lastInput < 90000){ dayRec().s += 15; save(); } }, 15000);
}
function minutes(s){ return Math.round(s / 60); }

/* ---------- Menü-Knopf auf jedem Bildschirm ---------- */
function addMenuFab(cls){
  if(cls === "start") return;
  const b = el("button", "menu-fab noprint", "☰");
  b.setAttribute("aria-label", "Menü");
  b.onclick = () => { sfx("click"); openMenu(); };
  APP().append(b);
}
function isApp(){ return navigator.standalone === true || (window.matchMedia && matchMedia("(display-mode: standalone)").matches); }
function importSave(code){
  try{ const o = JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/\s+/g, ""))))); if(!o || !o.v) throw 0; S = Object.assign(fresh(), o); S.started = true; save(); toast("Spielstand geladen!"); setTimeout(mapScreen, 900); }
  catch(e){ toast("Der Code passt nicht."); }
}
function inRunningFight(){ return screen.cur === "fight" && F && !F.ended; }
function openMenu(){
  const fighting = inRunningFight(), inExam = screen.cur === "exam";
  const warn = fighting ? `<p class="small warnline">💾 Der Kampf ist gespeichert. Du kannst ihn später auf der Karte fortsetzen.</p>` : inExam ? `<p class="small warnline">⚠️ Die Generalprobe wird abgebrochen.</p>` : "";
  const m = modal(`<h2>☰ Menü</h2>${warn}<div class="menu-list"></div>`, [["Zurück zum Spiel ▶", "gold"]]);
  const list = m.querySelector(".menu-list");
  const go = fn => () => { m.remove(); if(F) F.ended = true; fn(); };
  const item = (ic, tx, sub, fn) => { const b = el("button", "mitem", `<span class="ic">${ic}</span><span><b>${tx}</b><small>${sub}</small></span>`); b.onclick = () => { sfx("click"); fn(); }; list.append(b); };
  item(badge("karte"), "Karte", "Hauptmenü mit allen Arenen", go(mapScreen));
  item(badge("plan"), "Mein Fahrplan", "Wo stehe ich, was ist heute dran?", go(planScreen));
  item(badge("liber"), "Liber", "Tabellen, Vokabeln, Fehler", go(() => liberScreen()));
  item(badge("uebung"), "Übungsplatz", "Gezielt trainieren", go(trainingMenu));
  item(badge("eltern"), "Elternbereich", "Übersicht, Verlauf, Fazit", go(() => parentScreen("over")));
  item(badge("set"), "Einstellungen", "Kampfstil, Ton, Klausurdatum, Spielstand", go(() => parentScreen("set")));
  const snd = el("button", "mitem", ""); const upd = () => snd.innerHTML = `<span class="ic">${badge("ton", !S.sound)}</span><span><b>Töne ${S.sound ? "an" : "aus"}</b><small>Antippen zum Umschalten</small></span>`; upd();
  snd.onclick = () => { S.sound = !S.sound; save(); if(!S.sound) AMB.stop(); upd(); }; list.append(snd);
  item(badge("start"), "Startbildschirm", "Titel und Arena-Codes", go(startScreen));
}

/* ---------- Fahrplan ---------- */
function planDays(){
  const days = [], end = new Date(testDate() + "T12:00:00");
  for(let d = new Date(today() + "T12:00:00"); d < end; d.setDate(d.getDate() + 1)) days.push(isoDate(d));
  const n = days.length; if(!n) return [];
  const open = ARENAS.filter(a => !S.won[a.id] || (S.won[a.id].date === today()));
  const wonToday = ARENAS.filter(a => S.won[a.id] && S.won[a.id].date === today());
  const examDone = S.exam && S.examBest != null;
  // Reihenfolge: Arenen → Generalprobe → Wiederholung
  let arenaDays = n >= 3 ? n - 2 : n >= 2 ? n - 1 : 1;
  const per = Math.max(1, Math.ceil(open.length / arenaDays));
  const weak = Object.keys(SKILLS).filter(k => FORM_SKILLS.includes(k) && mastery(k) != null).sort((a, b) => mastery(a) - mastery(b)).slice(0, 2);
  const weakTxt = weak.length ? weak.map(k => SKILLS[k].short).join(" + ") : "Schwächen-Mix";
  const lessons = ["Lektion 1", "Lektion 2", "Lektion 3", "Lesetext I"];
  const plan = days.map((d, i) => ({d, items:[]}));
  let ai = 0;
  for(let i = 0; i < arenaDays && ai < open.length; i++){
    for(let k = 0; k < per && ai < open.length; k++){
      const a = open[ai++], idx = arenaIndex(a.id);
      plan[i].items.push({ic:badge("arena"), t:`Arena ${idx + 1}: ${a.name}`, sub:a.boss ? "Endkampf gegen Invictus" : `gegen ${CAST[a.foe].name} · ${a.skills.map(s => SKILLS[s].short).join(", ")}`, done:!!(S.won[a.id] && S.won[a.id].date === plan[i].d), go:() => arenaMenu(a)});
    }
  }
  const examIdx = n >= 3 ? n - 2 : n - 1;
  const noGold = ARENAS.filter(a => S.won[a.id] && !S.won[a.id].gold);
  let gi = 0;
  for(let i = 0; i < examIdx && gi < noGold.length; i++){
    if(plan[i].items.length) continue;
    const a = noGold[gi++];
    plan[i].items.push({ic:badge("lorbeer"), t:`Goldener Lorbeer: ${a.name}`, sub:"Arena noch einmal als Gladiator kämpfen (eintippen wie in der Klausur)", done:false, go:() => arenaMenu(a)});
  }
  plan.forEach((p, i) => {
    if(i === examIdx) p.items.push({ic:badge("probe"), t:"Generalprobe", sub:"Probeklausur, ca. 40 Minuten, ehrlich wie in der Klausur", done:!!(S.exam && S.exam.date === p.d), go:examStart, big:true});
    if(i === n - 1 && n >= 2) p.items.push({ic:badge("wdh"), t:"Wiederholen", sub:"Fehler der Generalprobe, Liber-Tabellen, Rache-Gegner. Früh schlafen!", done:false, go:() => liberScreen("err")});
    if(i < examIdx || n < 3) p.items.push({ic:badge("uebung"), t:"10 Min. Übungsplatz", sub:weakTxt, done:S.trainDays.includes(p.d), go:trainingMenu});
    if(i < examIdx && i % 2 === 1){ const pt = PAPER[((i - 1) / 2) % PAPER.length]; p.items.push({ic:badge("papier"), t:`Auf Papier übersetzen: „${pt.title}“`, sub:"ganzer Text auf Papier, dann Selbstcheck", done:(S.paperHist || []).some(h => h.date === p.d), go:() => paperRun(pt)}); }
    if(i < examIdx) p.items.push({ic:badge("vokabel"), t:`Vokabeln ${lessons[i % lessons.length]}`, sub:"Vokabel-Drill auf dem Übungsplatz", done:false, go:vocabMenu});
  });
  return plan;
}
function standText(){
  const won = Object.keys(S.won).length, n = ARENAS.length;
  const ms = Object.keys(SKILLS).filter(k => mastery(k) != null);
  const strong = ms.filter(k => mastery(k) >= .8), weak = ms.filter(k => mastery(k) < .6).sort((a, b) => mastery(a) - mastery(b));
  return {won, n, strong, weak};
}
function planScreen(){
  const s = screen("plan"); const c = el("div", "card"); s.append(c);
  const st = standText(), left = daysLeft();
  c.append(el("h2", "", "🧭 Dein Fahrplan zur Klausur"));
  c.append(el("p", "countdown", `⏳ ${countdownText()} · Klausur am ${fmtDay(testDate(), true)}`));
  const pct = Math.round(st.won / st.n * 100);
  c.append(el("div", "stand", `<div class="ring" style="--p:${pct}"><b>${st.won}/${st.n}</b><small>Arenen</small></div>
    <div><h3>Wo du stehst</h3>
    <p>${st.won === 0 ? "Dein Abenteuer beginnt gerade. Auf in die erste Arena!" : st.won < st.n ? `Du hast schon <b>${st.won} von ${st.n}</b> Arenen gewonnen.` : "Alle Arenen gewonnen, Invictus ist besiegt! 🏆"}
    ${S.examBest != null ? ` Beste Generalprobe: <b>${S.examBest} / ${S.exam.max}</b> Punkte.` : ""}</p>
    ${st.strong.length ? `<p>💪 <b>Sitzt schon:</b> ${st.strong.map(k => SKILLS[k].short).join(", ")}</p>` : ""}
    ${st.weak.length ? `<p>🎯 <b>Da lohnt sich Training:</b> ${st.weak.map(k => SKILLS[k].short).join(", ")}</p>` : ""}
    ${S.revenge.length ? `<p>👊 <b>${S.revenge.length} Rache-Gegner</b> warten auf dich (Formen, die noch nicht saßen).</p>` : ""}</div>`));
  const plan = planDays();
  if(!plan.length){ c.append(el("p", "", left === 0 ? "Heute ist Klausur. Kurz die Liber-Tabellen anschauen, tief durchatmen, du bist vorbereitet! 🍀" : "Die Klausur ist vorbei. Du kannst trotzdem weiter trainieren.")); }
  plan.forEach((p, i) => {
    const isToday = p.d === today();
    const box = el("div", "pday" + (isToday ? " today" : ""));
    box.append(el("div", "pd", `${isToday ? "Heute · " : ""}${fmtDay(p.d)}`));
    p.items.forEach(it => {
      const r = el("button", "pitem" + (it.done ? " done" : "") + (it.big ? " big" : ""), `<span class="ic">${it.done ? badge("done") : it.ic}</span><span><b>${it.t}</b><small>${it.sub}</small></span>`);
      if(isToday && !it.done) r.onclick = () => { sfx("click"); it.go(); }; else r.disabled = !isToday;
      box.append(r);
    });
    c.append(box);
  });
  c.append(el("p", "small", "Der Plan passt sich an: Was du schaffst, wird abgehakt, und schwache Bereiche rücken nach vorn. Nur die Aufgaben von heute kannst du direkt antippen."));
  const r = el("div", "row"); r.style.justifyContent = "center"; r.append(btn("◀ Karte", "ghost", () => mapScreen())); c.append(r);
}

/* ---------- Elternbereich ---------- */
function rating(m){ return m == null ? ["–", "#888"] : m >= .8 ? ["sicher", "#2ecc71"] : m >= .6 ? ["wackelig", "#f4c430"] : ["Baustelle", "#ff5252"]; }
function lastDays(k){ const out = []; const d = new Date(today() + "T12:00:00"); for(let i = k - 1; i >= 0; i--){ const x = new Date(d); x.setDate(d.getDate() - i); out.push(isoDate(x)); } return out; }
function parentFazit(){
  const st = standText(), d7 = lastDays(7).map(d => (S.days || {})[d]).filter(Boolean);
  const act = d7.filter(x => x.s >= 120 || x.a >= 10).length, mins = minutes(d7.reduce((a, x) => a + x.s, 0));
  const tot = Object.values(S.skill).reduce((a, s) => a + s.ok + s.bad, 0), ok = Object.values(S.skill).reduce((a, s) => a + s.ok, 0);
  const n = Math.max(0, daysLeft()), open = ARENAS.length - st.won;
  const lines = [];
  lines.push(`In den letzten 7 Tagen hat Paul an <b>${act} Tag${act === 1 ? "" : "en"}</b> geübt, zusammen etwa <b>${mins} Minuten</b>.`);
  if(tot) lines.push(`Von <b>${tot}</b> Aufgaben waren <b>${Math.round(ok / tot * 100)} %</b> richtig.`);
  if(st.strong.length) lines.push(`Sicher sind schon: ${st.strong.map(k => SKILLS[k].name).join(", ")}.`);
  if(st.weak.length) lines.push(`Noch unsicher: <b>${st.weak.map(k => SKILLS[k].name).join(", ")}</b>. Dafür ist der Schwächen-Mix auf dem Übungsplatz gedacht.`);
  if(n > 0){
    if(open === 0) lines.push(S.exam ? `Alle Arenen sind geschafft, die Generalprobe hat er gemacht (${S.examBest} / ${S.exam.max} Punkte). Jetzt lohnt sich Wiederholen der Fehler.` : "Alle Arenen sind geschafft. Als Nächstes ist die <b>Generalprobe</b> dran.");
    else if(open > Math.max(1, n - 2) * 2) lines.push(`⚠️ Es fehlen noch ${open} Arenen bei ${n} Tagen bis zur Klausur. Etwas mehr Tempo wäre gut (2 Arenen pro Tag).`);
    else lines.push(`Es fehlen noch ${open} Arena${open === 1 ? "" : "en"} bei ${n} Tagen bis zur Klausur. Das liegt im Plan.`);
  }
  return lines.map(l => `<p>${l}</p>`).join("");
}
function parentScreen(tab = "over"){
  const s = screen("parent"); const c = el("div", "card"); s.append(c);
  c.append(el("h2", "", "👪 Elternbereich"));
  const bar = el("div", "tabsbar"); c.append(bar);
  [["over","Überblick"],["skills","Bereiche"],["hist","Verlauf"],["err","Fehler"],["set","Einstellungen"]].forEach(([k, n]) => { const b = el("button", k === tab ? "on" : "", n); b.onclick = () => parentScreen(k); bar.append(b); });
  const body = el("div"); c.append(body);
  const tot = Object.values(S.skill).reduce((a, s) => a + s.ok + s.bad, 0), ok = Object.values(S.skill).reduce((a, s) => a + s.ok, 0);
  const allSecs = Object.values(S.days || {}).reduce((a, x) => a + x.s, 0);
  if(tab === "over"){
    const kpi = (v, l) => `<div class="kpi"><b>${v}</b><span>${l}</span></div>`;
    body.append(el("div", "kpis", kpi(`${minutes(Math.max(allSecs, S.time))} min`, "Lernzeit gesamt") + kpi(`${minutes(dayRec().s)} min`, "heute") + kpi(tot ? Math.round(ok / tot * 100) + " %" : "–", `richtig (${tot} Aufgaben)`)
      + kpi(`${Object.keys(S.won).length}/${ARENAS.length}`, "Arenen") + kpi(S.examBest != null ? `${S.examBest}/${S.exam.max}` : "–", "Generalprobe") + kpi(Math.max(0, daysLeft()), "Tage bis Klausur")));
    body.append(el("h3", "", "Fazit"));
    body.append(el("div", "fazit", parentFazit()));
    const r = el("div", "row"); r.append(btn("🧭 Pauls Fahrplan ansehen", "gold small", planScreen)); body.append(r);
  }
  if(tab === "skills"){
    body.append(el("p", "small", "Sicherheit je Bereich aus den letzten 12 Antworten. Dahinter: alle Antworten insgesamt."));
    Object.keys(SKILLS).forEach(k => {
      const m = mastery(k), st = S.skill[k] || {ok:0, bad:0}, [lab, col] = rating(m);
      body.append(el("div", "skillbar wide", `<span>${SKILLS[k].icon} ${SKILLS[k].name}</span><span class="track"><i style="width:${m == null ? 0 : Math.round(m * 100)}%;background:${col}"></i></span><span style="color:${col};min-width:92px">${m == null ? "noch offen" : Math.round(m * 100) + " % " + lab}</span><span class="small">${st.ok}✓ ${st.bad}✗</span>`));
    });
  }
  if(tab === "hist"){
    const ds = lastDays(14), max = Math.max(10, ...ds.map(d => minutes(((S.days || {})[d] || {s:0}).s)));
    body.append(el("h3", "", "Lernzeit der letzten 14 Tage"));
    body.append(el("div", "acts", ds.map(d => { const x = (S.days || {})[d] || {s:0, a:0, ok:0}, mn = minutes(x.s);
      return `<div class="act${d === today() ? " today" : ""}"><i style="height:${Math.round(mn / max * 100)}%"></i><b>${mn || ""}</b><span>${+d.slice(8)}.${+d.slice(5, 7)}.</span><small>${x.a ? x.a + " A." : ""}</small></div>`; }).join("")));
    body.append(el("p", "small", "Minuten aktive Spielzeit (Balken) und beantwortete Aufgaben (A.). Pausen ohne Antippen zählen nicht."));
    body.append(el("h3", "", "Arenen"));
    body.append(el("div", "parent", `<table><tr><th>Arena</th><th>Sterne</th><th>Fehler</th><th>Datum</th><th>Stil</th></tr>${ARENAS.map((a, i) => { const w = S.won[a.id]; return `<tr><td>${i + 1}. ${a.name}</td><td>${w ? "★".repeat(w.stars) + "☆".repeat(3 - w.stars) : "–"}</td><td>${w ? w.errors : "–"}</td><td>${w ? fmtDay(w.date) : "offen"}</td><td>${w ? (w.gold ? "Gladiator" : "Tiro") : "–"}</td></tr>`; }).join("")}</table>`));
    body.append(el("h3", "", "Generalproben"));
    const hist = S.examHist || (S.exam ? [{pts:S.exam.pts, max:S.exam.max, date:S.exam.date}] : []);
    body.append(el("p", "", hist.length ? hist.map(h => `${fmtDay(h.date)}: <b>${h.pts} / ${h.max}</b> (${Math.round(h.pts / h.max * 100)} %)`).join("<br>") : "Noch keine Generalprobe gemacht."));
    body.append(el("h3", "", "Übersetzungen auf Papier (Selbstcheck)"));
    const ph = S.paperHist || [];
    body.append(el("p", "", ph.length ? ph.slice().reverse().map(h => `${fmtDay(h.date)}: „${h.title}“ <b>${h.pts} / ${h.max}</b> (${Math.round(h.pts / h.max * 100)} %)${h.mins ? `, ${h.mins} Min.` : ""}`).join("<br>") : "Noch keine Übersetzung auf Papier gemacht. Gerade die freie Übersetzung ist in der Klausur wichtig."));
  }
  if(tab === "err"){
    body.append(el("p", "small", "Die letzten Fehler. Jede falsche Form kommt im Spiel als Rache-Gegner zurück, bis sie zweimal richtig war."));
    if(!S.errors.length) body.append(el("p", "", "Noch keine Fehler gespeichert. 👍"));
    const groups = {};
    S.errors.slice(0, 40).forEach(e => (groups[e.sk] = groups[e.sk] || []).push(e));
    Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length).forEach(k => {
      body.append(el("h3", "", `${(SKILLS[k] || {icon:"•"}).icon} ${(SKILLS[k] || {name:k}).name} (${groups[k].length})`));
      body.append(el("ul", "errlist", groups[k].slice(0, 8).map(e => `<li>${e.txt}</li>`).join("")));
    });
    body.append(el("p", "small", `Offene Rache-Gegner: ${S.revenge.length}`));
  }
  if(tab === "set"){
    body.append(el("h3", "", "Kampfstil (Vorauswahl)"));
    const r = el("div", "row");
    [["tiro","🗡️ Tiro (Auswahl)"],["gladiator","⚔️ Gladiator (Eintippen)"]].forEach(([m, n]) => r.append(btn(n, S.mode === m ? "gold small" : "ghost small", () => { S.mode = m; save(); parentScreen("set"); })));
    body.append(r, el("p", "small", "Paul wählt vor jeder Arena selbst. Hier stellen Sie ein, was vorausgewählt ist und womit Übungsplatz und Generalprobe laufen. Tiro: Antworten antippen. Gladiator: Formen eintippen, wie in der Klausur (doppelte Denare, goldener Lorbeer). Für die letzten Tage vor der Klausur ist Gladiator besser."));
    body.append(el("h3", "", "Lebenspunkte"));
    const r3 = el("div", "row");
    [[0, "Normal"], [30, "Mehr Puffer (+30)"]].forEach(([v, n]) => r3.append(btn(n, (S.hpExtra || 0) === v ? "gold small" : "ghost small", () => { S.hpExtra = v; save(); parentScreen("set"); })));
    body.append(r3, el("p", "small", "Mit mehr Puffer verzeiht Paulus ein paar Fehler mehr, bevor er k.o. geht."));
    body.append(el("h3", "", "Ton"));
    const r2 = el("div", "row");
    r2.append(btn(S.sound ? "🔊 Töne an" : "🔇 Töne aus", "ghost small", () => { S.sound = !S.sound; save(); if(!S.sound) AMB.stop(); parentScreen("set"); }),
      btn(S.amb !== false ? "🏟️ Hintergrundton an" : "🏟️ Hintergrundton aus", "ghost small", () => { S.amb = S.amb === false; save(); parentScreen("set"); }));
    body.append(r2);
    body.append(el("h3", "", "Klausurdatum"));
    const r4 = el("div", "row"); const inp = el("input"); inp.type = "date"; inp.value = testDate(); inp.className = "dateinp";
    inp.onchange = () => { if(inp.value){ S.testDate = inp.value; save(); toast("Klausurdatum gespeichert: " + fmtDay(inp.value, true)); } };
    r4.append(inp, btn("Zurücksetzen", "ghost small", () => { delete S.testDate; save(); parentScreen("set"); }));
    body.append(r4, el("p", "small", "Countdown und Fahrplan richten sich nach diesem Datum."));
    body.append(el("h3", "", "Als App auf dem iPad"));
    body.append(el("p", "small", isApp() ? "✅ Das Spiel läuft gerade als App vom Home-Bildschirm." :
      "So startet das Spiel wie eine App, im Vollbild und ohne Safari-Leisten: Die Seite in <b>Safari</b> öffnen, oben auf das <b>Teilen-Symbol</b> (Kästchen mit Pfeil) tippen, dann <b>„Zum Home-Bildschirm“</b>. Das Gladiator-Symbol erscheint dann auf dem Home-Bildschirm."));
    if(!isApp()) body.append(el("p", "small warnline", "Wichtig: Die App hat einen eigenen Speicher. Erzeugen Sie vorher unten den Sicherungscode und fügen Sie ihn in der App auf dem Startbildschirm ein, damit Pauls Fortschritt mitkommt. Danach immer nur über das App-Symbol spielen."));
    body.append(el("h3", "", "Spielstand"));
    body.append(el("p", "small", "Der Spielstand liegt nur im Browser dieses Geräts. Zum Umziehen auf ein anderes Gerät: Sicherungscode kopieren und dort einfügen."));
    const ta = el("textarea", "savecode"); ta.rows = 3; ta.placeholder = "Sicherungscode hier einfügen …";
    const r5 = el("div", "row");
    r5.append(btn("📋 Sicherungscode erzeugen", "ghost small", () => { ta.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); ta.select(); try{ navigator.clipboard.writeText(ta.value).then(() => toast("Code kopiert!"), () => {}); }catch(e){} }),
      btn("📥 Code laden", "ghost small", () => importSave(ta.value)));
    body.append(ta, r5);
    const rb = btn("🗑️ Spielstand löschen", "ghost small"); confirm2(rb, "Wirklich alles löschen? Nochmal tippen", () => { localStorage.removeItem(KEY); S = fresh(); startScreen(); });
    body.append(el("div", "row", ""), rb);
  }
  const r = el("div", "row noprint"); r.style.marginTop = "14px"; r.style.justifyContent = "center"; r.append(btn("◀ Karte", "ghost", () => mapScreen())); c.append(r);
}
