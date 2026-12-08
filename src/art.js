/* ================================================================
   Grafik: Kämpfer, Pulla, Arenen, Karte (alles als SVG gezeichnet)
   Comic-Stil: dunkle Konturen, Schatten- und Lichtflächen,
   Metall mit Verläufen, Gesichtsausdrücke je nach Kampfsituation
   ================================================================ */

const FIGHTERS = {
  paul:    {skin:"#f1c27d", tunic:"#c0392b", crest:"#e74c3c", helmet:"kid", shield:"scutum", shieldCol:"#b03a2e", weapon:"gladius", hair:"#6b4226", torso:"tunic", hero:true, young:true},
  taurus:  {skin:"#d9a066", tunic:"#7e5109", crest:"#5d4037", helmet:"bull", shield:"scutum", shieldCol:"#6e2c00", weapon:"gladius", beard:"#4e342e", big:true, torso:"bare", manica:true, scar:true},
  hamatus: {skin:"#e0ac69", tunic:"#1f618d", helmet:"none", hair:"#212f3d", shield:"net", weapon:"trident", manica:true, beard:"#212f3d", torso:"bare", galerus:true},
  vesuvia: {skin:"#f0c08a", tunic:"#cb4335", crest:"#f39c12", helmet:"fire", shield:"round", shieldCol:"#e67e22", weapon:"gladius", hair:"#7b241c", female:true, torso:"tunic"},
  hanno:   {skin:"#8d5524", tunic:"#b9770e", crest:"#f4d03f", helmet:"cap", shield:"elephant", shieldCol:"#839192", weapon:"spear", small:true, torso:"tunic"},
  ursus:   {skin:"#e8b98a", tunic:"#4e342e", helmet:"bear", shield:"round", shieldCol:"#6d4c41", weapon:"axe", beard:"#d35400", big:true, torso:"fur"},
  rigidus: {skin:"#e3b98f", tunic:"#922b21", crest:"#c0392b", helmet:"praet", shield:"scutum", shieldCol:"#7b241c", weapon:"spear", cape:"#641e16", torso:"lorica"},
  invictus:{skin:"#c68642", tunic:"#1c1c1c", crest:"#f1c40f", helmet:"mask", shield:"scutum", shieldCol:"#b7950b", weapon:"gladius", swordGold:true, cape:"#4a235a", big:true, torso:"cuirass"},
  rufus:   {skin:"#e0ac69", tunic:"#8e3b26", helmet:"bald", hair:"#c9ced3", shield:"none", weapon:"vitis", beard:"#c9ced3", torso:"tunic", mentor:true, scar:true, harness:true, cape:"#5d4037", big:true},
  palus:   {post:true},
};

const OL = "#1b120c";
let _fid = 0;
const f1 = v => Math.round(v * 10) / 10;

/* Gliedmaße als verjüngte Kapsel von A nach B (Breite wa bei A, wb bei B) */
function seg(ax, ay, bx, by, wa, wb){
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const p = (x, y, w, s) => `${f1(x + nx * w / 2 * s)} ${f1(y + ny * w / 2 * s)}`;
  return `M${p(ax, ay, wa, 1)} L${p(bx, by, wb, 1)} A${wb / 2} ${wb / 2} 0 0 0 ${p(bx, by, wb, -1)} L${p(ax, ay, wa, -1)} A${wa / 2} ${wa / 2} 0 0 0 ${p(ax, ay, wa, 1)}Z`;
}
/* mehrere Kapseln mit gemeinsamer Außenkontur und Glanzlicht */
function limb(parts, fill, shadeSide = 1){
  const d = parts.map(a => seg(...a)).join(" ");
  const hl = parts.map(([ax, ay, bx, by, wa, wb]) => {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * shadeSide, ny = dx / L * shadeSide;
    return seg(ax + nx * wa * .22, ay + ny * wa * .22, bx + nx * wb * .22, by + ny * wb * .22, wa * .36, wb * .36);
  }).join(" ");
  const sh = parts.map(([ax, ay, bx, by, wa, wb]) => {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = dy / L * shadeSide, ny = -dx / L * shadeSide;
    return seg(ax + nx * wa * .2, ay + ny * wa * .2, bx + nx * wb * .2, by + ny * wb * .2, wa * .5, wb * .5);
  }).join(" ");
  return `<path d="${d}" fill="${OL}" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/><path d="${d}" fill="${fill}"/><path d="${sh}" fill="#000" opacity=".16"/><path d="${hl}" fill="#fff" opacity=".22"/>`;
}

function fighterSVG(key, extra = {}){
  const o = Object.assign({}, FIGHTERS[key]);
  Object.keys(extra).forEach(k => { if(extra[k] !== undefined && extra[k] !== null) o[k] = extra[k]; });
  if(o.post) return palusSVG();
  const id = "f" + (++_fid);
  const s = o.big ? 1.08 : o.small ? .92 : 1;
  const skin = o.skin, skinD = shade(skin, -22), skinL = shade(skin, 12);
  const tun = o.tunic, tunD = shade(tun, -28);
  const sc = o.shieldGold ? "#d4ac0d" : (o.shieldCol || "#b03a2e");
  const defs = `<defs>
    <linearGradient id="${id}st" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#c9d1d6"/><stop offset=".7" stop-color="#8a959c"/><stop offset="1" stop-color="#5b646a"/></linearGradient>
    <linearGradient id="${id}gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".35" stop-color="#f4c430"/><stop offset=".75" stop-color="#b8860b"/><stop offset="1" stop-color="#7a5a00"/></linearGradient>
    <linearGradient id="${id}br" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0b0"/><stop offset=".4" stop-color="#cd7f32"/><stop offset="1" stop-color="#6e3b10"/></linearGradient>
    <linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${shade(sc, -30)}"/><stop offset=".45" stop-color="${shade(sc, 14)}"/><stop offset=".6" stop-color="${sc}"/><stop offset="1" stop-color="${shade(sc, -38)}"/></linearGradient>
    <radialGradient id="${id}bo" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".4" stop-color="${o.shieldGold ? "#ffe680" : "#d5dbe0"}"/><stop offset="1" stop-color="${o.shieldGold ? "#8a6500" : "#4d565c"}"/></radialGradient>
    <linearGradient id="${id}bl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${o.swordGold ? "#b8860b" : "#7f8a91"}"/><stop offset=".5" stop-color="${o.swordGold ? "#fff3b0" : "#ffffff"}"/><stop offset="1" stop-color="${o.swordGold ? "#d4a017" : "#aab4ba"}"/></linearGradient>
    <filter id="${id}lit" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceAlpha" stdDeviation="2.4" result="b"/>
      <feDiffuseLighting in="b" surfaceScale="5" diffuseConstant="1.05" lighting-color="#ffffff" result="d"><feDistantLight azimuth="225" elevation="52"/></feDiffuseLighting>
      <feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.16" k2="0" k3="0" k4="0" result="lit"/>
      <feSpecularLighting in="b" surfaceScale="5" specularConstant=".9" specularExponent="22" lighting-color="#fffbe8" result="s"><feDistantLight azimuth="225" elevation="40"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/>
      <feComposite in="lit" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".75" k4="0"/>
    </filter>
  </defs>`;
  const LIT = `filter="url(#${id}lit)"`;
  const ST = `url(#${id}st)`, GD = `url(#${id}gd)`, BR = `url(#${id}br)`, BL = `url(#${id}bl)`;
  const ol = (w = 3) => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"`;

  /* ---------- Umhang (hinten) ---------- */
  let back = "";
  if(o.cape) back += `<path d="M84 106 Q50 170 52 246 Q76 236 96 244 L104 112Z" fill="${o.cape}" ${ol()}/><path d="M70 150 Q62 200 66 240 M84 140 Q80 200 84 242" stroke="${shade(o.cape, -25)}" stroke-width="3" fill="none"/><path d="M84 106 Q60 150 56 200 Q66 150 92 116Z" fill="#fff" opacity=".12"/>`;

  /* ---------- Waffenarm (hinten, schwingt beim Angriff) ---------- */
  let wpn = "";
  if(o.weapon === "gladius") wpn = `<path d="M58 72 L51 22 L58 2 L65 22 Z" fill="${BL}" ${ol(2.5)}/><path d="M58 8 L58 68" stroke="#fff" stroke-width="1.6" opacity=".8"/>
      <path d="M45 70 Q58 64 71 70 L71 76 Q58 72 45 76Z" fill="${o.swordGold ? GD : BR}" ${ol(2.5)}/><rect x="53.5" y="76" width="9" height="16" rx="3" fill="#5d3a1a" ${ol(2)}/><path d="M55 80 h6 M55 84 h6 M55 88 h6" stroke="#8e5a2b" stroke-width="1.5"/><circle cx="58" cy="95" r="5" fill="${GD}" ${ol(2)}/>`;
  if(o.weapon === "trident") wpn = `<rect x="55" y="-6" width="7" height="128" rx="3" fill="#8e5a2b" ${ol(2.5)}/><path d="M57 0 v118" stroke="#c08a52" stroke-width="2"/>
      <path d="M42 -2 Q44 -10 42 -30 L46 -22 L46 4 Q58 12 72 4 L72 -22 L76 -30 Q74 -10 76 -2 Q60 12 42 -2Z" fill="${ST}" ${ol(2.5)}/><path d="M59 6 L59 -36 L54 -26 M59 -36 L64 -26" fill="none" ${ol(5)}/><path d="M59 6 L59 -36" stroke="${ST}" stroke-width="4"/>`;
  if(o.weapon === "spear") wpn = `<rect x="55" y="-16" width="7" height="140" rx="3" fill="#8e5a2b" ${ol(2.5)}/><path d="M57 -10 v128" stroke="#c08a52" stroke-width="2"/>
      <path d="M58.5 -48 L49 -14 L58.5 -6 L68 -14Z" fill="${BL}" ${ol(2.5)}/><path d="M58.5 -44 v34" stroke="#fff" stroke-width="1.5" opacity=".8"/><rect x="53" y="-8" width="11" height="8" rx="2" fill="${BR}" ${ol(2)}/>`;
  if(o.weapon === "axe") wpn = `<rect x="55" y="6" width="8" height="108" rx="3" fill="#6e3b10" ${ol(2.5)}/><path d="M57.5 12 v96" stroke="#a0612b" stroke-width="2"/>
      <path d="M60 12 Q30 -2 24 34 Q40 28 60 40Z" fill="${ST}" ${ol(2.5)}/><path d="M60 14 Q90 2 94 30 Q78 26 60 38Z" fill="${ST}" ${ol(2.5)}/><path d="M30 28 Q36 10 52 12 M88 26 Q84 12 70 12" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`;
  if(o.weapon === "vitis") wpn = `<path d="M56 96 Q54 40 62 -8" stroke="${OL}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M56 96 Q54 40 62 -8" stroke="#8e5a2b" stroke-width="6.5" fill="none" stroke-linecap="round"/>
      ${[10, 34, 58, 80].map(y => `<path d="M${54 + (96 - y) * .02} ${y} l6 -3" stroke="#5d3a1a" stroke-width="2.5" stroke-linecap="round"/>`).join("")}<path d="M58 -4 Q55 40 56 90" stroke="#c08a52" stroke-width="1.8" fill="none"/>`;
  const armW = o.young ? 13 : o.big ? 17 : 15;
  let wArm = limb([[92, 114, 74, 100, armW + 2, armW], [74, 100, 60, 90, armW, armW - 2]], skin, -1);
  if(o.manica) wArm += `<g>${[0, 1, 2, 3].map(i => { const t = i / 4, x = 90 - t * 28, y = 112 - t * 20; return `<path d="${seg(x, y, x - 7, y - 5, armW + 5, armW + 4)}" fill="${ST}" ${ol(2)}/>`; }).join("")}</g>`;
  const fist = `<circle cx="60" cy="90" r="${o.young ? 8 : 10}" fill="${skin}" ${ol()}/><path d="M54 86 q6 -3 12 0 M54 91 q6 -3 12 0" stroke="${skinD}" stroke-width="1.8" fill="none"/>`;
  const weapon = `<g class="warm">${wArm}<g transform="translate(2,0)">${wpn}</g>${fist}</g>`;

  /* ---------- Beine ---------- */
  const legW = o.young ? 16 : o.big ? 21 : 18;
  const legs = limb([[100, 176, 88, 222, legW + 2, legW - 2], [88, 222, 82, 252, legW - 2, legW - 6]], skinD, 1)
    + limb([[124, 176, 138, 222, legW + 2, legW - 2], [138, 222, 148, 252, legW - 2, legW - 6]], skin, 1)
    + `<path d="M130 220 Q140 212 149 219 L155 250 Q146 257 139 253Z" fill="${o.swordGold || o.hero ? GD : ST}" ${ol(2.5)}/><path d="M139 222 L145 250" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M131 226 h16" stroke="${OL}" stroke-width="1.5" opacity=".5"/>`
    + [[82, 252, -1], [148, 252, 1]].map(([x, y]) => `<path d="M${x - 12} 262 Q${x - 12} ${y - 4} ${x + 2} ${y - 3} L${x + 12} ${y + 2} Q${x + 21} ${y + 5} ${x + 20} 262Z" fill="${skin}" ${ol(2.5)}/><path d="M${x - 13} 260 H${x + 21} V265 H${x - 13}Z" fill="#4a2c17" ${ol(2)}/><path d="M${x - 6} ${y - 6} L${x - 2} 260 M${x + 4} ${y - 4} L${x + 8} 260 M${x - 9} ${y - 12} Q${x} ${y - 8} ${x + 8} ${y - 12}" stroke="#4a2c17" stroke-width="3" fill="none" stroke-linecap="round"/>`).join("");

  /* ---------- Rumpf ---------- */
  const torsoD = "M82 110 Q112 94 140 108 Q150 128 146 152 L80 152 Q74 130 82 110Z";
  const skirtD = "M78 150 L148 150 L153 188 Q132 197 112 192 Q92 197 71 188Z";
  let torso = "";
  const shadowR = `<path d="M140 108 Q150 128 146 152 L130 152 Q138 128 128 104Z" fill="#000" opacity=".16"/>`;
  if(o.torso === "tunic"){
    torso = `<path d="${torsoD}" fill="${tun}" ${ol()}/><path d="M100 102 L112 118 L125 102" fill="${skin}" ${ol(2.5)}/>
      ${o.hero ? `<path d="M96 106 L94 150 M128 106 L131 150" stroke="${GD}" stroke-width="5"/>` : ""}
      <path d="M92 116 Q96 132 92 148 M134 118 Q138 134 136 148" stroke="${tunD}" stroke-width="2.5" fill="none"/>${shadowR}
      <path d="M88 114 Q96 106 104 108 Q94 124 92 146 Q86 130 88 114Z" fill="#fff" opacity=".14"/>`;
  } else if(o.torso === "bare" || o.torso === "fur"){
    torso = `<path d="${torsoD}" fill="${skin}" ${ol()}/>
      <path d="M94 120 Q105 133 117 124 M117 124 Q128 134 138 121" stroke="${skinD}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M108 132 v16 M120 132 v16 M101 140 h26" stroke="${skinD}" stroke-width="2.5" fill="none" stroke-linecap="round"/>${shadowR}
      <path d="M90 114 Q98 106 108 108 Q96 120 94 132 Q88 124 90 114Z" fill="#fff" opacity=".22"/>`;
    if(o.torso === "fur") torso += `<path d="M84 108 Q100 98 116 104 L144 150 L128 146 L124 152 L114 140 L110 148 L102 132 L96 140 L90 120Z" fill="#6d4c41" ${ol(2.5)}/><path d="M96 110 l6 10 M108 108 l8 14 M118 118 l8 14 M128 130 l6 10" stroke="#4e342e" stroke-width="2.5"/><circle cx="96" cy="112" r="5" fill="${BR}" ${ol(2)}/>`;
  } else if(o.torso === "lorica"){
    torso = `<path d="${torsoD}" fill="${tun}" ${ol()}/>
      ${[0, 1, 2, 3].map(i => `<path d="M${80 - i * .5} ${116 + i * 9} Q112 ${110 + i * 9} ${146 + i * .5} ${116 + i * 9} L${147 + i * .5} ${125 + i * 9} Q112 ${119 + i * 9} ${79 - i * .5} ${125 + i * 9}Z" fill="${ST}" ${ol(2)}/>`).join("")}
      <path d="M80 112 Q90 92 108 100 L104 118 Q92 112 80 118Z M140 110 Q132 94 116 100 L120 117 Q132 112 144 118Z" fill="${ST}" ${ol(2)}/>${shadowR}
      <circle cx="112" cy="104" r="4" fill="${GD}" ${ol(1.5)}/>`;
  } else if(o.torso === "cuirass"){
    torso = `<path d="${torsoD}" fill="${GD}" ${ol()}/>
      <path d="M94 120 Q105 134 117 125 M117 125 Q128 135 138 121" stroke="#7a5a00" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M108 132 v16 M120 132 v16 M101 140 h26" stroke="#7a5a00" stroke-width="2.5" fill="none"/>
      <path d="M100 116 q6 -6 12 0 q6 -6 12 0 l-12 10z" fill="#7a5a00" opacity=".6"/>${shadowR}
      <path d="M90 112 Q100 104 110 106 Q96 120 94 134 Q88 124 90 112Z" fill="#fff" opacity=".35"/>`;
  }
  if(o.harness) torso += `<path d="M88 106 L140 150" stroke="${OL}" stroke-width="11" stroke-linecap="round"/><path d="M88 106 L140 150" stroke="#6b3f1f" stroke-width="7.5" stroke-linecap="round"/>${[[100, 116], [114, 128], [128, 140]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${GD}"/>`).join("")}
    <path d="M80 104 Q90 96 104 100 L100 116 Q88 112 82 118Z" fill="#6b3f1f" ${ol(2.5)}/>`;
  if(o.galerus) torso += `<path d="M76 96 L96 86 L104 116 L84 124Z" fill="${ST}" ${ol(2.5)}/><path d="M82 100 L96 94" stroke="#fff" stroke-width="2" opacity=".7"/>`;
  const skirt = `<path d="${skirtD}" fill="${o.torso === "cuirass" ? "#1c1c1c" : o.torso === "bare" || o.torso === "fur" ? tun : tun}" ${ol()}/>
    <path d="M90 162 L86 190 M104 164 L102 194 M120 164 L121 194 M135 162 L139 191" stroke="${o.torso === "cuirass" ? "#444" : tunD}" stroke-width="2.5" fill="none"/>
    ${o.torso === "cuirass" || o.torso === "lorica" ? [0, 1, 2, 3, 4, 5].map(i => `<path d="M${80 + i * 12} 160 h10 v${26 + (i % 2) * 3} h-10z" fill="${o.torso === "cuirass" ? GD : BR}" ${ol(1.5)}/>`).join("") : ""}
    <path d="M72 186 Q92 195 112 190 Q132 195 153 186" stroke="${o.hero ? "#f4c430" : shade(tun, 25)}" stroke-width="3" fill="none"/>`;
  const belt = `<path d="M77 147 L149 147 L150 162 L76 162Z" fill="#6b3f1f" ${ol(2.5)}/>${[86, 96, 128, 138].map(x => `<circle cx="${x}" cy="154.5" r="2.6" fill="${GD}"/>`).join("")}
    <rect x="103" y="145" width="20" height="19" rx="4" fill="${GD}" ${ol(2)}/><rect x="108" y="150" width="10" height="9" rx="2" fill="none" stroke="#7a5a00" stroke-width="2"/>`;

  /* ---------- Schild (vorderer Arm) ---------- */
  const frontArm = limb([[132, 114, 148, 136, armW + 2, armW], [148, 136, 150, 150, armW, armW - 2]], skin, 1) + (o.shield === "none" ? `<circle cx="150" cy="152" r="9" fill="${skin}" ${ol()}/>` : "");
  let shield = "";
  if(o.shield === "scutum"){
    const em = o.shieldGold ? "#fff3b0" : key === "invictus" ? "#4a235a" : "#f4c430";
    shield = `<g class="shield"><path d="M126 102 Q156 94 182 102 L182 210 Q156 218 126 210Z" fill="url(#${id}sh)" ${ol(3.5)}/>
      <path d="M131 108 Q156 101 177 108 L177 204 Q156 211 131 204Z" fill="none" stroke="${o.shieldGold ? "#fff3b0" : "#e9c46a"}" stroke-width="3"/>
      <g stroke="${em}" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round">
        <path d="M144 144 l-4 -8 l5 0 l-4 -12 M164 144 l4 -8 l-5 0 l4 -12 M144 170 l-4 8 l5 0 l-4 12 M164 170 l4 8 l-5 0 l4 12"/>
        <path d="M139 156 Q134 146 136 136 M169 156 Q174 146 172 136 M139 158 Q134 168 136 178 M169 158 Q174 168 172 178"/></g>
      <circle cx="154" cy="157" r="13" fill="url(#${id}bo)" ${ol(2.5)}/><circle cx="150" cy="152" r="3.5" fill="#fff" opacity=".85"/>
      <path d="M132 112 Q140 108 150 106 L150 206 Q140 206 132 202Z" fill="#fff" opacity=".1"/></g>`;
  }
  if(o.shield === "round") shield = `<g class="shield"><circle cx="152" cy="150" r="36" fill="url(#${id}sh)" ${ol(3.5)}/><circle cx="152" cy="150" r="31" fill="none" stroke="${GD}" stroke-width="4"/>
      <circle cx="152" cy="150" r="22" fill="none" stroke="#f4d03f" stroke-width="2.5" stroke-dasharray="5 5"/>
      ${o.helmet === "bear" ? `<path d="M138 140 l28 20 M166 140 l-28 20" stroke="#3e2723" stroke-width="4"/>` : `<path d="M152 122 q8 14 0 28 q-8 14 0 28" stroke="#ffe066" stroke-width="3" fill="none"/>`}
      <circle cx="152" cy="150" r="10" fill="url(#${id}bo)" ${ol(2.5)}/><circle cx="149" cy="147" r="3" fill="#fff" opacity=".8"/>
      <path d="M124 136 Q132 118 150 116" stroke="#fff" stroke-width="4" fill="none" opacity=".3" stroke-linecap="round"/></g>`;
  if(o.shield === "elephant") shield = `<g class="shield"><ellipse cx="152" cy="152" rx="32" ry="42" fill="#a04000" ${ol(3.5)}/><ellipse cx="152" cy="152" rx="27" ry="37" fill="none" stroke="${GD}" stroke-width="3.5"/>
      <g transform="translate(128,128)"><ellipse cx="26" cy="28" rx="19" ry="14" fill="#aab7b8" ${ol(2)}/><circle cx="12" cy="20" r="11" fill="#aab7b8" ${ol(2)}/><path d="M16 14 q8 -2 8 8 q-6 4 -8 -2z" fill="#95a5a6" stroke="${OL}" stroke-width="1.5"/>
      <path d="M4 24 q-8 14 2 22" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M4 24 q-8 14 2 22" stroke="#aab7b8" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M6 28 l-6 6" stroke="#fdfefe" stroke-width="3" stroke-linecap="round"/><circle cx="10" cy="17" r="2" fill="${OL}"/>
      <rect x="14" y="36" width="7" height="12" fill="#aab7b8" ${ol(1.5)}/><rect x="31" y="36" width="7" height="12" fill="#aab7b8" ${ol(1.5)}/></g>
      <path d="M128 130 Q136 114 150 112" stroke="#fff" stroke-width="4" fill="none" opacity=".3" stroke-linecap="round"/></g>`;
  if(o.shield === "net") shield = `<g class="shield"><path d="M126 108 Q178 116 172 202 Q152 218 126 204Z" fill="rgba(240,230,200,.22)" stroke="#e5d8b0" stroke-width="2.5"/>
      <g stroke="#e5d8b0" stroke-width="2"><path d="M132 118 L166 198 M144 113 L172 172 M127 140 L158 210 M128 170 L144 208 M140 114 L132 202 M154 118 L150 210 M166 132 L162 204"/></g>
      ${[[130, 206], [148, 212], [166, 204]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="${ST}" ${ol(1.5)}/>`).join("")}</g>`;

  /* ---------- Kopf ---------- */
  const hx = 112, hy = 72;
  const neck = `<path d="M102 92 L102 108 Q112 114 122 108 L122 92Z" fill="${skinD}" ${ol(2.5)}/>`;
  const headD = `M84 70 Q84 40 114 40 Q142 42 142 68 Q143 86 136 94 Q126 104 112 103 Q96 101 89 91 Q84 82 84 70Z`;
  const ear = `<ellipse cx="94" cy="76" rx="6" ry="8.5" fill="${skin}" ${ol(2.5)}/><path d="M93 72 q3 4 0 8" stroke="${skinD}" stroke-width="2" fill="none"/>`;
  const faceBase = `<path d="${headD}" fill="${skin}" ${ol()}/><path d="M86 72 Q86 88 98 99 Q92 82 94 64Z" fill="#000" opacity=".12"/>
    <path d="M140 66 Q149 74 141 80" fill="${skin}" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>${ear}
    <ellipse cx="118" cy="84" rx="6" ry="4" fill="#e8765c" opacity="${o.female || o.young ? .4 : .2}"/>`;
  const angry = !o.hero && !o.mentor;
  const eyesN = `
    <ellipse cx="121" cy="70" rx="${o.young ? 6 : 5.5}" ry="${o.young ? 7.5 : 6.5}" fill="#fff" ${ol(2)}/><ellipse cx="136" cy="69" rx="4" ry="6" fill="#fff" ${ol(2)}/>
    <circle cx="123" cy="71" r="3.4" fill="${o.hero ? "#5b3a1a" : "#2b1a0f"}"/><circle cx="137.5" cy="70" r="2.8" fill="#2b1a0f"/>
    <circle cx="124.2" cy="69.6" r="1.2" fill="#fff"/><circle cx="138.4" cy="68.8" r="1" fill="#fff"/>
    ${o.mentor ? `<path d="M112 60 Q120 53 130 60 M133 60 Q139 55 145 59" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M112 60 Q120 53 130 60 M133 60 Q139 55 145 59" stroke="${o.hair}" stroke-width="5" fill="none" stroke-linecap="round"/>`
      : angry ? `<path d="M113 59 L129 65 M133 65 L143 60" stroke="${OL}" stroke-width="4.5" stroke-linecap="round"/>` : `<path d="M114 60 Q121 56 129 61 M133 61 Q138 58 142 60" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
    ${o.female ? `<path d="M115 64 l-3 -3 M117 63 l-2 -4" stroke="${OL}" stroke-width="2" stroke-linecap="round"/>` : ""}`;
  const mouthN = o.hero || o.mentor ? `<path d="M122 88 Q131 93 139 86" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M137 84 l3 3" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`
    : `<path d="M121 85 Q131 82 141 85 Q139 94 131 94 Q123 94 121 85Z" fill="#5a1010" ${ol(2.5)}/><path d="M123 86 L139 86 L138 89 L124 89Z" fill="#fff"/><path d="M127 86 v3 M131 86 v3 M135 86 v3" stroke="#bbb" stroke-width="1"/>`;
  const exN = `<g class="ex-n">${eyesN}${mouthN}</g>`;
  const exHurt = `<g class="ex-hurt"><path d="M115 66 L125 71 L115 75 M142 64 L134 69 L142 74" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M114 58 L128 62 M133 62 L143 57" stroke="${OL}" stroke-width="4" stroke-linecap="round"/><ellipse cx="131" cy="89" rx="7" ry="6" fill="#5a1010" ${ol(2.5)}/>
    <path d="M100 52 q-4 6 0 10 q4 -4 0 -10z" fill="#7fd3ff" stroke="#1b6fa8" stroke-width="1.5"/></g>`;
  const exWin = `<g class="ex-win"><path d="M115 71 Q121 63 127 71 M132 70 Q137 63 142 70" stroke="${OL}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <path d="M114 58 Q121 54 129 58 M133 58 Q138 55 142 58" stroke="${OL}" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M119 83 Q131 81 142 83 Q140 97 130 97 Q121 97 119 83Z" fill="#5a1010" ${ol(2.5)}/><path d="M121 84 Q131 82 141 84 L140 87 L122 87Z" fill="#fff"/><ellipse cx="130" cy="93" rx="5" ry="3" fill="#e57373"/></g>`;
  const exKo = `<g class="ex-ko"><path d="M116 65 l10 10 M126 65 l-10 10 M132 64 l9 10 M141 64 l-9 10" stroke="${OL}" stroke-width="3.5" stroke-linecap="round"/>
    <path d="M121 89 q4 -4 8 0 q4 4 8 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
  const scar = o.scar ? `<path d="M126 74 L134 86 M127 79 l4 -2 M130 83 l4 -2" stroke="#a04040" stroke-width="2" stroke-linecap="round"/>` : "";
  const beard = o.mentor ? `<path d="M88 80 Q86 112 112 122 Q140 118 146 88 Q140 96 132 94 Q122 92 114 96 Q102 96 96 88 Q92 86 88 80Z" fill="${o.beard}" ${ol(2.5)}/><path d="M100 102 q6 8 12 10 M118 104 q2 8 -2 14 M130 100 q2 6 0 12" stroke="#8f969b" stroke-width="2" fill="none"/>` : o.beard ? `<path d="M88 84 Q92 104 112 108 Q134 108 141 88 Q136 96 130 96 Q124 92 114 96 Q102 98 96 90 Q92 92 88 84Z" fill="${o.beard}" ${ol(2.5)}/><path d="M104 100 q4 4 8 4 M118 102 q6 -1 10 -5" stroke="${shade(o.beard, -25)}" stroke-width="2" fill="none"/>` : "";
  const crest = o.crest || "#e74c3c", crD = shade(crest, -30);
  const crestArc = (h = 40) => {
    const t = 40 - h, m = 44 - h * .45;
    return `<path d="M86 48 Q84 ${t + 4} 116 ${t} Q150 ${t + 2} 152 44 Q140 ${m + 4} 118 ${m} Q96 ${m + 2} 86 48Z" fill="${crest}" ${ol(2.5)}/>
    ${[0.25, 0.5, 0.75].map(k => `<path d="M${f1(88 + k * 4)} ${f1(46 - k * 2)} Q${f1(90 + k * 2)} ${f1(t + 6 + (m - t) * k)} ${f1(116)} ${f1(t + 3 + (m - t) * k)} Q${f1(146 - k * 4)} ${f1(t + 6 + (m - t) * k)} ${f1(148 - k * 4)} ${f1(44 - k * 2)}" stroke="${crD}" stroke-width="2" fill="none"/>`).join("")}
    <path d="M92 40 Q94 ${t + 10} 114 ${t + 6}" stroke="#fff" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round"/>`;
  };
  const bowl = (fill, cheek = true) => `<path d="M82 76 Q76 34 114 32 Q150 34 148 62 Q132 56 114 57 Q101 58 99 68 L100 92 Q90 96 84 90Z" fill="${fill}" ${ol()}/>
    <path d="M84 60 Q114 48 150 62 L150 67 Q114 54 84 66Z" fill="${fill}" ${ol(2.5)}/>
    ${cheek ? `<path d="M86 66 L99 66 L100 92 Q92 96 86 90Z" fill="${fill}" ${ol(2.5)}/><circle cx="93" cy="74" r="2" fill="${OL}"/><circle cx="93" cy="84" r="2" fill="${OL}"/>` : ""}
    <path d="M92 52 Q98 38 116 37" stroke="#fff" stroke-width="3.5" fill="none" opacity=".75" stroke-linecap="round"/>
    ${[96, 108, 120, 132, 142].map(x => `<circle cx="${x}" cy="${x < 112 ? 62 - (x - 96) * .25 : 58 + (x - 112) * .15}" r="1.6" fill="#fff" opacity=".8"/>`).join("")}`;
  let helm = "", hairBack = "";
  switch(o.helmet){
    case "kid":
      helm = crestArc(48) + bowl(ST);
      hairBack = `<path d="M98 88 q-6 6 -2 12 q4 -4 8 -6z" fill="${o.hair}" ${ol(2)}/>`;
      break;
    case "bull":
      helm = `<path d="M90 46 Q58 44 50 6 Q66 28 92 36Z" fill="#fdf2e0" ${ol(2.5)}/><path d="M134 40 Q164 30 166 -4 Q174 26 140 50Z" fill="#fdf2e0" ${ol(2.5)}/>
        <path d="M58 20 Q66 34 86 40 M162 6 Q160 26 142 40" stroke="#c9b79c" stroke-width="2.5" fill="none"/>` + bowl("#7b7d7d") +
        `<path d="M108 34 Q114 26 120 34 L118 56 L110 56Z" fill="${BR}" ${ol(2)}/><circle cx="134" cy="92" r="5" fill="none" stroke="${OL}" stroke-width="5"/><circle cx="134" cy="92" r="5" fill="none" stroke="#f4d03f" stroke-width="2.5"/>`;
      break;
    case "fire":
      hairBack = `<path d="M86 66 Q66 96 74 132 Q80 138 86 130 Q78 104 94 80Z" fill="${o.hair}" ${ol(2.5)}/><path d="M80 90 Q76 108 80 124" stroke="${shade(o.hair, 20)}" stroke-width="2.5" fill="none"/>`;
      helm = `<path class="flame" d="M88 40 Q80 4 100 -16 Q100 6 110 8 Q104 -22 128 -40 Q122 -8 136 4 Q140 -12 150 -16 Q156 14 146 42Z" fill="${crest}" ${ol(2.5)}/>
        <path class="flame" d="M100 34 Q98 12 110 2 Q112 18 120 20 Q122 2 132 -6 Q134 18 140 36Z" fill="#ffe066"/>` + bowl(GD, false) +
        `<path d="M100 64 Q102 58 112 58" stroke="${o.hair}" stroke-width="6" stroke-linecap="round"/>`;
      break;
    case "cap":
      helm = `<path d="M84 64 Q82 22 114 14 Q146 22 146 62 Q114 52 84 64Z" fill="${BR}" ${ol()}/><path d="M84 60 Q114 50 148 60 L148 66 Q114 56 84 66Z" fill="${GD}" ${ol(2.5)}/>
        <path d="M112 14 Q114 0 118 -4" stroke="${OL}" stroke-width="6" stroke-linecap="round"/><circle cx="118" cy="-6" r="7" fill="${crest}" ${ol(2.5)}/><path d="M94 46 Q100 26 114 22" stroke="#fff" stroke-width="3" fill="none" opacity=".6" stroke-linecap="round"/>
        <path d="M96 36 Q114 28 134 36" stroke="#7a3d10" stroke-width="2" fill="none"/>`;
      break;
    case "bear":
      helm = `<path d="M78 100 Q66 54 84 30 Q110 10 140 26 Q156 38 154 62 L136 58 Q122 50 108 54 Q98 58 98 70 Q90 90 98 112 Z" fill="#6d4c41" ${ol()}/>
        <circle cx="88" cy="28" r="11" fill="#6d4c41" ${ol(2.5)}/><circle cx="88" cy="28" r="5" fill="#3e2723"/><circle cx="132" cy="20" r="11" fill="#6d4c41" ${ol(2.5)}/><circle cx="132" cy="20" r="5" fill="#3e2723"/>
        <path d="M128 44 Q150 36 162 50 Q160 62 146 62 Q134 60 128 44Z" fill="#8d6e63" ${ol(2.5)}/><ellipse cx="159" cy="49" rx="5" ry="4" fill="${OL}"/><circle cx="130" cy="38" r="3" fill="${OL}"/>
        <path d="M134 60 l3 6 l3 -6 l3 6 l3 -6 l3 5" stroke="#fdfefe" stroke-width="2.5" fill="none" stroke-linejoin="round"/>
        <path d="M86 50 l6 4 M96 40 l6 4 M110 32 l6 4" stroke="#4e342e" stroke-width="2.5"/>`;
      break;
    case "praet":
      helm = `<path d="M76 30 Q74 -16 116 -14 Q156 -10 156 30 Q142 6 116 6 Q92 6 76 30Z" fill="${crest}" ${ol(2.5)}/>
        ${[86, 98, 110, 122, 134, 146].map(x => `<path d="M${x} ${x < 116 ? 22 - (x - 86) * .3 : 12 + (x - 116) * .4} Q${x + 2} ${-6 + Math.abs(x - 116) * .3} ${x + 4} ${-8 + Math.abs(x - 116) * .3}" stroke="${crD}" stroke-width="2" fill="none"/>`).join("")}
        <rect x="108" y="18" width="12" height="18" fill="${GD}" ${ol(2)}/>` + bowl(ST) + `<path d="M84 60 Q114 48 150 62" stroke="${GD}" stroke-width="3" fill="none"/><path d="M84 46 Q90 40 98 42" stroke="${GD}" stroke-width="3" fill="none"/>`;
      break;
    case "mask":
      helm = crestArc(66) + `<path d="M82 78 Q78 32 114 30 Q150 32 148 74 Q148 100 130 106 Q112 110 98 104 Q84 96 82 78Z" fill="${GD}" ${ol()}/>
        <path d="M106 62 Q124 56 146 62 L146 72 Q124 68 106 74Z" fill="${OL}"/><circle class="glow" cx="124" cy="67" r="3.4" fill="#ff3b30"/><circle class="glow" cx="139" cy="66" r="2.8" fill="#ff3b30"/>
        <path d="M110 80 Q126 76 144 80" stroke="#7a5a00" stroke-width="3" fill="none"/>
        ${[112, 118, 124, 130, 136, 142].map(x => `<circle cx="${x}" cy="${88 + Math.abs(x - 127) * .2}" r="1.8" fill="${OL}"/>`).join("")}
        ${[118, 130, 142].map(x => `<circle cx="${x}" cy="${96}" r="1.8" fill="${OL}"/>`).join("")}
        <path d="M92 48 Q100 36 116 35" stroke="#fff" stroke-width="3.5" fill="none" opacity=".8" stroke-linecap="round"/>
        <path d="M94 66 Q92 84 100 98" stroke="#7a5a00" stroke-width="2.5" fill="none"/>`;
      break;
    case "bald":
      helm = `<ellipse cx="104" cy="50" rx="10" ry="5" fill="#fff" opacity=".35" transform="rotate(-25 104 50)"/>
        <path d="M86 84 Q78 62 88 52 Q90 66 96 72Z" fill="${o.hair}" ${ol(2)}/><path d="M86 66 Q88 58 92 56" stroke="#8f969b" stroke-width="1.5" fill="none"/>`;
      break;
    case "none":
      helm = `<path d="M84 74 Q78 32 116 34 Q146 36 144 60 Q136 50 126 52 Q128 44 118 46 Q114 52 104 50 Q100 58 96 56 Q96 66 92 76Z" fill="${o.hair}" ${ol(2.5)}/>
        <path d="M86 56 Q114 46 146 54" stroke="#c0392b" stroke-width="5" fill="none"/><path d="M86 56 Q80 66 74 70 M86 58 Q82 70 80 76" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>
        <path d="M100 40 Q110 36 124 38" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/>`;
      break;
  }
  const stache = o.mentor ? `<path d="M116 86 Q126 78 133 84 Q140 78 148 86 Q142 92 133 89 Q124 93 116 86Z" fill="#e5e8e8" ${ol(2.2)}/><path d="M124 96 Q132 100 140 95" stroke="#5a1010" stroke-width="3" fill="none" stroke-linecap="round"/>` : "";
  const faceAll = `${faceBase}${scar}${exN}${exHurt}${exWin}${exKo}${beard}${stache}`;
  const head = o.helmet === "mask" ? `${helm}<g class="ex-hurt"><path d="M110 64 L146 70" stroke="#fff" stroke-width="3"/></g>` : `${hairBack}${faceAll}${helm}`;
  const pullaOn = extra.pullaOnHelm ? `<g transform="translate(${hx - 20},${hy - 100 + (o.helmet === "kid" ? -6 : 0)}) scale(.32)">${pullaInner({helm:extra.pullaHelm})}</g>` : "";
  const trail = `<path class="trail" d="M10 38 A113 113 0 0 1 205 123" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" opacity="0"/>`;
  return `<svg viewBox="-10 -40 240 320" class="fsvg" aria-hidden="true">${defs}<g transform="translate(${110 - 110 * s},${270 - 270 * s}) scale(${s})">
    <ellipse cx="114" cy="264" rx="70" ry="11" fill="rgba(0,0,0,.35)"/>
    <g ${LIT}>${back}</g>${weapon.replace('<g class="warm">', `<g class="warm" ${LIT}>`)}<g ${LIT}>${legs}</g><g ${LIT}>${skirt}${torso}${belt}</g>${neck}<g ${LIT}>${frontArm}</g><g ${LIT}>${shield}</g><g class="head"><g ${LIT}>${head}</g>${pullaOn}</g>${trail}</g></svg>`;
}

function palusSVG(){
  return `<svg viewBox="-10 -40 240 320" class="fsvg" aria-hidden="true">
    <ellipse cx="112" cy="264" rx="54" ry="10" fill="rgba(0,0,0,.35)"/>
    <path d="M70 250 l22 14 M154 250 l-22 14" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M70 250 l22 14 M154 250 l-22 14" stroke="#6b3f1f" stroke-width="7" stroke-linecap="round"/>
    <rect x="92" y="40" width="40" height="224" rx="8" fill="#a0522d" stroke="${OL}" stroke-width="3.5"/>
    <path d="M100 60 v190 M112 50 v200 M124 64 v180" stroke="#7e4a26" stroke-width="2"/><path d="M96 46 v206" stroke="#fff" stroke-width="3" opacity=".2"/>
    <path d="M86 118 h52 v14 h-52z" fill="#5d3a1a" stroke="${OL}" stroke-width="2.5"/><path d="M70 124 L86 126 M138 126 L156 122" stroke="${OL}" stroke-width="8" stroke-linecap="round"/><path d="M70 124 L86 126 M138 126 L156 122" stroke="#c9a66b" stroke-width="4" stroke-linecap="round"/>
    <circle cx="112" cy="40" r="24" fill="#d9a066" stroke="${OL}" stroke-width="3.5"/><path d="M92 30 Q100 20 114 18" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>
    <g class="ex-n"><circle cx="104" cy="38" r="3.4" fill="${OL}"/><circle cx="121" cy="38" r="3.4" fill="${OL}"/><path d="M103 50 q9 6 18 0" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g class="ex-hurt"><path d="M100 34 l8 4 l-8 4 M125 34 l-8 4 l8 4" stroke="${OL}" stroke-width="3" fill="none"/><ellipse cx="112" cy="51" rx="5" ry="4" fill="${OL}"/></g>
    <g class="ex-win"></g><g class="ex-ko"><path d="M100 34 l8 8 M108 34 l-8 8 M117 34 l8 8 M125 34 l-8 8" stroke="${OL}" stroke-width="3"/></g></svg>`;
}

function pullaInner(o = {}){
  return `<path d="M22 72 Q2 52 10 26 Q20 40 28 44 Q22 30 26 18 Q36 38 40 52Z" fill="#fdf2d0" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
    <path d="M14 34 Q20 46 28 52 M26 24 Q30 40 36 52" stroke="#e0c890" stroke-width="2" fill="none"/>
    <ellipse cx="60" cy="76" rx="42" ry="34" fill="#fdf2d0" stroke="${OL}" stroke-width="3"/>
    <path d="M24 84 Q40 108 70 108 Q96 104 100 82 Q92 98 66 100 Q40 100 24 84Z" fill="#e8cf95" opacity=".8"/>
    <path d="M36 70 Q56 60 76 72 Q72 92 52 94 Q38 88 36 70Z" fill="#f6e2ad" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M44 76 Q56 72 68 78 M46 84 Q56 80 64 86" stroke="#d4b26a" stroke-width="2" fill="none"/>
    <circle cx="84" cy="42" r="23" fill="#fdf2d0" stroke="${OL}" stroke-width="3"/>
    <path d="M70 52 Q72 64 84 66" stroke="#fdf2d0" stroke-width="8"/>
    <path d="M68 24 Q66 8 76 10 Q78 0 86 4 Q92 -4 98 6 Q104 8 100 20 Q86 14 68 24Z" fill="#e74c3c" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M102 38 L120 44 L102 51Z" fill="#f5a623" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M103 45 h14" stroke="#c77c0e" stroke-width="1.5"/>
    <path d="M74 64 L38 104" stroke="${OL}" stroke-width="7.5" stroke-linecap="round"/><path d="M74 64 L38 104" stroke="#7a4a22" stroke-width="4.5" stroke-linecap="round"/>${[[62, 77], [52, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#f4c430"/>`).join("")}
    <path d="M66 60 Q50 72 42 94 Q48 98 54 96 Q58 78 72 68Z" fill="#c0392b" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M58 74 Q50 84 47 94" stroke="#922b21" stroke-width="1.6" fill="none"/>
    <path d="M62 58 Q84 72 106 58 Q108 64 104 68 Q84 80 64 66Z" fill="#e74c3c" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/><path d="M68 64 Q84 72 100 64" stroke="#ff8a80" stroke-width="2" fill="none" opacity=".7"/>
    <circle cx="70" cy="66" r="5.5" fill="#f4c430" stroke="${OL}" stroke-width="2"/><circle cx="68.5" cy="64.5" r="1.8" fill="#fff6c2"/>
    <path d="M98 54 Q104 64 98 70 Q90 66 94 56Z" fill="#e74c3c" stroke="${OL}" stroke-width="2"/>
    <ellipse cx="90" cy="37" rx="5" ry="6" fill="${OL}"/><circle cx="91.8" cy="34.8" r="2" fill="#fff"/>
    <ellipse cx="94" cy="50" rx="5" ry="3" fill="#ff8a80" opacity=".6"/>
    <path d="M70 26 Q78 20 88 22" stroke="#fff" stroke-width="3" fill="none" opacity=".7" stroke-linecap="round"/>
    <path d="M48 108 v12 M72 108 v12" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M48 108 v12 M72 108 v12" stroke="#f5a623" stroke-width="4" stroke-linecap="round"/>
    <path d="M40 122 h16 M64 122 h16" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M40 122 h16 M64 122 h16" stroke="#f5a623" stroke-width="4" stroke-linecap="round"/>
    ${o.helm === "none" ? "" : (() => { const g = o.helm === true, m1 = g ? "#fff3b0" : "#f0c98a", m2 = g ? "#f4c430" : "#c48a3a", m3 = g ? "#a67c00" : "#7a4f1d";
      return `<defs><linearGradient id="phg${g ? "g" : "b"}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${m1}"/><stop offset=".45" stop-color="${m2}"/><stop offset="1" stop-color="${m3}"/></linearGradient></defs>
      <path d="M70 12 Q84 -22 104 6 Q100 -6 92 -10 Q82 -8 70 12Z" fill="#e74c3c" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M74 8 Q84 -12 98 0" stroke="#a93226" stroke-width="1.6" fill="none"/>
      <path d="M62 34 Q60 6 86 3 Q110 5 108 30 Q86 22 62 34Z" fill="url(#phg${g ? "g" : "b"})" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M62 30 Q86 20 108 27" stroke="${m3}" stroke-width="2" fill="none"/>
      <path d="M64 32 Q62 46 70 56 L77 52 Q72 42 74 31Z" fill="url(#phg${g ? "g" : "b"})" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M70 20 Q76 10 88 8" stroke="#fff" stroke-width="2.6" fill="none" opacity=".75" stroke-linecap="round"/><circle cx="86" cy="18" r="2.2" fill="${m1}" stroke="${OL}" stroke-width="1"/>`; })()}`;
}
function pullaSVG(o = {}){ return `<svg viewBox="0 -24 130 154" class="pulla" aria-hidden="true">${pullaInner(o)}</svg>`; }

/* Porträts der Nebenfiguren im Comic-Stil */
function portraitBG(c1, c2){ return `<circle cx="60" cy="60" r="60" fill="${c1}"/><circle cx="60" cy="48" r="46" fill="${c2}" opacity=".7"/>`; }
const PORTRAITS = {
  rufus(){
    const sk = "#e0ac69", skD = shade(sk, -20), gr = "#c9ced3", grD = "#8f969b";
    return `${portraitBG("#e7c48f", "#f6deb0")}
      <path d="M86 122 L106 30" stroke="${OL}" stroke-width="9" stroke-linecap="round"/><path d="M86 122 L106 30" stroke="#8e5a2b" stroke-width="5.5" stroke-linecap="round"/>
      <path d="M100 56 l5 2 M97 72 l5 2 M93 90 l5 2" stroke="#5d3a1a" stroke-width="2"/>
      <path d="M8 122 Q12 92 40 85 L80 85 Q108 92 112 122Z" fill="#8e3b26" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M14 104 Q22 86 42 84 L48 96 Q30 98 22 112Z" fill="#6b3f1f" stroke="${OL}" stroke-width="2.5"/><path d="M20 98 q8 -6 16 -8" stroke="#a0612b" stroke-width="2" fill="none"/>
      <path d="M36 88 L84 122" stroke="${OL}" stroke-width="12" stroke-linecap="round"/><path d="M36 88 L84 122" stroke="#6b3f1f" stroke-width="8" stroke-linecap="round"/>
      ${[[46, 95], [58, 103.5], [70, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#f4c430" stroke="${OL}" stroke-width="1"/>`).join("")}
      <path d="M49 74 L49 90 Q60 96 71 90 L71 74Z" fill="${skD}" stroke="${OL}" stroke-width="2.5"/>
      <ellipse cx="33" cy="58" rx="6" ry="9" fill="${sk}" stroke="${OL}" stroke-width="2.5"/><ellipse cx="87" cy="58" rx="6" ry="9" fill="${sk}" stroke="${OL}" stroke-width="2.5"/>
      <path d="M33 56 Q60 -2 87 56 Q88 82 76 92 Q60 102 44 92 Q32 82 33 56Z" fill="${sk}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M36 60 Q36 80 46 90 Q40 74 42 58Z" fill="#000" opacity=".12"/>
      <ellipse cx="50" cy="28" rx="8" ry="4" fill="#fff" opacity=".35" transform="rotate(-25 50 28)"/>
      <path d="M33 62 Q28 44 38 36 Q36 50 40 58Z M87 62 Q92 44 82 36 Q84 50 80 58Z" fill="${gr}" stroke="${OL}" stroke-width="2"/>
      <path d="M38 40 Q46 40 54 44" stroke="${OL}" stroke-width="2" fill="none" opacity=".3"/>
      <path d="M39 46 Q47 41 55 46" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M39 46 Q47 41 55 46" stroke="${gr}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M65 47 Q73 40 81 44" stroke="${OL}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M65 47 Q73 40 81 44" stroke="${gr}" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="54" rx="5" ry="5.5" fill="#fff" stroke="${OL}" stroke-width="2"/><circle cx="48" cy="55" r="2.8" fill="#3b6e8f"/><circle cx="48" cy="55" r="1.4" fill="${OL}"/><circle cx="49.2" cy="53.6" r="1" fill="#fff"/>
      <path d="M67 55 Q73 52 79 55" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M72 38 L77 62" stroke="#b5654a" stroke-width="2.5"/><path d="M71 44 l5 -1 M73 51 l5 -1 M74 58 l5 -1" stroke="#b5654a" stroke-width="1.6"/>
      <path d="M58 52 Q53 66 56 70 Q61 73 66 69 Q64 62 62 52" fill="${sk}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M57 60 l5 -2" stroke="${OL}" stroke-width="1.4" opacity=".6"/>
      <path d="M38 66 Q36 98 60 104 Q84 98 82 66 Q78 78 70 76 Q60 80 50 76 Q42 78 38 66Z" fill="${gr}" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M46 92 q6 6 14 6 M60 98 q8 0 14 -6 M50 84 v8 M70 84 v8" stroke="${grD}" stroke-width="2" fill="none"/>
      <path d="M42 72 Q52 66 60 72 Q68 66 78 72 Q74 80 66 78 Q60 76 54 78 Q46 80 42 72Z" fill="#e5e8e8" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M52 83 Q60 88 68 83" stroke="#5a1010" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M38 52 l-3 -2 M82 52 l3 -2" stroke="${OL}" stroke-width="1.5" opacity=".5"/>`;
  },
  titus(){
    const sk = "#e8b98a";
    const leaves = [...Array(10)].map((_, i) => { const a = Math.PI * (1.02 + i * .107), x = 60 + Math.cos(a) * 31, y = 50 + Math.sin(a) * 31; return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="7" ry="3.6" transform="rotate(${f1(a * 180 / Math.PI + 60)} ${f1(x)} ${f1(y)})" fill="${i % 2 ? "#27ae60" : "#2ecc71"}" stroke="${OL}" stroke-width="1.5"/>`; }).join("");
    return `${portraitBG("#c39bd3", "#ead6f2")}
      <path d="M8 122 Q12 92 40 85 L80 85 Q108 92 112 122Z" fill="#6c3483" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M28 88 Q60 118 98 96 L104 108 Q62 128 22 96Z" fill="#f5eef8" stroke="${OL}" stroke-width="2.5"/><path d="M26 92 Q60 120 100 100" stroke="#f4c430" stroke-width="3" fill="none"/>
      <circle cx="78" cy="94" r="5" fill="url(#ptgd)" stroke="${OL}" stroke-width="2"/>
      <path d="M49 74 L49 90 Q60 96 71 90 L71 74Z" fill="${shade(sk, -18)}" stroke="${OL}" stroke-width="2.5"/>
      <ellipse cx="33" cy="58" rx="6" ry="9" fill="${sk}" stroke="${OL}" stroke-width="2.5"/><ellipse cx="87" cy="58" rx="6" ry="9" fill="${sk}" stroke="${OL}" stroke-width="2.5"/>
      <path d="M33 54 Q34 20 60 20 Q86 20 87 54 Q89 80 78 92 Q60 104 42 92 Q31 80 33 54Z" fill="${sk}" stroke="${OL}" stroke-width="3"/>
      <path d="M36 60 Q36 82 48 92 Q40 76 42 58Z" fill="#000" opacity=".1"/>
      <path d="M34 48 Q32 22 60 20 Q88 22 86 48 Q80 36 72 38 Q66 32 60 36 Q54 32 48 38 Q40 36 34 48Z" fill="#4a2c17" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      ${[40, 48, 56, 64, 72, 80].map((x, i) => `<path d="M${x - 4} ${40 - (i % 2) * 2} q4 -6 8 0" stroke="#7a4a26" stroke-width="2" fill="none"/>`).join("")}
      ${leaves}<circle cx="60" cy="18" r="4" fill="url(#ptgd)" stroke="${OL}" stroke-width="1.5"/>
      <path d="M41 50 Q47 46 54 50 M66 50 Q73 46 79 50" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="58" rx="4.6" ry="5.2" fill="#fff" stroke="${OL}" stroke-width="2"/><ellipse cx="72" cy="58" rx="4.6" ry="5.2" fill="#fff" stroke="${OL}" stroke-width="2"/>
      <circle cx="49" cy="59" r="2.6" fill="#5b3a1a"/><circle cx="73" cy="59" r="2.6" fill="#5b3a1a"/><circle cx="50" cy="58" r=".9" fill="#fff"/><circle cx="74" cy="58" r=".9" fill="#fff"/>
      <path d="M60 58 Q57 68 59 71 Q62 73 65 70" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="44" cy="72" rx="6" ry="4" fill="#e8765c" opacity=".35"/><ellipse cx="76" cy="72" rx="6" ry="4" fill="#e8765c" opacity=".35"/>
      <path d="M49 78 Q60 88 71 78 Q66 84 60 84 Q54 84 49 78Z" fill="#7b241c" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M51 79 Q60 83 69 79" stroke="#fff" stroke-width="2"/>
      <path d="M50 92 Q60 97 70 92" stroke="${OL}" stroke-width="1.5" fill="none" opacity=".4"/>`;
  },
  herold(){
    const sk = "#f1c27d";
    return `${portraitBG("#a9dfbf", "#e9f7ef")}
      <path d="M8 122 Q12 92 40 85 L80 85 Q108 92 112 122Z" fill="#1e8449" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M44 86 L60 102 L76 86" fill="#f4d03f" stroke="${OL}" stroke-width="2.5"/>
      <path d="M49 74 L49 90 Q60 96 71 90 L71 74Z" fill="${shade(sk, -18)}" stroke="${OL}" stroke-width="2.5"/>
      <ellipse cx="34" cy="60" rx="6" ry="9" fill="${sk}" stroke="${OL}" stroke-width="2.5"/>
      <path d="M34 54 Q35 22 60 22 Q85 22 86 54 Q88 80 76 92 Q60 102 44 92 Q33 80 34 54Z" fill="${sk}" stroke="${OL}" stroke-width="3"/>
      <path d="M30 46 Q30 12 62 12 Q92 14 92 44 Q78 34 60 36 Q42 36 30 46Z" fill="#27ae60" stroke="${OL}" stroke-width="2.5"/><path d="M30 46 Q60 30 92 44" stroke="#f4d03f" stroke-width="4" fill="none"/>
      <path d="M86 20 Q100 2 112 6 Q100 12 92 26Z" fill="#e74c3c" stroke="${OL}" stroke-width="2"/>
      <path d="M41 50 Q47 44 54 48 M66 48 Q73 44 79 50" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <ellipse cx="48" cy="57" rx="4.6" ry="5.6" fill="#fff" stroke="${OL}" stroke-width="2"/><ellipse cx="71" cy="57" rx="4.6" ry="5.6" fill="#fff" stroke="${OL}" stroke-width="2"/>
      <circle cx="49" cy="57" r="2.6" fill="#2b1a0f"/><circle cx="72" cy="57" r="2.6" fill="#2b1a0f"/>
      <path d="M60 58 Q57 66 59 69 Q62 71 65 68" fill="none" stroke="${OL}" stroke-width="2.2" stroke-linecap="round"/>
      <ellipse cx="60" cy="82" rx="8" ry="7" fill="#5a1010" stroke="${OL}" stroke-width="2.5"/><path d="M55 79 h10" stroke="#fff" stroke-width="2"/>
      <path d="M66 82 L100 70 L100 100 Z" fill="url(#ptgd)" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
      <ellipse cx="100" cy="85" rx="6" ry="16" fill="#f4c430" stroke="${OL}" stroke-width="2.5"/><ellipse cx="100" cy="85" rx="3" ry="10" fill="#b8860b"/>
      <path d="M70 80 L96 72" stroke="#fff" stroke-width="2" opacity=".7"/>
      <path d="M108 66 l8 -6 M110 85 h9 M108 104 l8 6" stroke="${OL}" stroke-width="2.5" stroke-linecap="round"/>`;
  },
  asinus(){
    const g = "#a6acaf", gD = "#7f8c8d", m = "#e5e8e8";
    return `${portraitBG("#d5dbdb", "#f4f6f6")}
      <path d="M12 122 Q16 96 40 90 L80 90 Q104 96 108 122Z" fill="#8e5a2b" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M40 90 Q60 104 80 90" stroke="#f4d03f" stroke-width="3" fill="none"/>
      <path d="M36 40 Q20 2 30 -6 Q46 6 48 36Z" fill="${g}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M36 34 Q28 10 32 2 Q42 12 44 32Z" fill="#f5b7b1"/>
      <path d="M84 40 Q100 2 90 -6 Q74 6 72 36Z" fill="${g}" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><path d="M84 34 Q92 10 88 2 Q78 12 76 32Z" fill="#f5b7b1"/>
      <path d="M32 50 Q34 22 60 22 Q86 22 88 50 Q90 70 84 80 L36 80 Q30 70 32 50Z" fill="${g}" stroke="${OL}" stroke-width="3"/>
      <path d="M50 22 Q56 10 60 18 Q64 8 70 20 Q62 28 50 22Z" fill="#4d5656" stroke="${OL}" stroke-width="2"/>
      <path d="M34 54 Q34 74 42 80 Q38 64 40 50Z" fill="#000" opacity=".1"/>
      <path d="M34 76 Q32 104 60 106 Q88 104 86 76 Q78 66 60 66 Q42 66 34 76Z" fill="${m}" stroke="${OL}" stroke-width="3"/>
      <ellipse cx="50" cy="84" rx="4" ry="5" fill="${gD}"/><ellipse cx="70" cy="84" rx="4" ry="5" fill="${gD}"/>
      <path d="M48 96 Q60 104 72 96" stroke="${OL}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <circle cx="47" cy="52" r="10" fill="#fff" fill-opacity=".5" stroke="${OL}" stroke-width="3"/><circle cx="73" cy="52" r="10" fill="#fff" fill-opacity=".5" stroke="${OL}" stroke-width="3"/><path d="M57 52 h6" stroke="${OL}" stroke-width="3"/>
      <circle cx="48" cy="53" r="3.6" fill="${OL}"/><circle cx="74" cy="53" r="3.6" fill="${OL}"/><circle cx="49.4" cy="51.6" r="1.2" fill="#fff"/><circle cx="75.4" cy="51.6" r="1.2" fill="#fff"/>
      <path d="M40 38 Q46 34 52 38 M68 38 Q74 34 80 38" stroke="${OL}" stroke-width="2.5" fill="none" stroke-linecap="round"/>
      <path d="M90 104 l16 -24 l8 6 l-16 24z" fill="#fbf1d6" stroke="${OL}" stroke-width="2"/><path d="M96 98 l10 -14 M99 102 l10 -14" stroke="#8e5a2b" stroke-width="1.5"/>`;
  },
};
function portraitSVG(key, big = false){
  const pic = IMGURL[(big ? "p-" : "pf-") + key];
  if(pic) return `<img class="pimg" src="${pic}" alt="" draggable="false">`;
  if(key === "pulla") return pullaSVG({helm:S && S.gear && S.gear.pulla === "helm"});
  if(PORTRAITS[key]) return `<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="ptgd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".4" stop-color="#f4c430"/><stop offset="1" stop-color="#8a6500"/></linearGradient><clipPath id="pc-${key}"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#pc-${key})">${PORTRAITS[key]()}</g></svg>`;
  return `<svg viewBox="50 -5 130 130" class="psvg">${fighterSVG(key).replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`;
}

/* ---------- Arenen-Hintergründe ---------- */
function crowdRows(y0, rows, w = 800, gap = 18, seed = 1){
  let r = seed, h = "";
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const cols = ["#c0392b","#2e86c1","#f1c40f","#27ae60","#8e44ad","#e67e22","#ecf0f1","#d35400","#16a085","#f5f5dc"];
  const skins = ["#f1c27d","#e0ac69","#c68642","#8d5524","#ffdbac"];
  const hairs = ["#2b1a0f","#6b4226","#c0392b","#f4d03f","#7f8c8d","#3e2723"];
  for(let row = 0; row < rows; row++){
    const y = y0 + row * 22;
    h += `<rect x="0" y="${y + 12}" width="${w}" height="14" fill="#000" opacity="${.18 + row * .06}"/>`;
    let g = `<g class="crowd c${row % 3}">`;
    for(let x = 8 + (row % 2) * 9; x < w; x += gap){
      const c = cols[Math.floor(rand() * cols.length)], sk = skins[Math.floor(rand() * 5)], hr = hairs[Math.floor(rand() * hairs.length)];
      const up = rand() < .28, flag = rand() < .05, jx = (rand() - .5) * 4;
      const X = x + jx;
      if(up) g += `<path d="M${f1(X - 6)} ${y + 10} l-5 -14 M${f1(X + 6)} ${y + 10} l5 -14" stroke="${sk}" stroke-width="3.5" stroke-linecap="round" class="arm"/>`;
      if(flag) g += `<path d="M${f1(X + 7)} ${y + 8} v-26" stroke="#5d3a1a" stroke-width="2"/><path d="M${f1(X + 7)} ${y - 18} h14 l-3 5 l3 5 h-14z" fill="${cols[Math.floor(rand() * 4)]}" stroke="#2b1a0f" stroke-width="1"/>`;
      g += `<path d="M${f1(X - 8)} ${y + 22} Q${f1(X - 8)} ${y + 6} ${f1(X)} ${y + 6} Q${f1(X + 8)} ${y + 6} ${f1(X + 8)} ${y + 22}Z" fill="${c}" stroke="#2b1a0f" stroke-width="1.3"/>
        <circle cx="${f1(X)}" cy="${y}" r="6.5" fill="${sk}" stroke="#2b1a0f" stroke-width="1.3"/><path d="M${f1(X - 6.5)} ${y - 1} Q${f1(X - 6)} ${y - 8} ${f1(X)} ${y - 7.5} Q${f1(X + 6)} ${y - 8} ${f1(X + 6.5)} ${y - 2} Q${f1(X)} ${y - 5} ${f1(X - 6.5)} ${y - 1}Z" fill="${hr}"/>
        <circle cx="${f1(X - 2)}" cy="${y + 1}" r=".9" fill="#2b1a0f"/><circle cx="${f1(X + 2.4)}" cy="${y + 1}" r=".9" fill="#2b1a0f"/>`;
    }
    h += g + "</g>";
  }
  return h;
}
/* gemeinsame Effekte: Sandboden mit Struktur, Fackeln, Licht, Vignette */
function arenaFX(id, ground){
  let r = 7, out = "";
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const dark = shade(ground, -22), light = shade(ground, 14);
  out += `<g opacity=".55">${[...Array(90)].map(() => `<ellipse cx="${f1(rand() * 800)}" cy="${f1(290 + rand() * 130)}" rx="${f1(1 + rand() * 3)}" ry="${f1(.6 + rand() * 1.2)}" fill="${rand() < .5 ? dark : light}"/>`).join("")}</g>`;
  out += `<g stroke="${dark}" stroke-width="2" fill="none" opacity=".35">${[0, 1, 2, 3].map(i => `<path d="M${-20 + i * 40} ${330 + i * 22} Q400 ${310 + i * 26} ${820 - i * 30} ${330 + i * 22}"/>`).join("")}</g>`;
  out += `<ellipse cx="400" cy="372" rx="300" ry="40" fill="${light}" opacity=".35"/>`;
  if(id !== "karthago" && id !== "training"){
    out += [40, 760].map(x => `<g><rect x="${x - 6}" y="250" width="12" height="80" rx="3" fill="#5d3a1a" stroke="${OL}" stroke-width="2.5"/>
      <path d="M${x - 14} 250 h28 l-5 -12 h-18z" fill="#7a7a7a" stroke="${OL}" stroke-width="2.5"/>
      <g class="torch"><path d="M${x - 10} 238 Q${x - 14} 214 ${x} 196 Q${x + 2} 214 ${x + 8} 212 Q${x + 16} 226 ${x + 10} 238Z" fill="#ff7b00" stroke="#b33c00" stroke-width="2"/>
      <path d="M${x - 5} 238 Q${x - 6} 222 ${x + 1} 212 Q${x + 4} 226 ${x + 6} 238Z" fill="#ffe066"/></g>
      <circle cx="${x}" cy="222" r="46" fill="url(#tg-${id})"/></g>`).join("");
  }
  return out;
}
/* Gladiatorenschule (ludus) in Capua: Säulenhof mit Galerie, Waffenständer, Übungspfählen */
function ludusBG(train){
  const o = `stroke="${OL}" stroke-width="2" stroke-linejoin="round"`;
  let h = `<path d="M380 170 L520 70 Q545 56 568 72 L720 170Z" fill="#9aa7b8" opacity=".75"/><path d="M520 70 Q545 56 568 72 L560 84 Q545 74 530 84Z" fill="#7d8796" opacity=".8"/>
    <path d="M0 170 Q120 130 260 160 Q330 150 400 170Z" fill="#a9b7a0" opacity=".7"/>`;
  // Dach mit Ziegeln
  h += `<rect x="0" y="22" width="800" height="26" fill="#b5462e" ${o}/>${[...Array(41)].map((_, i) => `<path d="M${i * 20} 22 q10 -8 20 0" fill="#c95a3c" stroke="${OL}" stroke-width="1.5"/><path d="M${i * 20 + 10} 26 v20" stroke="#8e3220" stroke-width="2"/>`).join("")}
    <rect x="0" y="46" width="800" height="8" fill="#e8d2a8" ${o}/>`;
  // Obergeschoss mit Galerie
  h += `<rect x="0" y="54" width="800" height="100" fill="#e9b77f"/><rect x="0" y="54" width="800" height="100" fill="url(#lw)" opacity=".5"/>`;
  h += [...Array(17)].map((_, i) => `<rect x="${i * 50 + 4}" y="62" width="34" height="74" rx="2" fill="#6b3f2a"/>`).join("");
  if(!train) h += crowdRows(98, 1, 800, 50, 21).replace(/class="crowd c0"/, 'class="crowd c1"');
  h += `<rect x="0" y="128" width="800" height="10" fill="#f3e3c8" ${o}/>${[...Array(80)].map((_, i) => `<rect x="${i * 10 + 3}" y="138" width="4" height="14" fill="#f3e3c8" stroke="${OL}" stroke-width="1"/>`).join("")}
    <rect x="0" y="150" width="800" height="8" fill="#d8c3a0" ${o}/>`;
  h += [...Array(17)].map((_, i) => `<rect x="${i * 50 - 2}" y="58" width="9" height="92" fill="#f3e3c8" stroke="${OL}" stroke-width="1.5"/>`).join("");
  // Schild LUDUS
  h += `<g><rect x="300" y="64" width="200" height="40" rx="4" fill="#7b241c" stroke="${OL}" stroke-width="3"/><rect x="306" y="70" width="188" height="28" fill="none" stroke="#f4c430" stroke-width="2"/>
    <text x="400" y="92" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="17" letter-spacing="2" fill="#f4c430">LVDVS · CAPVA</text></g>`;
  // Erdgeschoss: Säulengang mit Zellentüren
  h += `<rect x="0" y="158" width="800" height="120" fill="#e2a96d"/>`;
  h += [...Array(9)].map((_, i) => { const x = i * 96 + 14; return `<path d="M${x} 278 V200 a34 34 0 0 1 68 0 V278Z" fill="#3b2418" stroke="${OL}" stroke-width="2"/><path d="M${x + 8} 278 V204 a26 26 0 0 1 20 -24" stroke="#5c3a26" stroke-width="3" fill="none"/>
    ${i % 3 === 1 ? `<path d="M${x + 14} 278 V214 h40 V278" fill="none" stroke="#8e5a2b" stroke-width="4"/>${[0, 1, 2, 3].map(k => `<path d="M${x + 22 + k * 9} 214 V278" stroke="#8e5a2b" stroke-width="3"/>`).join("")}` : ""}`; }).join("");
  h += [...Array(10)].map((_, i) => { const x = i * 96 - 6; return `<rect x="${x}" y="168" width="22" height="110" fill="#f3e3c8" stroke="${OL}" stroke-width="2"/><rect x="${x + 14}" y="168" width="8" height="110" fill="#000" opacity=".12"/><path d="M${x + 6} 172 V274" stroke="#fff" stroke-width="2" opacity=".6"/>
    <rect x="${x - 4}" y="160" width="30" height="10" fill="#e8d2a8" stroke="${OL}" stroke-width="2"/><rect x="${x - 3}" y="272" width="28" height="8" fill="#e8d2a8" stroke="${OL}" stroke-width="2"/>`; }).join("");
  // Fahnen
  h += [186, 570].map(x => `<path d="M${x} 158 h36 v58 l-18 -10 l-18 10z" fill="#922b21" stroke="${OL}" stroke-width="2"/><circle cx="${x + 18}" cy="182" r="8" fill="none" stroke="#f4c430" stroke-width="3"/><path d="M${x + 12} 182 h12 M${x + 18} 176 v12" stroke="#f4c430" stroke-width="2"/>`).join("");
  // Waffenständer
  h += `<g><rect x="86" y="214" width="8" height="64" fill="#6b3f1f" ${o}/><rect x="196" y="214" width="8" height="64" fill="#6b3f1f" ${o}/><rect x="80" y="222" width="130" height="8" fill="#8e5a2b" ${o}/><rect x="80" y="252" width="130" height="7" fill="#8e5a2b" ${o}/>
    ${[104, 120, 136].map(x => `<path d="M${x} 254 L${x - 3} 196 L${x} 186 L${x + 3} 196Z" fill="#d5dbe0" stroke="${OL}" stroke-width="1.5"/><rect x="${x - 6}" y="250" width="12" height="4" fill="#cd7f32" stroke="${OL}" stroke-width="1"/>`).join("")}
    <path d="M154 170 v100 M146 180 v-14 M154 176 v-14 M162 180 v-14 M146 180 q8 8 16 0" stroke="#7f8c8d" stroke-width="3" fill="none"/>
    <circle cx="182" cy="244" r="18" fill="#b9770e" ${o}/><circle cx="182" cy="244" r="6" fill="#d5dbe0" stroke="${OL}" stroke-width="1.5"/></g>`;
  // Übungspfähle, Amphoren, Trog
  h += [620, 700].map((x, k) => `<g><rect x="${x}" y="196" width="18" height="84" rx="3" fill="#a0522d" ${o}/><path d="M${x + 5} 204 v70" stroke="#7e4a26" stroke-width="2"/><path d="M${x + 3} ${214 + k * 8} l12 6 M${x + 2} ${236 - k * 6} l13 -5" stroke="#5d3a1a" stroke-width="2"/><rect x="${x - 4}" y="${226}" width="26" height="6" fill="#5d3a1a" ${o}/></g>`).join("");
  h += [[262, 248], [284, 254]].map(([x, y]) => `<path d="M${x} ${y} q-12 6 -10 18 q2 8 10 10 q8 -2 10 -10 q2 -12 -10 -18z" fill="#c0703a" ${o}/><rect x="${x - 3}" y="${y - 10}" width="6" height="10" fill="#c0703a" ${o}/><path d="M${x - 6} ${y - 6} q-6 4 -2 10 M${x + 6} ${y - 6} q6 4 2 10" stroke="${OL}" stroke-width="2" fill="none"/>`).join("");
  h += `<path d="M450 258 h90 l-6 20 h-78z" fill="#9e9e9e" ${o}/><rect x="454" y="256" width="82" height="5" fill="#5dade2"/>`;
  if(train) h += `<g transform="translate(330,206)"><rect x="18" y="20" width="6" height="52" fill="#6b3f1f" ${o}/><ellipse cx="21" cy="24" rx="16" ry="22" fill="#e5c07b" ${o}/><circle cx="21" cy="0" r="10" fill="#e5c07b" ${o}/><path d="M10 14 l22 20 M32 14 l-22 20" stroke="#b9975b" stroke-width="2"/><circle cx="21" cy="26" r="7" fill="none" stroke="#c0392b" stroke-width="3"/></g>`;
  return h;
}
/* Gemalte Hintergründe (img/*.webp, eingebettet). Fehlt ein Bild, bleibt die SVG-Zeichnung sichtbar. */
const IMGURL = {};
for(const k in (typeof IMG_B64 === "object" ? IMG_B64 : {})){
  try { const b = atob(IMG_B64[k]), u = new Uint8Array(b.length); for(let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    IMGURL[k] = URL.createObjectURL(new Blob([u], {type:"image/webp"})); } catch(e){}
}
for(const [v, k] of [["--img-perg", "pergament"], ["--img-urkunde", "urkunde"], ["--img-titel", "titel"]]) if(IMGURL[k]) document.documentElement.style.setProperty(v, `url(${IMGURL[k]})`);
const BG_IMG = {capua:"capua", training:"capua", ostia:"ostia", pompeji:"pompeji", karthago:"karthago", germania:"germania", palatium:"palatium", colosseum:"colosseum", rome:"rom"};
function arenaBG(id){
  const im = IMGURL[BG_IMG[id]];
  return arenaSVG(id === "rome" ? "colosseum" : id) + (im ? `<img class="bgimg" src="${im}" alt="" draggable="false">` : "");
}
function arenaSVG(id){
  const sky = {
    capua:["#8ec9f0","#fdf1d6"], ostia:["#6ec6ff","#d6f0ff"], pompeji:["#ff9a5a","#ffd9a8"], karthago:["#ff7e5f","#feb47b"],
    germania:["#7f8fa6","#d1d8e0"], palatium:["#5b2c6f","#c39bd3"], colosseum:["#2e86c1","#aed6f1"], training:["#9fd3f5","#fbf3dc"],
  }[id] || ["#87ceeb","#e0f7ff"];
  let mid = "", ground = "#e5c07b", deco = "";
  switch(id){
    case "capua":
      mid = ludusBG(false);
      ground = "#e8c58b";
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
      mid = ludusBG(true);
      ground = "#e3c08a";
      break;
  }
  return `<svg class="arena-bg" viewBox="0 -20 800 440" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient>
    <linearGradient id="gr-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ground}"/><stop offset="1" stop-color="${shade(ground, -30)}"/></linearGradient>
    <pattern id="lw" width="40" height="20" patternUnits="userSpaceOnUse"><path d="M0 10 h40 M20 0 v10 M0 10 v10" stroke="#c98f56" stroke-width="1"/></pattern>
    <radialGradient id="tg-${id}"><stop offset="0" stop-color="#ffcf66" stop-opacity=".55"/><stop offset="1" stop-color="#ffcf66" stop-opacity="0"/></radialGradient>
    <radialGradient id="sun-${id}" cx=".5" cy=".1" r=".7"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <radialGradient id="vg-${id}" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient></defs>
    <rect x="0" y="-20" width="800" height="300" fill="url(#sky-${id})"/>${mid}
    <rect x="0" y="278" width="800" height="150" fill="url(#gr-${id})"/>
    <rect x="0" y="270" width="800" height="12" fill="${shade(ground, -38)}"/><rect x="0" y="270" width="800" height="3" fill="#fff" opacity=".25"/>
    ${arenaFX(id, ground)}${deco}
    <rect x="0" y="-20" width="800" height="300" fill="url(#sun-${id})"/><rect x="0" y="-20" width="800" height="440" fill="url(#vg-${id})"/></svg>`;
}

/* ---------- Karte des Imperiums (echte Küstenlinien, vereinfacht) ----------
   Projektion: x = (Länge - 1,5) * 38,7   y = (52 - Breite) * 52,9   (viewBox 800 x 900) */
const GEO = (lon, lat) => [f1((lon - 1.5) * 38.7), f1((52 - lat) * 52.9)];
const geoPath = pts => "M" + pts.map(([lo, la]) => GEO(lo, la).join(" ")).join(" L") + "Z";
const COAST = {
  europa:[[1.5,41.1],[2.2,41.4],[3.2,41.9],[3.1,42.5],[3.2,43.25],[4.0,43.5],[4.8,43.4],[5.35,43.3],[5.9,43.1],[6.6,43.15],[7.25,43.7],[7.5,43.78],[8.2,43.9],[8.9,44.4],[9.8,44.07],[10.3,43.55],[10.5,42.95],[11.1,42.4],[11.8,42.05],[12.25,41.75],[12.6,41.45],[13.05,41.23],[13.6,41.25],[14.0,40.95],[14.25,40.83],[14.33,40.58],[14.75,40.65],[15.0,40.4],[15.3,40.0],[15.65,40.0],[15.8,39.6],[16.05,39.0],[16.2,38.75],[15.85,38.6],[15.65,38.25],[15.65,37.95],[16.1,37.92],[16.55,38.4],[17.1,38.9],[17.13,39.1],[17.0,39.45],[16.55,39.7],[16.8,40.35],[17.24,40.47],[17.9,40.3],[18.37,39.8],[18.5,40.15],[17.95,40.63],[17.2,40.98],[16.87,41.13],[16.0,41.45],[15.92,41.63],[16.18,41.9],[15.5,41.92],[15.0,42.0],[14.2,42.46],[13.85,42.9],[13.5,43.62],[12.6,44.05],[12.3,44.5],[12.35,45.0],[12.3,45.44],[13.0,45.65],[13.75,45.65],[13.6,45.1],[13.85,44.85],[14.3,45.3],[15.2,44.2],[16.45,43.5],[18.1,42.65],[18.7,42.4],[19.4,41.85],[19.45,41.3],[19.4,40.45],[20.0,39.7],[20.7,39.0],[21.1,38.4],[21.6,38.2],[22.2,38.1],[22.2,52.2],[1.5,52.2]],
  africa:[[1.5,36.6],[2.9,36.8],[5.1,36.75],[6.6,37.0],[7.75,36.9],[8.6,36.95],[9.8,37.3],[10.2,37.1],[10.3,36.85],[10.55,36.75],[11.05,37.05],[10.6,36.45],[10.75,35.8],[11.05,35.25],[11.2,34.9],[1.5,34.9]],
  sicilia:[[12.45,37.8],[12.5,38.02],[13.35,38.12],[14.0,38.03],[15.1,38.15],[15.6,38.26],[15.29,37.85],[15.1,37.5],[15.3,37.07],[15.1,36.68],[14.5,36.78],[14.25,37.06],[13.58,37.28],[13.08,37.5],[12.6,37.65]],
  sardinia:[[9.2,41.24],[9.5,40.92],[9.75,40.5],[9.65,39.9],[9.55,39.15],[9.1,39.2],[8.65,38.9],[8.4,39.1],[8.5,39.9],[8.4,40.55],[8.22,40.95],[8.7,40.92]],
  corsica:[[9.35,43.0],[9.45,42.7],[9.55,42.1],[9.28,41.59],[9.15,41.39],[8.8,41.55],[8.73,41.92],[8.6,42.3],[8.75,42.57],[9.1,42.7]],
  mallorca:[[2.35,39.6],[3.0,39.95],[3.45,39.75],[3.25,39.35],[2.75,39.35]],
};
const RIVERS = {
  rhenus:[[9.5,47.55],[7.6,47.56],[7.75,48.58],[8.47,49.49],[8.27,50.0],[7.6,50.36],[7.1,50.73],[6.96,50.94],[6.6,51.8],[6.3,52.2]],
  danuvius:[[8.5,47.95],[10.0,48.4],[12.1,49.0],[13.45,48.57],[16.37,48.2],[18.9,47.8],[19.05,47.5],[18.9,46.0],[19.5,45.2],[20.45,44.8],[22.2,44.6]],
  padus:[[7.65,45.07],[9.7,45.05],[10.8,45.0],[11.6,44.95],[12.4,44.95]],
  tiberis:[[12.25,41.74],[12.48,41.9],[12.4,42.5],[12.25,43.0],[12.1,43.5]],
  rhodanus:[[4.75,43.5],[4.8,44.5],[4.85,45.75],[6.1,46.2]],
};
/* echte Orte (Punkt auf der Karte) und Stelle des Arena-Abzeichens */
const MAP_POS = {
  capua:GEO(14.21, 41.11), ostia:GEO(12.29, 41.73), pompeji:GEO(14.49, 40.75), karthago:GEO(10.32, 36.85),
  germania:GEO(8.27, 50.0), palatium:GEO(12.485, 41.889), colosseum:GEO(12.492, 41.890),
};
const MAP_PIN = {capua:[628, 548], ostia:[372, 612], pompeji:[468, 690], karthago:[452, 838], germania:[345, 150], palatium:[352, 508], colosseum:[560, 448]};
const MAP_TOWN = {capua:"Capua", ostia:"Ostia", pompeji:"Pompeji", karthago:"Karthago", germania:"Mogontiacum", palatium:"Roma", colosseum:"Roma"};
function italiaPath(){
  const e = COAST.europa, a = e.findIndex(p => p[0] === 7.5 && p[1] === 43.78), b = e.findIndex(p => p[0] === 13.75 && p[1] === 45.65);
  return geoPath(e.slice(a, b + 1).concat([[13.7,46.5],[12.0,47.0],[10.5,46.9],[9.0,46.5],[7.0,46.0],[6.9,45.0]]));
}
function mapSVG(){
  const land = "#ecd9a8", coast = "#9c7a45";
  const isl = ["sicilia", "sardinia", "corsica", "mallorca"].map(k => `<path d="${geoPath(COAST[k])}" fill="${land}" stroke="${coast}" stroke-width="3" stroke-linejoin="round"/>`).join("");
  const rivers = Object.values(RIVERS).map(r => `<path d="M${r.map(([a, b]) => GEO(a, b).join(" ")).join(" L")}" stroke="#5dade2" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join("");
  const alps = [[6.4,45.3],[7.0,45.9],[7.8,46.0],[8.6,46.4],[9.5,46.4],[10.4,46.5],[11.3,46.6],[12.2,46.5],[13.0,46.4],[13.8,46.3],[7.2,44.6],[6.9,45.0]].map(([lo, la], i) => { const [x, y] = GEO(lo, la); return `<path d="M${f1(x - 15)} ${f1(y + 10)} L${x} ${f1(y - 14)} L${f1(x + 15)} ${f1(y + 10)}Z" fill="#c9b48a" stroke="${coast}" stroke-width="1.5"/><path d="M${f1(x - 5)} ${f1(y - 6)} L${x} ${f1(y - 14)} L${f1(x + 5)} ${f1(y - 6)}Z" fill="#fff"/>`; }).join("");
  const apen = [[10.6,44.2],[11.6,43.8],[12.6,43.2],[13.2,42.6],[13.9,42.0],[15.0,41.2],[15.8,40.6],[16.2,39.7]].map(([lo, la]) => { const [x, y] = GEO(lo, la); return `<path d="M${f1(x - 10)} ${f1(y + 6)} L${x} ${f1(y - 9)} L${f1(x + 10)} ${f1(y + 6)}Z" fill="#d6c191" stroke="${coast}" stroke-width="1.2"/>`; }).join("");
  const [vx, vy] = GEO(14.43, 40.82);
  const forest = [[9.5,49.6],[10.6,50.6],[11.8,50.0],[12.8,50.8],[9.0,51.3],[13.9,49.9],[11.0,51.6]].map(([lo, la]) => { const [x, y] = GEO(lo, la); return `<circle cx="${x}" cy="${y}" r="11" fill="#7daa6a" stroke="#4e7a3c" stroke-width="1.5"/><circle cx="${f1(x + 14)}" cy="${f1(y + 6)}" r="9" fill="#8bbb76" stroke="#4e7a3c" stroke-width="1.5"/>`; }).join("");
  const limes = [[6.6,51.8],[7.1,50.73],[7.7,50.3],[8.7,50.4],[9.0,49.6],[9.6,48.9],[10.6,49.0],[11.9,49.0],[12.1,49.0]];
  const lbl = (t, lo, la, sz, rot = 0, col = "#7e5109", sp = 4) => { const [x, y] = GEO(lo, la); return `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="middle" letter-spacing="${sp}" fill="${col}" ${rot ? `transform="rotate(${rot} ${x} ${y})"` : ""}>${t}</text>`; };
  const [rx, ry] = GEO(12.49, 41.89);
  return `<svg viewBox="0 0 800 900" class="mapsvg" aria-hidden="true">
    <defs><pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse"><path d="M0 15 q15 -10 30 0 t30 0" stroke="#5dade2" stroke-width="2" fill="none" opacity=".5"/></pattern>
    <radialGradient id="vign" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></radialGradient></defs>
    <rect width="800" height="900" fill="#2e86c1"/><rect width="800" height="900" fill="url(#waves)"/>
    <path d="${geoPath(COAST.europa)}" fill="${land}" stroke="${coast}" stroke-width="3" stroke-linejoin="round"/>
    <path d="${italiaPath()}" fill="#f7e8bf"/>
    <path d="${geoPath(COAST.africa)}" fill="${land}" stroke="${coast}" stroke-width="3" stroke-linejoin="round"/>${isl}
    ${forest}${rivers}<path d="M${limes.map(([a, b]) => GEO(a, b).join(" ")).join(" L")}" stroke="#a04000" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
    ${alps}${apen}
    <path d="M${f1(vx - 14)} ${f1(vy + 8)} L${f1(vx - 4)} ${f1(vy - 10)} L${f1(vx + 4)} ${f1(vy - 10)} L${f1(vx + 14)} ${f1(vy + 8)}Z" fill="#8d6e63" stroke="#4e342e" stroke-width="2"/><path d="M${f1(vx - 4)} ${f1(vy - 10)} q4 -14 10 -22 M${vx} ${f1(vy - 12)} q-6 -10 -2 -20" stroke="#bdc3c7" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>
    <g font-family="Georgia,serif" font-style="italic" opacity=".88">
      ${lbl("GERMANIA", 12.2, 51.2, 28)}${lbl("GALLIA", 4.2, 46.8, 26)}${lbl("ITALIA", 13.6, 42.55, 22, 52, "#7e5109", 3)}
      ${lbl("AFRICA", 6.2, 35.6, 28, 0, "#7e5109", 6)}${lbl("PANNONIA", 18.6, 46.9, 17, 0, "#7e5109", 3)}${lbl("ALPES", 9.8, 47.05, 15, 0, "#7e5109", 5)}
      ${lbl("SICILIA", 14.0, 37.55, 13, 0, "#7e5109", 2)}${lbl("SARDINIA", 9.0, 40.1, 11, -80, "#7e5109", 1)}${lbl("CORSICA", 9.1, 42.25, 10, -80, "#7e5109", 1)}
      ${lbl("MARE NOSTRUM", 5.6, 39.2, 26, 0, "#d6eaf8", 7)}${lbl("MARE ADRIATICUM", 15.6, 42.9, 13, -38, "#d6eaf8", 2)}${lbl("MARE TYRRHENUM", 11.6, 39.6, 15, 0, "#d6eaf8", 3)}
      ${lbl("Rhenus", 6.8, 49.3, 12, -75, "#1f618d", 1)}${lbl("Danuvius", 14.8, 48.75, 12, -8, "#1f618d", 1)}${lbl("Limes", 9.9, 49.35, 11, -4, "#a04000", 1)}
    </g>
    <g transform="translate(${GEO(3.3, 37.8).join(",")})"><circle r="34" fill="none" stroke="#f4d03f" stroke-width="3"/><path d="M0 -44 L7 0 L0 44 L-7 0Z" fill="#f4d03f"/><path d="M-44 0 L0 7 L44 0 L0 -7Z" fill="#fdebd0"/><text y="-50" text-anchor="middle" font-size="15" fill="#f4d03f" font-family="Georgia">N</text></g>
    <g class="mship" transform="translate(${GEO(6.6, 41.2).join(",")})"><path d="M0 0 h50 l-8 12 h-34z" fill="#6e2c00"/><path d="M24 0 v-34 l22 22 h-22" fill="#fdfefe" stroke="#4a2c17" stroke-width="2"/></g>
    <g><circle cx="${rx}" cy="${ry}" r="9" fill="#c0392b" stroke="#fff" stroke-width="3"/><text x="${f1(rx + 14)}" y="${f1(ry + 22)}" font-family="Georgia,serif" font-weight="bold" font-size="17" fill="#7b241c">ROMA</text></g>
    <rect width="800" height="900" fill="url(#vign)"/>
  </svg>`;
}

function shade(hex, pct){
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(v + (pct / 100) * 255)));
  return "#" + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, "0")).join("");
}

/* ---------- kleine Symbole (statt Emojis, die ältere iPads nicht kennen) ---------- */
const ICONS = {
  coin:() => `<defs><radialGradient id="icn-c" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#d5dbe0"/><stop offset="1" stop-color="#7f8c8d"/></radialGradient></defs>
    <circle cx="24" cy="24" r="20" fill="url(#icn-c)" stroke="${OL}" stroke-width="3"/><circle cx="24" cy="24" r="15.5" fill="none" stroke="#7f8c8d" stroke-width="1.6" stroke-dasharray="2 2.2"/>
    <path d="M20 33 Q16 30 17 25 Q17 18 23 15 Q29 14 31 19 L33 22 L30.5 23 Q31 27 28 28 L28 31 Q24 34 20 33Z" fill="#aab7b8" stroke="#5d6d7e" stroke-width="1.6"/>
    <path d="M19 19 q2 -3 5 -4 M18 23 q1 -3 3 -4 M24 15 q3 0 5 2" stroke="#27ae60" stroke-width="2.2" stroke-linecap="round" fill="none"/>
    <circle cx="27" cy="21" r="1" fill="${OL}"/><path d="M13 14 Q18 8 26 8" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>`,
  donkey:() => `<path d="M14 18 Q8 4 12 2 Q18 6 19 16Z M34 18 Q40 4 36 2 Q30 6 29 16Z" fill="#a6acaf" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 15 Q11 7 13 5 Q16 9 17 14Z M34 15 Q37 7 35 5 Q32 9 31 14Z" fill="#f5b7b1"/>
    <path d="M12 24 Q12 12 24 12 Q36 12 36 24 Q37 31 34 35 L14 35 Q11 31 12 24Z" fill="#a6acaf" stroke="${OL}" stroke-width="2.5"/>
    <path d="M13 33 Q12 46 24 46 Q36 46 35 33 Q31 29 24 29 Q17 29 13 33Z" fill="#e5e8e8" stroke="${OL}" stroke-width="2.5"/>
    <ellipse cx="19.5" cy="37" rx="1.8" ry="2.4" fill="#7f8c8d"/><ellipse cx="28.5" cy="37" rx="1.8" ry="2.4" fill="#7f8c8d"/><path d="M19 42 Q24 45 29 42" stroke="${OL}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <circle cx="18.5" cy="23" r="2.3" fill="${OL}"/><circle cx="29.5" cy="23" r="2.3" fill="${OL}"/><circle cx="19.3" cy="22.2" r=".8" fill="#fff"/><circle cx="30.3" cy="22.2" r=".8" fill="#fff"/>
    <path d="M21 12 Q23 6 25 10 Q27 5 29 12" fill="#4d5656" stroke="${OL}" stroke-width="1.5"/>`,
  shop:() => `<rect x="8" y="20" width="32" height="24" fill="#d9a066" stroke="${OL}" stroke-width="2.5"/><path d="M4 20 L8 8 H40 L44 20Z" fill="#c0392b" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M12 8 L10 20 M20 8 L19 20 M28 8 L29 20 M36 8 L38 20" stroke="#fdfefe" stroke-width="3.5"/><path d="M4 20 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0 q4 5 8 0" fill="#c0392b" stroke="${OL}" stroke-width="2"/>
    <path d="M17 44 q-6 -4 -5 -10 q1 -4 5 -5 q4 1 5 5 q1 6 -5 10z" fill="#c0703a" stroke="${OL}" stroke-width="2"/><circle cx="31" cy="38" r="5.5" fill="#f4c430" stroke="${OL}" stroke-width="2"/><rect x="26" y="28" width="10" height="4" rx="1" fill="#8e5a2b" stroke="${OL}" stroke-width="1.5"/>`,
  scroll:() => `<path d="M12 8 H36 V40 H12Z" fill="#fbf1d6" stroke="${OL}" stroke-width="2.5"/><path d="M16 15 H32 M16 20 H30 M16 25 H32 M16 30 H27" stroke="#b9975b" stroke-width="2" stroke-linecap="round"/>
    <rect x="8" y="4" width="32" height="7" rx="3.5" fill="#8e5a2b" stroke="${OL}" stroke-width="2.5"/><rect x="8" y="38" width="32" height="7" rx="3.5" fill="#8e5a2b" stroke="${OL}" stroke-width="2.5"/>
    <circle cx="8" cy="7.5" r="3" fill="#f4c430" stroke="${OL}" stroke-width="1.5"/><circle cx="40" cy="7.5" r="3" fill="#f4c430" stroke="${OL}" stroke-width="1.5"/><circle cx="8" cy="41.5" r="3" fill="#f4c430" stroke="${OL}" stroke-width="1.5"/><circle cx="40" cy="41.5" r="3" fill="#f4c430" stroke="${OL}" stroke-width="1.5"/>`,
  tablet:() => `<rect x="6" y="8" width="30" height="34" rx="3" fill="#8e5a2b" stroke="${OL}" stroke-width="2.5"/><rect x="10" y="12" width="22" height="26" rx="1.5" fill="#d4ac0d" stroke="#7a5a00" stroke-width="1.5"/>
    <path d="M13 18 h14 M13 23 h11 M13 28 h15 M13 33 h8" stroke="#7a5a00" stroke-width="2" stroke-linecap="round"/><path d="M42 6 L30 36 L28 42 L32 37 L44 8Z" fill="#d5dbe0" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>`,
  plan:() => `<path d="M5 12 L17 7 L31 12 L43 7 V37 L31 42 L17 37 L5 42Z" fill="#ecd9a8" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/><path d="M17 7 V37 M31 12 V42" stroke="#b9975b" stroke-width="1.5"/>
    <path d="M10 34 Q16 26 22 28 Q30 30 30 22 Q31 15 38 14" stroke="#c0392b" stroke-width="2.5" fill="none" stroke-dasharray="3 3" stroke-linecap="round"/><circle cx="10" cy="34" r="2.6" fill="#c0392b" stroke="${OL}" stroke-width="1.2"/>
    <path d="M38 9 l1.8 4.2 4.4 .4 -3.4 2.9 1 4.4 -3.8 -2.4 -3.8 2.4 1 -4.4 -3.4 -2.9 4.4 -.4z" fill="#f4c430" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`,
  parents:() => `<circle cx="17" cy="15" r="7" fill="#f1c27d" stroke="${OL}" stroke-width="2.5"/><path d="M5 42 Q5 26 17 25 Q29 26 29 42Z" fill="#2e86c1" stroke="${OL}" stroke-width="2.5"/>
    <circle cx="33" cy="21" r="6" fill="#e0ac69" stroke="${OL}" stroke-width="2.5"/><path d="M23 44 Q23 30 33 29 Q43 30 43 44Z" fill="#c0392b" stroke="${OL}" stroke-width="2.5"/><path d="M11 12 Q17 5 23 12" stroke="#6b4226" stroke-width="3" fill="none"/>`,
  potion:() => `<path d="M19 6 H29 V16 Q38 20 38 30 Q38 43 24 43 Q10 43 10 30 Q10 20 19 16Z" fill="#fdfefe" fill-opacity=".5" stroke="${OL}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M12 28 Q24 24 36 28 Q36 41 24 41 Q12 41 12 28Z" fill="#e74c3c"/><rect x="17" y="2" width="14" height="6" rx="2" fill="#8e5a2b" stroke="${OL}" stroke-width="2"/><path d="M15 22 Q16 18 20 17" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  laurel:() => { let l = ""; for(let i = 0; i < 6; i++){ const t = i / 5, y = 38 - t * 28, x = 15 - Math.sin(t * 2.6) * 7;
      l += `<ellipse cx="${x - 3}" cy="${y}" rx="5.4" ry="2.4" transform="rotate(${-35 - t * 30} ${x - 3} ${y})" fill="url(#icn-l)" stroke="${OL}" stroke-width="1.1"/><ellipse cx="${x + 3}" cy="${y - 3}" rx="5" ry="2.2" transform="rotate(${45 - t * 40} ${x + 3} ${y - 3})" fill="url(#icn-l)" stroke="${OL}" stroke-width="1.1"/>`;
      l += `<ellipse cx="${51 - x - 3 + 3}" cy="${y}" rx="5.4" ry="2.4" transform="rotate(${35 + t * 30} ${51 - x} ${y})" fill="url(#icn-l)" stroke="${OL}" stroke-width="1.1"/><ellipse cx="${48 - x - 3}" cy="${y - 3}" rx="5" ry="2.2" transform="rotate(${-45 + t * 40} ${48 - x - 3} ${y - 3})" fill="url(#icn-l)" stroke="${OL}" stroke-width="1.1"/>`; }
    return `<defs><linearGradient id="icn-l" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="#f4c430"/><stop offset="1" stop-color="#b7860b"/></linearGradient></defs>
      <path d="M17 42 Q8 30 12 10 M31 42 Q40 30 36 10" stroke="#8a6500" stroke-width="2.4" fill="none" stroke-linecap="round"/>${l}
      <path d="M17 42 Q24 46 31 42" stroke="#c0392b" stroke-width="3.5" fill="none" stroke-linecap="round"/>`; },
};
function ico(name, cls = ""){ return `<svg viewBox="0 0 48 48" class="ico ${cls}" aria-hidden="true">${ICONS[name]()}</svg>`; }

/* ---------- Menü-Medaillons (glänzend, mit Licht-Filter) ---------- */
const BADGE_COL = {uebung:["#7dcea0","#1e8449"], taberna:["#f1948a","#922b21"], liber:["#85c1e9","#1f618d"], probe:["#c39bd3","#5b2c6f"], plan:["#76d7c4","#117864"],
  eltern:["#f8c471","#b9770e"], karte:["#f7dc6f","#9a7d0a"], set:["#bfc9ca","#4d5656"], ton:["#f5b041","#935116"], start:["#d7bde2","#4a235a"],
  mix:["#aed6f1","#1a5276"], rache:["#f5b7b1","#78281f"], vokabel:["#f9e79f","#9c640c"], trans:["#d2b4de","#512e5f"], papier:["#a9dfbf","#196f3d"],
  ao:["#f5b7b1","#922b21"], esse:["#fcf3cf","#b7950b"], verb:["#aed6f1","#21618c"], praep:["#a3e4d7","#0e6655"], pron:["#fad7a0","#a04000"], dek3:["#d5d8dc","#566573"],
  vok:["#f8c471","#9c640c"], imp:["#f1948a","#7b241c"], velle:["#d7bde2","#5b2c6f"], satz:["#abebc6","#1d8348"], vocab:["#f9e79f","#9c640c"], lek:["#f3e2b8","#7e5109"],
  arena:["#f5b7b1","#78281f"], wdh:["#a3e4d7","#117864"], potion:["#f5b7b1","#922b21"], lorbeer:["#f5cba7","#7e5109"], done:["#82e0aa","#1e8449"], crest:["#d6eaf8","#2e4053"], shieldg:["#fcf3cf","#7d6608"], swordg:["#fcf3cf","#7d6608"], pulla:["#fad7a0","#a04000"], tunic:["#aed6f1","#1b2631"]};
const GOLDG = `<linearGradient id="bdgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".45" stop-color="#f4c430"/><stop offset="1" stop-color="#9a7000"/></linearGradient>`;
const STEELG = `<linearGradient id="bdgs" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#c8d1d8"/><stop offset="1" stop-color="#7f8c8d"/></linearGradient>`;
function bSword(x, y, rot, gold){ return `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="M-2.6 -22 L0 -27 L2.6 -22 L2.6 4 L-2.6 4Z" fill="${gold ? "url(#bdgg)" : "url(#bdgs)"}" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><path d="M0 -24 V2" stroke="#fff" stroke-width=".9" opacity=".7"/>
  <rect x="-8" y="4" width="16" height="3.6" rx="1.6" fill="#b7860b" stroke="${OL}" stroke-width="1.4"/><rect x="-2.2" y="7.6" width="4.4" height="8" fill="#6e2c00" stroke="${OL}" stroke-width="1.3"/><circle cx="0" cy="17.5" r="2.8" fill="#f4c430" stroke="${OL}" stroke-width="1.3"/></g>`; }
function bText(t, size){ return `<text x="32" y="${32 + size * .36}" text-anchor="middle" font-family="Georgia,'Times New Roman',serif" font-weight="bold" font-style="italic" font-size="${size}" fill="#2b1a0f" stroke="#fffaf0" stroke-width="3" paint-order="stroke">${t}</text>`; }
const BADGE_ART = {
  mix:() => `<circle cx="29" cy="35" r="17" fill="#fdfefe" stroke="${OL}" stroke-width="2"/><circle cx="29" cy="35" r="12.5" fill="#e74c3c" stroke="${OL}" stroke-width="1.2"/><circle cx="29" cy="35" r="8" fill="#fdfefe" stroke="${OL}" stroke-width="1.2"/><circle cx="29" cy="35" r="3.8" fill="#e74c3c" stroke="${OL}" stroke-width="1.2"/>
    <path d="M30 34 L50 14" stroke="${OL}" stroke-width="4.2" stroke-linecap="round"/><path d="M30 34 L50 14" stroke="#a0522d" stroke-width="2.2" stroke-linecap="round"/><path d="M28 36 l4 -1 l-1 4z" fill="${OL}"/>
    <path d="M47 13 l6 -4 l1 6 z M50 16 l4 -1 l-1 5 z" fill="#2e86c1" stroke="${OL}" stroke-width="1.2" stroke-linejoin="round"/>`,
  rache:() => `<defs>${STEELG}</defs>${bSword(32, 33, -40)}${bSword(32, 33, 40)}
    <path d="M32 6 l2.5 6 l6 -3 l-2 6.5 l6.5 1 l-5.5 4 l-15 0 l-5.5 -4 l6.5 -1 l-2 -6.5 l6 3z" fill="#e74c3c" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`,
  vokabel:() => `<path d="M13 18 H46 Q50 18 50 22 V46 H17 Q13 46 13 42Z" fill="#fdf2d0" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <ellipse cx="14" cy="18" rx="3.6" ry="3.6" fill="#d4ac6e" stroke="${OL}" stroke-width="1.8"/><path d="M46 46 Q52 46 52 42 Q52 38 48 38 L48 46" fill="#d4ac6e" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <text x="31" y="30" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="9" fill="#7b241c">amicus</text>
    <path d="M20 34 h22" stroke="#a5814b" stroke-width="1.4" stroke-linecap="round"/><text x="31" y="41.5" text-anchor="middle" font-family="Georgia,serif" font-size="6" fill="#5d4037">der Freund</text>`,
  trans:() => `<path d="M14 50 Q12 40 22 40 Q30 40 26 50Z" fill="#212f3d" stroke="${OL}" stroke-width="2"/><ellipse cx="20" cy="41" rx="6" ry="2" fill="#566573" stroke="${OL}" stroke-width="1.3"/>
    <path d="M21 42 Q30 30 50 10 Q52 22 40 30 Q32 36 21 42Z" fill="#fdfefe" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M21 42 Q34 28 48 14" stroke="#aab7b8" stroke-width="1.4" fill="none"/>
    <path d="M30 34 l5 2 M34 30 l6 2 M38 26 l6 1.5" stroke="#aab7b8" stroke-width="1.2"/><path d="M40 48 h12 M44 44 h8" stroke="#fdfefe" stroke-width="2" stroke-linecap="round" opacity=".8"/>`,
  papier:() => `<path d="M17 12 H41 L48 19 V52 H17Z" fill="#fdfefe" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M41 12 V19 H48" fill="#d5d8dc" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M21 22 h14 M21 28 h22 M21 34 h18 M21 40 h20 M21 46 h10" stroke="#5d6d7e" stroke-width="1.8" stroke-linecap="round"/><path d="M21 22 h2" stroke="#c0392b" stroke-width="2.4"/>
    <g transform="rotate(40 46 38)"><rect x="42" y="16" width="7" height="28" fill="#f4d03f" stroke="${OL}" stroke-width="1.6"/><rect x="42" y="13" width="7" height="4" fill="#ec7063" stroke="${OL}" stroke-width="1.4"/><path d="M42 44 L45.5 52 L49 44Z" fill="#f5cba7" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><path d="M44.4 49 L45.5 52 L46.6 49Z" fill="${OL}"/></g>`,
  ao:() => `<defs>${GOLDG}</defs><path d="M18 12 Q32 8 46 12 Q48 32 46 52 Q32 56 18 52 Q16 32 18 12Z" fill="#c0392b" stroke="${OL}" stroke-width="2.2"/><path d="M21 15 Q32 12 43 15 Q45 32 43 49 Q32 52 21 49 Q19 32 21 15Z" fill="none" stroke="url(#bdgg)" stroke-width="2"/>
    <path d="M32 18 l-6 7 M32 18 l6 7 M32 46 l-6 -7 M32 46 l6 -7" stroke="url(#bdgg)" stroke-width="2.4" stroke-linecap="round"/><circle cx="32" cy="32" r="6" fill="url(#bdgg)" stroke="${OL}" stroke-width="1.6"/>`,
  esse:() => `<defs>${GOLDG}</defs><path d="M37 8 L18 36 H30 L25 56 L46 26 H34 L40 8Z" fill="url(#bdgg)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M35 12 L23 33" stroke="#fff" stroke-width="1.6" opacity=".8" stroke-linecap="round"/>`,
  verb:() => `<defs>${GOLDG}</defs><path d="M32 58 V24" stroke="${OL}" stroke-width="5.5" stroke-linecap="round"/><path d="M32 58 V24" stroke="#a0522d" stroke-width="3" stroke-linecap="round"/>
    <path d="M20 10 V22 Q20 28 32 28 Q44 28 44 22 V10" fill="none" stroke="${OL}" stroke-width="5.5" stroke-linejoin="round"/><path d="M20 10 V22 Q20 28 32 28 Q44 28 44 22 V10 M32 28 V8" fill="none" stroke="url(#bdgg)" stroke-width="3" stroke-linejoin="round"/><path d="M32 6 v4" stroke="${OL}" stroke-width="5.5"/>
    <path d="M17 12 L20 5 L23 12Z M29 10 L32 3 L35 10Z M41 12 L44 5 L47 12Z" fill="url(#bdgg)" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`,
  praep:() => `<path d="M30 56 V14" stroke="${OL}" stroke-width="5" stroke-linecap="round"/><path d="M30 56 V14" stroke="#8e5a2b" stroke-width="2.8"/>
    <path d="M14 16 H42 L50 22 L42 28 H14Z" fill="#f3e2b8" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M46 32 H18 L10 38 L18 44 H46Z" fill="#e5cfa6" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <text x="30" y="25.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-style="italic" font-size="9" fill="#7b241c">ad</text><text x="29" y="41.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-style="italic" font-size="9" fill="#7b241c">in</text>`,
  pron:() => `<circle cx="22" cy="26" r="8" fill="#f1c27d" stroke="${OL}" stroke-width="2"/><path d="M10 50 Q10 36 22 35 Q34 36 34 50Z" fill="#c0392b" stroke="${OL}" stroke-width="2"/>
    <circle cx="42" cy="28" r="7" fill="#e0ac69" stroke="${OL}" stroke-width="2"/><path d="M31 51 Q31 38 42 37 Q53 38 53 51Z" fill="#2e86c1" stroke="${OL}" stroke-width="2"/>
    <path d="M10 8 h16 a3 3 0 0 1 3 3 v6 a3 3 0 0 1 -3 3 h-8 l-4 4 v-4 h-4 a3 3 0 0 1 -3 -3 v-6 a3 3 0 0 1 3 -3z" fill="#fdfefe" stroke="${OL}" stroke-width="1.4"/><text x="18" y="17.5" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="8" fill="#7b241c">ego</text>
    <path d="M38 10 h14 a3 3 0 0 1 3 3 v5 a3 3 0 0 1 -3 3 h-3 v4 l-4 -4 h-7 a3 3 0 0 1 -3 -3 v-5 a3 3 0 0 1 3 -3z" fill="#fdfefe" stroke="${OL}" stroke-width="1.4"/><text x="45" y="19" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="8" fill="#1f618d">tu</text>`,
  dek3:() => `<rect x="19" y="50" width="26" height="5" rx="1" fill="#ecf0f1" stroke="${OL}" stroke-width="1.8"/><rect x="21" y="14" width="22" height="36" fill="#f8f9f9" stroke="${OL}" stroke-width="2"/>
    <path d="M26 17 V47 M32 17 V47 M38 17 V47" stroke="#b3b6b7" stroke-width="1.6"/><path d="M16 14 Q16 9 21 9 H43 Q48 9 48 14Z" fill="#ecf0f1" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <circle cx="19" cy="12" r="2.6" fill="none" stroke="${OL}" stroke-width="1.4"/><circle cx="45" cy="12" r="2.6" fill="none" stroke="${OL}" stroke-width="1.4"/>
    <rect x="20" y="26" width="24" height="13" rx="2" fill="#7b241c" stroke="${OL}" stroke-width="1.5"/><text x="32" y="36.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="11" fill="#f4c430">III</text>`,
  vok:() => `<path d="M8 14 h44 a5 5 0 0 1 5 5 v14 a5 5 0 0 1 -5 5 h-26 l-9 9 v-9 h-9 a5 5 0 0 1 -5 -5 v-14 a5 5 0 0 1 5 -5z" fill="#fdfefe" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <text x="30" y="31" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="13" fill="#7b241c">Marce!</text><path d="M40 44 q4 3 8 0 M44 49 q4 3 8 0" stroke="#fdfefe" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/>`,
  imp:() => `<path d="M14 16 H50 L46 26 L50 36 H14 L18 26Z" fill="#c0392b" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><text x="32" y="30.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-style="italic" font-size="11" fill="#fdfefe">intra!</text>
    <rect x="28" y="38" width="8" height="10" rx="2" fill="#fdfefe" stroke="${OL}" stroke-width="1.8"/><circle cx="32" cy="53" r="3.2" fill="#fdfefe" stroke="${OL}" stroke-width="1.8"/>`,
  velle:() => `<defs>${GOLDG}</defs><path d="M12 44 L10 18 L22 30 L32 12 L42 30 L54 18 L52 44Z" fill="url(#bdgg)" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><rect x="11" y="44" width="42" height="7" rx="2" fill="url(#bdgg)" stroke="${OL}" stroke-width="2"/>
    <circle cx="32" cy="36" r="3.8" fill="#c0392b" stroke="${OL}" stroke-width="1.4"/><circle cx="21" cy="38" r="2.6" fill="#2e86c1" stroke="${OL}" stroke-width="1.2"/><circle cx="43" cy="38" r="2.6" fill="#27ae60" stroke="${OL}" stroke-width="1.2"/>
    <circle cx="10" cy="17" r="2.4" fill="#fdfefe" stroke="${OL}" stroke-width="1.2"/><circle cx="32" cy="11" r="2.4" fill="#fdfefe" stroke="${OL}" stroke-width="1.2"/><circle cx="54" cy="17" r="2.4" fill="#fdfefe" stroke="${OL}" stroke-width="1.2"/>`,
  satz:() => `<path d="M10 14 H28 V20 a4 4 0 1 1 0 8 V34 H10Z" fill="#e74c3c" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M28 14 H48 V34 H42 a4 4 0 1 0 -8 0 H28 V28 a4 4 0 1 0 0 -8Z" fill="#f4d03f" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M14 38 H34 a4 4 0 1 0 8 0 H52 V54 H14Z" fill="#3498db" stroke="${OL}" stroke-width="2" stroke-linejoin="round" transform="translate(-2 2)"/>
    <text x="19" y="27.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="8" fill="#fff">S</text><text x="40" y="27.5" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="8" fill="#7b241c">P</text><text x="31" y="51" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="8" fill="#fff">O</text>`,
  lek:(t) => bText(t, String(t).length > 3 ? 13 : 19),
  lorbeer:() => `<g transform="translate(8 8)">${ICONS.laurel()}</g>`,
  done:() => `<path d="M17 33 L27 43 L47 21" fill="none" stroke="${OL}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 33 L27 43 L47 21" fill="none" stroke="#fdfefe" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
  arena:() => `<defs>${STEELG}</defs>${bSword(32, 33, -40)}${bSword(32, 33, 40)}`,
  wdh:() => `<path d="M46 26 A15 15 0 0 0 19 22" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M46 26 A15 15 0 0 0 19 22" fill="none" stroke="#f4d03f" stroke-width="4" stroke-linecap="round"/><path d="M12 18 L24 14 L22 27Z" fill="#f4d03f" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M18 38 A15 15 0 0 0 45 42" fill="none" stroke="${OL}" stroke-width="7" stroke-linecap="round"/><path d="M18 38 A15 15 0 0 0 45 42" fill="none" stroke="#fdfefe" stroke-width="4" stroke-linecap="round"/><path d="M52 46 L40 50 L42 37Z" fill="#fdfefe" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>`,
  potion:() => `<path d="M26 10 H38 V20 Q50 26 50 38 Q50 52 32 52 Q14 52 14 38 Q14 26 26 20Z" fill="#fdfefe" fill-opacity=".5" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/><path d="M16 36 Q32 30 48 36 Q49 50 32 50 Q15 50 16 36Z" fill="#e74c3c"/>
    <rect x="25" y="6" width="14" height="6" rx="2" fill="#a0522d" stroke="${OL}" stroke-width="1.8"/><path d="M29 41 h6 M32 38 v6" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><path d="M20 28 Q18 34 19 38" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/>`,
  crest:(c) => `<defs>${STEELG}</defs><path d="M14 30 Q12 8 32 7 Q52 8 50 30 Q44 20 32 20 Q20 20 14 30Z" fill="${c || "#e74c3c"}" stroke="${OL}" stroke-width="2.2"/><path d="M19 22 q4 -8 11 -10 M30 11 q8 -1 13 4 M41 14 q5 4 6 10" stroke="#fff" stroke-width="1.4" fill="none" opacity=".6"/>
    <path d="M16 44 Q16 26 32 26 Q48 26 48 44 V46 H16Z" fill="url(#bdgs)" stroke="${OL}" stroke-width="2"/><path d="M14 44 H50" stroke="${OL}" stroke-width="3" stroke-linecap="round"/><path d="M19 46 V55 H27 V46" fill="url(#bdgs)" stroke="${OL}" stroke-width="1.8"/><path d="M45 46 V55 H37 V46" fill="url(#bdgs)" stroke="${OL}" stroke-width="1.8"/><path d="M21 34 Q24 29 30 28" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>`,
  shieldg:() => `<defs>${GOLDG}</defs><path d="M18 12 Q32 8 46 12 Q48 32 46 52 Q32 56 18 52 Q16 32 18 12Z" fill="url(#bdgg)" stroke="${OL}" stroke-width="2.2"/><circle cx="32" cy="32" r="6" fill="#fdfefe" stroke="${OL}" stroke-width="1.6"/>
    <path d="M22 22 q10 -6 20 0 M22 42 q10 6 20 0" stroke="#9a7000" stroke-width="2" fill="none"/><path d="M24 30 q-6 -2 -6 -8 q4 3 8 4z M40 30 q6 -2 6 -8 q-4 3 -8 4z" fill="#9a7000"/>`,
  swordg:() => `<defs>${GOLDG}</defs>${bSword(32, 34, 35, true)}`,
  tunic:(c) => `<path d="M22 12 L32 16 L42 12 L54 20 L48 30 L44 27 V52 H20 V27 L16 30 L10 20Z" fill="${c || "#2c3e91"}" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M26 13 Q32 20 38 13" fill="none" stroke="${OL}" stroke-width="1.6"/>
    <rect x="20" y="34" width="24" height="4.5" fill="#8e5a2b" stroke="${OL}" stroke-width="1.4"/><rect x="29" y="33.5" width="6" height="5.5" rx="1" fill="#f4c430" stroke="${OL}" stroke-width="1.2"/><path d="M24 40 V52 M30 40 V52 M36 40 V52 M40 40 V52" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>`,
  taberna:() => `<rect x="17" y="30" width="30" height="16" rx="2" fill="#c68642" stroke="${OL}" stroke-width="2"/><path d="M17 36 h30 M27 30 v16 M37 30 v16" stroke="#8e5a2b" stroke-width="1.4"/>
    <path d="M14 30 L18 16 H46 L50 30Z" fill="#fdfefe" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M22 16 L20 30 M30 16 L29.5 30 M38 16 L39 30" stroke="#e74c3c" stroke-width="4.5"/>
    <path d="M14 30 q3 4 6 0 q3 4 6 0 q3 4 6 0 q3 4 6 0 q3 4 6 0 q3 4 6 0" fill="#e74c3c" stroke="${OL}" stroke-width="1.6"/>
    <path d="M23 29 q-5 -3 -4 -8 q1 -3 4 -3 q3 0 4 3 q1 5 -4 8z" fill="#d35400" stroke="${OL}" stroke-width="1.5" transform="translate(-2,14)"/>
    <ellipse cx="40" cy="40" rx="6" ry="2.4" fill="#f4c430" stroke="${OL}" stroke-width="1.3"/><ellipse cx="40" cy="37.5" rx="6" ry="2.4" fill="#f9d64a" stroke="${OL}" stroke-width="1.3"/><ellipse cx="40" cy="35" rx="6" ry="2.4" fill="#ffe680" stroke="${OL}" stroke-width="1.3"/>`,
  liber:() => `<path d="M32 22 Q22 16 12 19 L12 45 Q22 42 32 47 Q42 42 52 45 L52 19 Q42 16 32 22Z" fill="#7b241c" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/>
    <path d="M32 21 Q23 15 14 17 L14 42 Q23 40 32 45Z" fill="#fdf6e3" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/><path d="M32 21 Q41 15 50 17 L50 42 Q41 40 32 45Z" fill="#f6ead0" stroke="${OL}" stroke-width="1.8" stroke-linejoin="round"/>
    <path d="M17 23 q6 -1 12 1 M17 28 q6 -1 12 1 M17 33 q6 -1 12 1 M17 38 q4 -1 8 0 M35 24 q6 -2 12 -1 M35 29 q6 -2 12 -1 M35 34 q6 -2 12 -1" stroke="#a5814b" stroke-width="1.5" fill="none" stroke-linecap="round"/>
    <path d="M40 18 L40 34 L43 31 L46 34 L46 17" fill="#c0392b" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`,
  probe:() => `<rect x="13" y="16" width="32" height="34" rx="3" fill="#a0522d" stroke="${OL}" stroke-width="2"/><rect x="17" y="20" width="24" height="26" rx="1.5" fill="#3d2b1f" stroke="#2a1b10" stroke-width="1"/>
    <path d="M20 26 h14 M20 31 h10 M20 36 h15" stroke="#d7b98a" stroke-width="1.6" stroke-linecap="round"/><path d="M22 41 l3 3 l7 -7" stroke="#7dcea0" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M51 12 L39 42 L38 47 L42 43 L54 14Z" fill="#d5dbe0" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="50" cy="48" r="5" fill="#c0392b" stroke="${OL}" stroke-width="1.5"/><circle cx="50" cy="48" r="2.6" fill="none" stroke="#f1948a" stroke-width="1.2"/>`,
  plan:() => `<path d="M12 20 L24 15 L40 20 L52 15 V44 L40 49 L24 44 L12 49Z" fill="#f3e2b8" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M24 15 V44 M40 20 V49" stroke="#c8a96a" stroke-width="1.4"/>
    <path d="M16 42 Q22 34 28 36 Q36 38 36 30 Q37 24 46 22" stroke="#c0392b" stroke-width="2.2" fill="none" stroke-dasharray="3 2.6" stroke-linecap="round"/><circle cx="16" cy="42" r="2.4" fill="#c0392b" stroke="${OL}" stroke-width="1"/>
    <path d="M46 14 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.6 -4.5 2.6 1 -5 -3.7 -3.4 5 -.6z" fill="#f4c430" stroke="${OL}" stroke-width="1.3" stroke-linejoin="round"/>`,
  eltern:() => `<circle cx="24" cy="25" r="7.5" fill="#f1c27d" stroke="${OL}" stroke-width="2"/><path d="M17 23 Q18 15 25 16 Q31 16 31.5 23 Q28 19 24 20 Q20 20 17 23Z" fill="#6b4226" stroke="${OL}" stroke-width="1.4"/><path d="M18 28 Q24 36 30 28 Q28 34 24 34 Q20 34 18 28Z" fill="#6b4226"/>
    <path d="M11 50 Q11 35 24 34 Q36 35 36 50Z" fill="#2e86c1" stroke="${OL}" stroke-width="2"/><path d="M18 36 Q24 44 30 36" stroke="#f4c430" stroke-width="2" fill="none"/>
    <circle cx="41" cy="28" r="6.5" fill="#e0ac69" stroke="${OL}" stroke-width="2"/><circle cx="45" cy="21" r="4" fill="#5d3a1a" stroke="${OL}" stroke-width="1.5"/><path d="M34.5 27 Q35 20 41 20 Q47 21 47.5 27 Q44 23 41 24 Q37 24 34.5 27Z" fill="#5d3a1a" stroke="${OL}" stroke-width="1.3"/>
    <path d="M31 51 Q31 37 41 36 Q51 37 51 51Z" fill="#c0392b" stroke="${OL}" stroke-width="2"/><path d="M41 44 c-2 -3 -6 -1 -4 2 l4 4 l4 -4 c2 -3 -2 -5 -4 -2z" fill="#fdfefe" stroke="${OL}" stroke-width="1"/>`,
  karte:() => `<rect x="11" y="13" width="42" height="38" rx="3" fill="#5dade2" stroke="${OL}" stroke-width="2"/><path d="M14 44 q4 -2 8 0 t8 0 M38 22 q4 -2 8 0" stroke="#aed6f1" stroke-width="1.2" fill="none"/>
    <path d="M13 13 H51 V17 Q44 16 40 19 L37 21 L37 25 L41 30 L46 35 L51 37 L50 41 L46 40 L44 43 L45 48 L41 50 L40 46 L37 41 L31 35 L26 29 L22 24 L17 22 L13 22Z" fill="#a9cf8a" stroke="${OL}" stroke-width="1.6" stroke-linejoin="round"/>
    <path d="M33 50 L40 51.5 L35 55Z" fill="#a9cf8a" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/><ellipse cx="21" cy="38" rx="2.6" ry="4.5" fill="#a9cf8a" stroke="${OL}" stroke-width="1.4"/>
    <path d="M17 16 l3 -2 l3 2 M24 16 l3 -2 l3 2 M31 16 l3 -2 l3 2" stroke="#7d6608" stroke-width="1.4" fill="none"/>
    <path d="M29 26 c0 -4.5 7 -4.5 7 0 c0 3.4 -3.5 7 -3.5 7 c0 0 -3.5 -3.6 -3.5 -7z" fill="#c0392b" stroke="${OL}" stroke-width="1.3"/><circle cx="32.5" cy="26" r="1.3" fill="#fff"/>`,
  set:() => { let t = ""; for(let i = 0; i < 8; i++){ const a = i * Math.PI / 4; t += `<rect x="29" y="12" width="6" height="9" rx="1.5" fill="url(#bdgm)" stroke="${OL}" stroke-width="1.6" transform="rotate(${i * 45} 32 32)"/>`; }
    return `<defs><linearGradient id="bdgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe0b0"/><stop offset=".5" stop-color="#cd7f32"/><stop offset="1" stop-color="#6e3b10"/></linearGradient></defs>${t}
      <circle cx="32" cy="32" r="13" fill="url(#bdgm)" stroke="${OL}" stroke-width="2"/><circle cx="32" cy="32" r="5" fill="#4d5656" stroke="${OL}" stroke-width="1.8"/><path d="M24 26 Q27 21 33 20" stroke="#fff" stroke-width="2" fill="none" opacity=".7" stroke-linecap="round"/>`; },
  ton:(off) => `<path d="M16 40 Q14 22 30 18 Q42 16 44 26" stroke="${OL}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M16 40 Q14 22 30 18 Q42 16 44 26" stroke="#e6b65c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M40 24 L52 18 L52 40 L40 32Z" fill="#f4c430" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><circle cx="16" cy="41" r="3.5" fill="#b8860b" stroke="${OL}" stroke-width="1.5"/>
    ${off ? `<path d="M14 46 L50 12" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>` : `<path d="M55 22 q4 7 0 14 M58 18 q7 11 0 22" stroke="#fdfefe" stroke-width="2.2" fill="none" stroke-linecap="round"/>`}`,
  start:() => `<path d="M10 46 L10 26 Q32 14 54 26 L54 46Z" fill="#e5cfa6" stroke="${OL}" stroke-width="2" stroke-linejoin="round"/><path d="M10 33 Q32 23 54 33 M10 40 Q32 31 54 40" stroke="#b39463" stroke-width="1.4" fill="none"/>
    ${[14, 21, 28, 35, 42, 49].map(x => `<path d="M${x - 2.4} ${x < 32 ? 33 - (32 - x) * .15 : 33 - (x - 32) * .15} v-3 a2.4 2.4 0 0 1 4.8 0 v3z" fill="#5d4037"/><path d="M${x - 2.4} ${(x < 32 ? 40 - (32 - x) * .12 : 40 - (x - 32) * .12) + 6} v-5 a2.4 2.4 0 0 1 4.8 0 v5z" fill="#5d4037"/>`).join("")}
    <path d="M30 18 v-7 l7 2.5 l-7 2.5" fill="#c0392b" stroke="${OL}" stroke-width="1.2"/><path d="M8 47 H56" stroke="${OL}" stroke-width="2.4" stroke-linecap="round"/>`,
};
function badge(name, opt){
  const [c1, c2] = BADGE_COL[name] || ["#ddd", "#777"];
  const pic = name === "uebung" ? IMGURL["pf-asinus"] : name === "pulla" ? IMGURL["pf-pulla"] : null;
  const inner = pic ? `<clipPath id="bdc-${name}"><circle cx="32" cy="32" r="24.5"/></clipPath><image href="${pic}" x="7" y="7" width="50" height="50" clip-path="url(#bdc-${name})" preserveAspectRatio="xMidYMid slice"/>`
    : `<g filter="url(#bdgl)">${(BADGE_ART[name] || BADGE_ART.start)(opt)}</g>`;
  return `<svg viewBox="0 0 64 64" class="badge" aria-hidden="true"><defs>
    <radialGradient id="bdg-${name}" cx=".38" cy=".3" r=".85"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
    <linearGradient id="bdgr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".4" stop-color="#f4c430"/><stop offset="1" stop-color="#7a5a00"/></linearGradient>
    <filter id="bdgl" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1" result="b"/>
      <feSpecularLighting in="b" surfaceScale="3" specularConstant=".8" specularExponent="20" lighting-color="#fff" result="s"><feDistantLight azimuth="225" elevation="42"/></feSpecularLighting>
      <feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feComposite in="SourceGraphic" in2="s2" operator="arithmetic" k1="0" k2="1" k3=".7" k4="0"/></filter></defs>
    <circle cx="32" cy="33.5" r="30" fill="rgba(0,0,0,.35)"/><circle cx="32" cy="32" r="30" fill="url(#bdgr)" stroke="${OL}" stroke-width="2"/><circle cx="32" cy="32" r="25" fill="url(#bdg-${name})" stroke="#7a5a00" stroke-width="1.5"/>
    ${inner}<path d="M13 22 A22 22 0 0 1 40 9" stroke="#fff" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/></svg>`;
}

/* Kartennadel: Kopf des Kämpfers, auf das Gesicht zentriert (berücksichtigt große/kleine Figuren) */
function pinSVG(key){
  const o = FIGHTERS[key] || {}, s = o.big ? 1.08 : o.small ? .92 : 1;
  const cx = f1(110 + 10 * s), cy = f1(270 - 202 * s), side = f1(98 * s);
  return fighterSVG(key).replace('viewBox="-10 -40 240 320"', `viewBox="${f1(cx - side / 2)} ${f1(cy - side * .52)} ${side} ${side}"`);
}
