/* ================================================================
   Grammatik: Formen bilden, Formen bestimmen, Aufgaben erzeugen
   ================================================================ */

const rnd = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const uniq = a => a.filter((x, i) => a.indexOf(x) === i);
const lnorm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[.,!?;:„“"'()¹²³⁴\-–]/g, " ").replace(/\s+/g, " ").trim();

const lemma = v => v.nom || v.la.split(",")[0].replace(/\s*\+.*$/, "").trim();
const NOUNS = VOC.filter(v => v.d);
const NOUN = Object.fromEntries(NOUNS.map(v => [v.nom, v]));
const VERBS = VOC.filter(v => v.c && v.c !== "esse");
const VERB = Object.fromEntries(VERBS.map(v => [lemma(v), v]));
const ESSE = VOC.filter(v => v.c === "esse");

/* ---------- Substantive ---------- */
const CASE = {n_s:"Nom. Sg.", a_s:"Akk. Sg.", n_p:"Nom. Pl.", a_p:"Akk. Pl.", v_s:"Vok. Sg.", v_p:"Vok. Pl."};
const CASE4 = ["n_s","a_s","n_p","a_p"];
const DNAME = {a:"a-Deklination", o:"o-Deklination", oer:"o-Deklination (auf -er)", on:"o-Deklination, Neutrum", k:"3. Deklination"};
const END = {
  a:  {n_s:"a",  a_s:"am", n_p:"ae", a_p:"as", v_s:"a",  v_p:"ae"},
  o:  {n_s:"us", a_s:"um", n_p:"i",  a_p:"os", v_s:"e",  v_p:"i"},
  oer:{n_s:"",   a_s:"um", n_p:"i",  a_p:"os", v_s:"",   v_p:"i"},
  on: {n_s:"um", a_s:"um", n_p:"a",  a_p:"a",  v_s:"um", v_p:"a"},
  k:  {n_s:"*",  a_s:"em", n_p:"es", a_p:"es", v_s:"*",  v_p:"es"},
};
function nounForm(n, cell){
  const e = END[n.d][cell];
  if(e === "*") return n.nom;
  return n.st + e;
}
function nounCells(n, form, cells = CASE4){ return cells.filter(c => nounForm(n, c) === form); }

function nounTable(n, mark = [], withVok = false){
  const cols = withVok ? [["n","Nom."],["a","Akk."],["v","Vok."]] : [["n","Nom."],["a","Akk."]];
  let h = `<table class="ptab"><caption>${n.nom} · ${DNAME[n.d]}</caption><tr><th></th>${cols.map(c => `<th>${c[1]}</th>`).join("")}</tr>`;
  [["s","Sg."],["p","Pl."]].forEach(([num, nl]) => {
    h += `<tr><th>${nl}</th>` + cols.map(([c]) => { const cell = c + "_" + num; return `<td class="${mark.includes(cell) ? "hl" : ""}">${nounForm(n, cell)}</td>`; }).join("") + "</tr>";
  });
  return h + "</table>";
}

/* ---------- Verben ---------- */
const PERS = {"1s":"1. Sg.","2s":"2. Sg.","3s":"3. Sg.","1p":"1. Pl.","2p":"2. Pl.","3p":"3. Pl.","inf":"Infinitiv","is":"Imp. Sg.","ip":"Imp. Pl."};
const P6 = ["1s","2s","3s","1p","2p","3p"];
const PDE = {"1s":"ich","2s":"du","3s":"er/sie/es","1p":"wir","2p":"ihr","3p":"sie"};
const CNAME = {a:"a-Konjugation", e:"e-Konjugation", i:"i-Konjugation", esse:"esse"};
function verbForm(v, cell){
  if(v.c === "esse"){
    const p = v.pre;
    const f = {"1s":"sum","2s":"es","3s":"est","1p":"sumus","2p":"estis","3p":"sunt","inf":"esse","is":"es","ip":"este"}[cell];
    return p + f;
  }
  const s = v.st;
  switch(cell){
    case "1s": return v.c === "a" ? s.slice(0, -1) + "o" : s + "o";
    case "2s": return s + "s";
    case "3s": return s + "t";
    case "1p": return s + "mus";
    case "2p": return s + "tis";
    case "3p": return v.c === "i" ? s + "unt" : s + "nt";
    case "inf": return s + "re";
    case "is": return s;
    case "ip": return s + "te";
  }
}
const VELLE = {
  velle:{"1s":"volo","2s":"vis","3s":"vult","1p":"volumus","2p":"vultis","3p":"volunt","inf":"velle"},
  nolle:{"1s":"nolo","2s":"non vis","3s":"non vult","1p":"nolumus","2p":"non vultis","3p":"nolunt","inf":"nolle"},
};
const VELLE_DE = {
  velle:{"1s":"ich will","2s":"du willst","3s":"er/sie/es will","1p":"wir wollen","2p":"ihr wollt","3p":"sie wollen","inf":"wollen"},
  nolle:{"1s":"ich will nicht","2s":"du willst nicht","3s":"er/sie/es will nicht","1p":"wir wollen nicht","2p":"ihr wollt nicht","3p":"sie wollen nicht","inf":"nicht wollen"},
};
function verbTable(v, mark = [], withImp = false){
  const name = lemma(v);
  let h = `<table class="ptab"><caption>${name} · ${CNAME[v.c]}</caption>`;
  [["1s","1p"],["2s","2p"],["3s","3p"]].forEach(([a, b]) => {
    h += `<tr><th>${PERS[a]}</th><td class="${mark.includes(a) ? "hl" : ""}">${verbForm(v, a)}</td><th>${PERS[b]}</th><td class="${mark.includes(b) ? "hl" : ""}">${verbForm(v, b)}</td></tr>`;
  });
  h += `<tr><th>Infinitiv</th><td class="${mark.includes("inf") ? "hl" : ""}" colspan="3">${verbForm(v, "inf")}</td></tr>`;
  if(withImp) h += `<tr><th>Imp. Sg.</th><td class="${mark.includes("is") ? "hl" : ""}">${verbForm(v, "is")}!</td><th>Imp. Pl.</th><td class="${mark.includes("ip") ? "hl" : ""}">${verbForm(v, "ip")}!</td></tr>`;
  return h + "</table>";
}
function velleTable(which, mark = []){
  const t = VELLE[which];
  let h = `<table class="ptab"><caption>${which} (unregelmäßig)</caption>`;
  [["1s","1p"],["2s","2p"],["3s","3p"]].forEach(([a, b]) => {
    h += `<tr><th>${PERS[a]}</th><td class="${mark.includes(a) ? "hl" : ""}">${t[a]}</td><th>${PERS[b]}</th><td class="${mark.includes(b) ? "hl" : ""}">${t[b]}</td></tr>`;
  });
  return h + "</table>";
}

/* ---------- Pronomen ---------- */
const PRON = {ego:["ich"], me:["mich"], tu:["du"], te:["dich"], nos:["wir","uns"], vos:["ihr","euch"]};
const PRON_DE = ["ich","mich","du","dich","wir","uns","ihr","euch"];
const PRON_TAB = `<table class="ptab"><caption>Personalpronomen</caption><tr><th></th><th>1. Sg.</th><th>2. Sg.</th><th>1. Pl.</th><th>2. Pl.</th></tr><tr><th>wer?</th><td>ego</td><td>tu</td><td>nos</td><td>vos</td></tr><tr><th>wen?</th><td>me</td><td>te</td><td>nos</td><td>vos</td></tr></table>`;

/* ---------- Präpositionen ---------- */
const PREP_DE = {per:"durch", ad:"zu, nach", in:"in, nach (wohin?)", inter:"zwischen, unter", propter:"wegen", ante:"vor", post:"hinter, nach", apud:"bei"};
const PHRASES = [
  {p:"ante", n:"porta", c:"a_s", de:"vor dem Tor", w:["hinter dem Tor","vor den Toren"]},
  {p:"post", n:"porta", c:"a_s", de:"hinter dem Tor", w:["vor dem Tor","durch das Tor"]},
  {p:"per", n:"porta", c:"a_s", de:"durch das Tor", w:["durch die Tore","vor dem Tor"]},
  {p:"per", n:"via", c:"a_p", de:"durch die Straßen", w:["durch die Straße","zu den Straßen"]},
  {p:"in", n:"forum", c:"a_s", de:"auf das Forum", w:["vor dem Forum","wegen des Forums"]},
  {p:"ad", n:"forum", c:"a_s", de:"zum Forum", w:["durch das Forum","hinter dem Forum"]},
  {p:"inter", n:"aedificium", c:"a_p", de:"zwischen den Gebäuden", w:["vor den Gebäuden","zwischen dem Gebäude"]},
  {p:"propter", n:"fur", c:"a_s", de:"wegen des Diebes", w:["bei dem Dieb","wegen der Diebe"]},
  {p:"propter", n:"clamor", c:"a_s", de:"wegen des Geschreis", w:["trotz des Geschreis","durch das Geschrei"]},
  {p:"apud", n:"amicus", c:"a_s", de:"bei dem Freund", w:["bei den Freunden","zu der Freundin"]},
  {p:"apud", n:"imperator", c:"a_s", de:"beim Kaiser", w:["vor dem Kaiser","bei den Kaisern"]},
  {p:"ad", n:"domina", c:"a_s", de:"zur Herrin", w:["zu den Herrinnen","hinter der Herrin"]},
  {p:"ante", n:"servus", c:"a_p", de:"vor den Sklaven", w:["vor dem Sklaven","hinter den Sklaven"]},
  {p:"post", n:"puella", c:"a_p", de:"hinter den Mädchen", w:["hinter dem Mädchen","zwischen den Mädchen"]},
  {p:"inter", n:"amicus", c:"a_p", de:"unter den Freunden", w:["unter dem Freund","bei den Freunden"]},
  {p:"in", n:"via", c:"a_s", de:"auf die Straße", w:["auf den Straßen","durch die Straße"]},
  {p:"per", n:"forum", c:"a_s", de:"durch das Forum", w:["über die Foren","zum Forum"]},
  {p:"propter", n:"poena", c:"a_s", de:"wegen der Strafe", w:["trotz der Strafe","wegen der Strafen"]},
];
const PHRASE_SUBJ = [["Pulla","stat","steht"],["Paulus","properat","eilt"],["Servus","manet","bleibt"],["Ursus","clamat","schreit"],["Amica","exspectat","wartet"]];

/* ---------- Vokativ ---------- */
const VOKS = [
  {nom:"Marcus", v:"Marce", de:"Marcus"}, {nom:"Paulus", v:"Paule", de:"Paul"}, {nom:"Ursus", v:"Urse", de:"Ursus"},
  {nom:"Fabullus", v:"Fabulle", de:"Fabullus"}, {nom:"servus", v:"serve", de:"Sklave"}, {nom:"dominus", v:"domine", de:"Herr"},
  {nom:"amicus", v:"amice", de:"Freund"}, {nom:"domina", v:"domina", de:"Herrin"}, {nom:"amica", v:"amica", de:"Freundin"},
  {nom:"imperator", v:"imperator", de:"Kaiser"}, {nom:"puer", v:"puer", de:"Junge"}, {nom:"Aurelia", v:"Aurelia", de:"Aurelia"},
  {nom:"Invictus", v:"Invicte", de:"Invictus"},
];
const VOK_IMPS = [["veni","komm"],["audi","hör zu"],["tace","schweig"],["specta","schau"],["cave","pass auf"],["ride","lach"],["mane","bleib"],["propera","beeil dich"]];

/* ---------- Hilfstabellen (Tabula) ---------- */
const TABULA = {
  ao: () => `<div class="tabs2">${nounTable(NOUN.domina)}${nounTable(NOUN.servus)}${nounTable(NOUN.donum)}${nounTable(NOUN.puer)}</div><p class="tip">Neutrum: Nominativ und Akkusativ sind immer gleich. Plural auf <b>-a</b>.</p>`,
  dek3: () => `<div class="tabs2">${nounTable(NOUN.imperator)}${nounTable(NOUN.potestas)}</div><p class="tip">Akk. Sg. <b>-em</b>, Nom. und Akk. Pl. <b>-es</b>. Den Nominativ Singular musst du mit der Vokabel lernen.</p>`,
  esse: () => `<div class="tabs2">${verbTable(ESSE.find(v => v.pre === ""))}${verbTable(ESSE.find(v => v.pre === "ab"))}</div><p class="tip">adesse: adsum, ades, adest, adsumus, adestis, adsunt.</p>`,
  verb: () => `<div class="tabs2">${verbTable(VERB.spectare)}${verbTable(VERB.tacere)}${verbTable(VERB.audire)}</div><p class="tip">Personalendungen: <b>-o, -s, -t, -mus, -tis, -nt</b>. Achtung i-Konjugation: audi<b>unt</b>.</p>`,
  imp: () => `<div class="tabs2">${verbTable(VERB.spectare, [], true)}${verbTable(VERB.tacere, [], true)}${verbTable(VERB.audire, [], true)}</div><p class="tip">Imperativ Sg. = Stamm (specta!), Pl. = Stamm + <b>-te</b> (spectate!). esse: es! este!</p>`,
  velle: () => `<div class="tabs2">${velleTable("velle")}${velleTable("nolle")}</div><p class="tip">nolle = non + velle. In der 2. und 3. Person heißt es <b>non vis, non vult, non vultis</b>.</p>`,
  pron: () => PRON_TAB + `<p class="tip"><b>nos</b> und <b>vos</b> sind im Nominativ und Akkusativ gleich: nos = wir / uns, vos = ihr / euch.</p>`,
  praep: () => `<table class="ptab"><caption>Präpositionen mit Akkusativ</caption>${Object.entries(PREP_DE).map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join("")}</table><p class="tip">Nach all diesen Präpositionen steht der <b>Akkusativ</b>: -am/-as, -um/-os, -em/-es.</p>`,
  vok: () => `<table class="ptab"><caption>Vokativ (Anrede)</caption><tr><th>Marcus</th><td>Marce!</td></tr><tr><th>servus</th><td>serve!</td></tr><tr><th>domina</th><td>domina!</td></tr><tr><th>imperator</th><td>imperator!</td></tr><tr><th>amici (Pl.)</th><td>amici!</td></tr></table><p class="tip">Nur Wörter auf <b>-us</b> bekommen im Vokativ Singular <b>-e</b>. Sonst ist der Vokativ gleich dem Nominativ.</p>`,
  satz: () => `<table class="ptab"><caption>Satzglieder</caption><tr><th>Prädikat</th><td>Was tut jemand? (Verb, oft am Satzende)</td></tr><tr><th>Subjekt</th><td>Wer oder was? (Nominativ) – kann auch in der Verbendung stecken</td></tr><tr><th>Objekt</th><td>Wen oder was? (Akkusativ)</td></tr><tr><th>Adverbiale</th><td>Wann, wo, wie? (z. B. subito, ante portam)</td></tr></table>`,
};
TABULA.trans = () => TABULA.ao() + TABULA.verb();

/* ================================================================
   Aufgaben-Generator
   q = {sk, mode, seed, kind, title, prompt, opts, ans, explain, hint, accept}
   kind: multi (mehrere wählen), choice (eins wählen), type (eintippen), tap (Wort antippen)
   ================================================================ */
function pickOpts(correct, pool, n = 4){
  const others = shuffle(uniq(pool.filter(x => x !== correct)));
  return shuffle([correct].concat(others.slice(0, n - 1)));
}
function nounWrongs(n){
  // plausible falsche Formen: Endungen anderer Deklinationen
  const ends = ["a","am","ae","as","us","um","i","os","em","es"];
  return ends.map(e => n.st + e);
}
function verbWrongs(v){
  const s = v.st, base = s.slice(0, -1);
  return [s + "nt", base + "unt", s + "unt", base + "o", s + "m", s + "re", s + "te", s + "tis", s + "mus", s + "s"];
}

function genQuestion(sk, mode, seed, opts = {}){
  const g = GEN[sk];
  if(!g) return null;
  return g(mode, seed || {}, opts);
}

const GEN = {
  ao(mode, seed, o){ return nounQ("ao", mode, seed, o, NOUNS.filter(n => n.d !== "k")); },
  dek3(mode, seed, o){ return nounQ("dek3", mode, seed, o, NOUNS.filter(n => n.d === "k")); },

  esse(mode, seed, o){
    const v = seed.v ? ESSE.find(e => lemma(e) === seed.v) : rnd(ESSE);
    const cell = seed.cell || rnd(P6.concat(["inf"]));
    seed = {v:lemma(v), cell};
    const form = verbForm(v, cell);
    const de = esseDe(v, cell);
    if(mode === "parry"){
      const labs = P6.concat(["inf"]).map(c => PERS[c]);
      return {sk:"esse", mode, seed, kind:"multi", title:"Bestimme die Form", form, sub:`von <i>${lemma(v)}</i>`, opts:labs, ans:[PERS[cell]],
        explain:`<i>${form}</i> = ${PERS[cell]} → „${de}“` + verbTable(v, [cell]), hint:"esse ist unregelmäßig: sum, es, est, sumus, estis, sunt. Bei adesse und abesse steht ad- oder ab- davor."};
    }
    const pool = P6.concat(["inf"]).map(c => verbForm(v, c)).concat([v.pre + "sumt", v.pre + "esumus", v.pre + "sus"]);
    return {sk:"esse", mode, seed, kind:o.typed ? "type" : "choice", title:"Bilde die Form", form:null,
      prompt:`<b>${PERS[cell]}</b> von <i>${lemma(v)}</i><div class="sub">„${de}“</div>`, opts:pickOpts(form, pool), ans:[form],
      explain:`Richtig ist <i>${form}</i>.` + verbTable(v, [cell]), hint:"Endungen bei esse: sum, es, est, sumus, estis, sunt."};
  },

  verb(mode, seed, o){
    const v = seed.v ? VERB[seed.v] : rnd(VERBS);
    const cell = seed.cell || rnd(P6.concat(P6, ["inf"]));
    seed = {v:lemma(v), cell};
    const form = verbForm(v, cell);
    if(mode === "parry"){
      const labs = P6.concat(["inf"]).map(c => PERS[c]);
      return {sk:"verb", mode, seed, kind:"multi", title:"Bestimme die Person", form, sub:`von <i>${lemma(v)}</i> (${v.de.split(",")[0]})`, opts:labs, ans:[PERS[cell]],
        explain:`<i>${form}</i>: ${cell === "inf" ? "Endung <b>-re</b> → Infinitiv" : `Endung <b>-${endingOf(form, cell)}</b> → ${PERS[cell]} (${PDE[cell]})`}` + verbTable(v, [cell]),
        hint:"Personalendungen: -o (ich), -s (du), -t (er/sie/es), -mus (wir), -tis (ihr), -nt (sie). Infinitiv: -re."};
    }
    const pool = P6.concat(["inf"]).map(c => verbForm(v, c)).concat(verbWrongs(v));
    return {sk:"verb", mode, seed, kind:o.typed ? "type" : "choice", title:"Bilde die Form",
      prompt:`<b>${PERS[cell]}</b> von <i>${lemma(v)}</i><div class="sub">${cell === "inf" ? "Infinitiv" : PDE[cell] + " …"} (${v.de.split(",")[0]})</div>`,
      opts:pickOpts(form, pool), ans:[form], explain:`Richtig ist <i>${form}</i>.` + verbTable(v, [cell]),
      hint:`${CNAME[v.c]}: Stamm <b>${v.st}-</b>. Endungen -o, -s, -t, -mus, -tis, -nt.` + (v.c === "i" ? " Bei der i-Konjugation heißt die 3. Pl. -iunt." : "") + (v.c === "a" ? " 1. Sg.: das a fällt weg (specto)." : "")};
  },

  imp(mode, seed, o){
    const all = VERBS.concat([ESSE.find(v => v.pre === "")]);
    const v = seed.v ? (VERB[seed.v] || ESSE.find(e => lemma(e) === seed.v)) : rnd(all);
    const cells = ["is","ip","is","ip","2s","2p","inf"];
    const cell = seed.cell || (mode === "parry" ? rnd(cells) : rnd(["is","ip"]));
    seed = {v:lemma(v), cell};
    const form = verbForm(v, cell);
    const set = ["2s","2p","inf","is","ip"];
    if(mode === "parry"){
      const ans = set.filter(c => verbForm(v, c) === form).map(c => PERS[c]);
      return {sk:"imp", mode, seed, kind:"multi", title:"Bestimme die Form", form, sub:`von <i>${lemma(v)}</i> (${v.de.split(",")[0]})`,
        opts:set.map(c => PERS[c]), ans,
        explain:`<i>${form}</i> = ${ans.join(" oder ")}` + verbTable(v, set.filter(c => verbForm(v, c) === form), true),
        hint:"Imperativ Sg. = reiner Stamm (specta!), Imperativ Pl. = Stamm + -te (spectate!). Nicht verwechseln mit -tis (ihr …) und -re (Infinitiv)."};
    }
    const many = cell === "ip";
    const pool = set.map(c => verbForm(v, c)).concat([v.st + "tis", v.st + "re", v.st + "s"]);
    return {sk:"imp", mode, seed, kind:o.typed ? "type" : "choice", title:"Befiehl!",
      prompt:`Befiehl <b>${many ? "mehreren Personen" : "einer Person"}</b>: <i>${lemma(v)}</i><div class="sub">(${v.de.split(",")[0]})</div>`,
      opts:pickOpts(form, pool), ans:[form], explain:`${many ? "Imperativ Plural" : "Imperativ Singular"}: <i>${form}!</i>` + verbTable(v, [cell], true),
      hint:many ? "Mehrere Personen: Stamm + -te." : "Eine Person: nur der Stamm, ohne Endung."};
  },

  velle(mode, seed, o){
    const which = seed.w || rnd(["velle","velle","nolle"]);
    const cell = seed.cell || rnd(P6.concat(["inf"]));
    seed = {w:which, cell};
    const form = VELLE[which][cell], de = VELLE_DE[which][cell];
    const allDe = Object.values(VELLE_DE.velle).concat(Object.values(VELLE_DE.nolle));
    const allLa = Object.values(VELLE.velle).concat(Object.values(VELLE.nolle), ["vult","vis","volit","nolumt","non volo","nolis"]);
    if(mode === "parry"){
      return {sk:"velle", mode, seed, kind:"choice", title:"Was heißt das?", form, sub:"", opts:pickOpts(de, allDe), ans:[de],
        explain:`<i>${form}</i> = ${de}` + velleTable(which, [cell]), hint:"velle: volo, vis, vult, volumus, vultis, volunt. nolle: nolo, non vis, non vult, nolumus, non vultis, nolunt."};
    }
    return {sk:"velle", mode, seed, kind:o.typed ? "type" : "choice", title:"Übersetze ins Lateinische", prompt:`„${de}“`,
      opts:pickOpts(form, allLa), ans:[form], explain:`„${de}“ = <i>${form}</i>` + velleTable(which, [cell]),
      hint:which === "nolle" ? "nolle: nolo, non vis, non vult, nolumus, non vultis, nolunt." : "velle: volo, vis, vult, volumus, vultis, volunt."};
  },

  pron(mode, seed, o){
    if(mode === "parry"){
      const f = seed.f || rnd(Object.keys(PRON));
      seed = {f};
      return {sk:"pron", mode, seed, kind:"multi", title:"Was kann das heißen?", form:f, sub:"Wähle alle Bedeutungen", opts:PRON_DE, ans:PRON[f],
        explain:`<i>${f}</i> = ${PRON[f].join(" oder ")}` + PRON_TAB, hint:"ego/tu = wer? me/te = wen? nos und vos sind Nominativ UND Akkusativ."};
    }
    const de = seed.de || rnd(PRON_DE);
    seed = {de};
    const la = Object.keys(PRON).find(k => PRON[k].includes(de));
    return {sk:"pron", mode, seed, kind:o.typed ? "type" : "choice", title:"Übersetze ins Lateinische", prompt:`„${de}“`,
      opts:pickOpts(la, Object.keys(PRON)), ans:[la], explain:`„${de}“ = <i>${la}</i>` + PRON_TAB, hint:"ich = ego, mich = me, du = tu, dich = te, wir/uns = nos, ihr/euch = vos."};
  },

  praep(mode, seed, o){
    const i = seed.i != null ? seed.i : Math.floor(Math.random() * PHRASES.length);
    const ph = PHRASES[i], n = NOUN[ph.n], form = nounForm(n, ph.c);
    const type = seed.t || (mode === "parry" ? "mean" : rnd(["end","end","prep"]));
    seed = {i, t:type};
    const la = `${ph.p} ${form}`;
    if(type === "mean"){
      return {sk:"praep", mode, seed, kind:"choice", title:"Was heißt das?", form:la, sub:"", opts:shuffle([ph.de].concat(ph.w)), ans:[ph.de],
        explain:`<i>${la}</i> = ${ph.de}. <i>${ph.p}</i> heißt „${PREP_DE[ph.p]}“, <i>${form}</i> ist ${CASE[ph.c]}.`, hint:`${ph.p} = ${PREP_DE[ph.p]}. Achte auf Singular oder Plural!`};
    }
    if(type === "prep"){
      const ger = PREP_DE[ph.p].split(",")[0].replace(/\s*\(.*\)/, "");
      return {sk:"praep", mode, seed, kind:o.typed ? "type" : "choice", title:"Welche Präposition?", prompt:`Wie heißt „${ger}“ auf Latein?<div class="sub">(mit Akkusativ)</div>`,
        opts:pickOpts(ph.p, Object.keys(PREP_DE)), ans:[ph.p], explain:TABULA.praep(), hint:"Alle diese Präpositionen stehen mit dem Akkusativ."};
    }
    const subj = rnd(PHRASE_SUBJ);
    const end = END[n.d][ph.c];
    const ends = uniq(["am","as","a","ae","um","os","i","us","em","es"].filter(e => e !== end));
    const pool = n.d === "k" ? ["em","es","is","um","am"] : ends;
    return {sk:"praep", mode, seed, kind:o.typed ? "type" : "choice", title:"Setze die Endung ein",
      prompt:`${subj[0]} ${ph.p} <b>${n.st}___</b> ${subj[1]}.<div class="sub">${ph.de} · ${CASE[ph.c].includes("Pl") ? "Plural" : "Singular"}</div>`,
      opts:pickOpts(end, pool).map(e => "-" + e), ans:["-" + end], accept:[end, form, "-" + end],
      explain:`<i>${ph.p} ${form}</i>: ${ph.p} steht mit dem <b>Akkusativ</b> → ${CASE[ph.c]} von <i>${n.nom}</i> = <i>${form}</i>.` + nounTable(n, [ph.c]),
      hint:`Nach ${ph.p} kommt der Akkusativ. ${DNAME[n.d]}: Akk. Sg. -${END[n.d].a_s}, Akk. Pl. -${END[n.d].a_p}.`};
  },

  vok(mode, seed, o){
    const vk = seed.k != null ? VOKS[seed.k] : rnd(VOKS);
    const k = VOKS.indexOf(vk);
    const imp = seed.m != null ? VOK_IMPS[seed.m] : rnd(VOK_IMPS);
    const m = VOK_IMPS.indexOf(imp);
    if(mode === "parry"){
      const trap = seed.trap != null ? seed.trap : Math.random() < .3;
      seed = {k, m, trap};
      if(trap){
        const verb3 = imp[0].replace(/a$/, "at").replace(/e$/, "et").replace(/i$/, "it");
        const sent = `${cap(vk.nom)} ${verb3}.`;
        return {sk:"vok", mode, seed, kind:"choice", title:"Bestimme den Kasus", form:vk.nom, sub:`im Satz: <i>„${sent}“</i>`, opts:["Nom. Sg.","Akk. Sg.","Vok. Sg.","Vok. Pl."], ans:["Nom. Sg."],
          explain:`Hier wird niemand angeredet. <i>${vk.nom}</i> ist Subjekt, also <b>Nominativ</b>.`, hint:"Vokativ heißt: Jemand wird direkt angeredet, meist mit Komma und Ausrufezeichen."};
      }
      const sent = `${cap(vk.v)}, ${imp[0]}!`;
      return {sk:"vok", mode, seed, kind:"choice", title:"Bestimme den Kasus", form:vk.v, sub:`im Satz: <i>„${sent}“</i>`, opts:["Nom. Sg.","Akk. Sg.","Vok. Sg.","Vok. Pl."], ans:["Vok. Sg."],
        explain:`<i>${vk.v}</i> ist <b>Vokativ</b>: ${vk.de} wird angeredet („${vk.de}, ${imp[1]}!“).` + (vk.v !== vk.nom ? ` Aus -us wird -e.` : ` Hier sieht der Vokativ aus wie der Nominativ.`),
        hint:"Wird jemand angeredet? Dann ist es Vokativ."};
    }
    seed = {k, m};
    const pool = [vk.v, vk.nom, vk.nom.replace(/us$/, "um"), vk.nom.replace(/us$/, "i"), vk.nom.replace(/a$/, "am"), vk.nom + "e", vk.nom.replace(/us$/, "o")];
    if(!/(us|a)$/.test(vk.nom)) pool.push(vk.nom + "em", vk.nom + "es", vk.nom + "um");
    return {sk:"vok", mode, seed, kind:o.typed ? "type" : "choice", title:"Rufe ihn an!",
      prompt:`Rufe <b>${vk.de}</b> (<i>${vk.nom}</i>) an:<div class="sub">„_____, ${imp[0]}!“ (${vk.de}, ${imp[1]}!)</div>`,
      opts:pickOpts(vk.v, uniq(pool)), ans:[vk.v], explain:`Vokativ von <i>${vk.nom}</i>: <b>${vk.v}!</b>` + (vk.v !== vk.nom ? " Bei -us wird daraus -e." : " Der Vokativ ist hier gleich dem Nominativ."),
      hint:"Nur Wörter auf -us ändern sich: Marcus → Marce. Alle anderen bleiben gleich."};
  },

  satz(mode, seed, o){
    const i = seed.i != null ? seed.i : Math.floor(Math.random() * SATZ.length);
    const s = SATZ[i];
    const sentence = s.w.join(" ");
    const glossNote = s.gloss ? `<div class="gloss">${Object.values(s.gloss).join(" · ")}</div>` : "";
    if(mode === "parry"){
      const roles = uniq(s.r.filter(r => r !== "A"));
      const role = seed.r || rnd(roles);
      seed = {i, r:role};
      const idx = s.r.map((r, j) => r === role ? j : -1).filter(j => j >= 0);
      return {sk:"satz", mode, seed, kind:"tap", title:`Tippe das ${ROLE[role]} an`, tokens:s.w, ans:idx.map(String), extra:glossNote,
        explain:`<i>${sentence}</i><br>` + s.w.map((w, j) => `<span class="role r${s.r[j]}">${w}<small>${ROLE[s.r[j]]}</small></span>`).join(" ") + (s.note ? `<p>${s.note}</p>` : ""),
        hint:role === "P" ? "Das Prädikat ist das Verb. Es steht oft am Ende." : role === "S" ? "Das Subjekt steht im Nominativ: Wer oder was?" : "Das Objekt steht im Akkusativ: Wen oder was?"};
    }
    const cand = s.w.map((w, j) => j).filter(j => s.r[j] !== "A");
    const j = seed.j != null ? seed.j : rnd(cand);
    seed = {i, j};
    return {sk:"satz", mode, seed, kind:"choice", title:"Welches Satzglied?", prompt:`<i>${sentence}</i>${glossNote}<div class="sub">Welches Satzglied ist <b>${s.w[j].replace(/[.,]/g, "")}</b>?</div>`,
      opts:["Subjekt","Prädikat","Objekt (Akkusativ)","Adverbiale"], ans:[ROLE[s.r[j]]],
      explain:s.w.map((w, k) => `<span class="role r${s.r[k]}">${w}<small>${ROLE[s.r[k]]}</small></span>`).join(" ") + (s.note ? `<p>${s.note}</p>` : ""),
      hint:"Subjekt: Nominativ (wer?). Objekt: Akkusativ (wen?). Prädikat: das Verb."};
  },
};

function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }
function endingOf(form, cell){ return {"1s":"o","2s":"s","3s":"t","1p":"mus","2p":"tis","3p":"nt"}[cell] || ""; }
function esseDe(v, cell){
  const base = {"1s":"ich bin","2s":"du bist","3s":"er/sie/es ist","1p":"wir sind","2p":"ihr seid","3p":"sie sind","inf":"sein"}[cell];
  if(v.pre === "ab") return base.replace(/(bin|bist|ist|sind|seid|sein)$/, "$1 abwesend").replace("sein abwesend", "abwesend sein");
  if(v.pre === "ad") return base.replace(/(bin|bist|ist|sind|seid|sein)$/, "$1 da").replace("sein da", "da sein");
  return base;
}

function nounQ(sk, mode, seed, o, pool){
  const n = seed.n ? NOUN[seed.n] : rnd(pool);
  const cell = seed.cell || rnd(CASE4);
  seed = {n:n.nom, cell};
  const form = nounForm(n, cell);
  if(mode === "parry"){
    const ans = nounCells(n, form).map(c => CASE[c]);
    return {sk, mode, seed, kind:"multi", title:"Bestimme die Form", form, sub:`von <i>${n.nom}</i> (${n.de.split(",")[0]})`, opts:CASE4.map(c => CASE[c]), ans,
      explain:`<i>${form}</i> = ${ans.join(" oder ")}` + (ans.length > 1 ? " <b>Diese Form ist mehrdeutig!</b>" : "") + nounTable(n, nounCells(n, form)),
      hint:n.d === "k" ? "3. Deklination: Akk. Sg. -em, Plural -es (Nom. und Akk.)." : n.d === "on" ? "Neutrum: Nominativ und Akkusativ sind gleich. Plural auf -a." : "a-Dekl.: -a, -am, -ae, -as. o-Dekl.: -us, -um, -i, -os."};
  }
  const forms = CASE4.map(c => nounForm(n, c));
  return {sk, mode, seed, kind:o.typed ? "type" : "choice", title:"Bilde die Form",
    prompt:`<b>${CASE[cell]}</b> von <i>${n.nom}</i><div class="sub">(${n.de.split(",")[0]}, ${DNAME[n.d]})</div>`,
    opts:pickOpts(form, uniq(forms.concat(nounWrongs(n)))), ans:[form], explain:`Richtig ist <i>${form}</i>.` + nounTable(n, [cell]),
    hint:n.d === "k" ? `Stamm: <b>${n.st}-</b>. Akk. Sg. -em, Nom./Akk. Pl. -es.` : `${DNAME[n.d]}: Endungen ${CASE4.map(c => "-" + END[n.d][c]).join(", ")}.`};
}

/* ---------- Antwort prüfen ---------- */
function checkTyped(q, input){
  const v = lnorm(input);
  const acc = (q.accept || []).concat(q.ans).map(lnorm);
  return acc.includes(v);
}

/* ---------- Übersetzung: Wortkarten ---------- */
function tokensOf(s){ return s.split(/\s+/).filter(Boolean); }
function buildTiles(item){
  const correct = tokensOf(item.o[0]);
  const set = new Set(correct.map(lnorm));
  const extra = [];
  item.o.slice(1).forEach(w => tokensOf(w).forEach(t => { const k = lnorm(t); if(k && !set.has(k) && !extra.some(e => lnorm(e) === k)) extra.push(t); }));
  return shuffle(correct.concat(shuffle(extra).slice(0, 4)));
}
function checkBuild(item, words){
  const v = lnorm(words.join(" "));
  return [item.o[0]].concat(item.alt || []).some(a => lnorm(a) === v);
}

/* ---------- Vokabeln prüfen (tolerant) ---------- */
function lev(a, b){
  const d = Array.from({length:a.length + 1}, (_, i) => [i]);
  for(let j = 1; j <= b.length; j++) d[0][j] = j;
  for(let i = 1; i <= a.length; i++) for(let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return d[a.length][b.length];
}
function vnorm(x){
  return x.toLowerCase().replace(/[.,!?;:„“"()]/g, " ").replace(/\b(der|die|das|den|ein|eine|einen)\b/g, " ")
    .replace(/ae/g, "ä").replace(/oe/g, "ö").replace(/ue/g, "ü").replace(/ß/g, "ss").replace(/\s+/g, " ").trim();
}
function variants(meaning){
  const out = [];
  meaning.split(/[,;?!]/).map(x => x.trim()).filter(Boolean).forEach(seg => {
    seg = seg.replace(/\s*\(.*?\)\s*/g, " ").trim();
    out.push(seg);
    let m = seg.match(/^er\/sie\/es (.+)$/); if(m) out.push("er " + m[1], "sie " + m[1], "es " + m[1], m[1]);
    m = seg.match(/^sich (.+)$/); if(m) out.push(m[1]);
    m = seg.match(/^(.+)\/(.+)$/); if(m) out.push(m[1], m[2]);
  });
  return out.map(vnorm).filter(Boolean);
}
const VSTOP = ["nicht","mehr","schon","auch","sein","haben","welche","weise","sogar","lange","bei","nahe","mit","sich"];
function vocabCheck(input, meaning){
  const vs = variants(meaning);
  const parts = input.split(/[,;?!]/).map(vnorm).filter(Boolean);
  if(!parts.length) return {ok:false};
  let typo = null;
  for(const p of parts){
    let hit = false;
    for(const v of vs){
      if(p === v || (p.length >= 4 && !VSTOP.includes(p) && v.split(" ").includes(p))){ hit = true; break; }
      if(v.length >= 5 && lev(p, v) <= 1){ hit = true; typo = v; break; }
    }
    if(!hit) return {ok:false};
  }
  return {ok:true, typo};
}
