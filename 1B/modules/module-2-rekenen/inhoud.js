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
   1B MODULE 2 · REKENEN (Max wiskunde 1B, module 2)
   Gebaseerd op het werkboek en toets 2.1 tot 2.7 (rekenen zonder rekenmachine, maaltafels,
   x en : met 10, 100 en 1 000, rekenen zonder rekenmachine, schatten, zinvol afronden, rekenen met rekenmachine).
   Gelijkaardig, nooit identiek: andere getallen, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */
const bewerking = (a, op, b) => `${nf(a)} ${op} ${nf(b)} =`;
/* invulbare hint bij optellen: eerst aanvullen tot het volgende tiental (splitsen), of soort bij soort */
function plusHint(a, b){
  if(b < 10){ const tot = Math.ceil((a + 1) / 10) * 10, d = tot - a; return d < b ? [{ t:`Splits ${b} in ${d} en ${b - d}. ${a} + ${d} =`, a:tot }, { t:`${tot} + ${b - d} =`, a:a + b }] : null; }
  const t = Math.floor(b / 10) * 10; return [{ t:`Tel eerst de tientallen erbij: ${a} + ${t} =`, a:a + t }, { t:`Tel dan de rest erbij: ${a + t} + ${b - t} =`, a:a + b }];
}
function minHint(a, b){
  if(b < 10){ const d = a % 10; return d && d < b ? [{ t:`Splits ${b} in ${d} en ${b - d}. ${a} – ${d} =`, a:a - d }, { t:`${a - d} – ${b - d} =`, a:a - b }] : null; }
  const t = Math.floor(b / 10) * 10; return [{ t:`Trek eerst de tientallen af: ${a} – ${t} =`, a:a - t }, { t:`Trek dan de rest af: ${a - t} – ${b - t} =`, a:a - b }];
}
const metHint = (v, h) => { if(h) v.hint = h; return v; };

/* ---------- 1 · Handig rekenen (zonder rekenmachine) ---------- */
K({ id:'h_plus', titel:'Optellen', niv:1, maak(R){
  const p = [[R.int(21, 89), R.int(5, 9)], [R.int(21, 69), R.int(11, 29)], [R.int(31, 79), R.int(21, 59)], [R.int(110, 790), R.int(21, 89)]].map(([a, b])=>{ if(a % 10 === 0) a++; return [a, b]; });
  return { tekst:'<p>Reken uit. Je mag tussenstappen op een kladblad schrijven.</p>', q2:true,
    vragen:p.map(([a, b])=>metHint({ t:bewerking(a, '+', b), a:a + b }, plusHint(a, b))) };
} });
K({ id:'h_min', titel:'Aftrekken', niv:1, maak(R){
  const e = R.int(1, 7), b1 = R.int(e + 1, 9), a1 = R.int(3, 9) * 10 + e;            /* 83 – 9: splitsen nodig */
  const a2 = R.int(5, 9) * 10 + R.int(0, 9), b2 = R.int(1, Math.floor(a2 / 10) - 2) * 10 + R.int(1, 9);
  const a3 = R.int(6, 9) * 10 + R.int(0, 9), b3 = R.int(2, Math.floor(a3 / 10) - 1) * 10 + R.int(1, 9);
  const a4 = R.int(31, 98) * 10 + R.int(0, 9), b4 = R.int(12, 89);
  const p = [[a1, b1], [a2, b2], [a3, b3], [a4, b4]];
  return { tekst:'<p>Reken uit. Je mag tussenstappen op een kladblad schrijven.</p>', q2:true,
    vragen:p.map(([a, b])=>metHint({ t:bewerking(a, '–', b), a:a - b }, minHint(a, b))) };
} });
K({ id:'h_nul', titel:'Rekenen met nullen', niv:1, maak(R){
  const v = [];
  const a1 = R.int(11, 49) * 100, b1 = R.int(2, 9) * 100; v.push({ t:bewerking(a1, '+', b1), a:a1 + b1 });
  const a2 = R.int(2, 8) * 1000, b2 = R.int(11, 39) * 100; v.push({ t:bewerking(a2, '+', b2), a:a2 + b2 });
  const a3 = R.int(11, 19) * 1000, b3 = R.int(3, 9) * 1000; v.push({ t:bewerking(a3, '–', b3), a:a3 - b3 });
  const a4 = R.int(3, 9) * 100, b4 = R.int(11, 29) * 10; v.push({ t:bewerking(a4, '–', b4), a:a4 - b4 });
  return { tekst:'<p>Denk de nullen weg (evenveel bij beide getallen), reken uit en zet de nullen er terug achter.</p><p class="klein">Voorbeeld: 7 000 + 1 300 → 70 + 13 = 83 → 8 300</p>', q2:true, vragen:v };
} });
K({ id:'h_kies', titel:'Optellen of aftrekken?', niv:2, maak(R){
  const [a, b] = R.namen(2), p1 = R.int(30, 90), d1 = R.int(8, 25), k1 = R.int(120, 480), k2 = R.int(25, 95), x = R.int(140, 175), y = R.int(5, 19);
  return { tekst:'<p>Lees goed: moet je optellen of aftrekken?</p>', vragen:[
    { t:`${a} koopt een T-shirt van € ${p1}. ${b} koopt een T-shirt dat € ${d1} goedkoper is. Hoeveel kost het T-shirt van ${b}?`, voor:'€', a:p1 - d1 },
    { t:`Je koopt een fiets van € ${k1} en een helm van € ${k2}. Hoeveel kost dat samen?`, voor:'€', a:k1 + k2 },
    { t:`${a} is ${x} cm groot. ${b} is ${y} cm groter. Hoe groot is ${b}?`, na:'cm', a:x + y }] };
} });

/* ---------- 2 · Maaltafels en deeltafels ---------- */
K({ id:'t_mix', titel:'De maaltafels', niv:1, maak(R){
  const p = rij(8, ()=>[R.int(1, 10), R.int(0, 10)]);
  return { tekst:'<p>Reken zo snel mogelijk uit het hoofd.</p>', q3:true, vragen:p.map(([a, b])=>({ t:`${a} x ${b} =`, a:a * b })) };
} });
K({ id:'t_deel', titel:'De deeltafels', niv:1, maak(R){
  const p = rij(6, ()=>{ const d = R.int(2, 10), q = R.int(1, 10); return [d * q, d]; });
  return { tekst:'<p>Denk aan de maaltafel: 56 : 7 = ? want 7 x 8 = 56.</p>', q3:true, vragen:p.map(([a, d])=>({ t:`${a} : ${d} =`, a:a / d, uitleg:`Welk getal maal ${d} geeft ${a}?` })) };
} });
K({ id:'t_rooster', titel:'Vul het rooster in', niv:2, maak(R){
  const kol = R.kies([2, 3, 4, 5, 6, 7, 8, 9], 4), rij_ = R.kies([2, 3, 4, 5, 6, 7, 8, 9, 10], 3);
  const cellen = []; rij_.forEach((r, i)=>kol.forEach((k, j)=>cellen.push([i, j])));
  const leeg = R.kies(cellen, 6); let vi = 0; const map = {}; leeg.forEach(([i, j])=>map[i + ',' + j] = vi++);
  const fig = `<div class="ttab"><table class="dtable tafelr"><tr><th>x</th>${kol.map(k=>`<th>${k}</th>`).join('')}</tr>${rij_.map((r, i)=>`<tr><th>${r}</th>${kol.map((k, j)=>`<td>${map[i + ',' + j] != null ? slot(map[i + ',' + j]) : r * k}</td>`).join('')}</tr>`).join('')}</table></div>`;
  return { tekst:'<p>Vermenigvuldig het getal van de rij met het getal van de kolom.</p>' + fig, vragen:leeg.map(([i, j])=>({ a:rij_[i] * kol[j], label:`${rij_[i]} x ${kol[j]}` })) };
} });
K({ id:'t_keer', titel:'Keer', niv:1, maak(R){
  const n = R.int(3, 6), g = R.int(2, 9), w = R.naam(), kg = R.int(25, 40), k = R.int(2, 4), pr = R.int(4, 12), m = R.int(3, 5);
  return { vragen:[
    { t:`${rij(n, ()=>g).join(' + ')} = ${n} x ${g} =`, a:n * g },
    { t:`${w} weegt ${kg} kg. Haar broer is ${k} keer zwaarder. Hoeveel weegt de broer?`, a:kg * k, na:'kg' },
    { t:`Een pizza kost in de winkel € ${pr}. In het restaurant kost hij ${m} keer zoveel. Hoeveel kost hij in het restaurant?`, voor:'€', a:pr * m }] };
} });
K({ id:'t_rest', titel:'Delen met rest', niv:2, maak(R){
  const d = R.pick([4, 6, 8, 10]), q = R.int(4, 9), r = R.int(1, d - 1), n = d * q + r, w = R.naam();
  return { tekst:`<p>${w} raapt <b>${n}</b> eieren. Hij verpakt ze in dozen van <b>${d}</b> stuks.</p>`, vragen:[
    { t:'Hoeveel volle dozen kan hij vullen?', a:q },
    { t:'Hoeveel eieren heeft hij nog over?', a:r },
    { t:'Hoeveel dozen heeft hij nodig om alle eieren op te bergen?', a:q + 1, uitleg:'De eieren die over zijn, moeten ook in een doos. Dat is één doos meer.' }] };
} });

/* ---------- 3 · Vermenigvuldigen en delen ---------- */
K({ id:'v_10', titel:'Maal 10, 100 en 1 000', niv:1, maak(R){
  const p = [[R.int(12, 99), R.pick([10, 100, 1000])], [R.int(101, 999) / 10, R.pick([10, 100])], [R.int(11, 99) / 10, 1000], [R.int(1, 9) / 10 + R.int(1, 9), 100]];
  return { tekst:'<p>Het getal wordt <b>groter</b>. Een natuurlijk getal krijgt nullen erbij. Bij een kommagetal schuift de komma naar <b>rechts</b>.</p>', q2:true,
    vragen:p.map(([a, m])=>({ t:`${nf(a)} x ${nf(m)} =`, a:rnd(a * m), uitleg:`x ${nf(m)}: de komma schuift ${String(m).length - 1} ${m === 10 ? 'plaats' : 'plaatsen'} naar rechts.` })) };
} });
K({ id:'v_d10', titel:'Gedeeld door 10, 100 en 1 000', niv:1, maak(R){
  const p = [[R.int(11, 99) * 1000, R.pick([10, 100, 1000])], [R.int(101, 999) / 10, R.pick([10, 100])], [R.int(1, 9) / 10, 10], [R.int(11, 99) / 10, 100]];
  return { tekst:'<p>Het getal wordt <b>kleiner</b>. Bij een natuurlijk getal gaan er nullen weg. Bij een kommagetal schuift de komma naar <b>links</b>. Vul aan met nullen als het nodig is: 0,4 : 10 = 0,04.</p>', q2:true,
    vragen:p.map(([a, m])=>({ t:`${nf(a)} : ${nf(m)} =`, a:rnd(a / m), uitleg:`: ${nf(m)}: de komma schuift ${String(m).length - 1} ${m === 10 ? 'plaats' : 'plaatsen'} naar links.` })) };
} });
K({ id:'v_dubbel', titel:'Het dubbel en de helft', niv:1, maak(R){
  const [a, b] = R.namen(2), e = R.int(21, 49) * 2, f = R.int(51, 69) * 2, c = R.int(21, 49) * 2 / 100 * 10, pr = R.int(30, 95), w = R.int(11, 45) / 10 + .05 * R.int(0, 1);
  const choc = rnd(R.int(250, 450) / 100 * 2, 2);
  return { vragen:[
    { t:`${a} en ${b} gaan uit eten. Het kost € ${e}. Ieder betaalt de helft. Hoeveel betaalt ${a}?`, voor:'€', a:e / 2, hint:[{ t:`Splits: de helft van ${Math.floor(e / 10) * 10} =`, a:Math.floor(e / 10) * 5 }, { t:`De helft van ${e % 10} =`, a:(e % 10) / 2 }, { t:'Tel samen.', a:e / 2 }] },
    { t:`Twee pakken chocolade kosten samen ${eur(choc)}. Hoeveel kost één pak?`, voor:'€', a:rnd(choc / 2, 2), geld:true },
    { t:`Je koopt 2 broeken. Eén broek kost € ${pr}. Hoeveel betaal je?`, voor:'€', a:pr * 2 },
    { t:`Je koopt 2 pakken wafels van ${eur(w)}. Hoeveel betaal je?`, voor:'€', a:rnd(w * 2, 2), geld:true }] };
} });
K({ id:'v_nullen', titel:'Rekenen met nullen bij maal en gedeeld door', niv:2, maak(R){
  const a = R.int(2, 9), b = R.int(2, 9), c = R.int(2, 9), d = R.int(2, 9), e = R.int(2, 9), f = R.int(2, 9);
  return { tekst:'<p>Denk de nullen weg, reken uit met de tafels en zet de nullen er terug achter.</p><p class="klein">Voorbeeld: 30 x 20 → 3 x 2 = 6 → 600 · 2 800 : 7 → 28 : 7 = 4 → 400</p>', q2:true, vragen:[
    { t:`${a * 10} x ${b * 10} =`, a:a * b * 100 }, { t:`${c} x ${d * 100} =`, a:c * d * 100 },
    { t:`${nf(e * f * 100)} : ${e} =`, a:f * 100 }, { t:`${nf(c * a * 10)} : ${a} =`, a:c * 10 }] };
} });
K({ id:'v_ctx', titel:'Briefjes, delen en verdelen', niv:2, maak(R){
  const n = R.int(12, 35), bil = R.pick([10, 20, 50]), tot = R.int(2, 9) * 6 * 100, p = R.pick([4, 5, 6, 8]), reis = R.int(2, 6) * 100, vr = R.int(4, 7), kado = R.int(3, 9) * 8 * 5;
  return { vragen:[
    { t:`${n} briefjes van € ${bil}`, voor:'= €', a:n * bil, uitleg:`${n} x € ${bil}` },
    { t:`Verdeel € ${nf(tot)} eerlijk over 6 mensen. Ieder krijgt`, voor:'€', a:tot / 6 },
    { t:`${W_EEN[vr][0].toUpperCase() + W_EEN[vr].slice(1)} vrienden gaan op reis. De reis kost € ${reis} per persoon. Hoeveel betalen ze samen?`, voor:'€', a:vr * reis },
    { t:`Met 8 personen kopen we een cadeau van € ${kado}. Hoeveel betaalt ieder?`, voor:'€', a:kado / 8 }] };
} });

/* ---------- 4 · Rekenen met negatieve getallen ---------- */
function asMin(a, b){ return getallenas(a, b, { b:560 }); }
K({ id:'n_temp', titel:'Warmer en kouder', niv:1, maak(R){
  const v = [];
  const t1 = -R.int(2, 7), d1 = R.int(4, 9); v.push({ t:`Vandaag is het ${minN(t1)} °C. Morgen wordt het ${d1} °C <b>warmer</b>. ${minN(t1)} + ${d1} =`, a:t1 + d1, na:'°C' });
  const t2 = R.int(1, 5), d2 = R.int(t2 + 1, t2 + 6); v.push({ t:`Vandaag is het ${t2} °C. Morgen wordt het ${d2} °C <b>kouder</b>. ${t2} – ${d2} =`, a:t2 - d2, na:'°C' });
  const t3 = -R.int(1, 4), d3 = R.int(2, 5); v.push({ t:`Vandaag is het ${minN(t3)} °C. Morgen wordt het ${d3} °C <b>kouder</b>. ${minN(t3)} – ${d3} =`, a:t3 - d3, na:'°C' });
  return { tekst:'<p>Gebruik de getallenas. <b>Warmer</b>: naar rechts. <b>Kouder</b>: naar links.</p>' + asMin(-10, 10), boven:false, vragen:v.map(o=>Object.assign(o, { toonA:minN(o.a) + ' °C' })) };
} });
K({ id:'n_lift', titel:'Met de lift', niv:2, maak(R){
  const w = R.naam(), s1 = -R.int(1, 3), u1 = R.int(3, 7), z = R.naam(), s2 = R.int(2, 5), k2 = -R.int(1, 3);
  let fig = '<div class="lift">'; for(let v = 6; v >= -3; v--) fig += `<div class="lv${v === 0 ? ' gl' : ''}"><span>${v === 0 ? 'gelijkvloers' : v > 0 ? v + (v === 1 ? 'ste' : 'de') + ' verdieping' : 'kelder ' + minN(v)}</span><b>${minN(v)}</b></div>`; fig += '</div>';
  return { fig, tekst:'', vragen:[
    { t:`${w} staat op verdieping ${minN(s1)}. ${w} gaat ${u1} verdiepingen naar boven. Op welke verdieping komt ${w}?`, a:s1 + u1, toonA:minN(s1 + u1) },
    { t:`${z} woont op de ${s2}de verdieping en gaat naar de kelder ${minN(k2)}. Hoeveel verdiepingen moet ${z} dalen?`, a:s2 - k2 }] };
} });
K({ id:'n_verschil', titel:'Hoeveel graden verschil?', niv:2, maak(R){
  const st = R.kies(['in Brussel', 'aan zee', 'in de Ardennen', 'in Oslo', 'in Wenen'], 3), t = R.kies([-11, -9, -7, -5, -4, -2, -1, 1, 3], 3).sort((a, b)=>a - b);
  const [k, m, w] = [0, 1, 2];
  return { fig:tab(['plaats', 'temperatuur'], st.map((s, i)=>[s, minN(t[i]) + ' °C']), { l:true }) + asMin(-12, 4), vragen:[
    { t:`Hoeveel graden is het ${st[w]} warmer dan ${st[k]}?`, a:t[w] - t[k], na:'°C', uitleg:'Tel op de getallenas de stappen tussen de twee temperaturen.' },
    { t:`Hoeveel graden is het ${st[k]} kouder dan ${st[m]}?`, a:t[m] - t[k], na:'°C' }] };
} });

/* ---------- 5 · Wiskundetaal ---------- */
const OPS = [['+', (a, b)=>a + b], ['–', (a, b)=>a - b], ['x', (a, b)=>a * b], [':', (a, b)=>a / b]];
K({ id:'w_bew', titel:'Welke bewerking?', niv:1, maak(R){
  const items = R.shuffle([
    ()=>{ const a = R.int(11, 30), b = R.int(5, 19); return [`€ ${b} meer dan € ${a}`, a, 0, b]; },
    ()=>{ const a = R.int(20, 40), b = R.int(5, 19); return [`€ ${b} minder dan € ${a}`, a, 1, b]; },
    ()=>{ const a = R.int(3, 9), b = R.pick([10, 20, 50]); return [`${a} keer € ${b}`, a, 2, b]; },
    ()=>{ const b = R.int(3, 9), q = R.int(4, 12); return [`het quotiënt van € ${b * q} en ${b}`, b * q, 3, b]; },
    ()=>{ const a = R.int(11, 40), b = R.int(5, 19); return [`de som van € ${a} en € ${b}`, a, 0, b]; },
    ()=>{ const a = R.int(20, 40), b = R.int(5, 19); return [`het verschil van € ${a} en € ${b}`, a, 1, b]; }
  ]).slice(0, 3).map(f=>f());
  const v = [];
  items.forEach(([t, a, op, b])=>{ const opties = OPS.map(([o])=>`${a} ${o} ${b}`); v.push(keuzelijst(opties, op, { t:`<b>${t}</b>: bewerking`, label:'bewerking' })); v.push({ t:'uitkomst', voor:'€', a:OPS[op][1](a, b), w:'sm' }); });
  return { tekst:'<p>Kies de bewerking en reken uit.</p>', q2:true, vragen:v };
} });
K({ id:'w_vraag', titel:'Wiskundetaal in een vraag', niv:2, maak(R){
  const [a, b] = R.namen(2), l = R.int(135, 160), g = R.int(5, 18), kg = R.int(40, 60), li = R.int(3, 9), p = R.pick([3, 4, 5]), bed = p * R.int(10, 30), km = R.int(2, 8), k = R.int(2, 5);
  const pool = R.shuffle([
    { t:`${a} is ${g} cm groter dan ${b}. ${b} is ${l} cm groot. Hoe groot is ${a}?`, a:l + g, na:'cm' },
    { t:`${a} weegt ${kg} kg. ${b} weegt ${li} kg lichter. Hoeveel weegt ${b}?`, a:kg - li, na:'kg' },
    { t:`We verdelen € ${bed} eerlijk over ${p} personen. Hoeveel krijgt ieder?`, voor:'€', a:bed / p },
    { t:`${a} woont ${km} km van school. ${b} woont ${k} keer verder. Hoe ver woont ${b}?`, a:km * k, na:'km' }]).slice(0, 3);
  return { vragen:pool };
} });
K({ id:'w_termen', titel:'Som, verschil, product, quotiënt', niv:2, maak(R){
  const a = R.int(12, 40), b = R.int(3, 11), c = R.int(3, 9), d = R.int(3, 9), e = R.int(3, 9), q = R.int(3, 9);
  return { tekst:'<p class="klein">som: + · verschil: – · product: x · quotiënt: :</p>', q2:true, vragen:[
    { t:`de som van ${a} en ${b} =`, a:a + b }, { t:`het verschil van ${a} en ${b} =`, a:a - b },
    { t:`het product van ${c} en ${d} =`, a:c * d }, { t:`het quotiënt van ${e * q} en ${e} =`, a:q }] };
} });

/* ---------- 6 · Schatten (zonder rekenmachine) ---------- */
const STRAND = [['strandtas', 12, 29], ['bikini', 25, 49], ['zwembroek', 15, 35], ['strandlaken', 9, 24], ['zonnecrème', 7, 15], ['slippers', 12, 39], ['zonnebril', 15, 45], ['pet', 8, 19]];
const prijsMet = (R, a, b) => R.int(a, b) + R.pick([0, .5, .95, .85, .25, .75]);
/* aanvaarde schattingen: ongeveer 15 % naast de echte uitkomst, en altijd de schatting met de afgeronde getallen */
const schatBereik = (x, afg) => ({ min:Math.floor(Math.min(x * .85, afg == null ? x : afg)), max:Math.ceil(Math.max(x * 1.15, afg == null ? x : afg)) });
K({ id:'s_winkel', titel:'Schat wat het kost', niv:1, maak(R){
  const it = R.kies(STRAND, 5).map(s=>[s[0], prijsMet(R, s[1], s[2])]), w = R.meisje(), tot = som(it.map(x=>x[1]));
  const bud = Math.round(tot / 10) * 10 + R.pick([-20, 20]), genoeg = bud >= tot;
  const k = R.int(0, 4), n = R.int(2, 4);
  return { fig:tab(['product', 'prijs'], it.map(([n, p])=>[n, eur(p, true)]), { l:true }), tekst:`<p>${w} gaat winkelen en koopt alles wat in de tabel staat.</p>`, vragen:[
    { t:'Rond de prijzen af. Schat hoeveel ze moet betalen.', voor:'€', a:schatBereik(tot), voorbeeld:String(Math.round(tot)), toonA:'ongeveer € ' + nf(Math.round(tot / 10) * 10), uitleg:'Rond elke prijs af en tel de afgeronde prijzen op.' },
    { t:`Ze heeft € ${bud}. Kan ze alles betalen?`, soort:'keuze', keuzes:['ja', 'nee'], a:genoeg ? 0 : 1 },
    { t:`Haar broer koopt ${n} keer hetzelfde product: ${it[k][0]}. Schat hoeveel hij betaalt.`, voor:'€', a:schatBereik(n * it[k][1], n * Math.round(it[k][1])), voorbeeld:String(n * Math.round(it[k][1])), toonA:`ongeveer ${n} x € ${Math.round(it[k][1])} = € ${n * Math.round(it[k][1])}` }] };
} });
const BAKKER = [['chocoladekoek', 1.6, 1.95], ['donut', 1.8, 2.4], ['worstenbroodje', 2.9, 3.6], ['flesje frisdrank', 2.2, 2.95], ['croissant', 1.1, 1.6], ['pizzapunt', 3.2, 4.4]];
K({ id:'s_lijst', titel:'Schat de rekening', niv:2, maak(R){
  const it = R.kies(BAKKER, 4).map(([n, a, b])=>[n, R.int(a * 20, b * 20) / 20]), aant = it.map(()=>R.int(2, 4));
  const tot = som(it.map((x, i)=>x[1] * aant[i])), afg = som(it.map((x, i)=>Math.round(x[1]) * aant[i]));
  return { fig:tab(['prijslijst', ''], it.map(([n, p])=>[n, eur(p)]), { l:true }), tekst:`<p>Je koopt ${it.map((x, i)=>`${aant[i]} x ${x[0]}`).join(', ')}.</p>`, vragen:[
    { t:'Rond de prijzen af op een hele euro. Schat hoeveel je in totaal betaalt.', voor:'€', a:schatBereik(tot, afg), voorbeeld:String(afg), toonA:`ongeveer € ${afg}` },
    (()=>{ const ja = R.kans(.5), bud = ja ? Math.ceil(tot / 5) * 5 + 5 : Math.floor(tot / 5) * 5 - 5; return { t:`Je hebt € ${bud} bij. Is dat genoeg?`, soort:'keuze', keuzes:['ja', 'nee'], a:ja ? 0 : 1 }; })()],
    sol:it.map((x, i)=>`${aant[i]} x € ${Math.round(x[1])} = € ${aant[i] * Math.round(x[1])}`).join('<br>') + `<br>Samen ongeveer € ${afg} (juist: ${eur(tot)}).` };
} });

/* ---------- 7 · Rekenmachine en zinvol afronden (met rekenmachine) ---------- */
K({ id:'r_schat', titel:'Schat eerst, reken dan', niv:1, maak(R){
  const [d1, d2] = R.pick([['een fiets', 'een fietskar'], ['een smartphone', 'een hoesje'], ['een laptop', 'een muis'], ['een tv', 'een tv-meubel']]);
  const a = R.int(150, 2990), b = R.int(12, 290) + R.pick([0, .5, .75]), ra = Math.round(a / 100) * 100, rb = Math.round(b / 10) * 10;
  return { tekst:`<p>Je koopt ${d1} van <b>${eur(a, true)}</b> en ${d2} van <b>${eur(b, true)}</b>.</p>`, vragen:[
    { t:'Schat zonder rekenmachine: samen ongeveer', voor:'€', a:schatBereik(a + b, ra + rb), voorbeeld:String(ra + rb), toonA:`€ ${nf(ra)} + € ${nf(rb)} = € ${nf(ra + rb)}` },
    { t:'Reken uit met de rekenmachine:', voor:'€', a:rnd(a + b, 2), geld:true }] };
} });
K({ id:'r_kg', titel:'Fruit kopen', niv:2, maak(R){
  const f = R.pick(['bananen', 'appels', 'peren', 'tomaten', 'kersen']), kg = R.int(2, 4), p = R.int(110, 290) / 100 + R.pick([0, .05]), t = rnd(kg * p, 2), bet = Math.ceil(t / 5) * 5 + (t % 5 === 0 ? 5 : 0);
  return { tekst:`<p>Je koopt <b>${kg} kg ${f}</b> van <b>${eur(p)} per kg</b>.</p>`, vragen:[
    { t:'Schat hoeveel je moet betalen.', voor:'€', a:schatBereik(t, kg * Math.round(p)), voorbeeld:String(kg * Math.round(p)), toonA:`${kg} x € ${Math.round(p)} = € ${kg * Math.round(p)}` },
    { t:'Reken uit hoeveel je moet betalen.', voor:'€', a:t, geld:true },
    { t:`Je betaalt met € ${bet}. Hoeveel krijg je terug?`, voor:'€', a:rnd(bet - t, 2), geld:true }] };
} });
K({ id:'r_uitstap', titel:'Een uitstap', niv:2, maak(R){
  const w = R.naam(), vr = R.int(3, 7), n = vr + 1, spel = R.int(3, 8), sch = R.pick([.5, .75, 1]), dr = R.int(180, 290) / 100;
  const n2 = R.pick([12, 16, 20, 24, 25]), zak = rnd(n2 * R.int(20, 60) / 100, 2);
  return { tekst:`<p>${w} gaat met ${vr} vrienden bowlen. Het spel kost <b>€ ${spel}</b> per persoon. Schoenen huren kost <b>${eur(sch)}</b> per persoon. Iedereen drinkt één drankje van <b>${eur(dr)}</b>.</p>`, vragen:[
    { t:'Met hoeveel personen gaan ze bowlen?', a:n, uitleg:`${w} telt ook mee: ${vr} + 1.` },
    { t:'Hoeveel kost de uitstap samen?', voor:'€', a:rnd(n * (spel + sch + dr), 2), geld:true, hint:[{ t:`spel: ${n} x € ${spel} =`, voor:'€', a:n * spel }, { t:`schoenen: ${n} x ${eur(sch)} =`, voor:'€', a:rnd(n * sch, 2) }, { t:`drinken: ${n} x ${eur(dr)} =`, voor:'€', a:rnd(n * dr, 2) }, { t:'Tel alles samen.', voor:'€', a:rnd(n * (spel + sch + dr), 2) }] },
    { t:`In een zakje zitten ${n2} koekjes. Het zakje kost ${eur(zak)}. Hoeveel kost één koekje?`, voor:'€', a:rnd(zak / n2, 2), geld:true }] };
} });
const GROEP = [['karretje', 'karretjes', 'In een karretje van de attractie kunnen', 4], ['tent', 'tenten', 'In één tent kunnen', 6], ['boot', 'boten', 'In één boot kunnen', 5], ['kajak', 'kajaks', 'In een kajak kunnen', 3], ['auto', 'auto\'s', 'In een auto kunnen', 5], ['bus', 'bussen', 'In een bus kunnen', 50]];
function groepFig(n, per){ const vol = Math.floor(n / per), r = n % per; return `<div class="groepjes">${rij(vol, ()=>`<span class="gr">${per}</span>`).join('')}${r ? `<span class="gr rest">${r}</span>` : ''}</div>`; }
K({ id:'z_nodig', titel:'Hoeveel heb je minstens nodig?', niv:1, maak(R){
  const v = R.kies(GROEP, 2).map(g=>{ const per = g[3], n = per * R.int(3, 7) + R.int(1, per - 1); return { g, per, n }; });
  return { tekst:'<p>Maak een tekening op een kladblad. Je kan geen halve boot of halve tent nemen!</p>', vragen:v.map(({ g, per, n })=>({ t:`${g[2]} ${per} personen. We zijn met ${n} personen. Hoeveel ${g[1]} hebben we minstens nodig?`, a:Math.ceil(n / per), na:g[1], uitleg:`${n} : ${per} = ${nf(rnd(n / per, 2))}. Wie overblijft, heeft ook een plaats nodig: rond <b>naar boven</b> af.` })),
    sol:v.map(({ g, per, n })=>`${groepFig(n, per)} ${Math.ceil(n / per)} ${g[1]}`).join('') };
} });
K({ id:'z_ploeg', titel:'Ploegen en pakken', niv:2, maak(R){
  const sp = R.pick([['basketbalploeg', 5], ['volleybalploeg', 6], ['voetbalploeg', 11]]), n = sp[1] * R.int(2, 4) + R.int(1, sp[1] - 1);
  const k = R.int(40, 80), l = R.int(5, 12), pak = R.pick([6, 12, 24]), tot = k + l, pakken = Math.ceil(tot / pak);
  return { vragen:[
    { t:`Een ${sp[0]} bestaat uit ${sp[1]} spelers. Hoeveel volledige ploegen kunnen we maken met ${n} jongeren?`, a:Math.floor(n / sp[1]), uitleg:'Hier rond je <b>naar beneden</b> af: een ploeg moet volledig zijn.' },
    { t:'Hoeveel jongeren kunnen dan niet spelen?', a:n % sp[1] },
    { t:`Op kamp zijn ${k} kinderen en ${l} leiders. Iedereen krijgt een blikje. In één pak zitten ${pak} blikjes. Hoeveel pakken moeten we kopen?`, a:pakken },
    { t:'Hoeveel blikjes blijven er over?', a:pakken * pak - tot }] };
} });

/* ---------- Puzzels (tellen niet mee) ---------- */
K({ id:'pz_piramide', titel:'Rekenpiramide', niv:2, maak(R){
  const basis = rij(4, ()=>R.int(2, 25)); const rijen = [basis]; while(rijen[rijen.length - 1].length > 1){ const o = rijen[rijen.length - 1]; rijen.push(o.slice(1).map((x, i)=>x + o[i])); }
  const j = R.int(0, 3); const verborgen = new Set([`0,${j}`, '2,0', '2,1', '3,0']); let vi = 0; const map = {};
  [[0, j], [2, 0], [2, 1], [3, 0]].forEach(([r, c])=>map[r + ',' + c] = vi++);
  let fig = '<div class="pira">'; for(let r = rijen.length - 1; r >= 0; r--){ fig += '<div class="pr">' + rijen[r].map((x, c)=>`<span class="ps">${verborgen.has(r + ',' + c) ? slot(map[r + ',' + c]) : x}</span>`).join('') + '</div>'; } fig += '</div>';
  return { tekst:'<p>Elke steen is de <b>som</b> van de twee stenen eronder. Soms moet je aftrekken!</p>' + fig, vragen:[[0, j], [2, 0], [2, 1], [3, 0]].map(([r, c])=>({ a:rijen[r][c], label:'steen', w:'xs' })),
    sol:rijen.slice().reverse().map(r=>r.join(' · ')).join('<br>') };
} });
const SYMB = {
  zon:'<circle cx="12" cy="12" r="5" fill="#f6c945" stroke="#8f7218"/><g stroke="#e0a800" stroke-width="2">' + [0, 45, 90, 135, 180, 225, 270, 315].map(h=>`<line x1="12" y1="2" x2="12" y2="5" transform="rotate(${h} 12 12)"/>`).join('') + '</g>',
  hart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" fill="#e2574c" stroke="#9d2f29"/>',
  ster:'<path d="M12 3l2.6 5.6 6 .7-4.5 4 1.3 6L12 16.4 6.6 19.3l1.3-6-4.5-4 6-.7z" fill="#4f8fd9" stroke="#26508f"/>',
  wolk:'<path d="M7 18h10a4 4 0 0 0 0-8 5 5 0 0 0-9.5-1A4 4 0 0 0 7 18z" fill="#cfd4d6" stroke="#6d6d6d"/>'
};
const symb = n => `<svg class="symb" viewBox="0 0 24 24" width="30" height="30" aria-label="${n}">${SYMB[n]}</svg>`;
K({ id:'pz_beeld', titel:'Beeldraadsel', niv:2, maak(R){
  const [s1, s2, s3] = R.kies(Object.keys(SYMB), 3), a = R.int(2, 9), b = R.int(a + 1, 15), c = R.int(1, b - 1);
  const rij1 = `${symb(s1)} + ${symb(s1)} = <b>${2 * a}</b>`, rij2 = `${symb(s1)} + ${symb(s2)} = <b>${a + b}</b>`, rij3 = `${symb(s2)} – ${symb(s3)} = <b>${b - c}</b>`, rij4 = `${symb(s1)} + ${symb(s2)} + ${symb(s3)} = ${slot(3)}`;
  return { tekst:'<p>Welk getal hoort bij elke afbeelding? Je kan de puzzel niet altijd van boven naar onder oplossen.</p>' + `<div class="beeldr">${[rij1, rij2, rij3, rij4].map(r=>`<div>${r}</div>`).join('')}</div><div class="beeldr2">${symb(s1)} = ${slot(0)} &nbsp; ${symb(s2)} = ${slot(1)} &nbsp; ${symb(s3)} = ${slot(2)}</div>`,
    vragen:[{ a, label:s1 }, { a:b, label:s2 }, { a:c, label:s3 }, { a:a + b + c, label:'uitkomst' }] };
} });
/* ---------- 1B MODULE 2: uitleg bij Ik begrijp het niet (per kaart) ---------- */
UITLEG({
  h_plus:'<p><b>Splitsen</b>: vul eerst aan tot het volgende tiental.</p><p><span class="fbox">57 + 8 = 57 + 3 + 5 = 60 + 5 = 65</span></p><p><b>Soort bij soort</b>: tel de tientallen bij de tientallen en de eenheden bij de eenheden.</p><p><span class="fbox">48 + 31 = 70 + 9 = 79</span></p>',
  h_min:'<p><b>Splitsen</b>: trek eerst af tot het tiental.</p><p><span class="fbox">46 – 8 = 46 – 6 – 2 = 40 – 2 = 38</span></p><p>Bij twee cijfers: trek eerst de tientallen af, dan de eenheden.</p><p><span class="fbox">55 – 37 = 55 – 30 – 7 = 25 – 7 = 18</span></p>',
  h_nul:'<ol><li>Denk bij beide getallen <b>evenveel</b> nullen weg.</li><li>Reken uit met de kleine getallen.</li><li>Zet de nullen er terug achter.</li></ol><p><span class="fbox">6 000 – 2 200 → 60 – 22 = 38 → 3 800</span></p>',
  h_kies:'<ul><li><b>Samen</b>, <b>meer</b>, <b>groter</b>, <b>erbij</b>: optellen.</li><li><b>Goedkoper</b>, <b>minder</b>, <b>kleiner</b>, <b>verschil</b>: aftrekken.</li></ul><p>Lees de vraag twee keer. Wat wordt er gevraagd?</p>',
  t_mix:'<p>Ken je een tafel nog niet zo goed? Gebruik een tafel die je wel kent.</p><ul><li>x 2: het dubbel.</li><li>x 4: twee keer het dubbel.</li><li>x 5: de helft van x 10.</li><li>x 9: x 10 en dan één keer het getal eraf.</li></ul><p>7 x 9 = 70 – 7 = 63</p>',
  t_deel:'<p>Delen is het omgekeerde van vermenigvuldigen.</p><p><span class="fbox">42 : 6 = ? → 6 x ? = 42 → 7</span></p>',
  t_rooster:'<p>Zoek het getal links van de rij en het getal boven de kolom. Vermenigvuldig ze.</p><p>Rij 4 en kolom 7: 4 x 7 = 28.</p>',
  t_keer:'<ul><li><b>keer</b> = vermenigvuldigen: 3 keer zo zwaar = x 3.</li><li>Telkens hetzelfde getal optellen = vermenigvuldigen: 5 + 5 + 5 + 5 = 4 x 5.</li></ul>',
  t_rest:'<ol><li>Deel: 38 : 6 = 6, want 6 x 6 = 36.</li><li>Wat er overblijft is de <b>rest</b>: 38 – 36 = 2.</li><li>Moeten <b>alle</b> eieren in een doos? Dan heb je één doos meer nodig: 7.</li></ol>',
  v_10:'<ul><li>Natuurlijk getal x 10, x 100, x 1 000: zet 1, 2 of 3 nullen erachter. 45 x 1 000 = 45 000.</li><li>Kommagetal: schuif de komma 1, 2 of 3 plaatsen naar <b>rechts</b>. 7,5 x 100 = 750.</li></ul>',
  v_d10:'<ul><li>Natuurlijk getal : 10, : 100, : 1 000: doe 1, 2 of 3 nullen weg. 92 000 : 100 = 920.</li><li>Kommagetal: schuif de komma 1, 2 of 3 plaatsen naar <b>links</b>. Vul vooraan aan met nullen: 2,5 : 100 = 0,025.</li></ul>',
  v_dubbel:'<ul><li><b>Het dubbel</b> = x 2: 76 x 2 = 140 + 12 = 152.</li><li><b>De helft</b> = : 2: splits het getal. De helft van 56 = de helft van 50 + de helft van 6 = 25 + 3 = 28.</li><li>Met cent: de helft van € 6,60 = € 3 + € 0,30 = € 3,30.</li></ul>',
  v_nullen:'<ol><li>Denk de nullen weg.</li><li>Reken met de tafels: 3 x 2 = 6 of 28 : 7 = 4.</li><li>Zet de nullen er terug achter: 30 x 20 = 600 (twee nullen), 2 800 : 7 = 400.</li></ol>',
  v_ctx:'<ul><li><b>briefjes van</b>: aantal x waarde.</li><li><b>verdelen</b>, <b>ieder</b>: delen.</li><li><b>per persoon</b> en je zoekt het totaal: vermenigvuldigen.</li></ul>',
  n_temp:'<ol><li>Zoek de temperatuur van vandaag op de getallenas.</li><li><b>Warmer</b>: zet stapjes naar <b>rechts</b>. <b>Kouder</b>: zet stapjes naar <b>links</b>.</li><li>Tel de stapjes één voor één. Voorbij 0 worden de getallen negatief.</li></ol><p>-4 + 7: van -4 zeven stapjes naar rechts → 3</p>',
  n_lift:'<p>Bekijk de lift: boven 0 zijn de verdiepingen, onder 0 de kelders.</p><ul><li>Naar boven: tel erbij.</li><li>Hoeveel verdiepingen? Tel de stappen tussen de twee verdiepingen. Van 4 naar -2: 4 naar 0 en dan nog 2 = 6.</li></ul>',
  n_verschil:'<p>Zoek de twee temperaturen op de getallenas en tel de stapjes ertussen.</p><p>Van -9 °C tot -1 °C: 8 stapjes, dus 8 °C warmer.</p>',
  w_bew:'<ul><li><b>meer dan</b>, <b>de som</b>: +</li><li><b>minder dan</b>, <b>het verschil</b>: – (het grootste getal eerst)</li><li><b>keer</b>, <b>het product</b>: x</li><li><b>het quotiënt</b>, <b>verdelen</b>: :</li></ul>',
  w_vraag:'<ul><li>groter, langer, meer: +</li><li>lichter, korter, goedkoper: –</li><li>keer verder: x</li><li>eerlijk verdelen: :</li></ul><p>Schrijf de eenheid bij je uitkomst (cm, kg, €, km).</p>',
  w_termen:'<p><b>som</b>: optellen · <b>verschil</b>: aftrekken · <b>product</b>: vermenigvuldigen · <b>quotiënt</b>: delen.</p><p>Het product van 7 en 10 = 7 x 10 = 70.</p>',
  s_winkel:'<ol><li>Rond elke prijs af: € 18,95 ≈ € 20, € 42 ≈ € 40.</li><li>Tel de afgeronde prijzen op. Dat is je <b>schatting</b>.</li><li>Vergelijk met het geld dat je hebt.</li></ol>',
  s_lijst:'<ol><li>Rond elke prijs af op een hele euro: € 3,30 ≈ € 3.</li><li>Reken per product: aantal x afgeronde prijs.</li><li>Tel alles samen.</li></ol>',
  r_schat:'<ol><li><b>Schat</b> eerst zonder rekenmachine: rond af en reken uit het hoofd.</li><li><b>Reken</b> daarna met de rekenmachine.</li><li>Ligt je uitkomst dicht bij je schatting? Dan heb je waarschijnlijk juist gerekend.</li></ol>',
  r_kg:'<ol><li>Schat: rond de prijs per kg af en doe x het aantal kg.</li><li>Reken met de rekenmachine: aantal kg x prijs per kg.</li><li>Teruggeven: betaald – te betalen.</li></ol>',
  r_uitstap:'<ol><li>Tel eerst hoeveel personen er zijn. Vergeet de persoon zelf niet!</li><li>Reken elk deel apart: aantal personen x prijs.</li><li>Tel de delen samen.</li><li>Prijs van één stuk = totale prijs : aantal stuks.</li></ol>',
  z_nodig:'<ol><li>Deel het aantal personen door het aantal plaatsen: 19 : 4 = 4,75.</li><li>Teken de groepjes: 4 4 4 4 en nog 3 over.</li><li>Ook die 3 hebben een plaats nodig: rond <b>naar boven</b> af → 5.</li></ol>',
  z_ploeg:'<ul><li><b>Volledige ploegen</b>: een ploeg moet vol zijn, dus rond <b>naar beneden</b> af. Wie overblijft, kan niet spelen.</li><li><b>Pakken kopen</b>: iedereen moet iets krijgen, dus rond <b>naar boven</b> af.</li><li>Over = pakken x aantal per pak – aantal personen.</li></ul>',
  pz_piramide:'<ol><li>Twee stenen naast elkaar samen = de steen erboven.</li><li>Ken je de steen erboven en één steen eronder? Trek af: boven – gekende steen.</li></ol>',
  pz_beeld:'<ol><li>Begin bij de rij met twee keer dezelfde afbeelding: 2 x ? = getal.</li><li>Vul dat getal in bij de volgende rij en zoek zo de andere afbeeldingen.</li><li>Tel op het einde alles samen.</li></ol>',
  pz_som:'<p>Achteraan elke rij en onderaan elke kolom staat de <b>som</b>.</p><ol><li>Zoek een rij of kolom met maar <b>één</b> leeg vak.</li><li>Het lege vak = de som – de getallen die er al staan.</li></ol>',
  pz_sud4:'<p>In elke rij, elke kolom en elk vetgedrukt vierkant staan de cijfers 1 tot 4 juist één keer.</p><ol><li>Zoek een leeg vak. Welke cijfers staan al in die rij, kolom en dat vierkant?</li><li>Blijft er maar één cijfer over? Vul het in.</li></ol>'
});
/* ---------- 1B MODULE 2: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'handig', nav:'Handig rekenen', title:'Handig optellen en aftrekken', ic:'reken', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Schrijf tussenstappen op een kladblad.', kaarten:['h_plus', 'h_min', 'h_nul', 'h_kies'] },
  { id:'tafels', nav:'Maaltafels', title:'Maaltafels en deeltafels', ic:'tafel', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Ken je de tafels vlot? Dan reken je overal sneller.', kaarten:['t_mix', 't_deel', 't_rooster', 't_keer', 't_rest'] },
  { id:'maaldeel', nav:'Vermenigvuldigen en delen', title:'Vermenigvuldigen en delen', ic:'maal', tip:'Je mag <b>geen</b> rekenmachine gebruiken. x 10: het getal wordt groter. : 10: het getal wordt kleiner.', kaarten:['v_10', 'v_d10', 'v_dubbel', 'v_nullen', 'v_ctx'] },
  { id:'negatief', nav:'Negatieve getallen', title:'Rekenen met negatieve getallen', ic:'min', tip:'Gebruik de getallenas: optellen (warmer, naar boven) is naar <b>rechts</b>, aftrekken (kouder, naar beneden) is naar <b>links</b>.', kaarten:['n_temp', 'n_lift', 'n_verschil'] },
  { id:'taal', nav:'Wiskundetaal', title:'Wiskundetaal', ic:'lezen', tip:'Som: + · verschil: – · product: x · quotiënt: :', kaarten:['w_bew', 'w_vraag', 'w_termen'] },
  { id:'schatten', nav:'Schatten', title:'Schatten', ic:'schat', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Rond de getallen af en reken met de afgeronde getallen.', kaarten:['s_winkel', 's_lijst'] },
  { id:'rekmach', nav:'Rekenmachine en zinvol afronden', title:'Rekenmachine en zinvol afronden', ic:'rm', rm:true, tip:'Schat eerst, reken dan uit. Bij zinvol afronden: denk na of je naar boven of naar beneden afrondt.', kaarten:['r_schat', 'r_kg', 'r_uitstap', 'z_nodig', 'z_ploeg'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_piramide', 'pz_beeld', 'pz_som'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets rekenen', ic:'toets', soort:'toets', sepBefore:true, rm:true, tip:'Deel 1: <b>zonder</b> rekenmachine. Deel 2: met de rekenmachine.' }
];
const TOETS = { titel:'Proeftoets rekenen', kaarten:['h_plus', 'h_min', 'h_nul', 't_mix', 'v_10', 'v_d10', 'v_dubbel', 'v_ctx', 'n_temp', 's_winkel', 'r_kg', 'r_uitstap', 'z_nodig', 'n_lift'],
  koppen:{ 0:'<h3>Deel 1 · zonder rekenmachine</h3><p>Reken uit het hoofd of op een kladblad.</p>', 10:'<h3>Deel 2 · met rekenmachine</h3><p>Nu mag je de rekenmachine gebruiken. Schrijf je tussenstappen op een kladblad.</p>' },
  kan:{ h_plus:'handig optellen', h_min:'handig aftrekken', h_nul:'rekenen met nullen', t_mix:'de maaltafels', v_10:'vermenigvuldigen met 10, 100 en 1 000', v_d10:'delen door 10, 100 en 1 000',
    v_dubbel:'het dubbel en de helft berekenen', v_ctx:'vraagstukken oplossen met vermenigvuldigen en delen', n_temp:'rekenen met negatieve getallen', n_lift:'rekenen met negatieve getallen',
    s_winkel:'een uitkomst schatten', r_kg:'vraagstukken oplossen met de rekenmachine', r_uitstap:'vraagstukken oplossen met de rekenmachine', z_nodig:'zinvol afronden' } };
const QUIZ = [
  R=>{ const a = R.int(2, 10), b = R.int(2, 10); return { t:`${a} x ${b} =`, a:a * b }; },
  R=>{ const d = R.int(2, 9), q = R.int(2, 10); return { t:`${d * q} : ${d} =`, a:q }; },
  R=>{ const a = R.int(21, 89), b = R.int(5, 9); return { t:`${a} + ${b} =`, a:a + b }; },
  R=>{ const a = R.int(41, 99), b = R.int(12, 39); return { t:`${a} – ${b} =`, a:a - b }; },
  R=>{ const a = R.int(11, 99) / 10, m = R.pick([10, 100]); return { t:`${nf(a)} x ${m} =`, a:rnd(a * m) }; },
  R=>{ const a = R.int(11, 99), m = R.pick([10, 100]); return { t:`${a} : ${m} =`, a:rnd(a / m) }; },
  R=>{ const a = R.int(13, 49); return { t:`Het dubbel van ${a} =`, a:a * 2 }; },
  R=>{ const a = R.int(21, 99) * 2; return { t:`De helft van ${a} =`, a:a / 2 }; },
  R=>{ const t = -R.int(1, 6), d = R.int(2, 9); return { t:`Het is ${minN(t)} °C. Het wordt ${d} °C warmer. Hoeveel graden is het dan?`, a:t + d, na:'°C' }; },
  R=>{ const p = R.int(3, 6), n = p * R.int(2, 5) + R.int(1, p - 1); return { t:`${n} personen, ${p} per auto. Hoeveel auto's minstens?`, a:Math.ceil(n / p) }; },
  R=>{ const a = R.int(2, 9), b = R.int(2, 9); return { t:`${a * 10} x ${b * 10} =`, a:a * b * 100 }; }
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
