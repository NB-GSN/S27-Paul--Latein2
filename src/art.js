/* ================================================================
   Grafik: Kämpfer, Pulla, Arenen, Karte (alles als SVG gezeichnet)
   ================================================================ */

const FIGHTERS = {
  paul:    {skin:"#f1c27d", tunic:"#c0392b", crest:"#e74c3c", helmet:"kid", shield:"scutum", shieldCol:"#b03a2e", weapon:"gladius", hair:"#6b4226"},
  taurus:  {skin:"#d9a066", tunic:"#7e5109", crest:"#5d4037", helmet:"bull", shield:"scutum", shieldCol:"#6e2c00", weapon:"gladius", beard:"#4e342e", big:true},
  hamatus: {skin:"#e0ac69", tunic:"#1f618d", helmet:"none", hair:"#212f3d", shield:"net", weapon:"trident", manica:true, beard:"#212f3d"},
  vesuvia: {skin:"#f0c08a", tunic:"#cb4335", crest:"#f39c12", helmet:"fire", shield:"round", shieldCol:"#e67e22", weapon:"gladius", hair:"#7b241c", female:true},
  hanno:   {skin:"#8d5524", tunic:"#b9770e", crest:"#f4d03f", helmet:"cap", shield:"elephant", shieldCol:"#839192", weapon:"spear", small:true},
  ursus:   {skin:"#e8b98a", tunic:"#4e342e", helmet:"bear", shield:"round", shieldCol:"#6d4c41", weapon:"axe", beard:"#d35400", big:true},
  rigidus: {skin:"#e3b98f", tunic:"#922b21", crest:"#c0392b", helmet:"praet", shield:"scutum", shieldCol:"#7b241c", weapon:"spear", cape:"#641e16"},
  invictus:{skin:"#c68642", tunic:"#1c1c1c", crest:"#f1c40f", helmet:"mask", shield:"scutum", shieldCol:"#b7950b", weapon:"gladius", swordGold:true, cape:"#4a235a", big:true},
  palus:   {post:true},
};

function fighterSVG(key, extra = {}){
  const o = Object.assign({}, FIGHTERS[key]);
  Object.keys(extra).forEach(k => { if(extra[k] !== undefined && extra[k] !== null) o[k] = extra[k]; });
  if(o.post) return palusSVG();
  const s = o.big ? 1.08 : o.small ? .9 : 1;
  const skin = o.skin, dark = shade(skin, -25);
  let back = "", front = "", head = "", weapon = "", shield = "";
  // Beine
  const legs = `
    <path d="M100 178 L86 228 L80 258" stroke="${dark}" stroke-width="17" stroke-linecap="round" fill="none"/>
    <path d="M124 178 L140 226 L150 258" stroke="${skin}" stroke-width="18" stroke-linecap="round" fill="none"/>
    <rect x="133" y="222" width="20" height="30" rx="6" fill="#b7950b" stroke="#7d6608" stroke-width="2"/>
    <path d="M70 262 h24 v-6 h-24z" fill="#4a2c17"/><path d="M140 262 h26 v-6 h-26z" fill="#4a2c17"/>`;
  // Umhang
  if(o.cape) back += `<path d="M86 108 Q60 170 64 232 L100 214 L104 112z" fill="${o.cape}" stroke="${shade(o.cape, -30)}" stroke-width="2"/>`;
  // Körper / Tunika
  const tun = o.tunic;
  const body = `
    <path d="M86 106 Q110 96 136 106 L148 186 Q112 196 74 186z" fill="${tun}" stroke="${shade(tun, -35)}" stroke-width="3"/>
    <path d="M82 150 L142 150 L144 162 L80 162z" fill="#8e5a2b" stroke="#5d3a1a" stroke-width="2"/>
    <rect x="104" y="149" width="16" height="14" rx="3" fill="#f4d03f" stroke="#9a7d0a" stroke-width="2"/>
    <path d="M90 186 l6 -20 M104 190 l2 -24 M118 190 l-1 -24 M132 188 l-4 -22" stroke="${shade(tun, -30)}" stroke-width="2"/>`;
  // Waffe (hinterer Arm, schwingt beim Angriff)
  const sw = o.swordGold ? "#f7dc6f" : "#d5d8dc", swe = o.swordGold ? "#b7950b" : "#909497";
  let wpn = "";
  if(o.weapon === "gladius") wpn = `<path d="M58 70 L52 22 L58 8 L64 22 Z" fill="${sw}" stroke="${swe}" stroke-width="2"/><rect x="48" y="68" width="20" height="6" rx="2" fill="#8e5a2b"/><rect x="54" y="74" width="8" height="16" rx="2" fill="#5d3a1a"/><circle cx="58" cy="93" r="4" fill="#f4d03f"/>`;
  if(o.weapon === "trident") wpn = `<rect x="55" y="0" width="6" height="120" rx="2" fill="#7e5109"/><path d="M44 18 v-22 M58 14 v-30 M72 18 v-22 M44 14 Q58 26 72 14" stroke="${sw}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  if(o.weapon === "spear") wpn = `<rect x="55" y="-10" width="6" height="130" rx="2" fill="#7e5109"/><path d="M58 -30 L50 -6 L66 -6Z" fill="${sw}" stroke="${swe}" stroke-width="2"/>`;
  if(o.weapon === "axe") wpn = `<rect x="55" y="10" width="7" height="100" rx="2" fill="#6e2c00"/><path d="M60 14 Q30 4 28 36 Q40 30 60 40Z" fill="${sw}" stroke="${swe}" stroke-width="2"/><path d="M60 14 Q86 6 88 32 Q76 28 60 36Z" fill="${sw}" stroke="${swe}" stroke-width="2"/>`;
  weapon = `<g class="warm"><path d="M92 116 L72 100 L60 92" stroke="${skin}" stroke-width="15" stroke-linecap="round" fill="none"/>${o.manica ? `<path d="M92 116 L72 100" stroke="#a6acaf" stroke-width="17" stroke-linecap="round"/>` : ""}<g transform="translate(2,0)">${wpn}</g><circle cx="60" cy="92" r="9" fill="${skin}" stroke="${dark}" stroke-width="2"/></g>`;
  // Schild (vorderer Arm)
  const sc = o.shieldCol || "#b03a2e";
  if(o.shield === "scutum"){
    const gold = extra.shieldGold;
    const c = gold ? "#d4ac0d" : sc;
    shield = `<g class="shield"><path d="M128 106 Q166 100 178 110 L178 206 Q166 216 128 210 Z" fill="${c}" stroke="${shade(c, -40)}" stroke-width="4"/>
      <path d="M134 116 Q164 110 172 118 L172 198 Q162 206 134 202Z" fill="none" stroke="${gold ? "#fff3b0" : "#f4d03f"}" stroke-width="3"/>
      <circle cx="153" cy="158" r="12" fill="#f4d03f" stroke="#9a7d0a" stroke-width="3"/>
      ${gold ? `<path d="M140 140 l13 8 13 -8 -5 14 5 8 -13 -4 -13 4 5 -8z" fill="#fff3b0"/>` : `<path d="M140 132 l26 0 M140 184 l26 0" stroke="#f4d03f" stroke-width="3"/>`}</g>`;
  }
  if(o.shield === "round") shield = `<g class="shield"><circle cx="152" cy="150" r="34" fill="${sc}" stroke="${shade(sc, -40)}" stroke-width="4"/><circle cx="152" cy="150" r="24" fill="none" stroke="#f4d03f" stroke-width="3" stroke-dasharray="6 5"/><circle cx="152" cy="150" r="9" fill="#d5d8dc" stroke="#7b7d7d" stroke-width="2"/></g>`;
  if(o.shield === "elephant") shield = `<g class="shield"><ellipse cx="152" cy="152" rx="30" ry="38" fill="#a04000" stroke="#6e2c00" stroke-width="4"/><g transform="translate(130,128)"><ellipse cx="22" cy="26" rx="18" ry="14" fill="#aab7b8"/><circle cx="10" cy="18" r="10" fill="#aab7b8"/><path d="M4 22 q-6 14 4 20" stroke="#aab7b8" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="9" cy="15" r="2" fill="#17202a"/><rect x="12" y="34" width="6" height="10" fill="#aab7b8"/><rect x="28" y="34" width="6" height="10" fill="#aab7b8"/></g></g>`;
  if(o.shield === "net") shield = `<g class="shield"><path d="M128 110 Q176 120 170 200 Q150 214 128 200Z" fill="rgba(240,230,200,.25)" stroke="#e5d8b0" stroke-width="2"/><path d="M134 120 L166 196 M146 116 L170 170 M128 140 L160 206 M130 170 L146 206 M140 116 L132 200 M154 120 L150 208 M166 140 L162 200" stroke="#e5d8b0" stroke-width="2"/></g>`;
  const frontArm = `<path d="M132 116 L150 140 L150 150" stroke="${skin}" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  // Kopf
  const hx = 112, hy = 72;
  const face = `
    <circle cx="${hx}" cy="${hy}" r="30" fill="${skin}" stroke="${dark}" stroke-width="3"/>
    <ellipse cx="${hx + 15}" cy="${hy + 2}" rx="4" ry="5.5" fill="#17202a"/><circle cx="${hx + 16.5}" cy="${hy}" r="1.6" fill="#fff"/>
    <path d="M${hx + 7} ${hy - 9} L${hx + 22} ${hy - 6}" stroke="#2c1a0e" stroke-width="4" stroke-linecap="round"/>
    <path d="M${hx + 14} ${hy + 16} q7 2 12 -2" stroke="#7b241c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="${hx + 2}" cy="${hy + 8}" r="5" fill="#e59866" opacity=".45"/>`;
  const beard = o.beard ? `<path d="M${hx - 18} ${hy + 10} Q${hx} ${hy + 46} ${hx + 26} ${hy + 18} Q${hx + 16} ${hy + 28} ${hx + 4} ${hy + 24} Q${hx - 8} ${hy + 26} ${hx - 18} ${hy + 10}Z" fill="${o.beard}"/>` : "";
  const crest = o.crest || "#e74c3c";
  let helm = "";
  switch(o.helmet){
    case "kid":
      helm = `<path d="M${hx - 31} ${hy + 2} Q${hx - 30} ${hy - 34} ${hx + 2} ${hy - 34} Q${hx + 32} ${hy - 32} ${hx + 31} ${hy - 4} L${hx + 6} ${hy - 6} L${hx - 2} ${hy + 18} L${hx - 26} ${hy + 22}Z" fill="#c9ced3" stroke="#7b7d7d" stroke-width="3"/>
        <path d="M${hx - 30} ${hy - 26} Q${hx - 4} ${hy - 70} ${hx + 30} ${hy - 30} Q${hx + 4} ${hy - 50} ${hx - 30} ${hy - 26}Z" fill="${crest}" stroke="${shade(crest, -35)}" stroke-width="2"/>
        <path d="M${hx - 22} ${hy - 36} l6 -10 M${hx - 10} ${hy - 44} l4 -10 M${hx + 4} ${hy - 46} l2 -10 M${hx + 18} ${hy - 40} l-1 -9" stroke="${shade(crest, -35)}" stroke-width="2"/>`;
      break;
    case "bull":
      helm = `<path d="M${hx - 31} ${hy + 6} Q${hx - 30} ${hy - 34} ${hx} ${hy - 34} Q${hx + 32} ${hy - 32} ${hx + 31} ${hy - 2} L${hx + 4} ${hy - 4} L${hx - 4} ${hy + 22}Z" fill="#7b7d7d" stroke="#424949" stroke-width="3"/>
        <path d="M${hx - 26} ${hy - 22} Q${hx - 54} ${hy - 30} ${hx - 50} ${hy - 62} Q${hx - 40} ${hy - 38} ${hx - 18} ${hy - 30}Z" fill="#fdfefe" stroke="#909497" stroke-width="2"/>
        <path d="M${hx + 22} ${hy - 26} Q${hx + 52} ${hy - 36} ${hx + 46} ${hy - 66} Q${hx + 38} ${hy - 40} ${hx + 12} ${hy - 32}Z" fill="#fdfefe" stroke="#909497" stroke-width="2"/>
        <circle cx="${hx + 26}" cy="${hy + 14}" r="5" fill="none" stroke="#f4d03f" stroke-width="3"/>`;
      break;
    case "fire":
      helm = `<path d="M${hx - 31} ${hy + 2} Q${hx - 30} ${hy - 34} ${hx + 2} ${hy - 34} Q${hx + 32} ${hy - 32} ${hx + 31} ${hy - 4} L${hx + 4} ${hy - 6} L${hx - 4} ${hy + 16}Z" fill="#d4ac0d" stroke="#9a7d0a" stroke-width="3"/>
        <path class="flame" d="M${hx - 30} ${hy - 24} Q${hx - 30} ${hy - 60} ${hx - 14} ${hy - 76} Q${hx - 16} ${hy - 54} ${hx - 2} ${hy - 50} Q${hx - 6} ${hy - 78} ${hx + 14} ${hy - 90} Q${hx + 10} ${hy - 60} ${hx + 26} ${hy - 50} Q${hx + 36} ${hy - 40} ${hx + 30} ${hy - 28}Z" fill="${crest}" stroke="#c0392b" stroke-width="2"/>
        <path d="M${hx - 30} ${hy + 4} Q${hx - 44} ${hy + 30} ${hx - 30} ${hy + 52}" stroke="${o.hair}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
      break;
    case "cap":
      helm = `<path d="M${hx - 31} ${hy - 2} Q${hx - 28} ${hy - 36} ${hx + 2} ${hy - 34} Q${hx + 30} ${hy - 32} ${hx + 31} ${hy - 6}Z" fill="${o.tunic}" stroke="#7e5109" stroke-width="3"/>
        <path d="M${hx - 30} ${hy - 8} h62" stroke="#f4d03f" stroke-width="5"/><circle cx="${hx}" cy="${hy - 40}" r="7" fill="${crest}"/>`;
      break;
    case "bear":
      helm = `<path d="M${hx - 36} ${hy + 14} Q${hx - 40} ${hy - 40} ${hx} ${hy - 42} Q${hx + 40} ${hy - 40} ${hx + 34} ${hy - 6} L${hx + 4} ${hy - 10} Q${hx - 10} ${hy - 4} ${hx - 14} ${hy + 30}Z" fill="#6d4c41" stroke="#3e2723" stroke-width="3"/>
        <circle cx="${hx - 26}" cy="${hy - 36}" r="10" fill="#6d4c41" stroke="#3e2723" stroke-width="3"/><circle cx="${hx + 22}" cy="${hy - 38}" r="10" fill="#6d4c41" stroke="#3e2723" stroke-width="3"/>
        <circle cx="${hx + 8}" cy="${hy - 22}" r="3" fill="#17202a"/><ellipse cx="${hx + 26}" cy="${hy - 16}" rx="7" ry="5" fill="#3e2723"/>
        <path d="M${hx + 8} ${hy - 6} l4 6 l4 -6 l4 6 l4 -6" stroke="#fdfefe" stroke-width="2" fill="none"/>`;
      break;
    case "praet":
      helm = `<path d="M${hx - 31} ${hy + 4} Q${hx - 30} ${hy - 34} ${hx + 2} ${hy - 34} Q${hx + 32} ${hy - 32} ${hx + 31} ${hy - 4} L${hx + 6} ${hy - 6} L${hx - 2} ${hy + 22}Z" fill="#d4ac0d" stroke="#9a7d0a" stroke-width="3"/>
        <path d="M${hx - 40} ${hy - 10} Q${hx - 40} ${hy - 66} ${hx + 6} ${hy - 60} Q${hx + 40} ${hy - 56} ${hx + 36} ${hy - 26} Q${hx + 20} ${hy - 44} ${hx - 2} ${hy - 44} Q${hx - 28} ${hy - 44} ${hx - 40} ${hy - 10}Z" fill="${crest}" stroke="#78281f" stroke-width="2"/>`;
      break;
    case "mask":
      helm = `<path d="M${hx - 32} ${hy + 8} Q${hx - 32} ${hy - 36} ${hx + 2} ${hy - 36} Q${hx + 34} ${hy - 34} ${hx + 32} ${hy + 8} Q${hx + 30} ${hy + 32} ${hx + 4} ${hy + 32} Q${hx - 28} ${hy + 32} ${hx - 32} ${hy + 8}Z" fill="#d4ac0d" stroke="#7d6608" stroke-width="3"/>
        <path d="M${hx + 6} ${hy - 4} h22 v8 h-22z" fill="#17202a"/><circle cx="${hx + 20}" cy="${hy}" r="3" fill="#e74c3c" class="glow"/>
        <path d="M${hx - 4} ${hy + 12} v16 M${hx + 4} ${hy + 14} v16 M${hx + 12} ${hy + 14} v14 M${hx + 20} ${hy + 12} v14" stroke="#7d6608" stroke-width="2"/>
        <path d="M${hx - 26} ${hy - 30} Q${hx} ${hy - 96} ${hx + 30} ${hy - 32} Q${hx + 4} ${hy - 62} ${hx - 26} ${hy - 30}Z" fill="${crest}" stroke="#9a7d0a" stroke-width="2"/>`;
      break;
    case "none":
      helm = `<path d="M${hx - 30} ${hy - 4} Q${hx - 26} ${hy - 36} ${hx + 4} ${hy - 32} Q${hx + 26} ${hy - 30} ${hx + 28} ${hy - 14} Q${hx + 10} ${hy - 22} ${hx - 6} ${hy - 16} Q${hx - 20} ${hy - 12} ${hx - 30} ${hy - 4}Z" fill="${o.hair}"/>`;
      break;
  }
  if(o.helmet === "mask") head = helm;
  else head = face + beard + helm;
  if(o.female && o.helmet !== "fire") head += "";
  const pullaOn = extra.pullaOnHelm ? `<g transform="translate(${hx - 22},${hy - 92}) scale(.32)">${pullaInner({helm:extra.pullaHelm})}</g>` : "";
  return `<svg viewBox="-10 -40 240 320" class="fsvg" aria-hidden="true"><g transform="translate(${110 - 110 * s},${270 - 270 * s}) scale(${s})">
    <ellipse cx="112" cy="264" rx="64" ry="10" fill="rgba(0,0,0,.35)"/>
    ${back}${weapon}${legs}${body}${frontArm}${shield}<g class="head">${head}${pullaOn}</g></g></svg>`;
}

function palusSVG(){
  return `<svg viewBox="-10 -40 240 320" class="fsvg" aria-hidden="true">
    <ellipse cx="112" cy="264" rx="50" ry="9" fill="rgba(0,0,0,.35)"/>
    <rect x="92" y="40" width="40" height="222" rx="8" fill="#a0522d" stroke="#5d3a1a" stroke-width="4"/>
    <path d="M100 60 v190 M112 50 v200 M124 64 v180" stroke="#7e4a26" stroke-width="2"/>
    <rect x="86" y="120" width="52" height="12" rx="4" fill="#5d3a1a"/>
    <circle cx="112" cy="46" r="22" fill="#cd853f" stroke="#5d3a1a" stroke-width="4"/>
    <circle cx="104" cy="44" r="3" fill="#17202a"/><circle cx="120" cy="44" r="3" fill="#17202a"/><path d="M104 56 q8 5 16 0" stroke="#17202a" stroke-width="3" fill="none"/>
    <path d="M70 250 l20 12 M154 250 l-20 12" stroke="#5d3a1a" stroke-width="8" stroke-linecap="round"/></svg>`;
}

function pullaInner(o = {}){
  return `<ellipse cx="60" cy="74" rx="40" ry="34" fill="#fdf2d0" stroke="#b9770e" stroke-width="3"/>
    <path d="M24 70 Q4 50 14 30 Q26 50 34 56Z" fill="#fdf2d0" stroke="#b9770e" stroke-width="3"/>
    <path d="M40 70 Q60 96 82 74" fill="#f8e5a6" stroke="#b9770e" stroke-width="2"/>
    <circle cx="82" cy="40" r="22" fill="#fdf2d0" stroke="#b9770e" stroke-width="3"/>
    <path d="M70 22 q4 -14 10 -4 q4 -14 10 -2 q6 -10 8 4" fill="#e74c3c" stroke="#a93226" stroke-width="2"/>
    <path d="M100 40 l16 5 l-16 6z" fill="#f39c12" stroke="#b9770e" stroke-width="2"/>
    <path d="M96 52 q4 10 -2 14 q-6 -4 -2 -12z" fill="#e74c3c"/>
    <circle cx="88" cy="36" r="4.5" fill="#17202a"/><circle cx="89.5" cy="34.5" r="1.5" fill="#fff"/>
    <path d="M50 106 v14 M70 106 v14 M44 120 h12 M64 120 h12" stroke="#f39c12" stroke-width="4" stroke-linecap="round"/>
    ${o.helm ? `<path d="M62 28 Q62 6 84 6 Q104 8 104 26Z" fill="#c9ced3" stroke="#7b7d7d" stroke-width="3"/><path d="M66 12 Q84 -14 104 14 Q84 0 66 12Z" fill="#e74c3c"/>` : ""}`;
}
function pullaSVG(o = {}){ return `<svg viewBox="0 0 130 130" class="pulla" aria-hidden="true">${pullaInner(o)}</svg>`; }

function portraitSVG(key){
  if(key === "pulla") return pullaSVG({helm:S && S.gear && S.gear.pulla === "helm"});
  if(key === "asinus") return `<svg viewBox="0 0 120 120"><ellipse cx="62" cy="70" rx="34" ry="38" fill="#a6acaf" stroke="#626567" stroke-width="3"/><path d="M40 40 L30 4 L50 32Z M74 34 L84 0 L90 36Z" fill="#a6acaf" stroke="#626567" stroke-width="3"/><ellipse cx="66" cy="96" rx="22" ry="14" fill="#d5d8dc" stroke="#626567" stroke-width="2"/><circle cx="58" cy="94" r="3" fill="#17202a"/><circle cx="74" cy="94" r="3" fill="#17202a"/><circle cx="50" cy="60" r="5" fill="#17202a"/><circle cx="78" cy="60" r="5" fill="#17202a"/><circle cx="50" cy="60" r="10" fill="none" stroke="#17202a" stroke-width="2"/><circle cx="78" cy="60" r="10" fill="none" stroke="#17202a" stroke-width="2"/><path d="M60 60 h8" stroke="#17202a" stroke-width="2"/></svg>`;
  if(key === "rufus") return `<svg viewBox="0 0 120 120"><circle cx="60" cy="62" r="40" fill="#e0ac69" stroke="#a0522d" stroke-width="3"/><path d="M22 56 Q30 18 60 18 Q92 18 98 56 Q80 36 60 36 Q40 36 22 56Z" fill="#bdc3c7"/><path d="M30 80 Q60 120 92 80 Q84 104 60 106 Q36 104 30 80Z" fill="#bdc3c7"/><circle cx="46" cy="60" r="4" fill="#17202a"/><circle cx="76" cy="60" r="4" fill="#17202a"/><path d="M36 48 l18 4 M86 48 l-18 4" stroke="#7b7d7d" stroke-width="4" stroke-linecap="round"/><path d="M50 86 q10 6 20 0" stroke="#7b241c" stroke-width="3" fill="none"/></svg>`;
  if(key === "herold") return `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="38" fill="#f1c27d" stroke="#a0522d" stroke-width="3"/><path d="M22 54 Q60 0 98 54 Q60 34 22 54Z" fill="#27ae60"/><circle cx="48" cy="62" r="4" fill="#17202a"/><circle cx="74" cy="62" r="4" fill="#17202a"/><ellipse cx="62" cy="86" rx="10" ry="8" fill="#7b241c"/><path d="M84 84 l30 -14 v34z" fill="#f4d03f" stroke="#9a7d0a" stroke-width="3"/></svg>`;
  if(key === "titus") return `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="38" fill="#e8b98a" stroke="#a0522d" stroke-width="3"/><path d="M20 50 Q30 26 60 26 Q90 26 100 50" stroke="#27ae60" stroke-width="10" fill="none"/><path d="M26 44 l-8 -8 M36 34 l-6 -10 M50 28 l-2 -12 M70 28 l2 -12 M84 34 l6 -10 M94 44 l8 -8" stroke="#27ae60" stroke-width="7" stroke-linecap="round"/><circle cx="46" cy="64" r="4" fill="#17202a"/><circle cx="74" cy="64" r="4" fill="#17202a"/><path d="M48 88 q12 8 24 0" stroke="#7b241c" stroke-width="3" fill="none"/><path d="M24 98 Q60 124 96 98 L100 120 H20Z" fill="#7d3c98"/></svg>`;
  return `<svg viewBox="50 -5 130 130" class="psvg">${fighterSVG(key).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
}

/* ---------- Arenen-Hintergründe ---------- */
function crowdRows(y0, rows, w = 800, gap = 18, seed = 1){
  let r = seed, h = "";
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const cols = ["#c0392b","#2e86c1","#f1c40f","#27ae60","#8e44ad","#e67e22","#ecf0f1","#d35400","#16a085"];
  for(let row = 0; row < rows; row++){
    let g = `<g class="crowd c${row % 3}">`;
    for(let x = 8 + (row % 2) * 9; x < w; x += gap){
      const c = cols[Math.floor(rand() * cols.length)];
      const skin = ["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac"][Math.floor(rand() * 5)];
      g += `<rect x="${x - 7}" y="${y0 + row * 20 + 6}" width="14" height="14" rx="5" fill="${c}"/><circle cx="${x}" cy="${y0 + row * 20}" r="6.5" fill="${skin}"/>`;
    }
    h += g + "</g>";
  }
  return h;
}
function arenaBG(id){
  const sky = {
    capua:["#ffcf8b","#fff3d6"], ostia:["#6ec6ff","#d6f0ff"], pompeji:["#ff9a5a","#ffd9a8"], karthago:["#ff7e5f","#feb47b"],
    germania:["#7f8fa6","#d1d8e0"], palatium:["#5b2c6f","#c39bd3"], colosseum:["#2e86c1","#aed6f1"], training:["#a9dfbf","#eafaf1"],
  }[id] || ["#87ceeb","#e0f7ff"];
  let mid = "", ground = "#e5c07b", deco = "";
  switch(id){
    case "capua":
      mid = `<rect x="0" y="210" width="800" height="70" fill="#a0522d"/>${[...Array(40)].map((_, i) => `<rect x="${i * 20}" y="${196 + (i % 2) * 4}" width="16" height="84" rx="3" fill="#8e5a2b" stroke="#5d3a1a" stroke-width="2"/>`).join("")}
        <path d="M60 196 l40 -30 l40 30z M600 196 l50 -36 l50 36z" fill="#c0392b"/><rect x="66" y="196" width="68" height="20" fill="#f5cba7"/><rect x="606" y="196" width="88" height="20" fill="#f5cba7"/>` + crowdRows(150, 2, 800, 22, 3);
      ground = "#e8c58b";
      deco = `<rect x="40" y="300" width="18" height="90" rx="4" fill="#8e5a2b"/><rect x="740" y="300" width="18" height="90" rx="4" fill="#8e5a2b"/>`;
      break;
    case "ostia":
      mid = `<rect x="0" y="170" width="800" height="110" fill="#1f618d"/><path d="M0 190 q20 -8 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0" stroke="#aed6f1" stroke-width="3" fill="none" class="wave"/>
        <g class="ship"><path d="M120 200 h120 l-20 26 h-80z" fill="#6e2c00"/><path d="M178 200 v-80 M178 124 l50 40 h-50z" stroke="#4a2c17" stroke-width="4" fill="#fdfefe"/></g>
        <g class="ship s2"><path d="M560 180 h80 l-14 18 h-52z" fill="#6e2c00"/><path d="M598 180 v-56 M598 128 l34 28 h-34z" stroke="#4a2c17" stroke-width="3" fill="#f5b7b1"/></g>
        <rect x="700" y="60" width="34" height="150" fill="#f2f3f4" stroke="#909497" stroke-width="3"/><path d="M694 60 h46 l-6 -16 h-34z" fill="#909497"/><circle cx="717" cy="34" r="12" fill="#f9e79f" class="glow"/>
        <rect x="0" y="262" width="800" height="18" fill="#7e5109"/>` + crowdRows(232, 1, 800, 26, 7);
      ground = "#b9875a";
      break;
    case "pompeji":
      mid = `<path d="M260 210 L420 60 Q450 40 480 62 L640 210Z" fill="#7d6608"/><path d="M420 60 Q450 40 480 62 L470 80 Q450 66 430 80Z" fill="#5d4037"/>
        <g class="smoke"><circle cx="450" cy="30" r="22" fill="#aab7b8"/><circle cx="472" cy="6" r="28" fill="#bfc9ca"/><circle cx="500" cy="-24" r="34" fill="#d5dbdb"/></g>
        <rect x="0" y="190" width="800" height="90" fill="#d0a070"/>${[...Array(16)].map((_, i) => `<path d="M${i * 52 + 6} 280 v-50 a20 20 0 0 1 40 0 v50z" fill="#8c5a3c"/>`).join("")}` + crowdRows(170, 1, 800, 22, 11);
      ground = "#e3b778";
      break;
    case "karthago":
      mid = `<circle cx="640" cy="120" r="56" fill="#f9e79f" opacity=".9"/><path d="M0 230 Q150 160 300 220 Q450 170 600 225 Q700 190 800 220 V280 H0Z" fill="#e59866"/>
        ${[[100,230],[700,226],[320,236]].map(([x, y]) => `<path d="M${x} ${y} q6 -60 -4 -110" stroke="#6e2c00" stroke-width="8" fill="none"/><path d="M${x - 4} ${y - 110} q-40 -6 -56 18 q30 -20 56 -18 q-24 -30 -60 -22 q40 -4 60 22 q10 -36 44 -40 q-30 10 -44 40 q40 -16 62 6 q-36 -12 -62 -6" fill="#1e8449" stroke="#145a32" stroke-width="3"/>`).join("")}
        <g transform="translate(480,180)"><ellipse cx="50" cy="30" rx="44" ry="28" fill="#85929e"/><circle cx="96" cy="16" r="20" fill="#85929e"/><path d="M110 22 q14 30 -4 46" stroke="#85929e" stroke-width="10" fill="none" stroke-linecap="round"/><rect x="18" y="46" width="14" height="24" fill="#85929e"/><rect x="66" y="46" width="14" height="24" fill="#85929e"/><circle cx="100" cy="10" r="3" fill="#17202a"/></g>`;
      ground = "#f0c27b";
      break;
    case "germania":
      mid = `${[...Array(14)].map((_, i) => { const x = i * 60 + (i % 2) * 20, h = 120 + (i % 3) * 30; return `<path d="M${x} 270 l36 -${h} l36 ${h}z" fill="${i % 2 ? "#145a32" : "#0b5345"}"/><path d="M${x + 22} ${270 - h * .6} l14 -${h * .4} l14 ${h * .4}z" fill="#fdfefe" opacity=".8"/>`; }).join("")}` + crowdRows(250, 1, 800, 30, 5);
      ground = "#f4f6f7";
      deco = `<g class="snow">${[...Array(40)].map((_, i) => `<circle cx="${(i * 97) % 800}" cy="${(i * 53) % 400}" r="${2 + (i % 3)}" fill="#fff"/>`).join("")}</g>`;
      break;
    case "palatium":
      mid = `<rect x="0" y="120" width="800" height="160" fill="#f2e6d9"/>${[...Array(9)].map((_, i) => `<rect x="${i * 96 + 20}" y="60" width="36" height="220" fill="#fbfcfc" stroke="#cacfd2" stroke-width="3"/><rect x="${i * 96 + 12}" y="52" width="52" height="16" fill="#e5e8e8"/><path d="M${i * 96 + 28} 70 v204 M${i * 96 + 38} 70 v204 M${i * 96 + 48} 70 v204" stroke="#e5e8e8" stroke-width="2"/>`).join("")}
        <rect x="0" y="40" width="800" height="18" fill="#d5d8dc"/>
        ${[120, 600].map(x => `<path d="M${x} 80 h70 v110 l-35 -18 l-35 18z" fill="#922b21"/><text x="${x + 35}" y="130" font-size="18" text-anchor="middle" fill="#f4d03f" font-family="Georgia" font-weight="bold">SPQR</text>`).join("")}`;
      ground = "#d5c4b0";
      break;
    case "colosseum":
      mid = `<rect x="0" y="40" width="800" height="240" fill="#e6c99a"/>
        ${[0, 1, 2].map(r => [...Array(18)].map((_, i) => `<path d="M${i * 46 + 2} ${110 + r * 60} v-30 a18 18 0 0 1 36 0 v30z" fill="#7b5b3a" opacity="${.9 - r * .1}"/>`).join("")).join("")}
        <path d="M0 40 h800 v14 h-800z" fill="#c9a66b"/>
        <path d="M0 0 L200 40 L400 0 L600 40 L800 0 V-20 H0Z" fill="#f5eef8" opacity=".9"/><path d="M0 0 L200 40 L400 0" stroke="#c0392b" stroke-width="4" fill="none"/>
        <rect x="330" y="150" width="140" height="70" fill="#7d3c98" stroke="#f4d03f" stroke-width="4"/><path d="M330 150 l70 -26 l70 26z" fill="#f4d03f"/>
        <g class="box">${portraitSVG("titus").replace("<svg ", '<svg x="350" y="160" width="50" height="50" ')}${pullaSVG({helm:S && S.gear && S.gear.pulla === "helm"}).replace("<svg ", '<svg x="405" y="160" width="50" height="50" ')}</g>`
        + crowdRows(230, 2, 800, 18, 9);
      ground = "#e9c98f";
      break;
    case "training":
      mid = `<rect x="0" y="200" width="800" height="80" fill="#7dcea0"/>${[...Array(12)].map((_, i) => `<circle cx="${i * 80 + 30}" cy="200" r="${40 + (i % 3) * 10}" fill="#27ae60"/>`).join("")}<rect x="0" y="250" width="800" height="30" fill="#8e5a2b"/>`;
      ground = "#e8c58b";
      break;
  }
  return `<svg class="arena-bg" viewBox="0 -20 800 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
    <linearGradient id="gr-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground}"/><stop offset="1" stop-color="${shade(ground, -30)}"/></linearGradient></defs>
    <rect x="0" y="-20" width="800" height="300" fill="url(#sky-${id})"/>${mid}
    <rect x="0" y="278" width="800" height="150" fill="url(#gr-${id})"/>
    <path d="M0 278 h800" stroke="${shade(ground, -40)}" stroke-width="4"/>${deco}</svg>`;
}

/* ---------- Karte des Imperiums ---------- */
const MAP_POS = {capua:[505,478], ostia:[330,445], pompeji:[545,575], karthago:[338,772], germania:[440,150], palatium:[392,372], colosseum:[478,338]};
function mapSVG(){
  const land = "#ecd9a8", coast = "#b9975b";
  return `<svg viewBox="0 0 800 900" class="mapsvg" aria-hidden="true">
    <defs><pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 q15 -10 30 0 t30 0" stroke="#5dade2" stroke-width="2" fill="none" opacity=".5"/></pattern>
    <radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
    <rect width="800" height="900" fill="#2e86c1"/><rect width="800" height="900" fill="url(#waves)"/>
    <path d="M0 0 H800 V250 Q760 260 720 300 Q690 330 660 300 Q640 270 600 280 Q560 300 520 270 Q500 250 470 252 L330 258 Q300 280 270 300 Q230 330 190 300 Q150 280 120 320 Q80 360 40 330 Q20 320 0 330Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <path d="M330 258 Q340 300 360 340 Q380 380 410 420 Q440 460 470 500 Q500 540 520 580 Q530 610 520 640 Q540 660 560 640 Q575 615 572 590 Q600 580 640 572 Q660 560 648 544 Q620 540 600 520 Q570 490 555 460 Q530 420 505 380 Q485 340 478 300 L470 252Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <path d="M462 676 L548 664 L520 726 Q490 712 462 676Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <path d="M280 380 Q300 370 306 400 Q300 430 286 428 Q274 410 280 380Z M278 450 Q304 440 308 480 Q306 530 286 530 Q268 500 278 450Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <path d="M660 600 Q700 560 760 580 Q800 590 800 600 V760 Q760 740 740 700 Q720 670 700 690 Q680 660 660 600Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <path d="M0 760 Q80 740 160 760 Q240 780 300 760 Q330 740 352 748 Q372 772 400 780 Q500 800 600 790 Q700 780 800 800 V900 H0Z" fill="${land}" stroke="${coast}" stroke-width="4"/>
    <g font-family="Georgia,serif" font-style="italic" fill="#7e5109" opacity=".85">
      <text x="430" y="70" font-size="30" text-anchor="middle" letter-spacing="6">GERMANIA</text>
      <text x="150" y="220" font-size="26" letter-spacing="4">GALLIA</text>
      <text x="500" y="350" font-size="22" letter-spacing="3" transform="rotate(52 500 350)">ITALIA</text>
      <text x="560" y="860" font-size="28" letter-spacing="6">AFRICA</text>
      <text x="700" y="650" font-size="18" letter-spacing="2">GRAECIA</text>
    </g>
    <text x="200" y="620" font-family="Georgia,serif" font-style="italic" font-size="26" fill="#d6eaf8" opacity=".8" letter-spacing="8">MARE NOSTRUM</text>
    <g transform="translate(110,470)"><circle r="40" fill="none" stroke="#f4d03f" stroke-width="3"/><path d="M0 -50 L8 0 L0 50 L-8 0Z" fill="#f4d03f"/><path d="M-50 0 L0 8 L50 0 L0 -8Z" fill="#fdebd0"/><text y="-56" text-anchor="middle" font-size="16" fill="#f4d03f" font-family="Georgia">N</text></g>
    <g class="mship" transform="translate(240,690)"><path d="M0 0 h50 l-8 12 h-34z" fill="#6e2c00"/><path d="M24 0 v-34 l22 22 h-22" fill="#fdfefe" stroke="#4a2c17" stroke-width="2"/></g>
    <rect width="800" height="900" fill="url(#vign)"/>
  </svg>`;
}

function shade(hex, pct){
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(v + (pct / 100) * 255)));
  return "#" + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, "0")).join("");
}
