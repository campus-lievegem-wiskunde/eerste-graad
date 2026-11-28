(function(){
/* ============================================================
   1B Modules (B-stroom, Max wiskunde 1B)
   Motor van de 2B-modules. Gebouwd met bron/1B-modules/build.sh uit bron/1B-modules/bron/ en m<n>/.
   Pas de bron aan, niet dit bestand.
   ============================================================ */
const PREFIX = (document.body.dataset.prefix) || '1b_mx_v1_';
const CLres   = (id, ok, info) => { try{ window.CL && window.CL.res(id, ok, info); }catch(e){} };
const CLvraag = id => { try{ window.CL && window.CL.vraag(id); }catch(e){} };
const CLtoets = (key, score, n) => { try{ window.CL && window.CL.toets(key, score, n); }catch(e){} };

/* ---------- kleine hulpjes ---------- */
const el = (tag, cls, html) => { const e = document.createElement(tag); if(cls) e.className = cls; if(html != null) e.innerHTML = html; return e; };
const knop = (cls, html, fn) => { const b = el('button', cls, html); b.type = 'button'; if(fn) b.addEventListener('click', fn); return b; };
/* opslag: localStorage, met een kopie in het geheugen voor als de browser geen opslag toelaat (voorbeeldpagina, privévenster) */
const GEHEUGEN = {};
const lees = k => { try{ const v = localStorage.getItem(PREFIX + k); if(v != null) return JSON.parse(v); }catch(e){} return k in GEHEUGEN ? JSON.parse(GEHEUGEN[k]) : null; };
const bewaar = (k, v) => { GEHEUGEN[k] = JSON.stringify(v); try{ localStorage.setItem(PREFIX + k, GEHEUGEN[k]); }catch(e){} };
const wis = k => { delete GEHEUGEN[k]; try{ localStorage.removeItem(PREFIX + k); }catch(e){} };
const nieuwZaad = () => Math.floor(Math.random() * 2147483646) + 1;

/* toevalsgetallen uit een zaadgetal: dezelfde opgave komt terug na het herladen */
function RNG(seed){
  let h = seed >>> 0;
  const r = () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const R = {
    r,
    int:(a, b) => a + Math.floor(r() * (b - a + 1)),
    /* veelvoud van stap tussen a en b */
    stap:(a, b, s) => s * (Math.ceil(a / s) + Math.floor(r() * (Math.floor(b / s) - Math.ceil(a / s) + 1))),
    pick:a => a[Math.floor(r() * a.length)],
    shuffle:a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; },
    kies:(a, n) => R.shuffle(a).slice(0, n),
    kans:p => r() < p,
    naam:() => R.pick(NAMEN), namen:n => R.kies(NAMEN, n),
    jongen:() => R.pick(JONGENS), meisje:() => R.pick(MEISJES)
  };
  return R;
}
const MEISJES = ['Lien','Noor','Fien','Lotte','Jana','Elise','Febe','Marie','Amber','Lore','Hanne','Yana','Saar','Mila','Nina','Ella','Ines','Zoë','Lina','Aya','Sara','Eva','Julie','Lisa','Amira'];
const JONGENS = ['Arne','Wout','Lars','Seppe','Jonas','Milan','Rune','Kobe','Senne','Jasper','Thibo','Lucas','Mats','Bram','Ferre','Vic','Adam','Nand','Robbe','Emiel','Yusuf','Levi','Mo','Hugo','Tuur'];
const NAMEN = MEISJES.concat(JONGENS);

/* ---------- getallen schrijven (Vlaamse notatie) ---------- */
const rnd = (x, d = 6) => Math.round(x * 10 ** d) / 10 ** d;
const nf = (x, dec) => {
  if(typeof x !== 'number') return String(x);
  const neg = x < -1e-12; let s = dec != null ? Math.abs(x).toFixed(dec) : Math.abs(rnd(x, 6)).toString();
  if(/e/.test(s)) s = Math.abs(x).toFixed(8).replace(/0+$/, '');
  let [g, d] = s.split('.'); if(g.length > 3) g = g.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return (neg ? '-' : '') + g + (d ? ',' + d : '');
};
/* bedrag in euro: altijd twee cijfers na de komma, geen ,00 bij gehele bedragen als kort = true */
const eur = (x, kort) => '€ ' + (kort && Math.abs(x - Math.round(x)) < 1e-9 ? nf(Math.round(x)) : nf(x, 2));
const minN = x => x < 0 ? '-' + nf(-x) : nf(x);              /* minteken zoals in het werkboek: -4 */
const tussen = x => x < 0 ? `(${minN(x)})` : nf(x);           /* negatief getal achter een bewerkingsteken krijgt haakjes */
const X = ' x ', D = ' : ';                                   /* bewerkingstekens zoals in het werkboek */

/* tolerant een getal lezen: komma of punt, spaties, € en eenheden weg, minteken */
function leesGetal(s){
  s = String(s == null ? '' : s).trim().replace(/€|euro/gi, '').replace(/[−–]/g, '-').replace(/\s/g, '');
  s = s.replace(/(cm²|dm²|mm²|km²|m²|km|cm|mm|dm|m|kg|ton|mg|cg|dg|g|ml|cl|dl|l|ha|a|ca|°c|°|uur|u|min)$/i, '');
  s = s.replace(',', '.');
  if(!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
  return Number(s);
}
const norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[.!]$/, '').replace(/\s+/g, ' ').trim();
/* antwoord vergelijken: a is een getal, een tekst of een lijst van aanvaarde antwoorden */
function zelfde(inv, a){
  if(Array.isArray(a)) return a.some(x=>zelfde(inv, x));
  if(a && typeof a === 'object' && !(a instanceof RegExp) && a.min != null){ const x = leesGetal(inv); return isFinite(x) && x >= a.min - 1e-9 && x <= a.max + 1e-9 && (!a.veelvoud || Math.abs(x / a.veelvoud - Math.round(x / a.veelvoud)) < 1e-9); }
  if(typeof a === 'number'){ const x = leesGetal(inv); return isFinite(x) && Math.abs(x - a) < 1e-6; }
  if(a instanceof RegExp) return a.test(norm(inv).replace(/\s/g, '').replace(/[−–]/g, '-'));
  return norm(inv) === norm(a);
};
/* afronden zoals bij schatten: naar het dichtstbijzijnde tiental, honderdtal ... */
const afr = (x, s) => Math.round(x / s) * s;
/* aanvaarde afrondingen van een getal bij het schatten */
function afrondingen(x){
  const r = new Set(); const a = Math.abs(x);
  if(a < 20) [1, 5, 10].forEach(s=>r.add(afr(x, s)));
  else if(a < 100) [10, 5].forEach(s=>r.add(afr(x, s)));
  else if(a < 1000) [10, 100, 50].forEach(s=>r.add(afr(x, s)));
  else [100, 500, 1000].forEach(s=>r.add(afr(x, s)));
  r.delete(0);
  return [...r];
}
const som = a => a.reduce((s, x)=>s + x, 0);
const rij = (n, f) => Array.from({ length:n }, (_, i)=>f(i));

/* ============================================================
   FIGUREN: SVG-hulpjes, geld, getallenas, rooster, assenstelsel
   ============================================================ */
const svg = (w, h, inner, o = {}) => `<svg class="hfig${o.cls ? ' ' + o.cls : ''}" viewBox="0 0 ${w} ${h}" width="${o.b || w}" style="max-width:100%;height:auto" role="img" aria-label="${o.label || 'figuur'}">${inner}</svg>`;
const at = o => (o.cls ? ` class="${o.cls}"` : '') + (o.st ? ` style="${o.st}"` : '') + (o.d ? ` stroke-dasharray="${o.d}"` : '');
const lijn = (x1, y1, x2, y2, o = {}) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w || 2}" stroke-linecap="round"${at(o)}/>`;
const rh = (x, y, w, h, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${o.f || 'none'}" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w == null ? 2 : o.w}"${o.rx ? ` rx="${o.rx}"` : ''}${at(o)}/>`;
const cirkel = (x, y, r, o = {}) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${o.f || 'none'}" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w == null ? 2 : o.w}"${at(o)}/>`;
const tekst = (x, y, t, o = {}) => `<text x="${x}" y="${y}" font-size="${o.s || 15}" text-anchor="${o.a || 'middle'}" fill="${o.f || 'var(--ink)'}" font-weight="${o.wt || 700}" dominant-baseline="central"${at(o)}>${t}</text>`;
const veelhoek = (pts, o = {}) => `<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${o.f || 'none'}" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w == null ? 2 : o.w}" stroke-linejoin="round"${at(o)}/>`;
const pad = (d, o = {}) => `<path d="${d}" fill="${o.f || 'none'}" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w == null ? 2 : o.w}" stroke-linejoin="round" stroke-linecap="round"${at(o)}/>`;

/* rechte hoek in een hoekpunt P met benen naar A en B: een losse L met even lange benen,
   een beetje naar binnen geschoven zodat ze de benen van de hoek niet raakt (Belgische notatie) */
function rhoekL(P, A, B, o = {}){
  const s = o.s || 10, g = o.g || 4;
  const u = (Q)=>{ const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const a = u(A), b = u(B);
  /* hoek van de L ligt op afstand g van beide benen, de benen van de L lopen evenwijdig met de benen van de hoek */
  const c = [P[0] + (a[0] + b[0]) * g, P[1] + (a[1] + b[1]) * g];
  const p1 = [c[0] + a[0] * s, c[1] + a[1] * s], p2 = [c[0] + b[0] * s, c[1] + b[1] * s];
  return `<polyline points="${p1.join(',')} ${c.join(',')} ${p2.join(',')}" fill="none" stroke="${o.k || 'var(--ink)'}" stroke-width="${o.w || 1.6}" stroke-linejoin="miter"/>`;
}

/* ---------- geld ---------- */
const GELD = [50000, 20000, 10000, 5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1];   /* in cent */
const BILJET = { 500:['#9aa3a8','#5f686d'], 1000:['#e0675f','#9d2f29'], 2000:['#5b8fd8','#26508f'], 5000:['#f2a04f','#a85c12'], 10000:['#5fb56a','#2c7a37'], 20000:['#e2c454','#8b7419'], 50000:['#a77cc0','#5d3478'] };
const geldNaam = c => c >= 100 ? '€ ' + (c / 100) : c + ' cent';
const isBiljet = c => c >= 500;
/* één munt of biljet als SVG-fragment met de linkerbovenhoek (of het middelpunt van de munt) op x, y */
function geldStuk(c, x, y){
  if(isBiljet(c)){
    const w = 96 + Math.log2(c / 500) * 6, h = 52 + Math.log2(c / 500) * 2.4, [k, d] = BILJET[c];
    return `<g transform="translate(${x},${y})"><rect width="${w}" height="${h}" rx="5" fill="${k}" stroke="${d}" stroke-width="2"/>`+
      `<rect x="6" y="6" width="${w - 12}" height="${h - 12}" rx="3" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.5"/>`+
      `<circle cx="${w * .7}" cy="${h / 2}" r="${h * .26}" fill="#fff" fill-opacity=".35"/>`+
      `<text x="12" y="${h / 2 + 1}" font-size="${h * .42}" font-weight="800" fill="#fff" dominant-baseline="central">${c / 100}</text>`+
      `<text x="${w - 8}" y="12" font-size="10" font-weight="800" fill="#fff" text-anchor="end" dominant-baseline="central">EURO</text></g>`;
  }
  const r = { 1:15, 2:17, 5:19, 10:18, 20:20, 50:22, 100:21, 200:24 }[c];
  const koper = c <= 5, goud = c >= 10 && c <= 50;
  let s = `<g transform="translate(${x},${y})">`;
  if(koper || goud){ const [f, k] = koper ? ['#d48a55', '#8c4a20'] : ['#e6c45a', '#8f7218']; s += `<circle r="${r}" fill="${f}" stroke="${k}" stroke-width="2"/><circle r="${r - 4}" fill="none" stroke="${k}" stroke-opacity=".45" stroke-width="1"/>`; }
  else { const [buiten, binnen] = c === 100 ? ['#e6c45a', '#cfd4d6'] : ['#cfd4d6', '#e6c45a']; s += `<circle r="${r}" fill="${buiten}" stroke="#6d6d6d" stroke-width="2"/><circle r="${r * .66}" fill="${binnen}" stroke="#6d6d6d" stroke-width="1.2"/>`; }
  const t = c >= 100 ? c / 100 : c, onder = c >= 100 ? 'EURO' : 'CENT';
  s += `<text y="-2" font-size="${r * .78}" font-weight="800" fill="#2b2b2b" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  s += `<text y="${r * .52}" font-size="${Math.max(6, r * .3)}" font-weight="800" fill="#2b2b2b" text-anchor="middle" dominant-baseline="central">${onder}</text></g>`;
  return s;
}
const stukBreedte = c => isBiljet(c) ? 96 + Math.log2(c / 500) * 6 : ({ 1:15, 2:17, 5:19, 10:18, 20:20, 50:22, 100:21, 200:24 }[c]) * 2;
const stukHoogte = c => isBiljet(c) ? 52 + Math.log2(c / 500) * 2.4 : stukBreedte(c);
/* een hoopje geld: biljetten en munten in rijen, breedte maxB */
function geldFig(stukken, o = {}){
  const maxB = o.b || 360, gap = 8; let x = gap, y = gap, rijH = 0, inner = '';
  const lijst = stukken.slice().sort((a, b)=>b - a);
  let vorigBiljet = null;
  lijst.forEach(c=>{
    const w = stukBreedte(c), h = stukHoogte(c), bi = isBiljet(c);
    if(vorigBiljet !== null && vorigBiljet !== bi && x > gap){ x = gap; y += rijH + gap; rijH = 0; }
    if(x + w > maxB - gap){ x = gap; y += rijH + gap; rijH = 0; }
    inner += bi ? geldStuk(c, x, y) : geldStuk(c, x + w / 2, y + h / 2);
    x += w + gap; rijH = Math.max(rijH, h); vorigBiljet = bi;
  });
  return svg(maxB, y + rijH + gap, inner, { label:o.label || 'geld', cls:'geldfig', b:o.bw });
}
const geldSvg = c => { const w = stukBreedte(c) + 4, h = stukHoogte(c) + 4; return svg(w, h, isBiljet(c) ? geldStuk(c, 2, 2) : geldStuk(c, w / 2, h / 2), { label:geldNaam(c), cls:'stuk' }); };
/* zo weinig mogelijk munten en biljetten (in cent) */
function gepast(cent, soorten = GELD){ const uit = []; let r = Math.round(cent); soorten.forEach(c=>{ while(r >= c){ uit.push(c); r -= c; } }); return uit; }

/* ---------- getallenas (thermometer die plat ligt) ---------- */
function getallenas(a, b, o = {}){
  const n = b - a, w = o.b || 560, m = 22, st = (w - 2 * m) / n, y = 34;
  let s = lijn(m - 8, y, w - m + 8, y, { w:2 }) + pad(`M${w - m + 8} ${y - 5} L${w - m + 16} ${y} L${w - m + 8} ${y + 5}`, { w:2 });
  for(let i = 0; i <= n; i++){ const x = m + i * st, v = a + i; s += lijn(x, y - 6, x, y + 6, { w:v === 0 ? 2.5 : 1.5 }) + tekst(x, y + 18, minN(v), { s:13, wt:v === 0 ? 800 : 600 }); }
  if(o.van != null && o.naar != null){
    const x1 = m + (o.van - a) * st, x2 = m + (o.naar - a) * st, k = o.naar >= o.van ? 'var(--ok)' : 'var(--accent-dark)';
    s += pad(`M${x1} ${y - 8} Q${(x1 + x2) / 2} ${y - 34} ${x2} ${y - 8}`, { k, w:2.5 }) + cirkel(x1, y, 5, { f:'var(--orange)', k:'var(--orange)' });
    s += tekst((x1 + x2) / 2, y - 30, (o.naar >= o.van ? '+' : '–') + Math.abs(o.naar - o.van), { s:13, f:k });
  }
  return svg(w, y + 32, s, { label:'getallenas' });
}

/* ---------- rooster met letters (horizontaal, groen) en cijfers (verticaal, rood) ---------- */
const LETTERS = 'ABCDEFGHIJKLMNOP';
/* vak = { k:'C', r:4 }; o.inhoud(k, r) geeft extra SVG voor een vak, o.vul(k, r) een vulkleur */
function letterRooster(kol, rijen, o = {}){
  const c = o.cel || 34, m = 28, W = m + kol * c + 6, H = rijen * c + m + 6;
  let s = '';
  for(let i = 0; i < kol; i++) for(let j = 0; j < rijen; j++){
    const k = LETTERS[i], r = rijen - j, x = m + i * c, y = 6 + j * c;
    const f = o.vul ? o.vul(k, r) : null;
    s += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${f || 'var(--card)'}" stroke="var(--border)" stroke-width="1.2" data-vak="${k}${r}" class="vak"/>`;
    if(o.inhoud) s += o.inhoud(k, r, x, y, c) || '';
  }
  s += rh(m, 6, kol * c, rijen * c, { w:1.8, k:'var(--ink-soft)' });
  for(let i = 0; i < kol; i++) s += tekst(m + i * c + c / 2, 6 + rijen * c + 13, LETTERS[i], { s:14, f:'var(--as-x)', wt:800 });
  for(let j = 0; j < rijen; j++) s += tekst(m - 13, 6 + j * c + c / 2, rijen - j, { s:14, f:'var(--as-y)', wt:800 });
  return svg(W, H, s, { label:'rooster', cls:'rooster' + (o.cls ? ' ' + o.cls : ''), b:o.b });
}

/* ---------- assenstelsel: x-as groen, y-as rood ----------
   o = { min, max, cel, punten:[{n, x, y}], lijnen:[[x1,y1,x2,y2]], veelhoek:[[x,y],...] } */
function assenstelsel(o = {}){
  const mn = o.min == null ? -5 : o.min, mx = o.max == null ? 5 : o.max, c = o.cel || 30, n = mx - mn, m = 24;
  const W = n * c + 2 * m + 18, H = n * c + 2 * m + 12;
  const X0 = m + (0 - mn) * c, Y0 = m + 12 + (mx - 0) * c;
  const px = x => m + (x - mn) * c, py = y => m + 12 + (mx - y) * c;
  let s = '';
  for(let i = 0; i <= n; i++){ s += lijn(px(mn + i), py(mx), px(mn + i), py(mn), { k:'var(--border)', w:1 }) + lijn(px(mn), py(mn + i), px(mx), py(mn + i), { k:'var(--border)', w:1 }); }
  /* x-as groen, y-as rood, met pijl en naam */
  s += lijn(px(mn) - 6, Y0, px(mx) + 12, Y0, { k:'var(--as-x)', w:2.4 }) + pad(`M${px(mx) + 6} ${Y0 - 5} L${px(mx) + 14} ${Y0} L${px(mx) + 6} ${Y0 + 5}`, { k:'var(--as-x)', w:2.4 });
  s += lijn(X0, py(mn) + 6, X0, py(mx) - 14, { k:'var(--as-y)', w:2.4 }) + pad(`M${X0 - 5} ${py(mx) - 8} L${X0} ${py(mx) - 16} L${X0 + 5} ${py(mx) - 8}`, { k:'var(--as-y)', w:2.4 });
  s += tekst(px(mx) + 14, Y0 + 15, 'x', { s:15, f:'var(--as-x)', wt:800, st:'font-style:italic' }) + tekst(X0 - 13, py(mx) - 14, 'y', { s:15, f:'var(--as-y)', wt:800, st:'font-style:italic' });
  for(let v = mn; v <= mx; v++){ if(v === 0) continue;
    s += tekst(px(v), Y0 + 13, minN(v), { s:11.5, f:'var(--as-x)', wt:700 });
    s += tekst(X0 - 9, py(v), minN(v), { s:11.5, f:'var(--as-y)', wt:700, a:'end' }); }
  s += tekst(X0 - 8, Y0 + 12, '0', { s:11.5, wt:700, a:'end' });
  (o.veelhoeken || []).forEach(v=>{ s += veelhoek(v.p.map(([x, y])=>[px(x), py(y)]), { k:v.k || 'var(--accent-dark)', f:v.f || 'none', w:2.2 }); });
  (o.lijnen || []).forEach(([x1, y1, x2, y2, k])=>{ s += lijn(px(x1), py(y1), px(x2), py(y2), { k:k || 'var(--accent-dark)', w:2.2 }); });
  (o.punten || []).forEach(p=>{ s += cirkel(px(p.x), py(p.y), 4.5, { f:p.k || 'var(--ink)', k:p.k || 'var(--ink)' }) + (p.n ? tekst(px(p.x) + 9, py(p.y) - 10, p.n, { s:14, a:'start', f:p.k || 'var(--ink)' }) : ''); });
  return { html:svg(W, H, s + (o.extra ? o.extra(px, py) : ''), { label:'assenstelsel', cls:'assen', b:o.b }), px, py, W, H, c, mn, mx };
}
const coord = (n, x, y) => `${n}(${minN(x)},${minN(y)})`;

/* ============================================================
   MOTOR: kaarten met nieuwe opgave, controle, hints, oplossing, toon mij hoe
   ============================================================
   Een kaart: K({ id, titel, niv:1|2|3, maak(R) }) met niv 1 = basis, 2 = oefenen, 3 = verdieping.
   maak(R) geeft { tekst, fig, vragen:[...], sol, toon:[stappen], q2, figRechts }.
   Een vraag: { t, a, soort:'getal'|'tekst'|'keuze'|'multi'|'eigen', voor, na, w, keuzes, geld, hint:[{t, a, voor, na, meer}], uitleg }.
   Staat in de tekst of figuur een <span data-v="i"></span>, dan komt het invulvak van vraag i daar.
   Het aantal vragen van een kaart ligt vast (het dashboard telt ze). */
const KAARTEN = {};
const K = def => { KAARTEN[def.id] = def; return def; };
const NIV = { 1:['basis', 'l1'], 2:['oefenen', 'l2'], 3:['verdieping', 'l3'] };
const maakKaart = (kid, seed) => { const inst = KAARTEN[kid].maak(RNG(seed)); inst.vragen = inst.vragen || []; return inst; };

/* ---------- één invulvak, keuze of eigen vraag ---------- */
function vraagInvoer(v, val, zet, o = {}){
  const box = el('span', 'vin');
  if(v.soort === 'keuze' || v.soort === 'multi'){
    const ch = el('span', 'choices kz' + (v.kol ? ' kol' : ''));
    const opts = v.keuzes.map((k, i)=>{
      const b = knop('opt', k, ()=>{ if(box.dataset.dicht) return;
        if(v.soort === 'keuze'){ zet(i); opts.forEach((x, j)=>x.classList.toggle('chosen', j === i)); }
        else { const cur = new Set(Array.isArray(box._val) ? box._val : []); cur.has(i) ? cur.delete(i) : cur.add(i); const arr = [...cur].sort((a, b)=>a - b); box._val = arr; zet(arr); b.classList.toggle('chosen', cur.has(i)); b.setAttribute('aria-pressed', String(cur.has(i))); }
      });
      if(v.soort === 'keuze' ? val === i : Array.isArray(val) && val.includes(i)) b.classList.add('chosen');
      ch.append(b); return b;
    });
    box._val = val; box.append(ch); box._opts = opts;
    box._markeer = (ok, juistTonen)=>{ opts.forEach((b, j)=>{ const juist = v.soort === 'keuze' ? j === v.a : v.a.includes(j); const gek = b.classList.contains('chosen');
      b.classList.toggle('good', gek && juist); b.classList.toggle('wrong', gek && !juist);
      if(juistTonen && juist && !gek){ b.classList.add('chosen', 'good', 'gemist'); } }); };
    box._wis = ()=>opts.forEach(b=>b.classList.remove('good', 'wrong'));
    return box;
  }
  if(v.soort === 'eigen'){ v.eigen.maak(box, val, zet); box._markeer = ok=>{ box.classList.toggle('e-ok', ok); box.classList.toggle('e-bad', !ok); }; box._wis = ()=>box.classList.remove('e-ok', 'e-bad'); return box; }
  if(v.voor) box.append(el('span', 'unit voor', v.voor));
  const inp = el('input', 'inp ' + (v.w || (v.soort === 'tekst' ? 'md' : 'xs'))); inp.autocomplete = 'off'; inp.spellcheck = false;
  if(v.soort !== 'tekst') inp.inputMode = 'decimal';
  inp.setAttribute('aria-label', v.label || String(v.t || 'antwoord').replace(/<[^>]+>/g, '').slice(0, 80) || 'antwoord');
  if(val != null) inp.value = val;
  inp.addEventListener('input', ()=>{ zet(inp.value); inp.classList.remove('ok', 'bad'); });
  if(o.enter) inp.addEventListener('keydown', e=>{ if(e.key === 'Enter'){ e.preventDefault(); o.enter(); } });
  box.append(inp); if(v.na) box.append(el('span', 'unit na', v.na));
  box._inp = inp;
  box._markeer = ok=>{ inp.classList.toggle('ok', ok); inp.classList.toggle('bad', !ok); };
  box._wis = ()=>inp.classList.remove('ok', 'bad');
  return box;
}
const leeg = (v, val) => val == null || val === '' || (Array.isArray(val) && !val.length && v.soort !== 'multi');
function vraagJuist(v, val){
  if(v.soort === 'keuze') return val === v.a;
  if(v.soort === 'multi') return Array.isArray(val) && val.length === v.a.length && v.a.every(x=>val.includes(x));
  if(v.soort === 'eigen') return !!v.eigen.check(val);
  return zelfde(val, v.a);
}
const antwTekst = v => {
  if(v.toonA) return v.toonA;
  if(v.soort === 'keuze') return v.keuzes[v.a].replace(/<[^>]+>/g, '');
  if(v.soort === 'multi') return v.a.map(i=>v.keuzes[i].replace(/<[^>]+>/g, '')).join(', ');
  if(v.soort === 'eigen') return v.eigen.tekst || '';
  const a = Array.isArray(v.a) ? v.a[0] : v.a;
  return (v.voor ? v.voor + ' ' : '') + (typeof a === 'number' ? (v.geld ? nf(a, 2) : nf(a)) : a) + (v.na ? ' ' + v.na : '');
};
/* bedrag met twee cijfers na de komma? */
const tweeDec = s => !/[.,]/.test(String(s).trim()) || /[.,]\d\d\s*$/.test(String(s).trim());

/* een juist antwoord voor een vraag (enkel voor de testscripts) */
function voorbeeldAntw(v){
  if(v.soort === 'keuze' || v.soort === 'multi') return v.a;
  if(v.soort === 'eigen' || v.voorbeeld != null) return v.voorbeeld;
  let a = Array.isArray(v.a) ? v.a[0] : v.a; if(a && typeof a === 'object' && a.min != null) a = Math.round((a.min + a.max) / 2);
  return typeof a === 'number' ? String(a).replace('.', ',') : a;
}

/* ---------- invulbare hint: tussenstappen met eigen vakjes ---------- */
function hintBlok(stappen, titel){
  const box = el('div', 'hint'); box.hidden = true;
  box.append(el('p', 'hint-kop', titel || '💡 <b>Hint</b>: reken stap voor stap. Je kan elke stap apart controleren.'));
  stappen.forEach((s, i)=>{
    const r = el('div', 'hstap'); r.append(el('span', 'hnr', String(i + 1)));
    const inh = el('div', 'hinh'); inh.append(el('div', 'hv', s.t));
    if(s.a != null){
      const rijE = el('div', 'hrij'); const vv = { a:s.a, voor:s.voor, na:s.na, w:s.w || (typeof s.a === 'string' || (Array.isArray(s.a) && typeof s.a[0] === 'string') ? 'md' : 'xs'), soort:typeof s.a === 'string' ? 'tekst' : 'getal', label:'hint stap ' + (i + 1) };
      let val = ''; const fb = el('span', 'fb');
      const ctl = ()=>{ const ok = zelfde(val, s.a); inv._markeer(ok); fb.className = 'fb ' + (ok ? 'ok' : 'bad'); fb.textContent = ok ? 'Juist!' : 'Nog niet juist.'; };
      const inv = vraagInvoer(vv, '', x=>{ val = x; fb.textContent = ''; }, { enter:ctl });
      rijE.append(inv, knop('btn ghost klein', 'Controleer', ctl), fb); inh.append(rijE);
    }
    if(s.meer){ const m = el('div', 'meer', s.meer); m.hidden = true; inh.append(knop('linkbtn', '🔍 Meer uitleg', ()=>{ m.hidden = !m.hidden; }), m); }
    r.append(inh); box.append(r);
  });
  return box;
}

/* ---------- toon mij hoe: stappen met vorige en volgende (speelt niet vanzelf af) ---------- */
function toonBlok(stappen){
  const box = el('div', 'toon'); box.hidden = true; let i = 0;
  const kop = el('div', 'toon-kop'), inh = el('div', 'toon-inh');
  const vor = knop('btn ghost klein', '◀ Vorige', ()=>{ if(i > 0){ i--; teken(); } }), vol = knop('btn klein', 'Volgende ▶', ()=>{ if(i < stappen.length - 1){ i++; teken(); } });
  const nr = el('span', 'toon-nr');
  kop.append(el('b', '', 'Zo doe je het'), nr, vor, vol);
  box.append(kop, inh);
  function teken(){ inh.innerHTML = stappen[i]; nr.textContent = `stap ${i + 1} van ${stappen.length}`; vor.disabled = i === 0; vol.disabled = i === stappen.length - 1; }
  box._open = ()=>{ i = 0; teken(); };
  return box;
}

/* ---------- één kaart ----------
   o.sec = onderdeel-id, o.nr = kaartnummer (voor de titel), o.telt = vragen tellen voor het dashboard */
function kaartEl(sec, kid, o = {}){
  const def = KAARTEN[kid]; const key = 'k_' + kid, telt = o.telt !== false;
  const card = el('div', 'card kaart'); card.dataset.kaart = kid;
  let st = lees(key);
  if(!st || !st.seed){ st = { seed:nieuwZaad(), v:{}, ok:{} }; bewaar(key, st); }
  const save = ()=>bewaar(key, st);
  function teken(){
    card.innerHTML = '';
    const inst = maakKaart(kid, st.seed), vr = inst.vragen, fbV = [];
    const [nivT, nivC] = NIV[def.niv || 2];
    const head = el('div', 'card-head', `<h3>${def.titel}<span class="lvl-badge ${nivC}">${nivT}</span></h3>`);
    const rb = knop('refresh-btn', '↻ Nieuwe opgave', ()=>{ st = { seed:nieuwZaad(), v:{}, ok:{} }; save(); teken(); });
    rb.title = 'Dezelfde oefening met nieuwe getallen'; head.append(rb); card.append(head);
    const body = el('div', 'kbody' + (inst.fig && !inst.boven ? ' met-fig' : '') + (inst.figRechts ? ' fig-rechts' : '') + (inst.breed ? ' breed' : ''));
    if(inst.fig){ const f = el('div', 'kfig', inst.fig); body.append(f); }
    const main = el('div', 'kmain'); body.append(main);
    if(inst.tekst) main.append(el('div', 'ktekst', inst.tekst));
    const lijst = el('div', 'vragen' + (inst.q2 ? ' q2' : '') + (inst.q3 ? ' q3' : ''));
    main.append(lijst); card.append(body);
    const invs = [];
    vr.forEach((v, i)=>{
      if(telt) CLvraag(`${sec}_${kid}_${i}`);
      const inv = vraagInvoer(v, st.v[i], x=>{ st.v[i] = x; delete st.ok[i]; save(); fbV[i] && (fbV[i].textContent = ''); }, { enter:()=>controle() });
      invs.push(inv);
      const slot = card.querySelector(`[data-v="${i}"]`);
      if(slot){ slot.append(inv); slot.classList.add('slot'); return; }
      const q = el('div', 'q');
      if(v.t != null && v.t !== ''){ const qt = el('div', 'q-text' + (v.soort === 'keuze' || v.soort === 'multi' || v.soort === 'eigen' || v.blok ? ' block' : ''), `<span class="qt">${v.t}</span>`); if(v.soort === 'keuze' || v.soort === 'multi' || v.soort === 'eigen' || v.blok){ q.append(qt); q.append(inv); } else { qt.append(inv); q.append(qt); } }
      else q.append(inv);
      if(v.hint){ const hb = hintBlok(v.hint); q.append(knop('linkbtn hintlink', '💡 Hint', ()=>{ hb.hidden = !hb.hidden; }), hb); }
      const f = el('div', 'fb vfb'); fbV[i] = f; q.append(f);
      lijst.append(q);
    });
    const act = el('div', 'q-act'), fb = el('div', 'fb kfb');
    act.append(knop('btn', 'Controleer', ()=>controle()));
    const ib = knop('btn ghost ibn-btn', '🤔 Ik begrijp het niet', ()=>ikBegrijpHetNiet(kid, st.seed, ib)); ib.title = 'Uitleg en een opgelost voorbeeld met andere getallen'; act.append(ib);
    let hb = null, tb = null;
    if(inst.hint && def.niv !== 3){ hb = hintBlok(inst.hint); act.append(knop('btn ghost', '💡 Hint', ()=>{ hb.hidden = !hb.hidden; })); }
    if(inst.toon){ tb = toonBlok(inst.toon); act.append(knop('btn ghost demo-btn', '▶ Toon mij hoe', ()=>{ tb.hidden = !tb.hidden; if(!tb.hidden) tb._open(); })); }
    const sol = el('div', 'sol', inst.sol || vr.map((v, i)=>`${vr.length > 1 ? (i + 1) + '. ' : ''}${antwTekst(v)}`).join('<br>')); sol.hidden = true;
    const sl = knop('linkbtn', 'Toon oplossing', ()=>{ sol.hidden = !sol.hidden; sl.textContent = sol.hidden ? 'Toon oplossing' : 'Verberg oplossing'; });
    sl.hidden = !st.n; act.append(sl);
    main.append(act, fb); if(hb) main.append(hb); main.append(sol); if(tb) card.append(tb);
    function controle(){
      let nJ = 0, nL = 0, geldTip = false;
      vr.forEach((v, i)=>{
        const val = st.v[i]; invs[i]._wis();
        if(leeg(v, val)){ nL++; return; }
        const ok = vraagJuist(v, val); st.ok[i] = ok ? 1 : 0; invs[i]._markeer(ok);
        if(ok) nJ++; else if(v.uitleg && fbV[i]){ fbV[i].className = 'fb vfb bad'; fbV[i].innerHTML = v.uitleg; }
        if(ok && v.geld && !tweeDec(val)) geldTip = true;
        if(telt) CLres(`${sec}_${kid}_${i}`, ok);
      });
      st.n = (st.n || 0) + 1; save(); sl.hidden = false;
      const n = vr.length;
      if(nL === n){ fb.className = 'fb kfb bad'; fb.textContent = 'Vul eerst je antwoord' + (n > 1 ? 'en' : '') + ' in.'; return; }
      if(nJ === n){ fb.className = 'fb kfb ok'; fb.innerHTML = 'Juist!' + (n > 2 ? ' Alles klopt.' : '') + (geldTip ? ' <span class="tipje">Tip: bij een bedrag in euro schrijf je twee cijfers na de komma, bv. 12,50.</span>' : ''); }
      else { fb.className = 'fb kfb bad'; fb.innerHTML = 'Nog niet juist.' + (n > 1 ? ` ${nJ} van de ${n} antwoorden ${nJ === 1 ? 'is' : 'zijn'} juist.` : '') + (nL ? ` Nog ${nL} leeg.` : '') + ((hb || vr.some(v=>v.hint)) && nJ < n ? ' Probeer opnieuw of klik op <b>💡 Hint</b>.' : ' Probeer opnieuw.') + (geldTip ? ' <span class="tipje">Tip: bij een bedrag in euro schrijf je twee cijfers na de komma.</span>' : ''); }
    }
    /* bewaarde controle opnieuw tonen */
    vr.forEach((v, i)=>{ if(st.ok[i] != null && !leeg(v, st.v[i])) invs[i]._markeer(!!st.ok[i]); });
    if(inst.mount) inst.mount(card);
    if(o.na) o.na(card, inst);
  }
  card._vulJuist = ()=>{ const inst = maakKaart(kid, st.seed); st.v = {}; inst.vragen.forEach((v, i)=>{ st.v[i] = voorbeeldAntw(v); }); save(); teken(); };
  teken();
  return card;
}

/* ---------- Ik begrijp het niet: uitleg en een opgelost voorbeeld met andere getallen ----------
   De uitleg per kaart staat in m<n>/60_uitleg.js: UITLEG({ kaartid:'html', ... }).
   Het voorbeeld is dezelfde kaart met een ander zaadgetal: nooit de opgave die de leerling voor zich heeft.
   Er wordt niets bewaard en niets doorgegeven aan het dashboard. */
const UITLEG = o => Object.entries(o).forEach(([k, u])=>{ if(KAARTEN[k]) KAARTEN[k].uitleg = u; });
const vingerafdruk = inst => JSON.stringify([inst.tekst, inst.fig, inst.vragen.map(v=>[v.t, String(v.a), v.voorbeeld, v.keuzes])]);
function voorbeeldZaad(kid, seed, ook){
  const weg = new Set([vingerafdruk(maakKaart(kid, seed))].concat(ook || []));
  let z = null; for(let p = 0; p < 30; p++){ z = nieuwZaad(); if(!weg.has(vingerafdruk(maakKaart(kid, z)))) return z; }
  return z;
}
/* een kaart in leesstand: alle antwoorden ingevuld en groen, met de uitgewerkte oplossing */
function voorbeeldBlok(kid, z){
  const inst = maakKaart(kid, z), vr = inst.vragen;
  const box = el('div', 'kaart vb-kaart');
  const body = el('div', 'kbody' + (inst.fig && !inst.boven ? ' met-fig' : '') + (inst.figRechts ? ' fig-rechts' : '') + (inst.breed ? ' breed' : ''));
  if(inst.fig) body.append(el('div', 'kfig', inst.fig));
  const main = el('div', 'kmain'); body.append(main);
  if(inst.tekst) main.append(el('div', 'ktekst', inst.tekst));
  const lijst = el('div', 'vragen' + (inst.q2 ? ' q2' : '') + (inst.q3 ? ' q3' : '')); main.append(lijst); box.append(body);
  vr.forEach((v, i)=>{
    const inv = vraagInvoer(v, voorbeeldAntw(v), ()=>{}); inv.dataset.dicht = '1'; if(inv._inp){ inv._inp.readOnly = true; inv._inp.tabIndex = -1; }
    inv._markeer(true); inv.classList.add('vb-vin');
    const slot = box.querySelector(`[data-v="${i}"]`);
    if(slot){ slot.append(inv); slot.classList.add('slot'); return; }
    const q = el('div', 'q'), blok = v.soort === 'keuze' || v.soort === 'multi' || v.soort === 'eigen' || v.blok;
    if(v.t != null && v.t !== ''){ const qt = el('div', 'q-text' + (blok ? ' block' : ''), `<span class="qt">${v.t}</span>`); if(blok) q.append(qt, inv); else { qt.append(inv); q.append(qt); } }
    else q.append(inv);
    if(v.soort === 'eigen' && v.eigen.tekst) q.append(el('div', 'vb-antw', 'Antwoord: <b>' + v.eigen.tekst + '</b>'));
    lijst.append(q);
  });
  main.append(el('div', 'sol vb-sol', '<b>Zo los je het op</b><br>' + (inst.sol || vr.map((v, i)=>`${vr.length > 1 ? (i + 1) + '. ' : ''}${antwTekst(v)}`).join('<br>'))));
  if(inst.mount){ try{ inst.mount(box); }catch(e){} }
  return box;
}
function ikBegrijpHetNiet(kid, seed, terug){
  const def = KAARTEN[kid], gezien = [];
  const ov = el('div', 'ibn-over'), v = el('div', 'ibn-venster');
  v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Uitleg bij ' + def.titel); v.tabIndex = -1;
  const kop = el('div', 'ibn-kop', `<h2>🤔 Uitleg bij: ${def.titel}</h2>`);
  const sluit = ()=>{ ov.remove(); document.body.classList.remove('ibn-open'); document.removeEventListener('keydown', esc); try{ terug && terug.focus(); }catch(e){} };
  const esc = e=>{ if(e.key === 'Escape') sluit(); };
  kop.append(knop('ibn-x', '✕', sluit));
  const uit = el('div', 'ibn-uitleg', '<h3>Zo werkt het</h3>' + (def.uitleg || '<p>Lees de opgave rustig. Zoek welke gegevens je nodig hebt en kijk naar het voorbeeld hieronder.</p>'));
  const vbKop = el('div', 'ibn-vbkop', '<h3>Een voorbeeld</h3><p>Dit is een <b>andere opgave</b> van dezelfde soort, al opgelost. Je eigen oefening los je daarna zelf op.</p>');
  const vbVak = el('div', 'ibn-vb');
  const nog = knop('btn ghost', '↻ Nog een voorbeeld', ()=>toonVb());
  const terugKnop = knop('btn', 'Terug naar mijn oefening', sluit);
  const voet = el('div', 'ibn-voet'); voet.append(nog, terugKnop);
  function toonVb(){ const z = voorbeeldZaad(kid, seed, gezien); gezien.push(vingerafdruk(maakKaart(kid, z))); vbVak.innerHTML = ''; vbVak.append(voorbeeldBlok(kid, z)); vbVak.scrollTop = 0; }
  v.append(kop, uit, vbKop, vbVak, voet); ov.append(v);
  ov.addEventListener('click', e=>{ if(e.target === ov) sluit(); });
  document.addEventListener('keydown', esc);
  document.body.append(ov); document.body.classList.add('ibn-open'); toonVb(); v.focus();
  return v;
}

/* ---------- rekenmachine: het gedeelde basisrekentoestel van de B-stroom (gedeeld/basisrekentoestel.js) ----------
   Is dat toestel er niet (oude kop.js of voorbeeldpagina), dan opent een eenvoudig eigen venster. */
let RM = null;
function rekenmachine(){
  if(window.Basisrekentoestel && typeof window.Basisrekentoestel.wissel === 'function'){ window.Basisrekentoestel.wissel(); return; }
  if(RM){ RM.hidden = !RM.hidden; return; }
  const p = el('div', 'rm-venster'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'rekenmachine');
  const balk = el('div', 'rm-balk', '<span>Rekenmachine</span>'); balk.append(knop('rm-x', '✕', ()=>{ p.hidden = true; }));
  const sch = el('div', 'rm-scherm'), somV = el('div', 'rm-som'), uit = el('div', 'rm-uit', '0'); sch.append(somV, uit);
  const keys = el('div', 'rm-keys');
  let expr = '', klaar = false;
  const toon = ()=>{ somV.textContent = expr.replace(/\*/g, ' × ').replace(/\//g, ' ÷ ').replace(/\+/g, ' + ').replace(/-/g, ' − ').replace(/\./g, ','); };
  const reken = e=>{ if(!/^[\d.+\-*/() ]+$/.test(e)) return NaN; try{ const r = Function('"use strict";return (' + e + ')')(); return isFinite(r) ? r : NaN; }catch(x){ return NaN; } };
  const druk = k=>{
    if(k === 'C'){ expr = ''; uit.textContent = '0'; klaar = false; toon(); return; }
    if(k === '⌫'){ expr = expr.slice(0, -1); toon(); return; }
    if(k === '='){ const r = reken(expr); uit.textContent = isNaN(r) ? 'Fout' : nf(rnd(r, 8)); klaar = !isNaN(r); if(klaar) RM._ans = rnd(r, 8); return; }
    const op = '+-*/'.includes(k);
    if(klaar){ expr = op ? String(RM._ans) : ''; klaar = false; }
    if(k === ',') k = '.';
    expr += k; toon();
  };
  [['7','7'],['8','8'],['9','9'],['÷','/'],['4','4'],['5','5'],['6','6'],['×','*'],['1','1'],['2','2'],['3','3'],['−','-'],['0','0'],[',',','],['=','='],['+','+'],['C','C'],['⌫','⌫'],['(','('],[')',')']].forEach(([t, k])=>{
    keys.append(knop('rm-k' + ('/*-+'.includes(k) ? ' op' : '') + (k === '=' ? ' is' : ''), t, ()=>druk(k))); });
  p.append(balk, sch, keys); document.body.append(p); RM = p; p.tabIndex = -1;
  let sx, sy, ox, oy;
  balk.addEventListener('pointerdown', e=>{ if(e.target.closest('button')) return; sx = e.clientX; sy = e.clientY; const r = p.getBoundingClientRect(); ox = r.left; oy = r.top; balk.setPointerCapture(e.pointerId); });
  balk.addEventListener('pointermove', e=>{ if(sx == null) return; p.style.left = Math.max(0, Math.min(innerWidth - 60, ox + e.clientX - sx)) + 'px'; p.style.top = Math.max(0, Math.min(innerHeight - 40, oy + e.clientY - sy)) + 'px'; p.style.right = 'auto'; p.style.bottom = 'auto'; });
  balk.addEventListener('pointerup', ()=>{ sx = null; });
  p.focus();
}

/* ---------- eigen vraag: betalen met munten en biljetten (klikken) ----------
   doel in cent; o.min: zo weinig mogelijk stukken vereist; o.soorten: welke munten en biljetten aanklikbaar zijn */
function geldKlik(doel, o = {}){
  const soorten = o.soorten || GELD.filter(c=>c <= Math.max(doel * 2, 500) && c >= (o.kleinste || 1));
  const minimaal = gepast(doel).length;
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:(o.oplossing || gepast(doel)).slice(),
    toonA:(o.oplossing || gepast(doel)).map(geldNaam).join(' + '),
    eigen:{
      tekst:(o.oplossing || gepast(doel)).map(geldNaam).join(' + '),
      maak(box, val, zet){
        let lijst = Array.isArray(val) ? val.slice() : [];
        const bak = el('div', 'gk-bak'), tot = el('div', 'gk-tot'), kies = el('div', 'gk-kies');
        soorten.forEach(c=>{ const b = knop('gk-stuk', geldSvg(c), ()=>{ if(box.dataset.dicht) return; lijst.push(c); lijst.sort((a, b)=>b - a); zet(lijst.slice()); teken(); }); b.title = geldNaam(c) + ' toevoegen'; b.setAttribute('aria-label', geldNaam(c) + ' toevoegen'); kies.append(b); });
        function teken(){
          bak.innerHTML = ''; box.classList.remove('e-ok', 'e-bad');
          if(!lijst.length) bak.append(el('span', 'gk-leeg', 'Klik hieronder op munten en biljetten.'));
          lijst.forEach((c, i)=>{ const b = knop('gk-stuk in', geldSvg(c), ()=>{ lijst.splice(i, 1); zet(lijst.slice()); teken(); }); b.title = 'Klik om terug te leggen'; b.setAttribute('aria-label', geldNaam(c) + ' terugleggen'); bak.append(b); });
          tot.innerHTML = `Samen: <b>${eur(som(lijst) / 100)}</b> · ${lijst.length} ${lijst.length === 1 ? 'stuk' : 'stukken'}`;
        }
        box.append(el('div', 'gk-lbl', 'Jouw geld:'), bak, tot, el('div', 'gk-lbl', 'Kies:'), kies); teken();
      },
      check(val){ return Array.isArray(val) && som(val) === doel && (o.aantal ? val.length === o.aantal : (o.min === false || val.length === minimaal)); }
    },
    uitleg:o.aantal ? `Kijk na: is het samen ${eur(doel / 100)}? Gebruik je precies ${o.aantal} munten?` : o.min === false ? 'Het bedrag klopt nog niet.' : 'Kijk na: klopt het bedrag? Gebruik je zo weinig mogelijk munten en biljetten? Begin met het grootste biljet dat past.'
  };
}

/* ============================================================
   KLIKVRAGEN: vakken in een rooster, punten in een assenstelsel (module 3 en 4)
   ============================================================ */
const vakA = (k, r) => [`${k}${r}`, `${k.toLowerCase()}${r}`, `${k} ${r}`, `${k.toLowerCase()} ${r}`];
const vakT = (k, r) => `<span class="vk"><span class="cx">${k}</span><span class="cy">${r}</span></span>`;
/* ---------- eigen vraag: vakken aanklikken in een letterrooster ---------- */
function klikVakken(kol, rijen, juist, o = {}){
  const J = new Set(juist);
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:juist.slice(), toonA:juist.join(', '),
    eigen:{ tekst:juist.join(', '),
      maak(box, val, zet){
        let sel = new Set(Array.isArray(val) ? val : []); const wrap = el('div', 'e-rand'); const lijst = el('div', 'gk-tot');
        function teken(){ wrap.innerHTML = letterRooster(kol, rijen, { cel:o.cel || 30, cls:'klikfig', vul:(k, r)=>sel.has(k + r) ? 'var(--orange)' : (o.vul ? o.vul(k, r) : null), inhoud:o.inhoud });
          lijst.innerHTML = sel.size ? 'Aangeklikt: <b>' + [...sel].sort().join(', ') + '</b>' : 'Klik op de vakken.'; }
        wrap.addEventListener('click', e=>{ const r = e.target.closest('[data-vak]'); if(!r || box.dataset.dicht) return; const v = r.dataset.vak; sel.has(v) ? sel.delete(v) : sel.add(v); zet([...sel]); box.classList.remove('e-ok', 'e-bad'); teken(); });
        teken(); box.append(wrap, lijst);
      },
      check(val){ return Array.isArray(val) && val.length === J.size && val.every(v=>J.has(v)); } },
    uitleg:o.uitleg || 'Kijk nog eens: klik juist de vakken aan die gevraagd worden, niet meer en niet minder.' };
}

/* ---------- eigen vraag: punten plaatsen in een assenstelsel ----------
   doel = [{ n:'A', x, y }, ...]; de leerling kiest een letter en klikt op een roosterpunt */
function puntenZetten(doel, o = {}){
  const mn = o.min == null ? -5 : o.min, mx = o.max == null ? 5 : o.max;
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:Object.fromEntries(doel.map(p=>[p.n, [p.x, p.y]])), toonA:doel.map(p=>coord(p.n, p.x, p.y)).join(' '),
    eigen:{ tekst:doel.map(p=>coord(p.n, p.x, p.y)).join(' '),
      maak(box, val, zet){
        let pos = Object.assign({}, val || {}); let cur = doel.find(p=>!pos[p.n]) || doel[0];
        const knoppen = el('div', 'pz-knoppen'), wrap = el('div', 'e-rand pz-fig');
        function teken(){
          knoppen.innerHTML = '';
          knoppen.append(el('span', 'gk-lbl', 'Kies een punt en klik in het assenstelsel:'));
          doel.forEach(p=>{ const b = knop('opt pz-k' + (p === cur ? ' chosen' : ''), p.n + (pos[p.n] ? ` <small>(${minN(pos[p.n][0])},${minN(pos[p.n][1])})</small>` : ''), ()=>{ cur = p; teken(); }); knoppen.append(b); });
          knoppen.append(knop('linkbtn', 'Wis alles', ()=>{ pos = {}; zet({}); cur = doel[0]; box.classList.remove('e-ok', 'e-bad'); teken(); }));
          const A = assenstelsel({ min:mn, max:mx, cel:o.cel || 28, punten:Object.entries(pos).map(([n, [x, y]])=>({ n, x, y, k:'var(--orange)' })), lijnen:o.lijnen ? o.lijnen(pos) : [] });
          wrap.innerHTML = A.html; wrap._A = A;
        }
        wrap.addEventListener('click', e=>{
          if(box.dataset.dicht) return; const s = wrap.querySelector('svg'); if(!s) return; const A = wrap._A;
          const pt = s.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(s.getScreenCTM().inverse());
          const x = Math.round((q.x - A.px(0)) / A.c), y = Math.round((A.py(0) - q.y) / A.c);
          if(x < mn || x > mx || y < mn || y > mx) return;
          pos[cur.n] = [x, y]; zet(Object.assign({}, pos)); box.classList.remove('e-ok', 'e-bad');
          const volgende = doel.find(p=>!pos[p.n]); if(volgende) cur = volgende; teken();
        });
        wrap.classList.add('klikfig'); teken(); box.append(knoppen, wrap);
      },
      check(val){ return !!val && doel.every(p=>val[p.n] && val[p.n][0] === p.x && val[p.n][1] === p.y); } },
    uitleg:'Kijk na: eerst de x-coördinaat (groen, horizontaal), dan de y-coördinaat (rood, verticaal).' };
}


const PUNT_N = 'ABCDEFGH';
function willekeurigePunten(R, n, mn, mx, o = {}){ const uit = []; let p = 0; while(uit.length < n && p < 500){ p++; const x = R.int(mn, mx), y = R.int(mn, mx); if(o.nietNul && (x === 0 || y === 0)) continue; if(uit.some(q=>q.x === x && q.y === y)) continue; uit.push({ n:PUNT_N[uit.length], x, y }); } return uit; }
const coordA = p => { const v = [`${p.n}(${p.x},${p.y})`, `(${p.x},${p.y})`, `${p.x},${p.y}`, `${p.n}(${p.x};${p.y})`, `(${p.x};${p.y})`, `${p.x};${p.y}`]; return v.concat(v.map(s=>s.replace(/,/g, ', ').replace(/;/g, '; '))).concat(v.map(s=>s.toLowerCase())); };
const leesCoord = s => String(s || '').replace(/[−–]/g, '-').replace(/\s/g, '').replace(/^[a-z]/i, '').toLowerCase();
function coordVraag(p, o = {}){ return { t:o.t || `${p.n}(`, a:new RegExp('^(' + p.n.toLowerCase() + ')?\\(?' + p.x + '[,;]' + p.y + '\\)?$'), voorbeeld:`${p.x},${p.y}`, soort:'tekst', w:'xs', na:o.t ? '' : ')', label:'coördinaten van ' + p.n, toonA:coord(p.n, p.x, p.y), coordV:true, uitleg:'Eerst x (groen, horizontaal), dan y (rood, verticaal). Schrijf bv. 3,-2.' }; }

const FIG = [
  ['rechthoek', R=>{ const x = R.int(-4, 0), y = R.int(-4, 0), w = R.int(3, 5), h = R.int(2, 4); return [[x, y + h], [x + w, y + h], [x + w, y], [x, y]]; }],
  ['vierkant', R=>{ const x = R.int(-4, 0), y = R.int(-4, 0), w = R.int(2, 4); return [[x, y + w], [x + w, y + w], [x + w, y], [x, y]]; }],
  ['parallellogram', R=>{ const x = R.int(-4, -1), y = R.int(-3, 0), w = R.int(3, 4), h = R.int(2, 3), s = R.int(1, 2); return [[x + s, y + h], [x + s + w, y + h], [x + w, y], [x, y]]; }],
  ['ruit', R=>{ const x = R.int(-2, 1), y = R.int(-1, 1), a = R.int(2, 3), b = R.int(1, 2); return [[x, y + b], [x + a, y], [x, y - b], [x - a, y]]; }],
  ['trapezium', R=>{ const x = R.int(-4, -2), y = R.int(-3, 0), w = R.int(5, 6), h = R.int(2, 3); return [[x + 1, y + h], [x + w - 2, y + h], [x + w, y], [x, y]]; }]
];

/* ============================================================
   PROEFTOETS (telt via CLtoets) en SNELLE QUIZ (telt niet mee)
   ============================================================ */
const niveauVan = r => r >= .9 ? 'prima' : r >= .7 ? 'goed' : r >= .5 ? 'voldoende' : 'nog niet voldoende';

/* TOETS = { titel, intro, kaarten:[kid, ...], verd:[kid, ...], verdTitel, kan:{ kid:'Ik-kan-zin' } }: elke kaart wordt een vraag; elk invulvak is één punt.
   verd (niet verplicht): een apart deel Verdieping achteraan, met een eigen score naast die van het basisdeel (1B, keuze van Tom).
   koppen (niet verplicht): { vraagindex:'html' } zet een tussenkop vóór die vraag, bv. deel 1 zonder en deel 2 met rekenmachine.
   Na het verbeteren: Dit kan je al / Dit oefen je nog best, met de Ik-kan-zinnen van het werkboek en een knop Oefen dit. */
function toetsPaneel(TOETS){
  const key = 'toets', pane = el('div', 'proeftoets');
  function teken(){
    pane.innerHTML = '';
    let st = lees(key);
    const alleK = TOETS.kaarten.concat(TOETS.verd || []);
    if(!st || !st.seeds || alleK.some(k=>!st.seeds[k])){ st = { seeds:{}, v:{}, klaar:false }; alleK.forEach(k=>st.seeds[k] = nieuwZaad()); bewaar(key, st); }
    const save = ()=>bewaar(key, st);
    const items = alleK.map(k=>({ k, verd:(TOETS.verd || []).includes(k), inst:maakKaart(k, st.seeds[k]) }));
    const n = som(items.map(it=>it.inst.vragen.length)), nV = som(items.filter(it=>it.verd).map(it=>it.inst.vragen.length)), nB = n - nV;
    pane.append(el('div', 'tip', `<div><b>${TOETS.titel}</b> · ${nV ? `${nB} punten + ${nV} punten Verdieping` : n + ' punten'}. ${TOETS.intro || ''} Je ziet pas of je antwoorden juist zijn na <b>Verbeter mijn proeftoets</b>. Opnieuw maken mag: je krijgt dan nieuwe getallen en je laatste poging telt.</div>`));
    let score = 0, scoreV = 0, verdKop = false;
    const blokken = items.map((it, nr)=>{
      const v0 = st.v[it.k] = st.v[it.k] || {};
      const card = el('div', 'card kaart tkaart');
      const def = KAARTEN[it.k];
      card.append(el('div', 'card-head', `<h3>Vraag ${nr + 1} · ${def.titel}</h3>`));
      const body = el('div', 'kbody' + (it.inst.fig && !it.inst.boven ? ' met-fig' : '') + (it.inst.figRechts ? ' fig-rechts' : '') + (it.inst.breed ? ' breed' : ''));
      if(it.inst.fig) body.append(el('div', 'kfig', it.inst.fig));
      const main = el('div', 'kmain'); body.append(main);
      if(it.inst.tekst) main.append(el('div', 'ktekst', it.inst.tekst));
      const lijst = el('div', 'vragen' + (it.inst.q2 ? ' q2' : '') + (it.inst.q3 ? ' q3' : '')); main.append(lijst); card.append(body);
      let goed = 0;
      it.inst.vragen.forEach((v, i)=>{
        const inv = vraagInvoer(v, v0[i], x=>{ v0[i] = x; save(); });
        if(st.klaar){ inv.dataset.dicht = '1'; if(inv._inp) inv._inp.readOnly = true; }
        const slot = card.querySelector(`[data-v="${i}"]`);
        let q;
        if(slot){ slot.append(inv); slot.classList.add('slot'); }
        else { q = el('div', 'q'); if(v.t){ const qt = el('div', 'q-text' + (v.soort === 'keuze' || v.soort === 'multi' || v.soort === 'eigen' || v.blok ? ' block' : ''), `<span class="qt">${v.t}</span>`); if(v.soort === 'keuze' || v.soort === 'multi' || v.soort === 'eigen' || v.blok){ q.append(qt, inv); } else { qt.append(inv); q.append(qt); } } else q.append(inv); lijst.append(q); }
        if(st.klaar){
          const ok = !leeg(v, v0[i]) && vraagJuist(v, v0[i]); if(ok) goed++;
          inv._markeer(ok, true);
          if(!ok){ const f = el('div', 'fb bad', `${it.inst.vragen.length > 1 ? (i + 1) + '. ' : ''}Juist was: <b>${antwTekst(v)}</b>`); (q || lijst).append(f); }
        }
      });
      it.goed = goed;
      if(st.klaar){ score += goed; if(it.verd) scoreV += goed; const hd = card.querySelector('.card-head'); hd.append(el('span', 'k-mark ' + (goed === it.inst.vragen.length ? 'ok' : 'bad'), `${goed}/${it.inst.vragen.length}`));
        if(it.inst.sol){ const s = el('div', 'sol', it.inst.sol); s.hidden = true; const l = knop('linkbtn', 'Toon oplossing', ()=>{ s.hidden = !s.hidden; l.textContent = s.hidden ? 'Toon oplossing' : 'Verberg oplossing'; }); const a = el('div', 'q-act'); a.append(l); main.append(a, s); } }
      if(!it.verd && TOETS.koppen && TOETS.koppen[nr]) pane.append(el('div', 'pt-deel', TOETS.koppen[nr]));
      if(it.verd && !verdKop){ verdKop = true; pane.append(el('div', 'pt-deel', `<h3>Deel 2 · Verdieping${TOETS.verdTitel ? ': ' + TOETS.verdTitel : ''}</h3><p>Dit deel is moeilijker. Het krijgt een eigen score.</p>`)); }
      pane.append(card); if(it.inst.mount) it.inst.mount(card);
      return it;
    });
    const act = el('div', 'pt-actions'), fb = el('div', 'fb');
    if(!st.klaar){
      act.append(knop('btn big', 'Verbeter mijn proeftoets', ()=>{
        const leegN = blokken.reduce((t, it)=>t + it.inst.vragen.filter((v, i)=>leeg(v, st.v[it.k][i])).length, 0);
        if(leegN && !act.dataset.zeker){ act.dataset.zeker = '1'; fb.className = 'fb bad'; fb.textContent = `Je hebt nog ${leegN === 1 ? 'één vak' : leegN + ' vakken'} niet ingevuld. Klik nog eens om toch te verbeteren.`; return; }
        let sc = 0; blokken.forEach(it=>it.inst.vragen.forEach((v, i)=>{ if(!leeg(v, st.v[it.k][i]) && vraagJuist(v, st.v[it.k][i])) sc++; }));
        st.klaar = true; st.score = sc; save(); CLtoets('toets_1', sc, n); teken(); pane.scrollIntoView({ block:'start', behavior:'smooth' });
      }), fb);
    } else {
      const r = score / n;
      const sB = score - scoreV;
      const scoreEl = el('div', 'score', nV ? `<div class="big">${sB}/${nB}</div><div>Verdieping: <b>${scoreV}/${nV}</b></div><div>Niveau: <span class="lvl">${niveauVan(sB / nB)}</span></div><div>${r < 1 ? 'Bij elke fout staat het juiste antwoord. Hieronder zie je wat je nog best oefent.' : 'Knap gedaan!'}</div>` : `<div class="big">${score}/${n}</div><div>Niveau: <span class="lvl">${niveauVan(r)}</span></div><div>${r < 1 ? 'Bij elke fout staat het juiste antwoord. Hieronder zie je wat je nog best oefent.' : 'Knap gedaan!'}</div>`);
      pane.prepend(scoreEl); scoreEl.after(toetsFeedback(TOETS, blokken));
      act.append(knop('btn big', 'Maak een nieuwe proeftoets', ()=>{ wis(key); teken(); pane.scrollIntoView({ block:'start' }); }));
    }
    pane.append(act);
  }
  pane._vulJuist = ()=>{ const st = lees(key); TOETS.kaarten.concat(TOETS.verd || []).forEach(k=>{ const inst = maakKaart(k, st.seeds[k]); st.v[k] = {}; inst.vragen.forEach((v, i)=>{ st.v[k][i] = voorbeeldAntw(v); }); }); bewaar(key, st); teken(); };
  teken();
  return pane;
}

/* feedback na de proeftoets: per Ik-kan-zin alles juist (Dit kan je al) of niet (Dit oefen je nog best) */
function toetsFeedback(TOETS, blokken){
  const kan = TOETS.kan || {}, groep = new Map();
  blokken.forEach(it=>{ let zin = kan[it.k] || KAARTEN[it.k].titel.toLowerCase(); zin = zin.charAt(0).toUpperCase() + zin.slice(1); const g = groep.get(zin) || { ok:true, kid:null, fout:0 }; const af = it.goed < it.inst.vragen.length; if(af){ g.ok = false; g.fout += it.inst.vragen.length - it.goed; if(!g.kid) g.kid = it.k; } groep.set(zin, g); });
  const box = el('div', 'tfeedback'), al = el('div', 'tf-al'), nog = el('div', 'tf-nog');
  const ulA = el('ul'), ulN = el('ul');
  groep.forEach((g, zin)=>{
    if(g.ok){ ulA.append(el('li', '', '✓ ' + zin)); return; }
    const li = el('li', '', `<span>${zin}</span>`);
    if(typeof gaNaarKaart === 'function' && kaartSectie(g.kid)) li.append(knop('btn klein tf-oefen', 'Oefen dit →', ()=>gaNaarKaart(g.kid)));
    ulN.append(li);
  });
  al.append(el('h3', '', 'Dit kan je al'), ulA.children.length ? ulA : el('p', 'tf-leeg', 'Nog niets helemaal juist. Begin bij het eerste werkpunt.'));
  nog.append(el('h3', '', 'Dit oefen je nog best'), ulN.children.length ? ulN : el('p', 'tf-leeg', 'Niets! Je hebt alles juist.'));
  box.append(nog, al);
  return box;
}

/* QUIZ = [ R => ({ t, a, voor, na, geld }) ]: 10 vragen in 3 minuten, één per keer */
function quizPaneel(QUIZ){
  const pane = el('div', 'quiz'); const DUUR = 180;
  let best = lees('quiz_best');
  function start(){
    pane.innerHTML = '';
    best = lees('quiz_best');
    const box = el('div', 'card kaart quiz-start');
    box.append(el('div', 'card-head', '<h3>Snelle quiz</h3>'));
    box.append(el('p', '', `<b>10 vragen in 3 minuten.</b> Typ je antwoord en druk op Enter. Je krijgt elke keer nieuwe vragen. De quiz telt niet mee voor je resultaten.${best != null ? ` Jouw beste score: <b>${best}/10</b>.` : ''}`));
    box.append(knop('btn big', 'Start de quiz', speel));
    pane.append(box);
  }
  function speel(){
    const R = RNG(nieuwZaad());
    const vragen = rij(10, i=>QUIZ[i % QUIZ.length](R)); const volg = R.shuffle(vragen);
    const ant = []; let i = 0, t0 = Date.now(), timer = null;
    pane.innerHTML = '';
    const card = el('div', 'card kaart quiz-kaart');
    const kop = el('div', 'card-head'); const tel = el('h3', ''); const klok = el('span', 'quiz-klok'); kop.append(tel, klok);
    const balk = el('div', 'quiz-balk'), vul = el('div', 'quiz-vul'); balk.append(vul);
    const inh = el('div', 'quiz-inh');
    card.append(kop, balk, inh); pane.append(card);
    function vraag(){
      if(i >= volg.length) return einde();
      const v = volg[i]; inh.innerHTML = ''; tel.textContent = `Vraag ${i + 1} van ${volg.length}`;
      const q = el('div', 'q-text quiz-v', v.t);
      const inv = vraagInvoer(Object.assign({ w:'md' }, v), '', x=>{ ant[i] = x; }, { enter:()=>{ i++; vraag(); } });
      q.append(inv); inh.append(q, knop('btn', 'Volgende →', ()=>{ i++; vraag(); }));
      setTimeout(()=>inv._inp && inv._inp.focus(), 30);
    }
    function tik(){ const over = DUUR - Math.floor((Date.now() - t0) / 1000); klok.textContent = `⏱ ${Math.floor(Math.max(0, over) / 60)}:${String(Math.max(0, over) % 60).padStart(2, '0')}`; vul.style.width = Math.max(0, over / DUUR * 100) + '%'; if(over <= 0) einde(true); }
    function einde(tijd){
      clearInterval(timer); if(pane.dataset.klaar) return; pane.dataset.klaar = '1';
      const sc = volg.filter((v, j)=>ant[j] != null && ant[j] !== '' && zelfde(ant[j], v.a)).length;
      if(best == null || sc > best){ best = sc; bewaar('quiz_best', sc); }
      pane.innerHTML = '';
      const res = el('div', 'card kaart');
      res.append(el('div', 'score', `<div class="big">${sc}/10</div><div>${tijd ? 'De tijd is om. ' : ''}Beste score: <b>${best}/10</b></div>`));
      const tb = el('table', 'dtable quiz-tabel'); tb.innerHTML = '<tr><th>vraag</th><th>jouw antwoord</th><th>juist</th></tr>' + volg.map((v, j)=>{ const ok = ant[j] != null && ant[j] !== '' && zelfde(ant[j], v.a); return `<tr class="${ok ? 'r-ok' : 'r-bad'}"><td style="text-align:left">${v.t}</td><td>${ant[j] == null || ant[j] === '' ? '–' : ant[j]}</td><td>${ok ? '✓' : antwTekst(v)}</td></tr>`; }).join('');
      const tw = el('div', 'table-wrap'); tw.append(tb); res.append(tw, knop('btn big', 'Nog een keer', ()=>{ delete pane.dataset.klaar; start(); }));
      pane.append(res);
    }
    delete pane.dataset.klaar; timer = setInterval(tik, 500); tik(); vraag();
  }
  start();
  return pane;
}

/* ---------- kleine hulpjes voor de kaarten ---------- */
const C = x => Math.round(x * 100);          /* euro -> cent */
const E = c => c / 100;                      /* cent -> euro */
const tab = (koppen, rijen, o = {}) => `<div class="ttab"><table class="dtable${o.cls ? ' ' + o.cls : ''}">${koppen ? '<tr>' + koppen.map(k=>`<th${o.l ? ' class="l"' : ''}>${k}</th>`).join('') + '</tr>' : ''}${rijen.map(r=>'<tr>' + r.map((c, i)=>`<td${o.l && i === 0 ? ' class="l"' : ''}>${c}</td>`).join('') + '</tr>').join('')}</table></div>`;
const slot = i => `<span data-v="${i}"></span>`;
/* ============================================================
   EXTRA VOOR 1B: getallen in woorden, Romeinse cijfers, figuren
   (getallenas met lege plaatsen, maatbeker, thermometer, honderdveld, auto's)
   en eigen vragen die werken met muis en touchscreen
   (keuzelijst, volgorde aantikken, plaats aantikken op een getallenas).
   ============================================================ */

/* ---------- getallen in woorden (zoals in het werkboek: zevenduizend en vier, tweeënveertig) ---------- */
const W_EEN = ['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien'];
const W_TIEN = ['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'];
function woordTot100(n){
  if(n < 20) return W_EEN[n];
  const t = Math.floor(n / 10), e = n % 10;
  if(!e) return W_TIEN[t];
  const eW = W_EEN[e];
  return eW + (/e$/.test(eW) ? 'ën' : 'en') + W_TIEN[t];
}
function woordTot1000(n){
  const h = Math.floor(n / 100), r = n % 100;
  const hW = h === 0 ? '' : (h === 1 ? 'honderd' : W_EEN[h] + 'honderd');
  return hW + (r ? woordTot100(r) : '') || 'nul';
}
function inWoorden(n){
  if(n === 0) return 'nul';
  const m = Math.floor(n / 1e6), d = Math.floor(n % 1e6 / 1000), r = n % 1000;
  const delen = [];
  if(m) delen.push((m === 1 ? 'een' : woordTot1000(m)) + ' miljoen');
  let dW = '';
  if(d) dW = (d === 1 ? '' : woordTot1000(d)) + 'duizend';
  if(dW){ if(r && r < 100) dW += ' en ' + woordTot100(r); else if(r) dW += ' ' + woordTot1000(r); delen.push(dW); }
  else if(r) delen.push((m && r < 100 ? 'en ' : '') + woordTot1000(r));
  return delen.join(' ');
}
/* getal leesbaar met spaties: 3205817 -> 3 205 817 (ook voor natuurlijke getallen van 4 cijfers: 4 807) */
const leesbaar = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* ---------- Romeinse cijfers (standaardschrijfwijze) ---------- */
const ROM = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
const romeins = n => { let s = ''; ROM.forEach(([w, t])=>{ while(n >= w){ s += t; n -= w; } }); return s; };

/* ---------- eigen vraag: keuzelijst (werkt goed op een touchscreen) ---------- */
function keuzelijst(opties, juist, o = {}){
  return { soort:'eigen', t:o.t || '', blok:!!o.blok, voorbeeld:juist, toonA:opties[juist],
    eigen:{ tekst:opties[juist],
      maak(box, val, zet){
        const s = el('select', 'kl-sel'); s.setAttribute('aria-label', o.label || 'kies');
        s.append(new Option(o.leeg || 'kies …', ''));
        opties.forEach((t, i)=>s.append(new Option(t, String(i))));
        if(val != null && val !== '') s.value = String(val);
        s.addEventListener('change', ()=>{ if(box.dataset.dicht){ s.value = val == null ? '' : String(val); return; } zet(s.value === '' ? '' : +s.value); box.classList.remove('e-ok', 'e-bad'); });
        if(box.dataset.dicht) s.disabled = true;
        box.classList.add('kl'); box.append(s);
        setTimeout(()=>{ if(box.dataset.dicht) s.disabled = true; }, 0);
      },
      check:val=>val === juist } , uitleg:o.uitleg };
}

/* ---------- eigen vraag: getallen aantikken in de juiste volgorde ----------
   items = teksten zoals ze getoond worden; juist = de indexen in de juiste volgorde */
function volgorde(items, juist, o = {}){
  const zin = juist.map(i=>items[i]).join(o.teken || ' < ');
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:juist.slice(), toonA:zin,
    eigen:{ tekst:zin,
      maak(box, val, zet){
        let lijst = Array.isArray(val) ? val.slice() : [];
        const kies = el('div', 'vo-kies'), rijE = el('div', 'vo-rij');
        function teken(){
          kies.innerHTML = ''; rijE.innerHTML = '';
          items.forEach((t, i)=>{ const b = knop('opt vo-k' + (lijst.includes(i) ? ' gebruikt' : ''), t, ()=>{ if(box.dataset.dicht || lijst.includes(i)) return; lijst.push(i); zet(lijst.slice()); box.classList.remove('e-ok', 'e-bad'); teken(); }); b.disabled = lijst.includes(i); kies.append(b); });
          if(!lijst.length) rijE.append(el('span', 'gk-leeg', o.leeg || 'Tik de getallen aan, van klein naar groot.'));
          lijst.forEach((i, j)=>{ if(j) rijE.append(el('span', 'vo-teken', (o.teken || ' < ').trim())); rijE.append(el('span', 'vo-in', items[i])); });
          if(lijst.length && !box.dataset.dicht) rijE.append(knop('linkbtn', 'Wis', ()=>{ lijst = []; zet([]); box.classList.remove('e-ok', 'e-bad'); teken(); }));
        }
        box.append(kies, rijE); teken();
      },
      check:val=>Array.isArray(val) && val.length === juist.length && val.every((x, i)=>items[x] === items[juist[i]]) },
    uitleg:o.uitleg || 'Kijk nog eens naar de volgorde. Begin bij het kleinste getal.' };
}

/* ---------- getallenas met maatstreepjes; sommige getallen staan erbij, andere zijn lege vakjes ----------
   start, stap, n = aantal streepjes; labels = { index: tekst } ; vakjes = [index, ...] (krijgen slot i) */
function asFig(start, stap, n, labels, vakjes, o = {}){
  const w = o.b || 600, m = 30, st = (w - 2 * m) / (n - 1), y = 30;
  let s = lijn(m - 14, y, w - m + 14, y, { w:2 }) + pad(`M${w - m + 8} ${y - 6} L${w - m + 16} ${y} L${w - m + 8} ${y + 6}`, { w:2 });
  for(let i = 0; i < n; i++){ const x = m + i * st; s += lijn(x, y - 7, x, y + 7, { w:1.6 }); if(labels[i] != null) s += tekst(x, y + 22, labels[i], { s:15 }); }
  (o.punten || []).forEach(p=>{ const x = m + p.i * st; s += cirkel(x, y, 5, { f:'var(--orange)', k:'var(--orange)' }) + tekst(x, y - 18, p.n, { s:15, f:'var(--accent-dark)' }); });
  const H = y + 40;
  let html = `<div class="asfig">` + svg(w, H, s, { label:'getallenas', b:w });
  vakjes.forEach((idx, j)=>{ html += `<span class="as-vak" style="left:${(m + idx * st) / w * 100}%;top:${(y + 12) / H * 100}%"><span data-v="${o.vanaf == null ? j : o.vanaf + j}"></span></span>`; });
  return html + '</div>';
}

/* ---------- eigen vraag: tik op de getallenas waar het getal ligt ----------
   start, stap, n streepjes; labels die getoond worden; doel = index van het juiste streepje */
function asKlik(start, stap, n, labels, doel, o = {}){
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:doel, toonA:o.toonA || '',
    eigen:{ tekst:o.toonA || '',
      maak(box, val, zet){
        let gek = val == null || val === '' ? null : val;
        const wrap = el('div', 'e-rand klikfig ak');
        const w = 600, m = 30, st = (w - 2 * m) / (n - 1), y = 40;
        function teken(){
          let s = lijn(m - 14, y, w - m + 14, y, { w:2 }) + pad(`M${w - m + 8} ${y - 6} L${w - m + 16} ${y} L${w - m + 8} ${y + 6}`, { w:2 });
          for(let i = 0; i < n; i++){ const x = m + i * st; s += lijn(x, y - 7, x, y + 7, { w:1.6 }); if(labels[i] != null) s += tekst(x, y + 22, labels[i], { s:15 }); }
          if(gek != null){ const x = m + gek * st; s += cirkel(x, y, 7, { f:'var(--orange)', k:'var(--accent-dark)' }) + pad(`M${x} ${y - 12} L${x} ${y - 30}`, { k:'var(--orange)', w:3 }) + tekst(x, y - 36, o.naam || '?', { s:15, f:'var(--accent-dark)' }); }
          /* de aantikzones liggen bovenop streepjes en getallen: tikken op een streepje werkt altijd */
          for(let i = 0; i < n; i++){ const x = m + i * st; s += `<rect x="${x - st / 2}" y="0" width="${st}" height="${y + 34}" fill="transparent" data-i="${i}" class="ak-zone"/>`; }
          wrap.innerHTML = svg(w, y + 40, s, { label:'getallenas om aan te tikken' });
        }
        wrap.addEventListener('click', e=>{ const r = e.target.closest('[data-i]'); if(!r || box.dataset.dicht) return; gek = +r.dataset.i; zet(gek); box.classList.remove('e-ok', 'e-bad'); teken(); });
        teken(); box.append(wrap, el('div', 'gk-tot', 'Tik op het streepje waar het getal ligt.'));
      },
      check:val=>val === doel },
    uitleg:o.uitleg || 'Kijk eerst hoeveel elk streepje verder is. Tel dan in stappen tot je bij het getal bent.' };
}

/* ---------- maatbeker met een schaalverdeling ----------
   max in ml, groot = afstand tussen de grote streepjes (met getal), klein = afstand tussen de kleine streepjes, inh = inhoud */
function maatbeker(max, groot, klein, inh, o = {}){
  const W = 170, H = 270, x0 = 50, x1 = 130, yb = 245, yt = 30, sc = (yb - yt) / max;
  let s = '';
  const yv = yb - inh * sc;
  s += `<path d="M${x0} ${yv} L${x1} ${yv} L${x1} ${yb} Q${x1} ${yb + 8} ${x1 - 8} ${yb + 8} L${x0 + 8} ${yb + 8} Q${x0} ${yb + 8} ${x0} ${yb} Z" fill="${o.kleur || '#8fd3f0'}" fill-opacity=".75"/>`;
  s += pad(`M${x0} ${yt - 12} L${x0} ${yb} Q${x0} ${yb + 8} ${x0 + 8} ${yb + 8} L${x1 - 8} ${yb + 8} Q${x1} ${yb + 8} ${x1} ${yb} L${x1} ${yt - 12}`, { w:2.4 });
  s += pad(`M${x1} ${yt - 12} l12 -8`, { w:2.4 });
  for(let v = klein; v <= max + 1e-9; v += klein){
    const y = yb - v * sc, g = Math.abs(v / groot - Math.round(v / groot)) < 1e-9;
    s += lijn(x0, y, x0 + (g ? 22 : 12), y, { w:g ? 1.8 : 1.1 });
    if(g) s += tekst(x0 - 6, y, nf(rnd(v, 3)), { s:12.5, a:'end' });
  }
  s += lijn(x0 - 4, yv, x1 + 4, yv, { k:'#1b6f93', w:2 });
  s += tekst((x0 + x1) / 2 + 12, yb - 14, o.eenheid || 'ml', { s:13, wt:800 });
  return svg(W, H, s, { label:'maatbeker', b:o.b || 170 });
}

/* ---------- thermometer (staand), één streepje per graad ---------- */
function thermometer(min, max, waarde, o = {}){
  const W = 120, top = 20, sc = o.sc || 9, H = top + (max - min) * sc + 50, xb = 60, yNul = v => top + (max - v) * sc;
  let s = rh(xb - 8, top - 8, 16, (max - min) * sc + 20, { rx:8, k:'var(--ink)', w:2, f:'var(--card)' });
  s += cirkel(xb, yNul(min) + 24, 15, { f:'#e2574c', k:'var(--ink)' });
  s += `<rect x="${xb - 4}" y="${yNul(waarde)}" width="8" height="${yNul(min) + 12 - yNul(waarde)}" fill="#e2574c"/>`;
  for(let v = min; v <= max; v++){
    const y = yNul(v), g = v % 5 === 0;
    s += lijn(xb + 10, y, xb + (g ? 24 : 17), y, { w:g ? 1.8 : 1 });
    if(g) s += tekst(xb + 28, y, minN(v), { s:12.5, a:'start', wt:v === 0 ? 800 : 700 });
  }
  s += tekst(xb - 22, top - 4, '°C', { s:13 });
  return svg(W, H, s, { label:'thermometer', b:o.b || 120 });
}

/* ---------- honderdveld: 10 x 10, per rij (1-10, 11-20 …) of per kolom (1-10 naar beneden) ----------
   toon = Set van getallen die zichtbaar zijn; letters = { getal:'A' } */
function honderdveld(perKolom, toon, letters, o = {}){
  const c = o.cel || 30, W = 10 * c + 4, H = 10 * c + 4;
  let s = '';
  for(let r = 0; r < 10; r++) for(let k = 0; k < 10; k++){
    const g = perKolom ? k * 10 + r + 1 : r * 10 + k + 1, x = 2 + k * c, y = 2 + r * c;
    const l = letters[g];
    s += `<rect x="${x}" y="${y}" width="${c}" height="${c}" fill="${l ? 'var(--orange-soft, #fff1d6)' : 'var(--card)'}" stroke="var(--border)" stroke-width="1"/>`;
    if(l) s += tekst(x + c / 2, y + c / 2, l, { s:15, f:'var(--accent-dark)', wt:800 });
    else if(toon.has(g)) s += tekst(x + c / 2, y + c / 2, g, { s:12.5, wt:700 });
  }
  s += rh(2, 2, 10 * c, 10 * c, { w:1.8, k:'var(--ink-soft)' });
  return svg(W, H, s, { label:'honderdveld', b:o.b || W });
}

/* ---------- auto's voor 'wie is wie' ---------- */
const AUTO_KLEUR = { zwart:'#2b2b2b', wit:'#f4f4f4', rood:'#e2574c', blauw:'#4f8fd9', geel:'#f6c945', groen:'#5fb56a' };
function autoSvg(a, nr){
  const k = AUTO_KLEUR[a.kleur];
  let s = '';
  /* carrosserie */
  s += `<path d="M10 58 L18 40 Q22 34 30 34 L${a.open ? 52 : 46} 34 ${a.open ? '' : 'L56 18 Q58 14 64 14 L96 14 Q102 14 106 20 L116 34'} L132 34 Q146 36 150 46 L152 58 Z" fill="${k}" stroke="#333" stroke-width="2" stroke-linejoin="round"/>`;
  if(a.open) s += `<path d="M58 34 L66 22" stroke="#333" stroke-width="2.4" stroke-linecap="round"/><path d="M84 30 q6 -10 14 -4" fill="none" stroke="#333" stroke-width="2"/><circle cx="91" cy="22" r="6" fill="#f2c9a0" stroke="#333" stroke-width="1.5"/>`;
  else s += `<path d="M62 20 L68 34 L84 34 L84 20 Z M90 20 L90 34 L110 34 L104 22 Q102 20 98 20 Z" fill="#cfe9f6" stroke="#333" stroke-width="1.5"/>`;
  s += `<circle cx="42" cy="60" r="11" fill="#333"/><circle cx="42" cy="60" r="4.5" fill="#bbb"/><circle cx="124" cy="60" r="11" fill="#333"/><circle cx="124" cy="60" r="4.5" fill="#bbb"/>`;
  if(a.elek) s += `<g transform="translate(70 40)"><circle r="0" /><path d="M8 0 L0 12 L6 12 L2 22 L13 8 L7 8 L11 0 Z" fill="#f6e04b" stroke="#333" stroke-width="1.4" stroke-linejoin="round"/></g><path d="M152 50 q10 0 10 -10" fill="none" stroke="#333" stroke-width="2"/><rect x="158" y="32" width="8" height="10" rx="2" fill="#5fb56a" stroke="#333" stroke-width="1.4"/>`;
  s += tekst(84, 84, 'auto ' + nr, { s:13 });
  return svg(172, 92, s, { label:`auto ${nr}: ${a.kleur}${a.open ? ', open dak' : ''}${a.elek ? ', elektrisch' : ''}`, b:150 });
}

/* ---------- een hoopje geld (biljetten en munten) om te tellen ---------- */
function geldHoop(R, o = {}){
  const b = R.kies([500, 1000, 2000, 5000], R.int(o.bmin == null ? 1 : o.bmin, o.bmax || 2));
  const m = rij(R.int(o.mmin || 4, o.mmax || 7), ()=>R.pick([200, 200, 100, 100, 50, 50, 20, 20, 10, 5, 2, 1]));
  return b.concat(m);
}
/* ============================================================
   DE TRAP (lengte, massa, inhoud, vlakte) en herleidkaarten, overgenomen uit de 2B-modules (module 2).
   Hint: de trap; Meer uitleg: de tabel (zoals in het werkboek).
   ============================================================ */
/* ---------- de trappen ---------- */
const TRAP = {
  lengte:{ e:['km', '100 m', '10 m', 'm', 'dm', 'cm', 'mm'], f:10, naam:'lengtematen' },
  massa:{ e:['ton', '100 kg', '10 kg', 'kg', '100 g', '10 g', 'g', 'dg', 'cg', 'mg'], f:10, naam:'massamaten' },
  inhoud:{ e:['100 l', '10 l', 'l', 'dl', 'cl', 'ml'], f:10, naam:'inhoudsmaten' },
  vlakte:{ e:['km²', 'ha', 'a', 'm²', 'dm²', 'cm²', 'mm²'], f:100, naam:'vlaktematen' }
};
const sup = e => e;   /* m² staat al met ² */
/* trap als SVG: van en naar worden oranje, de treden ertussen krijgen x 10 of : 10 */
function trapSvg(soort, van, naar){
  const T = TRAP[soort], n = T.e.length, w = 66, h = 30, W = n * w + 20, H = n * h + 34;
  const iv = T.e.indexOf(van), in_ = T.e.indexOf(naar), lo = Math.min(iv, in_), hi = Math.max(iv, in_);
  let s = '';
  T.e.forEach((e, i)=>{ const x = 10 + i * w, y = 10 + i * h; const actief = i === iv || i === in_;
    s += rh(x, y, w - 4, h - 4, { f:actief ? 'var(--orange)' : (i > lo && i < hi ? 'var(--or-soft, #fff4dc)' : 'var(--card)'), k:actief ? 'var(--orange)' : 'var(--accent)', w:1.8, rx:4 });
    s += tekst(x + (w - 4) / 2, y + (h - 4) / 2, e, { s:13, wt:800, f:actief ? '#2b1b00' : 'var(--ink)' });
    if(i < n - 1 && i >= lo && i < hi) s += tekst(x + w + 6, y + h + 2, iv < in_ ? '↘ x ' + T.f : '↖ : ' + T.f, { s:11.5, a:'start', f:'var(--accent-dark)' });
  });
  s += tekst(10, H - 10, `elke trede naar beneden: x ${T.f} · elke trede naar boven: : ${T.f}`, { s:12, a:'start', f:'var(--ink-soft)', wt:600 });
  return svg(W, H, s, { label:'trap van de ' + T.naam, b:Math.min(W, 480) });
}
/* herleiden: waarde in eenheid van naar eenheid naar */
function herleid(soort, x, van, naar){ const T = TRAP[soort]; const d = T.e.indexOf(naar) - T.e.indexOf(van); return rnd(x * Math.pow(T.f, d), 8); }
/* tabelmethode (meer uitleg): het cijfer van de eenheden in de kolom van de maat */
function tabelUitleg(soort, x, van, naar){
  const T = TRAP[soort]; const kol = T.e.slice(); const per = T.f === 100 ? 2 : 1;
  const r = herleid(soort, x, van, naar);
  return `<p>Met de tabel: het cijfer van de <b>eenheden</b> van ${nf(x)} komt in de kolom <b>${van}</b>${per === 2 ? ' (bij vlaktematen heeft elke maat <b>twee</b> kolommen: het cijfer van de eenheden staat in de rechtse)' : ''}. Vul de lege vakjes aan met nullen. Lees af in de kolom <b>${naar}</b>.</p><p>${nf(x)} ${van} = <b>${nf(r)} ${naar}</b></p>`;
}
const stappenTussen = (soort, van, naar) => Math.abs(TRAP[soort].e.indexOf(naar) - TRAP[soort].e.indexOf(van));
function herleidHint(soort, x, van, naar){
  const T = TRAP[soort], k = stappenTussen(soort, van, naar), neer = T.e.indexOf(naar) > T.e.indexOf(van), f = Math.pow(T.f, k);
  return [
    { t:`Hoeveel treden zitten er op de trap tussen ${van} en ${naar}?`, a:k, meer:trapSvg(soort, van, naar) },
    { t:`Je gaat naar ${neer ? 'beneden' : 'boven'}. Dus ${neer ? 'x' : ':'} ...`, a:f, voor:neer ? 'x' : ':' },
    { t:`${nf(x)} ${neer ? 'x' : ':'} ${nf(f)} =`, a:herleid(soort, x, van, naar), na:naar, meer:tabelUitleg(soort, x, van, naar) }
  ];
}
/* een mooi getal om te herleiden: het resultaat heeft hoogstens 3 decimalen en is niet te groot */
function herleidOpgave(R, soort, eenheden){
  for(let p = 0; p < 200; p++){
    const [van, naar] = R.kies(eenheden, 2); const k = stappenTussen(soort, van, naar); if(k > (TRAP[soort].f === 100 ? 2 : 3)) continue; const neer = TRAP[soort].e.indexOf(naar) > TRAP[soort].e.indexOf(van);
    const vorm = R.int(0, 3); let x;
    if(neer) x = [R.int(2, 95), R.int(11, 99) / 10, R.int(101, 999) / 100, R.int(2, 9) / 10][vorm];
    else x = [R.int(2, 95) * Math.pow(TRAP[soort].f, k), R.int(11, 999) * Math.pow(TRAP[soort].f, Math.max(0, k - 1)), R.int(15, 950), R.int(2, 9) * Math.pow(TRAP[soort].f, k - 1)][vorm];
    x = rnd(x, 6); const r = herleid(soort, x, van, naar);
    const dec = s => (String(s).split('.')[1] || '').length;
    if(dec(r) <= 3 && dec(x) <= 3 && r < 1e5 && x < 1e5 && r >= 0.001 && x !== r) return { x, van, naar, r };
  }
  return { x:5, van:eenheden[0], naar:eenheden[1], r:herleid(soort, 5, eenheden[0], eenheden[1]) };
}
function herleidKaart(R, soort, eenheden, n){
  const items = []; while(items.length < n){ const o = herleidOpgave(R, soort, eenheden); if(!items.some(i=>i.van === o.van && i.naar === o.naar && i.x === o.x)) items.push(o); }
  return { q2:true, tekst:`<p>Gebruik de trap: elke trede naar beneden x ${TRAP[soort].f}, elke trede naar boven : ${TRAP[soort].f}.</p>`,
    vragen:items.map(o=>({ t:`${nf(o.x)} ${o.van} =`, a:o.r, na:o.naar, w:'md', hint:herleidHint(soort, o.x, o.van, o.naar) })),
    sol:items.map(o=>`${nf(o.x)} ${o.van} = ${nf(o.r)} ${o.naar}`).join('<br>') };
}
/* herleidkaart met enkel natuurlijke getallen (basis in 1B) */
function herleidKaartHeel(R, soort, eenheden, n){
  const items = []; let p = 0;
  while(items.length < n && p++ < 2000){ const o = herleidOpgave(R, soort, eenheden); if(Number.isInteger(o.x) && Number.isInteger(o.r) && !items.some(i=>i.van === o.van && i.naar === o.naar)) items.push(o); }
  while(items.length < n) items.push(herleidOpgave(R, soort, eenheden));
  return { q2:true, tekst:`<p>Gebruik de trap: elke trede naar beneden x ${TRAP[soort].f}, elke trede naar boven : ${TRAP[soort].f}.</p>`,
    vragen:items.map(o=>({ t:`${nf(o.x)} ${o.van} =`, a:o.r, na:o.naar, w:'md', hint:herleidHint(soort, o.x, o.van, o.naar) })),
    sol:items.map(o=>`${nf(o.x)} ${o.van} = ${nf(o.r)} ${o.naar}`).join('<br>') };
}
/* ============================================================
   METEN OP HET SCHERM (1B): meetlat aflezen, een versleepbare meetlat langs een lijnstuk
   en een lijnstuk tekenen door het eindpunt te verslepen. Werkt met muis en touchscreen.
   Schaal: 1 cm = 40 eenheden in de SVG.
   ============================================================ */
const CM = 40;
/* een meetlat als SVG-groep, linkerkant van 0 op x, bovenrand op y */
function meetlatG(x, y, cm, o = {}){
  const L = cm * CM;
  let s = `<g class="${o.cls || ''}" transform="translate(${x},${y})">`;
  s += `<rect x="-12" y="0" width="${L + 24}" height="46" rx="4" fill="#fdf3c4" stroke="#b9a24a" stroke-width="1.5"/>`;
  for(let mm = 0; mm <= cm * 10; mm++){ const xx = mm * CM / 10, lang = mm % 10 === 0 ? 16 : mm % 5 === 0 ? 11 : 7;
    s += `<line x1="${xx}" y1="0" x2="${xx}" y2="${lang}" stroke="#3a3a3a" stroke-width="${mm % 10 === 0 ? 1.4 : .8}"/>`;
    if(mm % 10 === 0) s += `<text x="${xx}" y="30" font-size="13" text-anchor="middle" fill="#3a3a3a" font-weight="700">${mm / 10}</text>`; }
  s += `<text x="${L + 6}" y="40" font-size="10" text-anchor="end" fill="#6b5d1d">cm</text>`;
  return s + '</g>';
}
/* vaste meetlat met letters erboven (aflezen) */
function meetlatFig(cm, punten){
  const W = cm * CM + 60;
  let s = meetlatG(30, 40, cm);
  punten.forEach(p=>{ const x = 30 + p.mm * CM / 10; s += `<line x1="${x}" y1="14" x2="${x}" y2="40" stroke="var(--orange)" stroke-width="2.4"/>` + tekst(x, 8, p.n, { s:15, f:'var(--accent-dark)' }); });
  return svg(W, 96, s, { label:'meetlat', b:W });
}
/* lijnstuk met een meetlat die je kan verslepen (mount: zie latSlepen) */
function lijnMetLat(mm, o = {}){
  const W = 700, x0 = o.x0 == null ? 70 : o.x0, y0 = 46, x1 = x0 + mm * CM / 10;
  let s = `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y0}" stroke="var(--ink)" stroke-width="3"/>`;
  s += [x0, x1].map(x=>`<line x1="${x}" y1="${y0 - 9}" x2="${x}" y2="${y0 + 9}" stroke="var(--ink)" stroke-width="2.4"/>`).join('');
  s += tekst((x0 + x1) / 2, y0 - 20, o.naam || '', { s:15 });
  s += meetlatG(30, 120, 16, { cls:'sleeplat' });
  return `<div class="latfig">${svg(W, 190, s, { label:'lijnstuk en meetlat', b:W, cls:'lat-svg' })}<p class="klein">Versleep de meetlat met je vinger of de muis. Leg de <b>0</b> precies aan het begin van het lijnstuk.</p></div>`;
}
/* de meetlat verslepen; klikt vast aan de lijn en aan het begin van het lijnstuk */
function latSlepen(root, x0, y0){
  root.querySelectorAll('svg.lat-svg').forEach(sv=>{
    const g = sv.querySelector('.sleeplat'); if(!g || g._sleep) return; g._sleep = true;
    let pos = { x:30, y:120 }, start = null;
    const zet = ()=>g.setAttribute('transform', `translate(${pos.x},${pos.y})`);
    const pt = e=>{ const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(sv.getScreenCTM().inverse()); };
    g.style.cursor = 'grab';
    g.addEventListener('pointerdown', e=>{ e.preventDefault(); const p = pt(e); start = { px:p.x, py:p.y, x:pos.x, y:pos.y }; g.setPointerCapture(e.pointerId); });
    g.addEventListener('pointermove', e=>{ if(!start) return; const p = pt(e); pos = { x:start.x + p.x - start.px, y:start.y + p.y - start.py };
      if(Math.abs(pos.x - x0) < 7) pos.x = x0; if(Math.abs(pos.y - y0) < 10) pos.y = y0;
      pos.x = Math.max(-20, Math.min(680, pos.x)); pos.y = Math.max(0, Math.min(150, pos.y)); zet(); });
    const los = ()=>{ start = null; }; g.addEventListener('pointerup', los); g.addEventListener('pointercancel', los);
  });
}
/* eigen vraag: teken een lijnstuk door het eindpunt te verslepen (stappen van 1 mm) */
function lijnTekenen(mm, o = {}){
  const doel = mm;
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:doel, toonA:`${nf(doel / 10)} cm`,
    eigen:{ tekst:`een lijnstuk van ${nf(doel / 10)} cm`,
      maak(box, val, zet){
        let v = typeof val === 'number' ? val : 0; const W = 700, x0 = 40, y = 40;
        const wrap = el('div', 'e-rand teken-lijn');
        function teken(){
          const x1 = x0 + v * CM / 10;
          let s = meetlatG(x0, y + 14, 15) + `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" stroke="var(--accent-dark)" stroke-width="4" stroke-linecap="round"/>`;
          s += `<circle cx="${x0}" cy="${y}" r="5" fill="var(--accent-dark)"/>`;
          s += `<g class="greep" style="cursor:ew-resize"><circle cx="${x1}" cy="${y}" r="16" fill="transparent"/><circle cx="${x1}" cy="${y}" r="9" fill="var(--orange)" stroke="#8a5a00" stroke-width="2"/></g>`;
          wrap.innerHTML = svg(W, 120, s, { label:'lijnstuk tekenen', b:W, cls:'lat-svg' });
          const sv = wrap.querySelector('svg'), gr = sv.querySelector('.greep'); let sl = false;
          const naar = e=>{ const p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(sv.getScreenCTM().inverse()); return Math.max(0, Math.min(150, Math.round((q.x - x0) / (CM / 10)))); };
          gr.addEventListener('pointerdown', e=>{ if(box.dataset.dicht) return; e.preventDefault(); sl = true; gr.setPointerCapture(e.pointerId); });
          gr.addEventListener('pointermove', e=>{ if(!sl) return; v = naar(e); const x1n = x0 + v * CM / 10; gr.querySelectorAll('circle').forEach(c=>c.setAttribute('cx', x1n)); sv.querySelector('line[stroke-width="4"]').setAttribute('x2', x1n); });
          const los = ()=>{ if(!sl) return; sl = false; zet(v); box.classList.remove('e-ok', 'e-bad'); };
          gr.addEventListener('pointerup', los); gr.addEventListener('pointercancel', los);
        }
        teken(); box.append(wrap, el('div', 'gk-tot', 'Versleep het oranje bolletje tot het lijnstuk de juiste lengte heeft.'));
      },
      check:val=>val === doel },
    uitleg:o.uitleg || `Begin bij 0. ${nf(doel / 10)} cm = ${doel} mm: tel de kleine streepjes (1 mm) na het laatste hele getal.` };
}

/* ---------- spuit (liggend) met een schaal tot max ml; stap = afstand tussen de kleine streepjes ---------- */
function spuitSvg(max, stap, waarde){
  const W = 420, x0 = 40, L = 320, y = 30, sc = L / max;
  let s = `<rect x="${x0}" y="${y}" width="${L}" height="34" rx="4" fill="#f4fbff" stroke="#555" stroke-width="2"/>`;
  s += `<rect x="${x0}" y="${y + 2}" width="${waarde * sc}" height="30" fill="#8fd3f0" fill-opacity=".8"/>`;
  s += `<rect x="${x0 + waarde * sc}" y="${y + 1}" width="7" height="32" fill="#555"/><rect x="${x0 + waarde * sc + 7}" y="${y + 14}" width="${L - waarde * sc + 22}" height="6" fill="#999"/><rect x="${x0 + L + 26}" y="${y - 4}" width="8" height="42" rx="2" fill="#777"/>`;
  s += `<rect x="${x0 - 22}" y="${y + 13}" width="22" height="8" fill="#bbb" stroke="#555"/><line x1="${x0 - 22}" y1="${y + 17}" x2="${x0 - 38}" y2="${y + 17}" stroke="#555" stroke-width="2"/>`;
  for(let v = 0; v <= max + 1e-9; v = rnd(v + stap, 6)){ const x = x0 + v * sc, g = Math.abs(v - Math.round(v)) < 1e-9; s += `<line x1="${x}" y1="${y + 34}" x2="${x}" y2="${y + 34 - (g ? 14 : 7)}" stroke="#333" stroke-width="${g ? 1.6 : 1}"/>`; if(g) s += tekst(x, y + 48, nf(v), { s:12 }); }
  s += tekst(x0 + L + 12, y + 48, 'ml', { s:12 });
  return svg(W, 92, s, { label:'spuit', b:400 });
}
/* ---------- eigen vraag: tik op de maatbeker tot waar hij gevuld moet worden ---------- */
function bekerKlik(max, groot, klein, doel, o = {}){
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:doel, toonA:nf(doel) + ' ' + (o.eenheid || 'ml'),
    eigen:{ tekst:nf(doel) + ' ' + (o.eenheid || 'ml'),
      maak(box, val, zet){
        let v = typeof val === 'number' ? val : 0; const wrap = el('div', 'e-rand klikfig bk');
        function teken(){
          const html = maatbeker(max, groot, klein, v, { eenheid:o.eenheid, kleur:'#f6c945' });
          const W = 170, H = 270, yb = 245, yt = 30, sc = (yb - yt) / max; let z = '';
          for(let w = klein; w <= max + 1e-9; w = rnd(w + klein, 6)){ const yy = yb - w * sc; z += `<rect x="20" y="${yy - klein * sc / 2}" width="130" height="${klein * sc}" fill="transparent" data-w="${w}" class="ak-zone"/>`; }
          wrap.innerHTML = html.replace('</svg>', z + '</svg>');
        }
        wrap.addEventListener('click', e=>{ const r = e.target.closest('[data-w]'); if(!r || box.dataset.dicht) return; v = +r.dataset.w; zet(v); box.classList.remove('e-ok', 'e-bad'); teken(); });
        teken(); box.append(wrap, el('div', 'gk-tot', 'Tik op het streepje tot waar de beker gevuld moet worden.'));
      },
      check:val=>typeof val === 'number' && Math.abs(val - doel) < 1e-9 },
    uitleg:o.uitleg || 'Zet eerst om naar ml. Kijk dan hoeveel één klein streepje is.' };
}
/* ============================================================
   GRAFIEKEN (1B): staafdiagram (ook met twee of drie reeksen), lijndiagram, cirkeldiagram,
   beelddiagram en een staafdiagram dat de leerling zelf maakt (slepen of tikken).
   Afspraak: geen getallen boven de staven als je ze op de as kan aflezen.
   ============================================================ */
const KLEUREN = ['#3BC1C5', '#FCAF17', '#e2574c', '#5fb56a', '#8a6fd1', '#4f8fd9', '#c98f5a'];
/* as met rasterlijnen; geeft { s, py, x0, x1, y0 } */
function grafiekAs(W, H, max, stap, o = {}){
  const x0 = 56, x1 = W - 14, y0 = H - 46, yT = 18, py = v => y0 - (y0 - yT) * v / max;
  let s = '';
  const fijn = o.fijn || stap;
  for(let v = 0; v <= max + 1e-9; v = rnd(v + fijn, 6)){ const lab = Math.abs(v / stap - Math.round(v / stap)) < 1e-9;
    s += lijn(x0, py(v), x1, py(v), { k:lab ? 'var(--border)' : 'var(--border)', w:lab ? 1.2 : .6, d:lab ? '' : '3 3' });
    if(lab) s += tekst(x0 - 8, py(v), o.fmt ? o.fmt(v) : nf(v), { s:12, a:'end', wt:600 }); }
  s += lijn(x0, y0, x1, y0, { w:2 }) + lijn(x0, y0, x0, yT - 6, { w:2 });
  if(o.ylabel) s += `<text x="14" y="${(y0 + yT) / 2}" font-size="12" text-anchor="middle" fill="var(--ink)" font-weight="700" transform="rotate(-90 14 ${(y0 + yT) / 2})">${o.ylabel}</text>`;
  if(o.xlabel) s += tekst((x0 + x1) / 2, H - 6, o.xlabel, { s:12 });
  return { s, py, x0, x1, y0 };
}
/* staafdiagram; reeksen = [{ naam, w:[...] }] of één lijst getallen */
function staafSvg(cats, reeksen, o = {}){
  if(!Array.isArray(reeksen[0]?.w)) reeksen = [{ naam:'', w:reeksen }];
  const W = o.b || 460, H = o.h || 260, A = grafiekAs(W, H, o.max, o.stap, o);
  const n = cats.length, band = (A.x1 - A.x0) / n, r = reeksen.length, bw = Math.min(46, band * .7 / r);
  let s = A.s;
  cats.forEach((c, i)=>{ const cx = A.x0 + band * (i + .5);
    reeksen.forEach((re, j)=>{ const x = cx - bw * r / 2 + j * bw, v = re.w[i]; s += `<rect x="${x}" y="${A.py(v)}" width="${bw - 2}" height="${A.y0 - A.py(v)}" fill="${o.kleuren ? o.kleuren[j] : (r > 1 ? KLEUREN[j] : KLEUREN[0])}" stroke="#1f5f62" stroke-width="1"/>`; });
    s += tekst(cx, A.y0 + 14, c, { s:12, wt:600 }); });
  let leg = '';
  if(r > 1) leg = `<div class="legende">${reeksen.map((re, j)=>`<span><i style="background:${KLEUREN[j]}"></i>${re.naam}</span>`).join('')}</div>`;
  return `<div class="grafiek">${o.titel ? `<div class="g-titel">${o.titel}</div>` : ''}${svg(W, H, s, { label:o.titel || 'staafdiagram', b:W })}${leg}</div>`;
}
function lijnSvg(cats, w, o = {}){
  const W = o.b || 460, H = o.h || 260, A = grafiekAs(W, H, o.max, o.stap, o);
  const n = cats.length, band = (A.x1 - A.x0) / n, pts = w.map((v, i)=>[A.x0 + band * (i + .5), A.py(v)]);
  let s = A.s + `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${KLEUREN[2]}" stroke-width="2.6"/>`;
  pts.forEach(([x, y], i)=>{ s += cirkel(x, y, 4.5, { f:KLEUREN[2], k:'#7a221b', w:1.2 }) + tekst(x, A.y0 + 14, cats[i], { s:11.5, wt:600 }); });
  return `<div class="grafiek">${o.titel ? `<div class="g-titel">${o.titel}</div>` : ''}${svg(W, H, s, { label:o.titel || 'lijndiagram', b:W })}</div>`;
}
function cirkelSvg(cats, w, o = {}){
  const R0 = 92, cx = 110, cy = 110, tot = som(w); let a = -Math.PI / 2, s = '';
  w.forEach((v, i)=>{ const b = a + 2 * Math.PI * v / tot, groot = b - a > Math.PI ? 1 : 0;
    const p1 = [cx + R0 * Math.cos(a), cy + R0 * Math.sin(a)], p2 = [cx + R0 * Math.cos(b), cy + R0 * Math.sin(b)];
    s += v === tot ? cirkel(cx, cy, R0, { f:KLEUREN[i], k:'#fff' }) : `<path d="M${cx} ${cy} L${p1[0]} ${p1[1]} A${R0} ${R0} 0 ${groot} 1 ${p2[0]} ${p2[1]} Z" fill="${KLEUREN[i]}" stroke="#fff" stroke-width="2"/>`;
    const m = (a + b) / 2, rr = v / tot < .09 ? R0 + 12 : R0 * .62;
    s += tekst(cx + rr * Math.cos(m), cy + rr * Math.sin(m), v, { s:14, wt:800, f:v / tot < .09 ? 'var(--ink)' : '#173436' });
    a = b; });
  return `<div class="grafiek cirkel">${o.titel ? `<div class="g-titel">${o.titel}</div>` : ''}<div class="naast">${svg(232, 232, s, { label:o.titel || 'cirkeldiagram', b:210 })}<div class="legende kol">${cats.map((c, i)=>`<span><i style="background:${KLEUREN[i]}"></i>${c}</span>`).join('')}</div></div></div>`;
}
/* beelddiagram: één icoon staat voor 'eenheid' stuks */
function beeldSvg(rijen, w, eenheid, icoon, o = {}){
  return `<div class="grafiek beeld">${o.titel ? `<div class="g-titel">${o.titel}</div>` : ''}<table class="dtable beeldt">${rijen.map((r, i)=>`<tr><th>${r}</th><td>${rij(Math.round(w[i] / eenheid), ()=>icoon).join('')}</td></tr>`).join('')}</table><p class="klein">${icoon} staat voor <b>${eenheid}</b> ${o.wat || ''}</p></div>`;
}
const ICOON = {
  tent:'<svg class="ic-b" viewBox="0 0 24 24" width="26" height="22"><path d="M2 21 12 4l10 17z" fill="#5fb56a" stroke="#2c7a37"/><path d="M12 9v12M9 21l3-5 3 5" fill="#e8f5e9" stroke="#2c7a37"/></svg>',
  caravan:'<svg class="ic-b" viewBox="0 0 28 20" width="30" height="22"><rect x="2" y="3" width="20" height="12" rx="3" fill="#fff" stroke="#4f8fd9" stroke-width="1.6"/><rect x="5" y="6" width="6" height="4" fill="#cfe9f6" stroke="#4f8fd9"/><circle cx="12" cy="16" r="2.6" fill="#333"/><path d="M22 12h5" stroke="#333" stroke-width="1.6"/></svg>',
  boek:'<svg class="ic-b" viewBox="0 0 24 24" width="24" height="22"><path d="M4 4h7a2 2 0 0 1 2 2v14a2 2 0 0 0-2-2H4z" fill="#FCAF17" stroke="#8a5a00"/><path d="M20 4h-7a2 2 0 0 0-2 2v14a2 2 0 0 1 2-2h7z" fill="#ffd36e" stroke="#8a5a00"/></svg>',
  ijs:'<svg class="ic-b" viewBox="0 0 24 24" width="22" height="24"><path d="M8 11l4 11 4-11z" fill="#d9a066" stroke="#8c5a2b"/><circle cx="12" cy="8" r="5" fill="#f4a6c0" stroke="#b5527a"/></svg>'
};
/* ---------- eigen vraag: zelf een staafdiagram maken (tikken of slepen per staaf) ---------- */
function staafMaken(cats, doel, o = {}){
  const max = o.max, stap = o.stap || 1;
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:doel.slice(), toonA:cats.map((c, i)=>`${c}: ${doel[i]}`).join(', '),
    eigen:{ tekst:cats.map((c, i)=>`${c}: ${doel[i]}`).join(', '),
      maak(box, val, zet){
        let w = Array.isArray(val) ? val.slice() : cats.map(()=>0);
        const W = 460, H = 270, wrap = el('div', 'e-rand staaf-maken');
        function teken(){
          const A = grafiekAs(W, H, max, o.labelStap || stap * 2, { fijn:stap, ylabel:o.ylabel, xlabel:o.xlabel });
          const n = cats.length, band = (A.x1 - A.x0) / n, bw = Math.min(46, band * .6);
          let s = A.s;
          cats.forEach((c, i)=>{ const cx = A.x0 + band * (i + .5), v = w[i];
            s += `<rect x="${cx - bw / 2}" y="${A.py(v)}" width="${bw}" height="${A.y0 - A.py(v)}" fill="${KLEUREN[0]}" stroke="#1f5f62"/>`;
            s += `<rect x="${cx - bw / 2 - 4}" y="${A.py(v) - 5}" width="${bw + 8}" height="10" rx="3" fill="var(--orange)" stroke="#8a5a00"/>`;
            s += tekst(cx, A.y0 + 14, c, { s:12, wt:600 });
            s += `<rect x="${cx - band / 2}" y="0" width="${band}" height="${A.y0 + 4}" fill="transparent" data-k="${i}" class="sm-zone"/>`; });
          wrap.innerHTML = svg(W, H, s, { label:'staafdiagram maken', b:W }); wrap._A = A;
        }
        let actief = null;
        const waarde = e=>{ const sv = wrap.querySelector('svg'), p = sv.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(sv.getScreenCTM().inverse()); const A = wrap._A;
          const v = (A.y0 - q.y) / (A.y0 - A.py(max)) * max; return Math.max(0, Math.min(max, Math.round(v / stap) * stap)); };
        wrap.addEventListener('pointerdown', e=>{ const z = e.target.closest('[data-k]'); if(!z || box.dataset.dicht) return; e.preventDefault(); actief = +z.dataset.k; w[actief] = waarde(e); teken(); });
        wrap.addEventListener('pointermove', e=>{ if(actief == null) return; w[actief] = waarde(e); teken(); });
        const los = ()=>{ if(actief == null) return; actief = null; zet(w.slice()); box.classList.remove('e-ok', 'e-bad'); };
        wrap.addEventListener('pointerup', los); wrap.addEventListener('pointerleave', los); wrap.addEventListener('pointercancel', los);
        teken(); box.append(wrap, el('div', 'gk-tot', 'Tik in een kolom op de juiste hoogte, of sleep het oranje streepje omhoog.'));
      },
      check:val=>Array.isArray(val) && val.length === doel.length && val.every((v, i)=>Math.abs(v - doel[i]) < 1e-9) },
    uitleg:o.uitleg || 'Kijk voor elke staaf naar het getal in de tabel. Zoek dat getal op de verticale as en maak de staaf zo hoog.' };
}
function latijn(R, n, bh, bw){
  /* geldige sudoku: basispatroon, dan rijen/kolommen binnen blokken en cijfers schudden */
  const g = rij(n, r=>rij(n, c=>((r % bh) * bw + Math.floor(r / bh) + c) % n));
  const perm = R.shuffle(rij(n, i=>i + 1));
  const rijB = R.shuffle(rij(n / bh, i=>i)).flatMap(b=>R.shuffle(rij(bh, i=>b * bh + i)));
  const kolB = R.shuffle(rij(n / bw, i=>i)).flatMap(b=>R.shuffle(rij(bw, i=>b * bw + i)));
  return rijB.map(r=>kolB.map(c=>perm[g[r][c]]));
}
const sudokuOk = (g, n, bh, bw) => { for(let i = 0; i < n; i++){ if(new Set(g[i]).size !== n || new Set(g.map(r=>r[i])).size !== n) return false; } if(bh){ for(let a = 0; a < n; a += bh) for(let b = 0; b < n; b += bw){ const s = new Set(); for(let r = a; r < a + bh; r++) for(let c = b; c < b + bw; c++) s.add(g[r][c]); if(s.size !== n) return false; } } return true; };
/* aantal oplossingen (stopt bij 2) */
function oplossingen(g, n, bh, bw){ const G = g.map(r=>r.slice()); let tel = 0;
  const kan = (r, c, v)=>{ for(let i = 0; i < n; i++){ if(G[r][i] === v || G[i][c] === v) return false; } if(bh){ const a = r - r % bh, b = c - c % bw; for(let i = a; i < a + bh; i++) for(let j = b; j < b + bw; j++) if(G[i][j] === v) return false; } return true; };
  const zoek = ()=>{ for(let r = 0; r < n; r++) for(let c = 0; c < n; c++) if(!G[r][c]){ for(let v = 1; v <= n; v++) if(kan(r, c, v)){ G[r][c] = v; zoek(); G[r][c] = 0; if(tel > 1) return; } return; } tel++; };
  zoek(); return tel; }
function sudokuVraag(R, n, bh, bw, weg){
  const opl = latijn(R, n, bh || 1, bw || n); let g; let p = 0;
  do{ g = opl.map(r=>r.slice()); R.kies(rij(n * n, i=>i), weg).forEach(i=>{ g[Math.floor(i / n)][i % n] = 0; }); p++; } while(oplossingen(g, n, bh, bw) !== 1 && p < 60);
  return { opl, g };
}
function sudokuEigen(S, n, bh, bw){
  return { soort:'eigen', blok:true, voorbeeld:S.opl.map(r=>r.slice()), toonA:'zie oplossing', eigen:{ tekst:'',
    maak(box, val, zet){
      const cur = Array.isArray(val) ? val.map(r=>r.slice()) : S.g.map(r=>r.map(x=>x || ''));
      const t = el('table', 'sudoku e-rand s' + n);
      for(let r = 0; r < n; r++){ const tr = el('tr');
        for(let c = 0; c < n; c++){ const td = el('td'); if(bh){ if(c % bw === bw - 1 && c < n - 1) td.classList.add('br'); if(r % bh === bh - 1 && r < n - 1) td.classList.add('bb'); }
          if(S.g[r][c]) td.innerHTML = `<b>${S.g[r][c]}</b>`;
          else { const i = el('input', 'sud-in'); i.inputMode = 'numeric'; i.maxLength = 1; i.value = cur[r][c] || ''; i.setAttribute('aria-label', `rij ${r + 1} kolom ${c + 1}`);
            i.addEventListener('input', ()=>{ i.value = i.value.replace(/[^1-9]/g, '').slice(0, 1); cur[r][c] = i.value ? +i.value : ''; zet(cur.map(x=>x.slice())); box.classList.remove('e-ok', 'e-bad'); }); td.append(i); }
          tr.append(td); }
        t.append(tr); }
      box.append(t);
    },
    check(val){ if(!Array.isArray(val)) return false; const g = val.map(r=>r.map(Number)); return g.every(r=>r.every(x=>x >= 1 && x <= n)) && sudokuOk(g, n, bh, bw) && S.g.every((r, i)=>r.every((x, j)=>!x || x === g[i][j])); } },
    uitleg:'Kijk na: komt elk cijfer in elke rij, elke kolom' + (bh ? ' en elk vetgedrukt vak' : '') + ' juist één keer voor?' };
}
K({ id:'pz_sud4', titel:'Sudoku 4 x 4', niv:1, maak(R){ const S = sudokuVraag(R, 4, 2, 2, 9); return { tekst:'<p>In elk <b>vetgedrukt vierkant</b>, elke <b>rij</b> en elke <b>kolom</b> staan de cijfers 1 tot en met 4 juist één keer.</p>', vragen:[sudokuEigen(S, 4, 2, 2)], sol:S.opl.map(r=>r.join(' ')).join('<br>') }; } });

/* ---------- somvierkant (gedeeld door de 1B-modules, telt niet mee) ---------- */
K({ id:'pz_som', titel:'Somvierkant', niv:2, maak(R){
  const g = rij(3, ()=>rij(3, ()=>R.int(2, 19))); const rs = g.map(r=>som(r)), ks = [0, 1, 2].map(j=>som(g.map(r=>r[j])));
  const oplosbaar = h=>{ const o = new Set(h); let ga = true; while(o.size && ga){ ga = false; for(let k = 0; k < 6; k++){ const cel = k < 3 ? [0, 1, 2].map(j=>k * 3 + j) : [0, 1, 2].map(j=>j * 3 + k - 3); const on = cel.filter(c=>o.has(c)); if(on.length === 1){ o.delete(on[0]); ga = true; } } } return !o.size; };
  let verborgen; do{ verborgen = R.kies(rij(9, i=>i), 4); } while(!oplosbaar(verborgen)); let vi = 0; const map = {};
  verborgen.sort((a, b)=>a - b).forEach(i=>{ map[i] = vi++; });
  const cel = i=>map[i] != null ? slot(map[i]) : `<b>${g[Math.floor(i / 3)][i % 3]}</b>`;
  return { tekst:'<p>Vul de ontbrekende getallen in. Achteraan elke rij en onderaan elke kolom staat de som.</p>',
    fig:`<div class="ttab"><table class="dtable somv">${[0, 1, 2].map(r=>`<tr>${[0, 1, 2].map(c=>`<td>${cel(r * 3 + c)}</td>`).join('')}<th>${rs[r]}</th></tr>`).join('')}<tr>${ks.map(k=>`<th>${k}</th>`).join('')}<td></td></tr></table></div>`,
    vragen:verborgen.map(i=>({ a:g[Math.floor(i / 3)][i % 3], label:'ontbrekend getal' })), sol:g.map(r=>r.join(' + ')).join('<br>') };
} });
/* ============================================================
   1B MODULE 1 · GETALLEN (Max wiskunde 1B, module 1)
   Gebaseerd op het werkboek, taak 1.1 en 1.2+, toets 1.2 en toets 1.3 (versie /25 en /30).
   Gelijkaardig, nooit identiek: andere getallen, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */

/* ---------- 1 · Lezen en schrijven ---------- */
K({ id:'l_soort', titel:'Soorten getallen', niv:1, maak(R){
  const nat = [R.pick([R.int(12, 999), R.int(1000, 60000)])], kom = [R.pick([R.int(11, 99) / 10, R.int(101, 999) / 100])], neg = [-R.int(2, 70)]; if(R.kans(.5)) nat.push(R.int(100, 9999)); else kom.push(R.int(11, 99) / 10);
  const items = R.shuffle(nat.map(x=>[nf(x), 0]).concat(kom.map(x=>[nf(x), 1]), neg.map(x=>[minN(x), 2])));
  return { tekst:'<p>Welk soort getal is het?</p>', q2:true,
    vragen:items.map(([t, a])=>({ t:`<b class="groot">${t}</b>`, soort:'keuze', keuzes:['natuurlijk getal', 'kommagetal', 'negatief getal'], a })),
    sol:'Natuurlijk getal: zonder komma. Kommagetal: met een komma. Negatief getal: kleiner dan 0, met een minteken.' };
} });
K({ id:'l_leesbaar', titel:'Schrijf de getallen leesbaar', niv:1, maak(R){
  const g = [R.int(10000, 99999), R.int(100000, 999999), R.int(1000000, 9999999)];
  g[1] = Math.floor(g[1] / 1000) * 1000 + R.int(0, 9) * 10 + R.int(0, 9);   /* nul in het midden: 602 304 */
  return { tekst:'<p>Verdeel de cijfers in groepjes van drie. Begin <b>achteraan</b>. Zet een spatie tussen de groepjes.</p><p class="klein">Voorbeeld: 213417 wordt 213 417.</p>', q2:true,
    vragen:g.map(x=>({ t:`<b>${x}</b> →`, soort:'tekst', w:'md', a:leesbaar(x), uitleg:'Tel van achter naar voor drie cijfers en zet daar een spatie.' })) };
} });
K({ id:'l_woorden', titel:'Van woorden naar cijfers', niv:2, maak(R){
  const g = [R.pick([R.int(1001, 9999), R.int(1, 9) * 1000 + R.int(1, 99)]), R.int(10, 99) * 1000 + R.pick([R.int(1, 99), R.int(100, 999)]), R.int(1, 9) * 1e6 + R.int(1, 99) * 1000 + R.int(0, 999)];
  return { tekst:'<p>Schrijf de getallen in cijfers.</p>',
    vragen:g.map(x=>({ t:`${inWoorden(x)} =`, a:x, w:'md', toonA:leesbaar(x), uitleg:'Zoek eerst het woord <b>miljoen</b> en <b>duizend</b>. Na duizend komen nog drie cijfers (soms met nullen).' })),
    sol:g.map(x=>`${inWoorden(x)} = <b>${leesbaar(x)}</b>`).join('<br>') };
} });
K({ id:'l_dictee', titel:'Getallendictee', niv:2, maak(R){
  const g = [R.int(1001, 9999), R.int(10, 99) * 1000 + R.int(0, 99), R.pick([R.int(100, 999) * 1000 + R.int(1, 999), R.int(1, 9) * 1e6 + R.int(0, 999) * 1000 + R.int(0, 999)])];
  const id = 'dic' + R.int(1, 1e9);
  return { tekst:`<p>Klik op 🔊. Je hoort een getal. Schrijf het in cijfers.</p><p class="klein">Hoor je niets? Zet het geluid aan. Lukt het niet, klik dan op <b>Lees het zelf</b>.</p>`, q2:true,
    vragen:g.map((x, i)=>({ t:`<button type="button" class="btn ghost klein dic-knop" data-dic="${id}" data-n="${x}">🔊 Getal ${i + 1}</button> <button type="button" class="linkbtn dic-lees" data-w="${inWoorden(x)}">Lees het zelf</button>`, a:x, w:'md', toonA:leesbaar(x), blok:true })),
    sol:g.map((x, i)=>`${i + 1}. ${inWoorden(x)} = <b>${leesbaar(x)}</b>`).join('<br>'),
    mount(card){
      card.querySelectorAll('.dic-knop').forEach(b=>b.addEventListener('click', ()=>{
        try{ const u = new SpeechSynthesisUtterance(inWoorden(+b.dataset.n)); u.lang = 'nl-BE'; u.rate = .8;
          const st = speechSynthesis.getVoices(); const v = st.find(v=>/nl[-_]BE/i.test(v.lang)) || st.find(v=>/^nl/i.test(v.lang)); if(v) u.voice = v;
          speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){}
      }));
      card.querySelectorAll('.dic-lees').forEach(b=>b.addEventListener('click', ()=>{ b.outerHTML = `<i class="dic-w">${b.dataset.w}</i>`; }));
    } };
} });
K({ id:'l_maak', titel:'Het grootste en het kleinste getal', niv:2, maak(R){
  const n = R.int(4, 6); let c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], n - 1); c.push(R.kans(.7) ? 0 : R.int(1, 9)); c = R.shuffle(c);
  const groot = +c.slice().sort((a, b)=>b - a).join('');
  const k = c.slice().sort((a, b)=>a - b); if(k[0] === 0){ const i = k.findIndex(x=>x > 0); [k[0], k[i]] = [k[i], k[0]]; }
  const klein = +k.join('');
  return { tekst:`<p>Gebruik de cijfers <b>${c.join(', ')}</b>. Je gebruikt elk cijfer één keer.</p>`,
    vragen:[{ t:'Het grootste natuurlijk getal:', a:groot, w:'md', toonA:leesbaar(groot), uitleg:'Zet het grootste cijfer vooraan, dan het volgende grootste …' },
      { t:'Het kleinste natuurlijk getal (niet beginnen met 0):', a:klein, w:'md', toonA:leesbaar(klein), uitleg:'Zet het kleinste cijfer vooraan, maar een getal begint nooit met 0. Zet de 0 op de tweede plaats.' }] };
} });
const BERICHTEN = [
  ['Een pasgeboren baby weegt 3 kg.', 'Een pasgeboren baby weegt 30 kg.'],
  ['Saar fietst 15 km op 1 uur.', 'Saar fietst 150 km op 1 uur.'],
  ['In België wonen ongeveer 12 miljoen mensen.', 'In België wonen ongeveer 12 miljard mensen.'],
  ['Voor 10 pannenkoeken gebruik je een halve liter melk.', 'Voor 10 pannenkoeken gebruik je 5 liter melk.'],
  ['Een volwassen man is 1,80 m groot.', 'Een volwassen man is 18 m groot.'],
  ['In onze klas staan 24 stoelen.', 'In onze klas staan 2 400 stoelen.'],
  ['Een flesje water kost € 1,20.', 'Een flesje water kost € 120.'],
  ['Een voetbalmatch duurt 90 minuten.', 'Een voetbalmatch duurt 9 minuten.'],
  ['Een kat weegt 4 kg.', 'Een kat weegt 400 kg.'],
  ['Een deur is 2 m hoog.', 'Een deur is 20 m hoog.']
];
K({ id:'l_kan', titel:'Kan dat?', niv:2, maak(R){
  const items = R.kies(BERICHTEN, 3).map(p=>{ const k = R.int(0, 1); return [p[k], k]; });
  return { tekst:'<p>Soms staan er fouten in berichten op internet of in een tijdschrift. Kan het of kan het niet?</p>', q2:true,
    vragen:items.map(([t, k])=>({ t, soort:'keuze', keuzes:['kan wel', 'kan niet'], a:k })) };
} });
/* Verdieping: Romeinse cijfers */
const romA = s => [s, s.toLowerCase()];
K({ id:'r_naar', titel:'Schrijf in Romeinse cijfers', niv:3, maak(R){
  const g = [R.int(4, 39), R.int(40, 399), R.int(400, 1999), R.int(2000, 3999)];
  return { fig:romTabel(), tekst:'<p>Schrijf de getallen in Romeinse cijfers.</p>',
    vragen:g.map(x=>({ t:`${leesbaar(x)} =`, soort:'tekst', w:'md', a:romA(romeins(x)), toonA:romeins(x), uitleg:'Splits het getal: duizendtallen, honderdtallen, tientallen en eenheden. Schrijf elk deel apart.' })),
    sol:g.map(x=>{ const d = [1000, 100, 10, 1].map(s=>Math.floor(x / s) % 10 * s).filter(v=>v); return `${leesbaar(x)} = ${d.map(x=>nf(x)).join(' + ')} → ${d.map(romeins).join(' ')} = <b>${romeins(x)}</b>`; }).join('<br>') };
} });
K({ id:'r_van', titel:'Van Romeinse naar Arabische cijfers', niv:3, maak(R){
  const g = [R.int(11, 89), R.int(90, 499), R.int(500, 1999), R.int(1000, 3999)];
  return { fig:romTabel(), tekst:'<p>Welk getal is het?</p>',
    vragen:g.map(x=>({ t:`${romeins(x)} =`, a:x, w:'md', toonA:leesbaar(x), uitleg:'Lees van links naar rechts. Staat een kleiner teken vóór een groter, dan trek je het af (IV = 4, XC = 90).' })) };
} });
function romTabel(){ return tab(['M', 'D', 'C', 'L', 'X', 'V', 'I'], [['1 000', '500', '100', '50', '10', '5', '1']]); }

/* ---------- 2 · Rang en waarde ---------- */
const RANG = [['M', 'miljoentallen', 1e6], ['HD', 'honderdduizendtallen', 1e5], ['TD', 'tienduizendtallen', 1e4], ['D', 'duizendtallen', 1e3], ['H', 'honderdtallen', 100], ['T', 'tientallen', 10], ['E', 'eenheden', 1], ['t', 'tienden', .1], ['h', 'honderdsten', .01]];
const rangVan = w => RANG.find(r=>Math.abs(r[2] - w) < 1e-9);
/* cijfers van een getal met hoogstens 2 cijfers na de komma: [{ c, w }] van groot naar klein */
function cijfersVan(x){ const n = Math.round(x * 100), ip = Math.floor(n / 100), dp = n % 100, t = String(ip), uit = t.split('').map((c, i)=>({ c:+c, w:10 ** (t.length - 1 - i) })); if(dp){ uit.push({ c:Math.floor(dp / 10), w:.1 }); if(dp % 10) uit.push({ c:dp % 10, w:.01 }); } return uit; }
function plaatsTabel(cols, rijen){ return `<div class="ttab"><table class="dtable ptab"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rijen.map(r=>'<tr>' + r.map(v=>`<td>${v}</td>`).join('') + '</tr>').join('')}</table></div>`; }
K({ id:'rw_eenheid', titel:'Het cijfer van de eenheden', niv:1, maak(R){
  const g = R.shuffle([R.int(1000, 9999), R.int(100, 999) + R.int(1, 9) / 10, R.int(10, 99) + R.int(11, 99) / 100, R.int(10000, 99999)]);
  return { tekst:'<p>Welk cijfer is het cijfer van de <b>eenheden</b>?</p><p class="klein">Tip: bij een kommagetal staat het cijfer van de eenheden vlak vóór de komma.</p>', q2:true,
    vragen:g.map(x=>({ t:`<b>${nf(x)}</b> →`, a:Math.floor(x) % 10, uitleg:'Het cijfer van de eenheden is het laatste cijfer vóór de komma.' })) };
} });
K({ id:'rw_tabel', titel:'Lees de tabel', niv:1, maak(R){
  const c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], 7), x = +c.join('');
  const kies = R.kies([0, 1, 2, 3, 4, 5, 6], 3);
  return { fig:plaatsTabel(RANG.slice(0, 7).map(r=>r[0]), [c]), tekst:`<p>In <b>${leesbaar(x)}</b> is …</p>`,
    vragen:kies.map(i=>({ t:`het cijfer van de ${RANG[i][1]}:`, a:c[i], uitleg:`Zoek de kolom ${RANG[i][0]} in de tabel.` })) };
} });
K({ id:'rw_rang', titel:'Rang en waarde', niv:2, maak(R){
  const metKomma = R.kans(.5);
  let x; do{ x = metKomma ? R.int(1000, 99999) + R.int(11, 99) / 100 : R.int(100000, 9999999); } while(new Set(cijfersVan(x).map(o=>o.c)).size < cijfersVan(x).length);
  const cs = R.kies(cijfersVan(x).filter(o=>o.c !== 0), 2);
  const labels = RANG.map(r=>`${r[0]} (${r[1]})`);
  const v = [];
  cs.forEach(o=>{ const r = rangVan(o.w); v.push(keuzelijst(labels, RANG.indexOf(r), { t:`cijfer <b>${o.c}</b>: rang`, label:'rang van ' + o.c })); v.push({ t:'waarde', a:rnd(o.c * o.w, 6), w:'sm', uitleg:'Waarde = het cijfer met nullen tot op zijn plaats, bv. 5 op de plaats van de D = 5 000.' }); });
  return { tekst:`<p>Geef de rang en de waarde van de cijfers in <b class="groot">${nf(x)}</b>.</p>`, fig:plaatsTabel(RANG.map(r=>r[0]), [RANG.map(()=>'')]) + '<p class="klein">Schrijf het getal eerst in de tabel (op een kladblad).</p>', q2:true, vragen:v,
    sol:cs.map(o=>`${o.c}: ${rangVan(o.w)[0]} (${rangVan(o.w)[1]}), waarde ${nf(rnd(o.c * o.w, 6))}`).join('<br>') };
} });
K({ id:'rw_splits', titel:'Splits het getal', niv:2, maak(R){
  const g = [R.int(1001, 9999), R.int(101, 999) + R.int(1, 9) / 10, R.int(11, 99) + R.int(11, 99) / 100];
  const delen = x => cijfersVan(x).filter(o=>o.c).map(o=>rnd(o.c * o.w, 6));
  const re = x => new RegExp('^' + delen(x).map(d=>nf(d).replace(/\s/g, '').replace(',', '[.,]')).join('\\+') + '$');
  return { tekst:'<p>Splits de getallen volgens de waarde van elk cijfer. Zet een + tussen de delen.</p><p class="klein">Voorbeeld: 806,5 = 800 + 6 + 0,5</p>',
    vragen:g.map(x=>({ t:`${nf(x)} =`, soort:'tekst', w:'lg', a:re(x), toonA:delen(x).map(x=>nf(x)).join(' + '), voorbeeld:delen(x).map(x=>nf(x)).join(' + '), uitleg:'Schrijf elk cijfer met zijn waarde. Een 0 schrijf je niet.' })) };
} });
K({ id:'rw_vorm', titel:'Vorm het getal', niv:2, maak(R){
  const maak = (rangen, door)=>{ const delen = rangen.map(i=>({ i, c:R.int(1, 9) })); const x = rnd(som(delen.map(d=>d.c * RANG[d.i][2])), 6); const volg = door ? R.shuffle(delen) : delen; return { t:volg.map(d=>`${d.c} ${RANG[d.i][0]}`).join(' + ') + ' =', a:x, w:'md', toonA:nf(x) }; };
  const v = [maak(R.pick([[3, 4, 6], [2, 5]])), maak([4, 7]), maak([1, 3, 5], true), maak([5, 6, 8], true)];
  return { tekst:'<p>Vorm het getal. Let op de volgorde bij de laatste twee.</p><p class="klein">Voorbeeld: 4 D + 2 T + 3 E = 4 023</p>', q2:false,
    vragen:v.map(o=>Object.assign(o, { uitleg:'Zet elk cijfer op zijn plaats in de tabel. Lege plaatsen worden een 0.' })) };
} });
K({ id:'rw_kleur', titel:'Welke getallen?', niv:2, maak(R){
  const vraag = ()=>{ const ri = R.pick([3, 4, 5]), d = R.int(2, 9), w = d * RANG[ri][2];
    const getallen = new Set(); const juist = [];
    while(getallen.size < 6){
      const goed = juist.length < 3 && (getallen.size < 2 || R.kans(.45));
      let x = R.int(100, 99999); const s = String(x).split(''); const pos = s.length - 1 - (6 - ri);
      if(pos < 0) continue;
      if(goed){ s[pos] = String(d); } else { if(s[pos] === String(d)) continue; const p2 = R.pick(s.map((_, j)=>j).filter(j=>j !== pos)); s[p2] = String(d); if(p2 === 0 && d === 0) continue; }
      x = +s.join(''); if(String(x).length !== s.length || getallen.has(x)) continue;
      getallen.add(x); if(String(x)[pos] === String(d)) juist.push(x);
    }
    const lijst = R.shuffle([...getallen]);
    return { t:`In welke getallen heeft het cijfer ${d} de waarde van <b>${inWoorden(w)}</b>?`, soort:'multi', keuzes:lijst.map(leesbaar), a:lijst.map((x, i)=>String(x)[String(x).length - 1 - (6 - ri)] === String(d) ? i : -1).filter(i=>i >= 0), uitleg:`${inWoorden(w)} = ${leesbaar(w)}: het cijfer ${d} staat op de plaats van de ${RANG[ri][1]}.` }; };
  return { tekst:'<p>Klik alle juiste getallen aan.</p>', vragen:[vraag(), vraag()] };
} });

/* ---------- 3 · Geld ---------- */
K({ id:'g_komma', titel:'Schrijf als een kommagetal', niv:1, maak(R){
  const v = [[R.int(2, 9), R.pick([1, 2, 5, 7, 9])], [R.int(10, 49), R.pick([5, 8])], [R.int(2, 60), R.stap(10, 90, 10)], [R.int(10, 99), R.int(11, 99)]];
  const t = ([e, c]) => c < 10 || c % 10 ? `${e} euro en ${c} cent` : `${e} euro en ${c} cent`;
  return { tekst:'<p>Bij euro schrijven we <b>twee cijfers</b> na de komma.</p><p class="klein">5 cent = € 0,05 · 50 cent = € 0,50</p>', q2:true,
    vragen:R.shuffle(v).map(p=>({ t:t(p), voor:'€', a:E(p[0] * 100 + p[1]), geld:true, uitleg:'Na de komma staan de centen, altijd met twee cijfers: 5 cent → ,05.' })) };
} });
K({ id:'g_waarde', titel:'De waarde van een cijfer in een bedrag', niv:1, maak(R){
  const euro = ()=>{ const d = R.int(2, 9), ri = R.pick([3, 4]), w = d * RANG[ri][2]; const lijst = new Set(), juist = new Set();
    while(lijst.size < 6){ const goed = juist.size < 2 || (juist.size < 3 && R.kans(.3)); let x;
      if(R.kans(.25)){ x = R.int(10, 99) + R.int(1, 99) / 100; if(goed) continue; const s = nf(x, 2).replace(',', ''); if(!s.includes(String(d))) x = +(String(d) + nf(x, 2).slice(1).replace(',', '.')); }
      else { const s = String(R.int(10000, 999999)).split(''); const pos = s.length - 1 - (6 - ri); if(goed) s[pos] = String(d); else { if(s[pos] === String(d)) s[pos] = String((d + 1) % 10); s[R.pick(s.map((_, j)=>j).filter(j=>j !== pos && j > 0))] = String(d); } x = +s.join(''); }
      const t = eur(x, true); if([...lijst].some(y=>eur(y, true) === t)) continue; lijst.add(x);
      if(Number.isInteger(x) && String(x)[String(x).length - 1 - (6 - ri)] === String(d)) juist.add(x); }
    const L = R.shuffle([...lijst]);
    return { t:`In welke bedragen heeft het cijfer ${d} de waarde van <b>${inWoorden(w)} euro</b>?`, soort:'multi', keuzes:L.map(x=>eur(x, true)), a:L.map((x, i)=>juist.has(x) ? i : -1).filter(i=>i >= 0), uitleg:`${inWoorden(w)} euro = € ${leesbaar(w)}.` }; };
  const cent = ()=>{ const d = R.int(1, 9), tien = R.kans(.5), w = tien ? d * 10 : d; const lijst = []; const keys = new Set();
    while(lijst.length < 6){ const e = R.int(1, 99), c1 = R.int(0, 9), c2 = R.int(0, 9); const c = c1 * 10 + c2; const s = eur(e + c / 100);
      if(keys.has(s) || !s.includes(String(d))) continue; keys.add(s); lijst.push({ s, ok:tien ? c1 === d : c2 === d }); }
    if(!lijst.some(o=>o.ok)){ const e = R.int(1, 99); lijst[0] = { s:eur(e + (tien ? d * 10 + R.int(0, 9) : R.int(0, 9) * 10 + d) / 100), ok:true }; }
    return { t:`In welke bedragen heeft ${d} de waarde van <b>${w} cent</b>?`, soort:'multi', keuzes:lijst.map(o=>o.s), a:lijst.map((o, i)=>o.ok ? i : -1).filter(i=>i >= 0), uitleg:`${w} cent = € ${nf(w / 100, 2)}: het cijfer ${d} staat ${tien ? 'meteen na de komma' : 'op de tweede plaats na de komma'}.` }; };
  return { tekst:'<p>Klik alle juiste bedragen aan.</p>', vragen:[euro(), cent()] };
} });
K({ id:'g_tel', titel:'Hoeveel geld ligt er?', niv:2, maak(R){
  const st = geldHoop(R), T = som(st), bilj = st.filter(isBiljet), munt = st.filter(c=>!isBiljet(c));
  return { fig:geldFig(st, { b:380 }), vragen:[
    { t:'Hoeveel geld ligt er?', voor:'€', a:E(T), geld:true, hint:[{ t:'Tel eerst de biljetten.', voor:'€', a:E(som(bilj)) }, { t:'Tel nu de munten. Begin bij de grootste.', voor:'€', a:E(som(munt)) }, { t:'Tel beide samen.', voor:'€', a:E(T) }] },
    { t:'Rond af tot op een hele euro. Er ligt ongeveer', voor:'€', a:Math.round(E(T)), uitleg:'Kijk naar de centen: 50 cent of meer → naar boven, minder dan 50 cent → naar beneden.' }] };
} });
K({ id:'g_munten', titel:'Munten tellen', niv:2, maak(R){
  const soorten = R.kies([200, 100, 50, 20, 10, 5], 3).sort((a, b)=>b - a), aant = soorten.map(()=>R.int(2, 9)), wie = R.naam();
  const T = som(soorten.map((c, i)=>c * aant[i]));
  const t = soorten.map((c, i)=>`${W_EEN[aant[i]]} ${aant[i] === 1 ? 'munt' : 'muntstukken'} van ${geldNaam(c)}`);
  return { tekst:`<p>${wie} heeft ${t.slice(0, -1).join(', ')} en ${t[t.length - 1]}.</p>`, vragen:[
    { t:`Hoeveel geld heeft ${wie}?`, voor:'€', a:E(T), geld:true, hint:soorten.map((c, i)=>({ t:`${aant[i]} x ${geldNaam(c)} =`, voor:'€', a:E(c * aant[i]) })).concat([{ t:'Tel alles samen.', voor:'€', a:E(T) }]) },
    { t:`Rond af tot op een hele euro. ${wie} heeft ongeveer`, voor:'€', a:Math.round(E(T)) }] };
} });
K({ id:'g_gepast', titel:'Betaal gepast', niv:2, maak(R){
  const ding = R.pick(['een drinkfles', 'een sjaal', 'een boek', 'een pet', 'een bal', 'een rugzak', 'oortjes']), p = R.int(3, 48) * 100 + R.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55, 65, 70, 75, 80, 85, 90, 95]);
  return { tekst:`<p>${R.naam()} koopt ${ding} voor <b>${eur(E(p))}</b>.</p><p>Betaal <b>gepast</b> met zo weinig mogelijk biljetten en munten.</p>`,
    vragen:[geldKlik(p, { soorten:[5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1] })] };
} });

/* ---------- 4 · Getallenas en aflezen ---------- */
K({ id:'a_as', titel:'Vul de getallen in op de getallenas', niv:1, maak(R){
  const stap = R.pick([1, 2, 3, 5, 10, 25, .5]), n = 13, i0 = R.int(2, 6);
  const waarde = i => rnd((i - i0) * stap, 6);
  const vak = R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(i=>i !== i0 && i !== i0 + 1 && Math.abs(i - i0) > 1)).slice(0, 3).sort((a, b)=>a - b);
  const labels = { [i0]:'0', [i0 + 1]:nf(stap) };
  return { tekst:'<p>Welke getallen horen in de vakjes? <span class="klein">Kijk eerst hoeveel er bij elk streepje bijkomt.</span></p>' + asFig(0, stap, n, labels, vak),
    vragen:vak.map(i=>({ a:waarde(i), toonA:minN(waarde(i)), label:'getal op de getallenas', w:'xs' })),
    hint:[{ t:'Hoeveel komt er bij één streepje bij?', a:stap }, { t:`Links van 0 zijn de getallen negatief. Eén streepje links van 0 is:`, a:-stap }],
    sol:'Elk streepje is ' + nf(stap) + ' verder. ' + vak.map(i=>minN(waarde(i))).join(', ') };
} });
K({ id:'a_klik', titel:'Waar ligt het getal?', niv:2, maak(R){
  const v = rij(2, ()=>{ const stap = R.pick([1, 2, 5, 10, 100, .1, .5]), n = 11, a0 = R.int(-4, 4) * stap * (stap < 1 ? 10 : 1), i1 = R.int(0, 3), i2 = R.int(7, 10);
    const w = i => rnd(a0 + i * stap, 6); let d; do{ d = R.int(0, 10); } while(d === i1 || d === i2);
    return asKlik(a0, stap, n, { [i1]:minN(w(i1)), [i2]:minN(w(i2)) }, d, { t:`Tik op de plaats van <b>${minN(w(d))}</b>.`, naam:minN(w(d)), toonA:'het streepje van ' + minN(w(d)) }); });
  return { tekst:'<p>Tik op het juiste streepje.</p>', vragen:v };
} });
K({ id:'a_reeks', titel:'Vul de getallenas aan', niv:2, maak(R){
  const stap = R.pick([4, 6, 7, 8, 25, .2, .5]), start = stap < 1 ? R.int(10, 40) / 10 : R.int(0, 6) * stap, n = 12;
  const w = i => rnd(start + i * stap, 6);
  const vak = R.pick([[3, 7, 10], [2, 5, 9], [4, 8, 11], [3, 6, 10]]);
  const labels = {}; [0, 1].forEach(i=>labels[i] = nf(w(i)));
  return { tekst:`<p>Vul aan. Bij elk streepje komt er telkens evenveel bij.</p>` + asFig(start, stap, n, labels, vak),
    vragen:vak.map(i=>({ a:w(i), label:'getal', w:'xs', toonA:nf(w(i)) })), sol:'+ ' + nf(stap) + ' per streepje: ' + rij(n, w).map(x=>nf(x)).join(', ') };
} });
const BEKERS = [[1000, 100, 50], [500, 100, 25], [500, 100, 20], [100, 20, 5], [100, 10, 2], [10, 1, .2], [250, 50, 10]];
K({ id:'a_beker', titel:'Lees de inhoud af', niv:2, maak(R){
  const twee = R.kies(BEKERS, 2).map(([mx, g, k])=>({ mx, g, k, v:rnd(R.int(1, Math.round(mx / k) - 2) * k, 6) }));
  return { fig:`<div class="naast">${twee.map((b, i)=>`<div class="naast-i">${maatbeker(b.mx, b.g, b.k, b.v, { kleur:i ? '#f6c945' : '#8fd3f0' })}<div class="fig-lbl">beker ${i + 1}</div></div>`).join('')}</div>`,
    tekst:'<p>Hoeveel ml zit er in elke maatbeker?</p><p class="klein">Kijk eerst hoeveel één klein streepje is.</p>',
    vragen:twee.map((b, i)=>({ t:`beker ${i + 1}:`, a:b.v, na:'ml', toonA:nf(b.v) + ' ml', hint:[{ t:`Tussen twee getallen (${nf(b.g)} ml) liggen ${Math.round(b.g / b.k)} stapjes. Eén klein streepje is`, a:b.k, na:'ml' }] })) };
} });
K({ id:'a_thermo', titel:'Lees de temperatuur af', niv:2, maak(R){
  const t = [R.int(-14, -1), R.int(-9, 14)]; if(t[0] === t[1]) t[1] = t[0] + 3;
  const stad = R.kies(['Brussel', 'Gent', 'Oslo', 'Wenen', 'Parijs', 'Madrid', 'Rome', 'Berlijn'], 2);
  return { fig:`<div class="naast">${t.map((v, i)=>`<div class="naast-i">${thermometer(-15, 15, v, { sc:7 })}<div class="fig-lbl">${stad[i]}</div></div>`).join('')}</div>`, tekst:'<p>Lees de temperatuur af.</p>',
    vragen:[{ t:`In ${stad[0]} is het`, a:t[0], na:'°C', toonA:minN(t[0]) + ' °C' }, { t:`In ${stad[1]} is het`, a:t[1], na:'°C', toonA:minN(t[1]) + ' °C' },
      { t:'Waar is het het koudst?', soort:'keuze', keuzes:stad, a:t[0] < t[1] ? 0 : 1 }] };
} });

/* ---------- 5 · Rangschikken ---------- */
const VGL = ['&lt;', '&gt;', '='];
const vgl = (a, b) => Math.abs(a - b) < 1e-9 ? 2 : a < b ? 0 : 1;
const vglVraag = (ta, tb, a, b) => ({ ta, tb, soort:'keuze', keuzes:VGL, a:vgl(a, b), toonA:`${ta} ${['<', '>', '='][vgl(a, b)]} ${tb}`, uitleg:'De bek van het teken hapt naar het grootste getal.' });
/* de paren als rijen in de tekst: getal · keuzeknoppen · getal */
const vglRijen = v => `<div class="vgl-rijen">${v.map((q, i)=>`<div class="vgl-rij"><span class="vgl l">${q.ta}</span>${slot(i)}<span class="vgl">${q.tb}</span></div>`).join('')}</div>`;
const vglKaart = (intro, v) => ({ tekst:intro + vglRijen(v), vragen:v });
K({ id:'rs_euro', titel:'Vergelijk de bedragen', niv:1, maak(R){
  const p = rij(3, i=>{ const x = R.int(100, 99999); const s = String(x).split(''); let y;
    if(i === 0){ const j = R.int(0, s.length - 2); [s[j], s[j + 1]] = [s[j + 1], s[j]]; y = +s.join(''); if(y === x || String(y).length !== String(x).length) y = x + 90; }
    else if(i === 1) y = x + R.pick([-1, 1]) * R.pick([1, 10, 100]);
    else y = R.int(100, 99999);
    return R.kans(.5) ? [x, y] : [y, x]; });
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p>', p.map(([a, b])=>vglVraag(eur(a, true), eur(b, true), a, b)));
} });
K({ id:'rs_komma', titel:'Vergelijk de kommagetallen', niv:1, maak(R){
  const p = [];
  const a1 = R.int(11, 99) / 10; if(R.kans(.5)) p.push([a1, a1, nf(a1), nf(a1, 2)]);
  const a2 = R.int(100, 999) / 100, b2 = rnd(Math.floor(a2 * 10) / 10 + .1, 2); p.push([a2, b2, nf(a2), nf(b2)]);
  const a3 = R.int(10, 99); if(p.length < 2) p.push([a3, a3, nf(a3), nf(a3, 1)]);
  const a4 = R.int(101, 999) / 10, b4 = rnd(a4 - R.int(1, 9) / 100 - .1, 2); p.push([a4, b4, nf(a4), nf(b4)]);
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p><p class="klein">Tip: vul aan met nullen tot er evenveel cijfers na de komma staan: 4,3 = 4,30.</p>',
    R.shuffle(p).map(([a, b, ta, tb])=>R.kans(.5) ? vglVraag('€ ' + ta, '€ ' + tb, a, b) : vglVraag('€ ' + tb, '€ ' + ta, b, a)));
} });
K({ id:'rs_temp', titel:'Vergelijk de temperaturen', niv:1, maak(R){
  const p = [[-R.int(10, 25), -R.int(2, 9)], [-R.int(2, 9), -R.int(2, 9)], [R.int(1, 9), -R.int(1, 9)]].map(q=>R.kans(.5) ? q : [q[1], q[0]]);
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p><p class="klein">Denk aan een thermometer: hoe kouder, hoe kleiner het getal.</p>',
    p.map(([a, b])=>vglVraag(minN(a) + ' °C', minN(b) + ' °C', a, b)));
} });
K({ id:'rs_rij', titel:'Zet in de juiste volgorde', niv:2, maak(R){
  const basis = R.int(2, 8) * 1000 + R.int(0, 9) * 100; const c = String(R.int(100, 999)).split('');
  const nat = R.shuffle([0, 1, 2, 3].map(i=>{ const s = c.slice(); if(i){ const j = (i - 1) % 3, k = (j + 1) % 3; [s[j], s[k]] = [s[k], s[j]]; } return basis + +s.join(''); }).filter((x, i, a)=>a.indexOf(x) === i));
  const temp = R.kies([-12, -8, -5, -3, -1, 0, 2, 5, 8, 11], 5);
  const juistN = nat.map((x, i)=>[x, i]).sort((a, b)=>a[0] - b[0]).map(p=>p[1]);
  const juistT = temp.map((x, i)=>[x, i]).sort((a, b)=>a[0] - b[0]).map(p=>p[1]);
  return { tekst:'<p>Tik de getallen aan in de juiste volgorde.</p>', vragen:[
    volgorde(nat.map(leesbaar), juistN, { t:'Van <b>klein</b> naar <b>groot</b>:' }),
    volgorde(temp.map(t=>minN(t) + ' °C'), juistT, { t:'Van <b>koud</b> naar <b>warm</b>:', leeg:'Tik de temperaturen aan, van koud naar warm.' })] };
} });
K({ id:'rs_tabel', titel:'Wie heeft het meest?', niv:2, maak(R){
  const soort = R.int(0, 2), namen = R.namen(4);
  if(soort === 0){ const c = String(R.int(1, 9)) + R.kies(['0', '6', '7', '3'], 3).join(''); const perm = R.shuffle([c, c[0] + c[2] + c[1] + c[3], c[0] + c[3] + c[2] + c[1], c[0] + c[1] + c[3] + c[2]]).map(Number);
    const uniek = [...new Set(perm)]; while(uniek.length < 4) uniek.push(uniek[uniek.length - 1] + 9);
    const v = uniek.slice(0, 4); const max = v.indexOf(Math.max(...v)), min = v.indexOf(Math.min(...v));
    return { fig:tab(['naam', 'op de bankrekening'], namen.map((n, i)=>[n, eur(v[i], true)]), { l:true }), vragen:[
      { t:'Wie heeft het meeste geld?', soort:'keuze', keuzes:namen, a:max }, { t:'Wie heeft het minste geld?', soort:'keuze', keuzes:namen, a:min }] }; }
  if(soort === 1){ let v; do{ v = namen.map(()=>R.int(50, 99) / 10 + R.pick([0, R.int(1, 9) / 100])); } while(new Set(v.map(x=>nf(x))).size < 4);
    const max = v.indexOf(Math.max(...v)), min = v.indexOf(Math.min(...v));
    return { fig:tab(['naam', 'kogelstoten'], namen.map((n, i)=>[n, nf(v[i]) + ' m']), { l:true }), vragen:[
      { t:'Wie gooit het verst?', soort:'keuze', keuzes:namen, a:max }, { t:'Wie gooit het minst ver?', soort:'keuze', keuzes:namen, a:min }] }; }
  const steden = R.kies(['Helsinki', 'Stockholm', 'Brussel', 'Amsterdam', 'Oslo', 'Berlijn', 'Warschau', 'Praag'], 5); const t = R.kies([-9, -7, -6, -4, -2, -1, 1, 3, 4, 6], 5);
  const ref = R.int(0, 4); const warmer = t.map((x, i)=>x > t[ref] ? i : -1).filter(i=>i >= 0);
  if(!warmer.length) return KAARTEN.rs_tabel.maak(RNG(Math.floor(R.r() * 1e9) + 7));
  return { fig:tab(['stad', 'temperatuur'], steden.map((s, i)=>[s, minN(t[i]) + ' °C']), { l:true }), vragen:[
    { t:'In welke stad is het het koudst?', soort:'keuze', keuzes:steden, a:t.indexOf(Math.min(...t)) },
    { t:`In welke steden is het warmer dan in ${steden[ref]}?`, soort:'multi', keuzes:steden, a:warmer }] };
} });
K({ id:'rs_vraag', titel:'Wie of waar?', niv:2, maak(R){
  const [a, b] = R.namen(2); const g1 = R.int(100, 999) + R.int(1, 99) / 100; let g2 = +(String(Math.floor(g1)).split('').reverse().join('')) + R.int(1, 99) / 100; if(Math.abs(g1 - g2) < .01) g2 += 10;
  const [p1, p2] = R.kies(['Geel', 'Mol', 'Lier', 'Aalst', 'Ronse', 'Tielt', 'Eeklo', 'Hasselt'], 2), t1 = -R.int(1, 9); let t2 = -R.int(1, 9); if(t2 === t1) t2 = t1 - 2;
  const [c, d] = R.namen(2); const v1 = -R.int(1, 6); let v2 = -R.int(1, 6); if(v1 === v2) v2 = v1 + 2;
  return { vragen:[
    { t:`${a} heeft ${eur(g1)} en ${b} heeft ${eur(g2)}. Wie heeft het meeste geld?`, soort:'keuze', keuzes:[a, b], a:g1 > g2 ? 0 : 1 },
    { t:`In ${p1} is het ${minN(t1)} °C en in ${p2} is het ${minN(t2)} °C. Waar is het het koudst?`, soort:'keuze', keuzes:[p1, p2], a:t1 < t2 ? 0 : 1 },
    { t:`${c} parkeert op verdieping ${minN(v1)} en ${d} op verdieping ${minN(v2)}. Wie parkeert het laagst?`, soort:'keuze', keuzes:[c, d], a:v1 < v2 ? 0 : 1 }] };
} });

/* ---------- 6 · Afronden ---------- */
function afrondKaart(R, s){
  /* s = 10 (tiental), 100 (honderdtal) of 1 (natuurlijk getal: stappen van 0,1) */
  const klein = s === 1 ? .1 : s / 10;
  let laag = s === 1 ? R.int(1, 60) : R.int(s === 10 ? 2 : 1, s === 10 ? 99 : 79) * s, i = R.int(1, 9);
  if(R.kans(.15)) i = 5;
  const x = rnd(laag + i * klein, 6), hoog = laag + s, af = i >= 5 ? hoog : laag;
  const naam = s === 10 ? 'tiental' : s === 100 ? 'honderdtal' : 'natuurlijk getal';
  const extra = rij(1, ()=>{ const y = s === 1 ? rnd(R.int(10, 999) / R.pick([10, 100]), 6) : R.int(s === 10 ? 11 : 101, s === 10 ? 9999 : 99999); if(y % s === 0) return { y:y + klein * 3 }; return { y }; }).map(o=>o.y);
  const afr1 = y => Math.round(y / s + 1e-9) * s;
  return { tekst:`<p>Rond <b>${nf(x)}</b> af tot op een <b>${naam}</b>. Tussen welke twee getallen ligt het?</p>` + asFig(laag, klein, 11, {}, [0, 10], { punten:[{ i, n:nf(x) }] }),
    vragen:[{ a:laag, label:'kleiner ' + naam, toonA:nf(laag) }, { a:hoog, label:'groter ' + naam, toonA:nf(hoog) },
      { t:`Welk ${naam} ligt het dichtst bij ${nf(x)}? ${nf(x)} ≈`, a:af, uitleg:i === 5 ? 'Het getal ligt juist in het midden. Afspraak: dan rond je af naar boven.' : `Kijk op de getallenas: ligt ${nf(x)} dichter bij ${nf(laag)} of bij ${nf(hoog)}?` },
      ...extra.map(y=>({ t:`Rond ${nf(y)} af tot op een ${naam}: ≈`, a:afr1(y), toonA:nf(afr1(y)) }))],
    sol:`${nf(x)} ligt tussen ${nf(laag)} en ${nf(hoog)}. Het dichtst bij: <b>${nf(af)}</b>.${i === 5 ? ' (Juist in het midden: naar boven.)' : ''}<br>` + extra.map(y=>`${nf(y)} ≈ ${nf(afr1(y))}`).join('<br>') };
}
K({ id:'af_tien', titel:'Afronden tot op een tiental', niv:1, maak:R=>afrondKaart(R, 10) });
K({ id:'af_honderd', titel:'Afronden tot op een honderdtal', niv:1, maak:R=>afrondKaart(R, 100) });
K({ id:'af_nat', titel:'Afronden tot op een natuurlijk getal', niv:1, maak:R=>afrondKaart(R, 1) });
const SPULLEN = [['mixer', 20, 90], ['kruiwagen', 60, 190], ['T-shirt', 9, 39], ['koptelefoon', 30, 250], ['konijnenhok', 40, 160], ['sneakers', 50, 180], ['boormachine', 40, 140],
  ['elektrische step', 200, 690], ['elektrische fiets', 900, 2900], ['microgolfoven', 90, 480], ['tv', 290, 1490], ['laptop', 300, 1300], ['gsm', 150, 990], ['scooter', 1500, 3800]];
const KLEIN = [['kauwgom', 1, 6], ['brood', 2, 5], ['drinkbus', 6, 19], ['hondenmand', 15, 45], ['zakje snoep', 1, 4], ['pak koekjes', 2, 6]];
K({ id:'af_prijzen', titel:'Rond de prijzen af', niv:2, maak(R){
  const tien = R.kies(SPULLEN.filter(s=>s[2] < 700), 2), hon = R.kies(SPULLEN.filter(s=>s[1] >= 90 && !tien.includes(s)), 2), heel = R.kies(KLEIN, 2);
  const p = (s, g) => { let x; do{ x = R.int(s[1], s[2]); } while(x % g === 0); return x; };
  const v = [];
  tien.slice(0, 1).forEach(s=>{ const x = p(s, 10); v.push({ t:`${s[0]} ${eur(x, true)} → tiental:`, voor:'€', a:Math.round(x / 10) * 10 }); });
  hon.forEach(s=>{ const x = p(s, 100); v.push({ t:`${s[0]} ${eur(x, true)} → honderdtal:`, voor:'€', a:Math.round(x / 100) * 100 }); });
  heel.slice(0, 1).forEach(s=>{ const x = R.int(s[1] * 100, s[2] * 100 - 1) / 100; v.push({ t:`${s[0]} ${eur(x)} → hele euro:`, voor:'€', a:Math.round(x + 1e-9) }); });
  return { tekst:'<p>Rond de prijzen af zoals gevraagd.</p>', q2:true, vragen:v.map(o=>Object.assign(o, { uitleg:'Kijk tussen welke twee getallen de prijs ligt en neem het dichtste. Juist in het midden: naar boven.' })) };
} });
K({ id:'af_zin', titel:'Ongeveer', niv:2, maak(R){
  const s = [];
  const berg = R.pick([['De Mont Blanc', 4500, 4900], ['De Kilimanjaro', 5600, 5990], ['De Mount Everest', 8600, 8890], ['De Aconcagua', 6700, 6990]]); const h = R.int(berg[1], berg[2]);
  s.push({ t:`${berg[0]} is ${leesbaar(h)} m hoog. Rond af tot op een honderdtal. Hij is ongeveer`, a:Math.round(h / 100) * 100, na:'m' });
  const stad = R.pick(['Parijs', 'Rome', 'Madrid', 'Athene', 'Berlijn', 'Wenen']); const km = R.int(301, 2999);
  s.push({ t:`Van Brussel naar ${stad} is het ${leesbaar(km)} km. Rond af tot op een honderdtal. Ongeveer`, a:Math.round(km / 100) * 100, na:'km' });
  const toe = R.int(12000, 49999), [p1, p2] = R.kies(['Gent', 'Club Brugge', 'Antwerp', 'Genk', 'Anderlecht', 'Standard'], 2);
  s.push({ t:`Bij de match ${p1} – ${p2} waren er ${leesbaar(toe)} toeschouwers. Rond af tot op een duizendtal. Ongeveer`, a:Math.round(toe / 1000) * 1000, na:'toeschouwers', w:'md' });
  const wie = R.naam(), b = R.int(101, 9999); s.push({ t:`${wie} heeft ${eur(b, true)} op de bankrekening. Rond af tot op een tiental. Ongeveer`, voor:'€', a:Math.round(b / 10) * 10 });
  return { vragen:s.map(o=>Object.assign({ w:'md' }, o)) };
} });

/* ---------- 7 · Problemen oplossen ---------- */
K({ id:'pr_veld', titel:'Patronen in het honderdveld', niv:1, maak(R){
  const perKolom = R.kans(.5); const toon = new Set();
  for(let i = 1; i <= 10; i++){ toon.add(perKolom ? i : i); toon.add(perKolom ? (i - 1) * 10 + 1 : (i - 1) * 10 + 1); }
  toon.add(100); R.kies(rij(100, i=>i + 1), 4).forEach(g=>toon.add(g));
  const L = 'ABCD'.split(''), letters = {}; const kandidaten = rij(100, i=>i + 1).filter(g=>!toon.has(g));
  const gekozen = R.kies(kandidaten, 4).sort((a, b)=>a - b); gekozen.forEach((g, i)=>letters[g] = L[i]);
  return { fig:honderdveld(perKolom, toon, letters), tekst:`<p>De getallen 1 tot 100 staan in het honderdveld${perKolom ? ', <b>per kolom</b> van boven naar beneden' : ', <b>per rij</b> van links naar rechts'}.</p><p>Welke getallen horen bij de letters?</p>`, q2:true,
    vragen:gekozen.map((g, i)=>({ t:`${L[i]} =`, a:g, uitleg:perKolom ? 'Naar beneden: +1. Naar rechts: +10.' : 'Naar rechts: +1. Naar beneden: +10.' })),
    hint:[{ t:perKolom ? 'Hoeveel komt erbij als je één vakje naar rechts gaat?' : 'Hoeveel komt erbij als je één vakje naar beneden gaat?', a:10 }] };
} });
K({ id:'pr_kast', titel:'De lockers in het zwembad', niv:2, maak(R){
  const rijen = R.int(3, 4), kol = 4, s = R.int(10, 70);
  const nr = (r, k) => s + k * rijen + r;
  const alle = []; for(let k = 0; k < kol; k++) for(let r = 0; r < rijen; r++) alle.push([r, k]);
  const zicht = new Set(); [0, 1].forEach(r=>zicht.add('0,' + r)); zicht.add(`${rijen - 1},0`); zicht.add('0,1'); zicht.add(`1,1`); zicht.add(`${rijen - 1},1`);
  const vraagCel = R.kies(alle.filter(([r, k])=>!zicht.has(r + ',' + k) && k >= 1), 3);
  const L = 'ABC';
  let fig = '<div class="kasten">';
  for(let r = 0; r < rijen; r++){ for(let k = 0; k < kol; k++){ const i = vraagCel.findIndex(([a, b])=>a === r && b === k); fig += `<div class="kast">${i >= 0 ? `<b class="kl">${L[i]}</b>` : zicht.has(r + ',' + k) || (k === 0) ? `<b>${nr(r, k)}</b>` : '<span class="kq"></span>'}</div>`; } }
  fig += '</div>';
  return { fig, tekst:'<p>Op sommige lockers is het getal niet meer leesbaar.</p><p>Welke getallen horen bij de letters?</p>',
    vragen:vraagCel.map(([r, k], i)=>({ t:`${L[i]} =`, a:nr(r, k), uitleg:`Naar beneden: +1. Eén kolom naar rechts: +${rijen}.` })),
    hint:[{ t:'Hoeveel komt erbij als je één kolom naar rechts gaat?', a:rijen }] };
} });
K({ id:'pr_huis', titel:'Huisnummers', niv:2, maak(R){
  const start = R.int(20, 160) * 2 + R.pick([0, 1]), n = 7, nr = i => start + 2 * i;
  const j = R.int(2, 4), wie = R.naam(), vriend = R.naam(), r = R.int(1, n - 1 - j), l = R.int(1, j);
  let fig = '<div class="huizen">'; for(let i = 0; i < n; i++) fig += `<div class="huis"><div class="dak"></div><div class="gevel">${i === j ? `<b>${nr(i)}</b>` : i === 0 ? `<b>${nr(0)}</b>` : '<span>?</span>'}</div></div>`; fig += '</div>';
  return { fig, boven:true, tekst:`<p>${wie} woont op nummer <b>${nr(j)}</b>. Aan deze kant van de straat gaan de huisnummers telkens <b>2</b> omhoog naar rechts.</p>`,
    vragen:[{ t:`${vriend} woont ${W_EEN[r]} ${r === 1 ? 'huis' : 'huizen'} verder naar rechts. Welk huisnummer?`, a:nr(j + r) },
      { t:`Oma woont ${W_EEN[l]} ${l === 1 ? 'huis' : 'huizen'} naar links. Welk huisnummer?`, a:nr(j - l) },
      { t:'Welk huisnummer heeft het laatste huis rechts?', a:nr(n - 1) }].map(o=>Object.assign(o, { uitleg:'Elk huis verder is +2. Naar links: –2.' })) };
} });
/* wie is wie: auto's met kleur, open dak en elektrisch; aanwijzingen tot er maar één oplossing is */
function perms(a){ if(a.length <= 1) return [a]; const u = []; a.forEach((x, i)=>perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(p=>u.push([x].concat(p)))); return u; }
K({ id:'pr_wie', titel:'Wie rijdt met welke auto?', niv:2, maak(R){
  const kleuren = R.kies(Object.keys(AUTO_KLEUR), 3);
  let autos; do{ autos = rij(5, ()=>({ kleur:R.pick(kleuren), open:R.kans(.4), elek:R.kans(.45) })); } while(new Set(autos.map(a=>a.kleur + a.open + a.elek)).size < 5);
  const namen = R.namen(5), opl = R.shuffle([0, 1, 2, 3, 4]);   /* opl[p] = auto van persoon p */
  const pool = [];
  namen.forEach((n, p)=>{ const a = autos[opl[p]];
    pool.push({ t:`De auto van ${n} is ${a.kleur}.`, f:(q)=>autos[q[p]].kleur === a.kleur });
    kleuren.filter(k=>k !== a.kleur).forEach(k=>pool.push({ t:`De auto van ${n} is niet ${k}.`, f:q=>autos[q[p]].kleur !== k }));
    pool.push({ t:a.open ? `${n} rijdt in een auto met open dak.` : `${n} rijdt niet in een auto met open dak.`, f:q=>autos[q[p]].open === a.open });
    pool.push({ t:a.elek ? `${n} rijdt elektrisch.` : `${n} rijdt niet elektrisch.`, f:q=>autos[q[p]].elek === a.elek }); });
  const alle = perms([0, 1, 2, 3, 4]); const telOpl = cl => alle.filter(q=>cl.every(c=>c.f(q))).length;
  let cl = []; const rest = R.shuffle(pool);
  while(telOpl(cl) > 1 && rest.length) cl.push(rest.pop());
  for(let i = cl.length - 1; i >= 0; i--){ const z = cl.slice(0, i).concat(cl.slice(i + 1)); if(telOpl(z) === 1) cl = z; }
  const persVan = c => opl.indexOf(c);
  const autoRij = `<div class="autos">${autos.map((a, c)=>`<div class="auto">${autoSvg(a, c + 1)}<span data-v="${c}"></span></div>`).join('')}</div>`;
  return { boven:true, fig:`<ul class="aanw">${R.shuffle(cl).map(c=>`<li>${c.t}</li>`).join('')}</ul>`, tekst:`<p>${namen.slice(0, 4).join(', ')} en ${namen[4]} hebben elk een auto. Lees de aanwijzingen en kies onder elke auto de juiste naam.</p>` + autoRij,
    vragen:autos.map((a, c)=>keuzelijst(namen, persVan(c), { label:'naam bij auto ' + (c + 1) })),
    sol:autos.map((a, c)=>`auto ${c + 1}: ${namen[persVan(c)]}`).join('<br>') };
} });

/* ---------- 1B MODULE 1: uitleg bij Ik begrijp het niet (per kaart) ---------- */
UITLEG({
  l_soort:'<ul><li><b>Natuurlijk getal</b>: een getal zonder komma, bv. 206. Je gebruikt het om te tellen.</li><li><b>Kommagetal</b>: een getal met een komma, bv. 3,5.</li><li><b>Negatief getal</b>: kleiner dan 0. Je herkent het aan het minteken, bv. -18.</li></ul>',
  l_leesbaar:'<ol><li>Begin <b>achteraan</b> het getal.</li><li>Tel drie cijfers en zet een spatie.</li><li>Tel weer drie cijfers en zet weer een spatie.</li></ol><p><span class="fbox">3205817 → 3 205 817</span></p>',
  l_woorden:'<ol><li>Zoek het woord <b>miljoen</b>: wat ervoor staat, komt vooraan.</li><li>Zoek het woord <b>duizend</b>: wat ervoor staat, zijn de duizendtallen.</li><li>Na duizend komen altijd <b>drie</b> cijfers. Vul aan met nullen: zevenduizend en vier = 7 004.</li></ol>',
  l_dictee:'<ol><li>Luister goed naar het hele getal.</li><li>Hoor je <b>miljoen</b> of <b>duizend</b>? Daar komt een spatie.</li><li>Na duizend komen altijd drie cijfers: vul aan met nullen.</li></ol>',
  l_maak:'<ul><li><b>Grootste getal</b>: zet de cijfers van groot naar klein.</li><li><b>Kleinste getal</b>: zet de cijfers van klein naar groot. Een getal begint nooit met 0: zet dan het kleinste cijfer dat geen 0 is vooraan en de 0 op de tweede plaats.</li></ul><p>4, 0, 7 → grootste 740, kleinste 407</p>',
  l_kan:'<p>Denk aan wat je kent uit het dagelijks leven. Is het getal veel te groot of veel te klein? Dan kan het niet.</p><p>Een deur van 20 m hoog? Dat is zo hoog als een flatgebouw: dat kan niet.</p>',
  r_naar:'<ol><li>Splits het getal: 237 = 200 + 30 + 7.</li><li>Schrijf elk deel: 200 = CC, 30 = XXX, 7 = VII.</li><li>Zet alles achter elkaar: CCXXXVII.</li></ol><p>Eenzelfde teken hoogstens 3 keer na elkaar. Daarom 4 = IV, 9 = IX, 40 = XL, 90 = XC, 400 = CD, 900 = CM.</p>',
  r_van:'<ol><li>Lees van links naar rechts en tel de waarden op.</li><li>Staat een <b>kleiner</b> teken vóór een <b>groter</b>, dan trek je het af: IX = 10 – 1 = 9.</li></ol><p>XCVI = 90 + 5 + 1 = 96</p>',
  rw_eenheid:'<p>Het cijfer van de <b>eenheden</b> is het laatste cijfer van een natuurlijk getal.</p><p>Bij een kommagetal staat het cijfer van de eenheden <b>vlak vóór de komma</b>: in 508,27 is dat de 8.</p>',
  rw_tabel:'<p>Kijk in de tabel: boven elk cijfer staat de rang.</p><p>M = miljoentallen, HD = honderdduizendtallen, TD = tienduizendtallen, D = duizendtallen, H = honderdtallen, T = tientallen, E = eenheden.</p>',
  rw_rang:'<ol><li>Schrijf het getal in de tabel. Het cijfer van de eenheden staat vóór de komma.</li><li>De <b>rang</b> is de kolom: bv. D.</li><li>De <b>waarde</b> is het cijfer met nullen tot op die plaats: 5 in de kolom D = 5 000. Na de komma: 3 in de kolom h = 0,03.</li></ol>',
  rw_splits:'<p>Schrijf elk cijfer met zijn waarde en zet er een + tussen. Een 0 laat je weg.</p><p><span class="fbox">625,3 = 600 + 20 + 5 + 0,3</span></p>',
  rw_vorm:'<ol><li>Teken de tabel: D H T E , t h.</li><li>Zet elk cijfer in zijn kolom. Let op: de volgorde in de opgave kan door elkaar staan.</li><li>Lege kolommen tussen de cijfers worden een 0.</li></ol><p>7 D + 6 T = 7 060</p>',
  rw_kleur:'<p>Zevenhonderd = 700: de 7 moet op de plaats van de <b>honderdtallen</b> staan (het derde cijfer van achteren).</p><p>Kijk bij elk getal welk cijfer op die plaats staat.</p>',
  g_komma:'<p>Voor de komma staan de <b>euro</b>, na de komma de <b>cent</b>. Na de komma staan altijd <b>twee</b> cijfers.</p><p><span class="fbox">4 euro en 5 cent = € 4,05</span> <span class="fbox">40 euro en 20 cent = € 40,20</span></p>',
  g_waarde:'<ul><li>Bij hele euro: zevenduizend euro = € 7 000, de 7 staat op de plaats van de D.</li><li>Bij cent: 20 cent = € 0,20, de 2 staat <b>meteen na de komma</b>. 5 cent = € 0,05, de 5 staat op de <b>tweede</b> plaats na de komma.</li></ul>',
  g_tel:'<ol><li>Tel eerst de <b>biljetten</b>, begin bij het grootste.</li><li>Tel dan de <b>munten</b>: eerst de euro, dan de cent.</li><li>Tel alles samen.</li><li>Afronden op een hele euro: 50 cent of meer → naar boven.</li></ol>',
  g_munten:'<ol><li>Reken per soort munt: aantal x waarde. 3 x 50 cent = € 1,50.</li><li>Tel alle bedragen samen.</li><li>Rond af op een hele euro als dat gevraagd wordt.</li></ol>',
  g_gepast:'<ol><li>Neem het <b>grootste</b> biljet dat nog past.</li><li>Kijk hoeveel je nog moet betalen en neem opnieuw het grootste dat past.</li><li>Ga zo verder tot je het juiste bedrag hebt.</li></ol><p>€ 14,85 = € 10 + € 2 + € 2 + 50 c + 20 c + 10 c + 5 c</p>',
  a_as:'<ol><li>Kijk naar de twee getallen die er al staan. Hoeveel komt er bij <b>één streepje</b> bij?</li><li>Naar rechts: tel die stap erbij. Naar links: trek de stap af.</li><li>Links van 0 worden de getallen <b>negatief</b>.</li></ol>',
  a_klik:'<ol><li>Zoek hoeveel één streepje is: verschil tussen de twee getallen : aantal stappen ertussen.</li><li>Tel vanaf een getal dat er al staat in stappen tot je bij je getal bent.</li><li>Tik op dat streepje.</li></ol>',
  a_reeks:'<p>Bij elk streepje komt er <b>evenveel</b> bij. Kijk naar de eerste twee getallen: hoeveel is het verschil? Tel dat telkens erbij.</p>',
  a_beker:'<ol><li>Kijk naar twee getallen naast elkaar op de beker, bv. 100 en 200.</li><li>Tel hoeveel stapjes ertussen liggen, bv. 4.</li><li>Eén klein streepje = 100 : 4 = 25 ml.</li><li>Tel vanaf het getal onder de vloeistof de streepjes erbij.</li></ol>',
  a_thermo:'<p>Op de thermometer is <b>één streepje 1 graad</b>. Onder 0 staat een minteken.</p><p>Hoe lager het rode streepje, hoe kouder: -8 °C is kouder dan -3 °C.</p>',
  rs_euro:'<p><b>&lt;</b> is kleiner dan, <b>&gt;</b> is groter dan, <b>=</b> is gelijk aan. De bek hapt naar het grootste getal.</p><ol><li>Meer cijfers = groter getal.</li><li>Evenveel cijfers? Vergelijk cijfer per cijfer, van links naar rechts.</li></ol>',
  rs_komma:'<ol><li>Vergelijk eerst het deel vóór de komma.</li><li>Is dat gelijk? Vul aan met nullen tot er evenveel cijfers na de komma staan: 2,6 = 2,60.</li><li>Vergelijk dan na de komma: 2,57 &lt; 2,60.</li></ol>',
  rs_temp:'<p>Denk aan een thermometer of een getallenas: hoe meer naar rechts, hoe groter.</p><p>-16 °C is kouder dan -7 °C, dus -16 &lt; -7. Elk positief getal is groter dan een negatief getal.</p>',
  rs_rij:'<ol><li>Zoek het <b>kleinste</b> getal (of de koudste temperatuur) en tik het eerst aan.</li><li>Zoek dan het kleinste van wat overblijft.</li><li>Fout getikt? Klik op <b>Wis</b> en begin opnieuw.</li></ol>',
  rs_tabel:'<p>Vergelijk de getallen in de tabel. Bij bedragen met dezelfde cijfers: vergelijk cijfer per cijfer van links naar rechts. Bij temperaturen: hoe kleiner het getal, hoe kouder.</p>',
  rs_vraag:'<p>Vergelijk telkens de twee getallen.</p><ul><li>Meeste geld: het grootste bedrag.</li><li>Koudst: de kleinste temperatuur (-5 is kouder dan -3).</li><li>Laagste verdieping: het kleinste getal.</li></ul>',
  af_tien:'<ol><li>Kijk tussen welke twee <b>tientallen</b> het getal ligt (getallen die eindigen op 0).</li><li>Neem het tiental dat er het dichtst bij ligt.</li><li>Juist in het midden (op 5)? Dan rond je af <b>naar boven</b>.</li></ol><p>27 ligt tussen 20 en 30 → 30</p>',
  af_honderd:'<ol><li>Kijk tussen welke twee <b>honderdtallen</b> het getal ligt (eindigen op 00).</li><li>Neem het honderdtal dat er het dichtst bij ligt.</li><li>Juist in het midden (op 50)? Dan rond je af <b>naar boven</b>.</li></ol><p>325 ligt tussen 300 en 400 → 300</p>',
  af_nat:'<ol><li>Kijk tussen welke twee <b>natuurlijke getallen</b> het kommagetal ligt.</li><li>Neem het getal dat er het dichtst bij ligt.</li><li>Juist in het midden (,5)? Dan rond je af <b>naar boven</b>.</li></ol><p>6,8 ligt tussen 6 en 7 → 7</p>',
  af_prijzen:'<ul><li>Tiental: een getal dat eindigt op 0.</li><li>Honderdtal: een getal dat eindigt op 00.</li><li>Hele euro: zonder cent. 50 cent of meer → naar boven.</li></ul><p>Kijk telkens tussen welke twee getallen de prijs ligt en kies het dichtste.</p>',
  af_zin:'<p>Lees goed <b>waarop</b> je moet afronden: tiental, honderdtal of duizendtal.</p><p>Duizendtal: een getal dat eindigt op 000. 24 728 ligt tussen 24 000 en 25 000 → 25 000.</p>',
  pr_veld:'<ol><li>Kijk hoe de getallen lopen: per rij (naar rechts +1) of per kolom (naar beneden +1).</li><li>Eén vakje naar de andere kant is <b>+10</b>.</li><li>Tel vanaf een getal dat je kent naar de letter.</li></ol>',
  pr_kast:'<ol><li>Kijk naar de eerste kolom: naar beneden komt er telkens 1 bij.</li><li>Kijk hoeveel er bijkomt als je één kolom naar rechts gaat.</li><li>Tel vanaf een getal dat je kent naar de letter.</li></ol>',
  pr_huis:'<p>De huisnummers gaan telkens <b>2</b> omhoog naar rechts (even of oneven nummers).</p><ul><li>Drie huizen naar rechts: + 3 x 2 = + 6.</li><li>Twee huizen naar links: – 2 x 2 = – 4.</li></ul>',
  pr_wie:'<ol><li>Begin bij een aanwijzing die meteen zegt welke auto het is (bv. de enige auto met die kleur).</li><li>Schrap wat niet kan: "niet elektrisch" betekent geen bliksem.</li><li>Lees de aanwijzingen opnieuw: soms kan je een vraag pas oplossen in een andere volgorde.</li></ol>',
  pz_som:'<p>Achteraan elke rij en onderaan elke kolom staat de <b>som</b>.</p><ol><li>Zoek een rij of kolom met maar <b>één</b> leeg vak.</li><li>Het lege vak = de som – de getallen die er al staan.</li></ol>',
  pz_sud4:'<p>In elke rij, elke kolom en elk vetgedrukt vierkant staan de cijfers 1 tot 4 juist één keer.</p><ol><li>Zoek een leeg vak. Welke cijfers staan al in die rij, kolom en dat vierkant?</li><li>Blijft er maar één cijfer over? Vul het in.</li></ol>'
});
/* ---------- 1B MODULE 1: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'lezen', nav:'Lezen en schrijven', title:'Getallen lezen en schrijven', ic:'lezen', tip:'Getallen lees je makkelijker als je de cijfers in groepjes van <b>drie</b> zet, van achter naar voor: 3 205 817.', kaarten:['l_soort', 'l_leesbaar', 'l_woorden', 'l_dictee', 'l_maak', 'l_kan'], verd:['r_naar', 'r_van'] },
  { id:'rang', nav:'Rang en waarde', title:'Rang en waarde van een cijfer', ic:'rang', tip:'M · HD · TD · D · H · T · E , t · h. Het cijfer vóór de komma is het cijfer van de <b>eenheden</b>.', kaarten:['rw_eenheid', 'rw_tabel', 'rw_rang', 'rw_splits', 'rw_vorm', 'rw_kleur'] },
  { id:'geld', nav:'Geld', title:'Geld', ic:'geld', tip:'Bij euro schrijven we <b>twee cijfers</b> na de komma: € 5,05.', kaarten:['g_komma', 'g_waarde', 'g_tel', 'g_munten', 'g_gepast'] },
  { id:'as', nav:'Getallenas en aflezen', title:'De getallenas en aflezen', ic:'as', tip:'Hoe meer naar rechts op de getallenas, hoe groter het getal. Kijk altijd eerst hoeveel <b>één streepje</b> is.', kaarten:['a_as', 'a_klik', 'a_reeks', 'a_beker', 'a_thermo'] },
  { id:'rangschik', nav:'Rangschikken', title:'Getallen rangschikken', ic:'rangschik', tip:'&lt; is kleiner dan, &gt; is groter dan, = is gelijk aan. De bek hapt naar het grootste getal.', kaarten:['rs_euro', 'rs_komma', 'rs_temp', 'rs_rij', 'rs_tabel', 'rs_vraag'] },
  { id:'afronden', nav:'Afronden', title:'Getallen afronden', ic:'schat', tip:'Kijk tussen welke twee getallen je getal ligt en neem het dichtste. Juist in het midden? Dan rond je af <b>naar boven</b>.', kaarten:['af_tien', 'af_honderd', 'af_nat', 'af_prijzen', 'af_zin'] },
  { id:'problemen', nav:'Problemen oplossen', title:'Problemen oplossen', ic:'vraag', tip:'Zoek het <b>patroon</b>. Lukt het niet van voor naar achter? Lees de opgave dan in een andere volgorde.', kaarten:['pr_veld', 'pr_kast', 'pr_huis', 'pr_wie'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_som', 'pz_sud4'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets getallen', ic:'toets', soort:'toets', sepBefore:true, tip:'Je mag <b>geen</b> rekenmachine gebruiken. Deel 2 (Romeinse cijfers) is Verdieping.' }
];
const TOETS = { titel:'Proeftoets getallen', kaarten:['g_waarde', 'g_komma', 'a_as', 'rs_euro', 'rs_temp', 'rs_vraag', 'g_tel', 'af_prijzen', 'a_beker', 'pr_veld', 'pr_wie'],
  verd:['r_naar', 'r_van'], verdTitel:'Romeinse cijfers',
  kan:{ g_waarde:'de waarde en de rang van een cijfer in een getal geven', g_komma:'bedragen schrijven als een kommagetal', a_as:'getallen op een getallenas plaatsen', a_beker:'een maatbeker aflezen',
    rs_euro:'getallen rangschikken', rs_temp:'getallen rangschikken', rs_vraag:'getallen rangschikken', g_tel:'geld tellen', af_prijzen:'getallen afronden',
    pr_veld:'patronen herkennen', pr_wie:'een probleem oplossen door de opgave in een andere volgorde te lezen', r_naar:'getallen schrijven in Romeinse cijfers', r_van:'Romeinse cijfers lezen' } };
const QUIZ = [
  R=>{ const x = R.int(10000, 999999); return { t:`Schrijf leesbaar: ${x}`, a:leesbaar(x), soort:'tekst' }; },
  R=>{ const x = R.int(1001, 99999); return { t:`${inWoorden(x)} =`, a:x }; },
  R=>{ const x = R.int(1000, 9999), i = R.int(0, 3), r = ['D', 'H', 'T', 'E'][i]; return { t:`Het cijfer van de ${r} in ${leesbaar(x)} =`, a:+String(x)[i] }; },
  R=>{ const e = R.int(2, 40), c = R.pick([5, 7, 9, 20, 50]); return { t:`${e} euro en ${c} cent =`, voor:'€', a:e + c / 100, geld:true }; },
  R=>{ const x = R.int(101, 9999); if(x % 10 === 0) return { t:`Rond ${leesbaar(x + 3)} af tot op een tiental:`, a:Math.round((x + 3) / 10) * 10 }; return { t:`Rond ${leesbaar(x)} af tot op een tiental:`, a:Math.round(x / 10) * 10 }; },
  R=>{ const x = R.int(101, 9999) + 1; return { t:`Rond ${leesbaar(x)} af tot op een honderdtal:`, a:Math.round(x / 100) * 100 }; },
  R=>{ const x = R.int(11, 999) / 10; return { t:`Rond € ${nf(x)} af tot op een hele euro:`, voor:'€', a:Math.round(x + 1e-9) }; },
  R=>{ const c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], 4); return { t:`Het grootste getal met de cijfers ${c.join(', ')} =`, a:+c.slice().sort((a, b)=>b - a).join('') }; },
  R=>{ const a = -R.int(1, 12), b = -R.int(1, 12); if(a === b) return { t:`Welke temperatuur is het koudst: ${minN(a)} °C of ${minN(a - 2)} °C?`, a:a - 2, na:'°C' }; return { t:`Welke temperatuur is het koudst: ${minN(a)} °C of ${minN(b)} °C?`, a:Math.min(a, b), na:'°C' }; },
  R=>{ const d = R.int(1, 9), x = R.int(1, 9); return { t:`${d} D + ${x} E =`, a:d * 1000 + x }; },
  R=>{ const a = R.int(11, 99) / 10, b = rnd(a + R.pick([-1, 1]) * R.int(1, 9) / 100, 2); return { t:`Welk getal is het grootst: ${nf(a)} of ${nf(b)}?`, a:Math.max(a, b) }; }
];
/* ============================================================
   OPBOUW: zijbalk, onderdelen en tabbladen
   SECS komt uit het modulebestand: { id, nav, title, ic, tip, kaarten:[], verd:[], rm, telt, soort:'toets'|'quiz', sepBefore }
   ============================================================ */
const ICONS = {
  lezen:'<path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4z"/><path d="M20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7z"/>',
  rang:'<rect x="3" y="6" width="18" height="12" rx="1"/><path d="M9 6v12M15 6v12"/>',
  tafel:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 3v18"/><path d="M13 13l4 4M17 13l-4 4"/>',
  maal:'<path d="M6 6l12 12M18 6L6 18"/>',
  meet:'<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 8v4M10 8v3M14 8v4M18 8v3"/>',
  trap:'<path d="M3 4h5v5h5v5h5v5h3"/>',
  slot:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  ster:'<path d="M12 3l2.6 5.6 6 .7-4.5 4 1.3 6L12 16.4 6.6 19.3l1.3-6-4.5-4 6-.7z"/>',
  as:'<path d="M2 12h20M5 9v6M12 9v6M19 9v6"/>',
  rangschik:'<path d="M4 18h3V14H4zM10.5 18h3V9h-3zM17 18h3V4h-3z"/>',
  geld:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9v.01M18 15v.01"/>',
  reken:'<path d="M5 12h14M12 5v14"/>',
  schat:'<path d="M3 12c3-6 6-6 9 0s6 6 9 0"/>',
  gem:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
  rm:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h2M14 12h2M8 16h2M14 16h2"/>',
  min:'<path d="M5 12h14"/><circle cx="12" cy="12" r="9"/>',
  lengte:'<path d="M3 17l14-14 4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>',
  massa:'<path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/>',
  inhoud:'<path d="M7 3h10l-1 18H8z"/><path d="M7.5 10h9"/>',
  opp:'<rect x="4" y="4" width="16" height="16"/><path d="M4 12h16M12 4v16"/>',
  rooster:'<path d="M4 4h16v16H4zM4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
  kaart:'<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  assen:'<path d="M12 3v18M3 12h18"/><circle cx="16" cy="8" r="1.6"/>',
  vlak:'<path d="M4 18l4-12h12l-4 12z"/>',
  ruimte:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  blok:'<path d="M3 10l6-3 6 3-6 3z"/><path d="M3 10v6l6 3v-6M15 10v6l-6 3"/><path d="M15 10l6-3v6l-6 3"/>',
  hoek:'<path d="M4 20h16M4 20 17 6"/><path d="M11 20a7 7 0 0 0-2-5"/>',
  teken:'<path d="M4 20h16M4 20V4"/><path d="M8 16l3-8 6 2-2 6z"/>',
  vraag:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17v.01"/>',
  puzzel:'<path d="M10 3h4v3a2 2 0 1 0 4 0V3h3v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3V3z"/>',
  quiz:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  toets:'<path d="M9 4h6v3H9z"/><path d="M15 5h3v16H6V5h3"/><path d="m9 13 2 2 4-4"/>'
};
const icon = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n] || ''}</svg>`;

if(window.CL_VERBORGEN){ for(let i = SECS.length - 1; i >= 0; i--) if(window.CL_VERBORGEN.has(SECS[i].id)) SECS.splice(i, 1); }
const SECTIONS = SECS;
const app = document.getElementById('app'), nav = document.getElementById('nav'), pager = document.getElementById('pager');
const secEls = {}, navLinks = {}, bouwers = {};

function tabs(sec, s, lijst){
  const bar = el('div', 'tabs'); bar.setAttribute('role', 'tablist');
  const panes = {}, knoppen = {};
  const zet = k=>{ Object.keys(panes).forEach(x=>{ panes[x].hidden = x !== k; knoppen[x].setAttribute('aria-selected', String(x === k)); }); bewaar('stab_' + sec.id, k); };
  lijst.forEach(([k, naam, bouw])=>{ const b = knop('tab', naam, ()=>zet(k)); b.setAttribute('role', 'tab'); bar.append(b); knoppen[k] = b; const p = el('div', 'tabpane'); bouw(p); panes[k] = p; });
  s.append(bar, ...Object.values(panes));
  let k0 = lees('stab_' + sec.id); if(!panes[k0]) k0 = lijst[0][0];
  zet(k0);
}
SECS.forEach((sec, si)=>{
  const num = si + 1;
  if(sec.sepBefore) nav.append(el('li', 'sep'));
  const li = el('li'), a = knop('', `${icon(sec.ic)}<span class="n">${num}</span><span class="lbl">${sec.nav}</span>`, ()=>show(sec.id, true));
  li.append(a); nav.append(li); navLinks[sec.id] = a;
  const s = el('section', 'group'); s.id = sec.id; s.hidden = true;
  s.append(el('div', 'sec-head', `<span class="sec-ic">${icon(sec.ic)}</span><h2><span class="num">${num}.</span>${sec.title}</h2>`));
  if(sec.tip || sec.rm){
    const t = el('div', 'tip', icon(sec.ic) + `<div>${sec.tip || ''}${sec.rm ? ' <b>Je mag een rekenmachine gebruiken.</b>' : ''}</div>`);
    if(sec.rm) t.append(knop('btn ghost rm-knop', icon('rm') + ' Rekenmachine', rekenmachine));
    s.append(t);
  }
  const telt = sec.telt !== false;
  const lijstVan = (p, ids)=>ids.forEach(kid=>p.append(kaartEl(sec.id, kid, { telt })));
  bouwers[sec.id] = ()=>{
    if(s.dataset.gebouwd) return; s.dataset.gebouwd = '1';
    if(sec.soort === 'toets') s.append(toetsPaneel(TOETS));
    else if(sec.soort === 'quiz') s.append(quizPaneel(QUIZ));
    else if(sec.soort === 'kamer') s.append(kamerPaneel(sec));
    else if(sec.soort === 'einde') s.append(eindePaneel());
    else if(sec.verd && sec.verd.length) tabs(sec, s, [['oef', 'Basis en oefenen', p=>lijstVan(p, sec.kaarten)], ['verd', 'Verdieping', p=>{ p.append(el('p', 'verd-intro', 'Verdieping is moeilijker en heeft geen hints.')); lijstVan(p, sec.verd); }]]);
    else { const p = el('div', 'kaarten'); lijstVan(p, sec.kaarten); s.append(p); }
  };
  app.append(s); secEls[sec.id] = s;
});

function show(id, scroll){
  const idx = SECS.findIndex(s=>s.id === id); if(idx < 0) return;
  SECS.forEach(s=>{ secEls[s.id].hidden = s.id !== id; navLinks[s.id].removeAttribute('aria-current'); });
  navLinks[id].setAttribute('aria-current', 'page');
  bouwers[id]();
  try{ const a = navLinks[id]; if(nav.scrollWidth > nav.clientWidth) nav.scrollLeft = a.offsetLeft - 16; }catch(e){}
  if(pager){ pager.innerHTML = '';
    if(idx > 0){ const p = SECS[idx - 1]; pager.append(knop('prev', `<small>← Vorige</small>${idx}. ${p.nav}`, ()=>show(p.id, true))); }
    if(idx < SECS.length - 1){ const n = SECS[idx + 1]; pager.append(knop('next', `<small>Volgende →</small>${idx + 2}. ${n.nav}`, ()=>show(n.id, true))); } }
  try{ localStorage.setItem(PREFIX + 'tab', id); }catch(e){}
  if(scroll) window.scrollTo({ top:0, behavior:'smooth' });
}
/* naar de oefenkaart springen (feedback na de proeftoets) */
function kaartSectie(kid){ return SECS.find(s=>(s.kaarten || []).includes(kid) || (s.verd || []).includes(kid)); }
function gaNaarKaart(kid){
  const sec = kaartSectie(kid); if(!sec) return; const inVerd = (sec.verd || []).includes(kid);
  bewaar('stab_' + sec.id, inVerd ? 'verd' : 'oef'); show(sec.id, false);
  const s = secEls[sec.id], t = s.querySelectorAll('.tabs .tab'); if(t.length) t[inVerd ? 1 : 0].click();
  const c = s.querySelector(`.card[data-kaart="${kid}"]`);
  if(c){ c.scrollIntoView({ block:'start', behavior:'smooth' }); c.classList.add('flits'); setTimeout(()=>c.classList.remove('flits'), 2200); } else window.scrollTo({ top:0, behavior:'smooth' });
}
/* testhaak (enkel voor de testscripts) */
window.__m2b = window.__m1b = { KAARTEN, maakKaart, vraagJuist, SECS, TOETS, ikBegrijpHetNiet, gaNaarKaart };
if(SECS.length){
  let startId = SECS[0].id;
  try{ const h = location.hash.slice(1), t = localStorage.getItem(PREFIX + 'tab'); if(secEls[h]) startId = h; else if(t && secEls[t]) startId = t; }catch(e){}
  show(startId, false);
}

window.SECTIONS = SECTIONS; window.show = show;
})();
