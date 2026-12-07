// QR-Poster neu erzeugen: npm install qrcode, dann node qr/make-qr.js (Poster-PNG per Browser-Screenshot von qr-poster.html, 700x1000)
const fs = require('fs'), QR = require('qrcode');
const URL = 'https://nb-gsn.github.io/S27-Paul--Latein2/';
const q = QR.create(URL, {errorCorrectionLevel: 'H'});
const n = q.modules.size, d = q.modules.data;
const cell = 22, pad = 0, S = n * cell;
const isFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7);
const mid = n / 2, hole = 4.6; // freie Mitte für Pulla
let mods = '';
for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
  if (!d[r * n + c] || isFinder(r, c)) continue;
  if (Math.abs(r + .5 - mid) < hole && Math.abs(c + .5 - mid) < hole) continue;
  mods += `<rect x="${c*cell+1.5}" y="${r*cell+1.5}" width="${cell-3}" height="${cell-3}" rx="4"/>`;
}
const finder = (x, y, col) => `<g transform="translate(${x*cell},${y*cell})">
  <rect x="${cell*.5}" y="${cell*.5}" width="${cell*6}" height="${cell*6}" rx="${cell*1.4}" fill="none" stroke="#2a1608" stroke-width="${cell}"/>
  <rect x="${cell*2}" y="${cell*2}" width="${cell*3}" height="${cell*3}" rx="${cell*.8}" fill="#2a1608"/>
  </g>`;
const qrSvg = `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" xmlns="http://www.w3.org/2000/svg"><g fill="#2a1608">${mods}</g>
${finder(0,0,'#e53935')}${finder(n-7,0,'#f4c430')}${finder(0,n-7,'#3fa9f5')}</svg>`;
const art = fs.readFileSync(require('path').join(__dirname, '../src/art.js'), 'utf8');
const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
*{box-sizing:border-box}html,body{margin:0}.ex-hurt,.ex-win,.ex-ko{display:none}
body{width:700px;height:1000px;overflow:hidden;font-family:Inter,sans-serif;color:#fdf6e3;
 background:radial-gradient(ellipse at 50% 30%,#4a1f5c 0%,#22133a 45%,#140b1f 100%);position:relative}
.rays{position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at 50% 38%,rgba(244,196,48,.07) 0 6deg,transparent 6deg 14deg)}
.top{position:relative;text-align:center;padding-top:34px}
.kick{font-family:"JetBrains Mono";font-weight:800;letter-spacing:5px;font-size:15px;color:#f4c430}
.l1{display:block;font-family:"Inter Display";font-weight:900;font-style:italic;text-transform:uppercase;font-size:84px;line-height:.95;color:#ffe066;
 -webkit-text-stroke:4px #7a1c00;paint-order:stroke fill;text-shadow:0 7px 0 #7a1c00,0 12px 20px rgba(0,0,0,.6);letter-spacing:2px;margin-top:10px}
.l2{display:block;font-family:"Inter Display";font-weight:900;font-style:italic;text-transform:uppercase;font-size:44px;color:#fff;-webkit-text-stroke:2px #8e1b1b;paint-order:stroke fill;text-shadow:0 4px 0 #8e1b1b;letter-spacing:8px;margin-top:4px}
.sub{font-family:Georgia,serif;font-style:italic;font-size:19px;color:#e6d8f5;margin-top:14px;line-height:1.35}
.stage{position:absolute;left:0;right:0;top:300px;height:470px}
.card{position:absolute;left:50%;top:0;transform:translateX(-50%);width:430px;height:430px;border-radius:30px;background:#fbf1d6;
 border:6px solid #b8860b;box-shadow:0 0 0 4px #2a1608,0 18px 40px rgba(0,0,0,.6);padding:40px}
.card>svg{width:100%;height:100%;display:block}
.pul{position:absolute;left:50%;top:50%;width:84px;height:84px;transform:translate(-50%,-50%)}
.f{position:absolute;top:150px;width:200px;height:250px}
.f.l{left:-46px}.f.r{right:-46px;transform:scaleX(-1)}
.f svg{width:100%;height:100%;filter:drop-shadow(0 10px 8px rgba(0,0,0,.5))}
.vs{position:absolute;bottom:0}
.bot{position:absolute;left:0;right:0;top:790px;text-align:center}
.cta{font-family:"Inter Display";font-weight:900;font-style:italic;text-transform:uppercase;font-size:40px;color:#ffe066;-webkit-text-stroke:1.5px #7a1c00;paint-order:stroke fill;text-shadow:0 3px 0 #7a1c00;letter-spacing:1px}
.url{font-family:"JetBrains Mono";font-size:18px;color:#c8b8e0;margin-top:10px}
.sand{position:absolute;left:0;right:0;bottom:0;height:90px;background:linear-gradient(#c99a5b,#9c6b34);border-top:5px solid #7a4a1c}
.sand span{position:absolute;left:0!important;right:0;text-align:center;bottom:34px;font-family:"JetBrains Mono";font-weight:800;font-size:12px;letter-spacing:2px;color:#4a2c17}
</style></head><body><div class="rays"></div>
<div class="top"><div class="kick">LATEIN · KLASSE 7 · LEKTION 1–3 + LESETEXT I</div>
<span class="l1">Gladiator</span><span class="l2">der Formen</span>
<div class="sub">Sechs Arenen, ein Kolosseum, ein Boss.<br>Pariere mit Formen, greif an mit Formen, siege mit Latein!</div></div>
<div class="stage"><div class="f l" id="fl"></div><div class="f r" id="fr"></div>
<div class="card">${qrSvg}<div class="pul" id="pul"></div></div></div>
<div class="bot"><div class="cta">Scannen – ab in die Arena!</div><div class="url">nb-gsn.github.io/S27-Paul--Latein2</div></div>
<div class="sand"><span style="left:30px">CAPUA · OSTIA · POMPEJI · KARTHAGO · GERMANIEN · PALATIN · KOLOSSEUM</span></div>
<script>${art}
document.getElementById('fl').innerHTML = fighterSVG('paul');
document.getElementById('fr').innerHTML = fighterSVG('invictus');
document.getElementById('pul').innerHTML = '<svg viewBox="-12 -12 154 154" width="84" height="84"><circle cx="65" cy="65" r="74" fill="#fbf1d6"/>' + pullaInner({helm:true}) + '</svg>';
</script></body></html>`;
fs.writeFileSync(require('path').join(__dirname, 'qr-poster.html'), html);
fs.writeFileSync(require('path').join(__dirname, 'qr-code.svg'), qrSvg);
console.log('modules', n);
