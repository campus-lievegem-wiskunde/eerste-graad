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
   1B MODULE 3 · LENGTE (Max wiskunde 1B, module 3)
   Gebaseerd op het werkboek, taak 3.1 tot 3.3 en toets 3.1 tot 3.4.
   Gelijkaardig, nooit identiek: andere getallen, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */
const LM = ['km', 'm', 'dm', 'cm', 'mm'];

/* ---------- 1 · Grootheden en eenheden ---------- */
const GROOTHEDEN = ['lengte', 'inhoud', 'massa (gewicht)', 'temperatuur', 'tijd', 'snelheid'];
const EENHEDEN = ['km', 'cm', 'cl', 'kg', '°C', 'min', 'km/uur'];
const SITUATIES = [['Ik heb koorts.', 3, 4], ['Mijn moeder kreeg een boete omdat ze te snel reed.', 5, 6], ['de hoeveelheid frisdrank in een blikje', 1, 2], ['Mijn opa is 3 kilo afgevallen.', 2, 3],
  ['de afstand van Gent naar Brugge', 0, 0], ['Ik moet lang wachten bij de dokter.', 4, 5], ['Vandaag is het warmer dan gisteren.', 3, 4], ['Mijn kleine zus is veel gegroeid.', 0, 1], ['Een koffiekopje vol thee.', 1, 2], ['De trein rijdt heel snel.', 5, 6]];
K({ id:'e_grootheid', titel:'Grootheid en eenheid', niv:1, maak(R){
  const s = R.kies(SITUATIES, 3); const v = [];
  s.forEach(([t, g, e])=>{ v.push(keuzelijst(GROOTHEDEN, g, { t:`<b>${t}</b> grootheid:`, label:'grootheid' })); v.push(keuzelijst(EENHEDEN, e, { t:'eenheid:', label:'eenheid' })); });
  return { tekst:'<p>Over welke <b>grootheid</b> gaat het? In welke <b>eenheid</b> druk je ze uit?</p>', q2:true, vragen:v };
} });
const LZIN = [['De zithoogte van een stoel is 45', 'cm'], ['Een tafel is 2,2', 'm', 'lang'], ['Een mug is 5', 'mm'], ['Een mier is 4', 'mm'], ['Een appartement met 3 verdiepingen is ongeveer 9', 'm'], ['Een bed is ongeveer 2', 'm'],
  ['Een tuinslang is 25', 'm'], ['Een marathon is ongeveer 42', 'km'], ['Een balpen is 15', 'cm'], ['Met de fiets rijd ik 17', 'km', ' per uur'], ['Een muntstuk van 2 euro is 2,2', 'mm', ' dik'], ['Een tennisveld is 23,77', 'm'],
  ['De afstand van Gent naar Oostende is ongeveer 70', 'km'], ['Een muis is 8', 'cm'], ['Mijn lat is 1', 'mm', ' dik'], ['De auto van mijn tante is 4,5', 'm'], ['Een vlieg is 7', 'mm'], ['Een deur is 2', 'm', ' hoog']];
K({ id:'e_kies', titel:'Vul de juiste lengtemaat in', niv:1, maak(R){
  const z = R.kies(LZIN, 4); const k = ['mm', 'cm', 'dm', 'm', 'km'];
  return { tekst:'<p>Kies de lengtemaat die past.</p>', q2:true, vragen:z.map(([t, e])=>({ t:t + ' …', soort:'keuze', keuzes:k, a:k.indexOf(e) })), sol:z.map(([t, e, n])=>`${t} <b>${e}</b>${n || ''}.`).join('<br>') };
} });
K({ id:'e_korter', titel:'Korter of langer?', niv:2, maak(R){
  const paren = rij(2, ()=>{ const [a, b] = R.kies([0, 1, 2, 3, 4], 2); return [a, b]; });
  const keer = R.kies([[10, 'kleiner', 'm', 'dm'], [1000, 'groter', 'm', 'km'], [100, 'groter', 'cm', 'm'], [10, 'kleiner', 'cm', 'mm'], [100, 'kleiner', 'm', 'cm'], [1000, 'kleiner', 'm', 'mm'], [10, 'groter', 'mm', 'cm']], 2);
  return { q2:true, vragen:[
    ...paren.map(([a, b])=>({ t:`1 ${LM[a]} is … dan 1 ${LM[b]}.`, soort:'keuze', keuzes:['korter', 'langer'], a:a < b ? 1 : 0 })),
    ...keer.map(([n, w, van, naar])=>keuzelijst(LM, LM.indexOf(naar), { t:`${nf(n)} keer ${w} dan een ${{ m:'meter', cm:'centimeter', mm:'millimeter' }[van]}:`, label:'lengtemaat' }))] };
} });

/* ---------- 2 · Referentiematen en schatten ---------- */
const REF = [['Een bus is ongeveer … lang.', ['1 m', '10 m', '100 m'], 1], ['Een deur is ongeveer … hoog.', ['2 m', '5 m', '20 cm'], 0], ['Een verdieping is ongeveer … hoog.', ['30 cm', '3 m', '30 m'], 1],
  ['Van ooghoek tot ooghoek is ongeveer …', ['1 cm', '1 dm', '1 m'], 1], ['Een nagel is ongeveer … breed.', ['1 mm', '1 cm', '1 dm'], 1], ['Een muntstuk van 5 cent is ongeveer … dik.', ['1 mm', '1 cm', '1 dm'], 0],
  ['Een voetbalveld is ongeveer … lang.', ['10 m', '100 m', '1 km'], 1], ['In een kwartier wandel je ongeveer …', ['100 m', '1 km', '10 km'], 1], ['Een rol wc-papier is ongeveer … breed.', ['1 cm', '10 cm', '1 m'], 1]];
K({ id:'s_ref', titel:'Referentiematen', niv:1, maak(R){
  const z = R.kies(REF, 3);
  return { tekst:'<p>Ken je deze handige maten? Ze helpen je om te schatten.</p>', vragen:z.map(([t, k, a])=>({ t, soort:'keuze', keuzes:k, a })) };
} });
function persoonSvg(x, yGrond, h, kleur){ const k = h / 10; return `<g><circle cx="${x}" cy="${yGrond - h + k * 1.1}" r="${k * 1.1}" fill="#f2c9a0" stroke="#333"/><line x1="${x}" y1="${yGrond - h + k * 2.2}" x2="${x}" y2="${yGrond - h * .45}" stroke="${kleur}" stroke-width="${k * 1.4}" stroke-linecap="round"/><line x1="${x}" y1="${yGrond - h * .45}" x2="${x - k}" y2="${yGrond}" stroke="#2b4f7a" stroke-width="${k * .8}" stroke-linecap="round"/><line x1="${x}" y1="${yGrond - h * .45}" x2="${x + k}" y2="${yGrond}" stroke="#2b4f7a" stroke-width="${k * .8}" stroke-linecap="round"/><line x1="${x}" y1="${yGrond - h * .7}" x2="${x - k * 1.6}" y2="${yGrond - h * .48}" stroke="${kleur}" stroke-width="${k * .6}" stroke-linecap="round"/><line x1="${x}" y1="${yGrond - h * .7}" x2="${x + k * 1.6}" y2="${yGrond - h * .48}" stroke="${kleur}" stroke-width="${k * .6}" stroke-linecap="round"/></g>`; }
K({ id:'s_figuur', titel:'Schat met een referentiemaat', niv:2, maak(R){
  const s = 80;   /* 1 m = 80 eenheden */
  const wie = R.pick([['het kind', 1.1, '#e2574c'], ['de vader', 1.8, '#4f8fd9'], ['de jongen', 1.5, '#5fb56a'], ['de peuter', .9, '#f6c945']]);
  const opt1 = R.shuffle([wie[1], rnd(wie[1] + .8, 1), rnd(Math.max(.4, wie[1] - .6), 1)]);
  const verd = R.int(3, 6), hg = verd * 3;
  const deur = `<rect x="40" y="${250 - 2 * s}" width="${.9 * s}" height="${2 * s}" fill="#c98f5a" stroke="#6b4423" stroke-width="2"/><circle cx="${40 + .78 * s}" cy="${250 - s}" r="4" fill="#333"/>` + tekst(76, 250 - 2 * s - 12, 'deur: 2 m', { s:12 });
  const fig1 = svg(230, 262, `<line x1="10" y1="250" x2="220" y2="250" stroke="var(--ink-soft)" stroke-width="2"/>` + deur + persoonSvg(170, 250, wie[1] * s, wie[2]), { label:'deur en persoon', b:200 });
  const gb = rij(verd, i=>`<rect x="30" y="${250 - (i + 1) * 36}" width="110" height="36" fill="#e8e1d5" stroke="#6d6d6d"/><rect x="45" y="${250 - (i + 1) * 36 + 9}" width="24" height="18" fill="#cfe9f6" stroke="#6d6d6d"/><rect x="100" y="${250 - (i + 1) * 36 + 9}" width="24" height="18" fill="#cfe9f6" stroke="#6d6d6d"/>`).join('');
  const fig2 = svg(200, 262, `<line x1="10" y1="250" x2="190" y2="250" stroke="var(--ink-soft)" stroke-width="2"/>` + gb + tekst(170, 250 - 18, '1 verdieping', { s:11, a:'middle' }) + tekst(170, 250 - 6, '≈ 3 m', { s:11 }), { label:'gebouw', b:170 });
  const opt2 = R.shuffle([hg, hg * 3, Math.max(3, Math.round(hg / 3))]).map(x=>x);
  return { fig:`<div class="naast">${fig1}${fig2}</div>`, vragen:[
    { t:`Hoe groot is ${wie[0]} ongeveer?`, soort:'keuze', keuzes:opt1.map(x=>'ongeveer ' + nf(x) + ' m'), a:opt1.indexOf(wie[1]), uitleg:'Vergelijk met de deur: die is ongeveer 2 m hoog.' },
    { t:'Hoe hoog is het gebouw ongeveer?', soort:'keuze', keuzes:opt2.map(x=>'ongeveer ' + x + ' m'), a:opt2.indexOf(hg), uitleg:'Tel de verdiepingen. Eén verdieping is ongeveer 3 m.' }] };
} });

/* ---------- 3 · Meten ---------- */
K({ id:'m_aflezen', titel:'Lees de lengtes af', niv:1, maak(R){
  const mm = R.kies(rij(140, i=>i + 3), 3).sort((a, b)=>a - b); const p = mm.map((m, i)=>({ n:'ABC'[i], mm:m }));
  return { fig:meetlatFig(15, p), boven:true, tekst:'<p>Hoe ver is elke letter van 0?</p>', q3:true,
    vragen:p.map(o=>({ t:`Van 0 tot ${o.n}:`, a:o.mm / 10, na:'cm', toonA:nf(o.mm / 10) + ' cm', uitleg:'Tel eerst de hele centimeters. Tel dan de kleine streepjes (millimeters) erbij: 5 cm en 7 mm = 5,7 cm.' })) };
} });
K({ id:'m_cmmm', titel:'Centimeter en millimeter', niv:2, maak(R){
  let a; do{ a = R.int(12, 148); } while(a % 10 === 0); const b = R.int(2, 9);
  return { fig:meetlatFig(15, [{ n:'D', mm:a }]), boven:true, tekst:'<p>Lees af en schrijf op twee manieren.</p>', q2:true, vragen:[
    { t:'Van 0 tot D is', a:Math.floor(a / 10), na:'cm' }, { t:'en', a:a % 10, na:'mm' },
    { t:'Van 0 tot D is', a:a / 10, na:'cm', toonA:nf(a / 10) + ' cm' }, { t:`${b} mm =`, a:b / 10, na:'cm', toonA:nf(b / 10) + ' cm' }] };
} });
K({ id:'m_meet', titel:'Meet het lijnstuk', niv:2, maak(R){
  const mm = R.int(18, 135), x0 = R.int(70, 700 - 30 - mm * 4 - 10);
  return { tekst:'<p>Meet het lijnstuk nauwkeurig met de meetlat.</p>' + lijnMetLat(mm, { x0 }),
    vragen:[{ t:'Het lijnstuk is', a:mm / 10, na:'cm', toonA:nf(mm / 10) + ' cm', uitleg:'Leg de 0 van de meetlat juist aan het begin van het lijnstuk. Lees af waar het lijnstuk stopt.' }],
    mount(card){ latSlepen(card, x0, 46); } };
} });
K({ id:'m_teken', titel:'Teken een lijnstuk', niv:2, maak(R){
  const a = R.int(21, 119), b = R.pick([R.int(3, 9), R.int(11, 19)]);
  return { tekst:'<p>Teken nauwkeurig een lijnstuk. Versleep het oranje bolletje langs de meetlat.</p>', vragen:[
    lijnTekenen(a, { t:`een lijnstuk van <b>${nf(a / 10)} cm</b>` }),
    lijnTekenen(b, { t:`een lijnstuk van <b>${b} mm</b>` })] };
} });

/* ---------- 4 · Herleiden ---------- */
K({ id:'hl_basis', titel:'Herleid', niv:1, maak:R=>herleidKaartHeel(R, 'lengte', LM, 4) });
K({ id:'hl_komma', titel:'Herleid: het wordt moeilijker', niv:2, maak:R=>herleidKaart(R, 'lengte', LM, 4) });
const HZIN = [
  [x=>`Een rolmeter is ${nf(x)} m lang. Een rolmeter is`, 'm', 'cm', [2, 3, 5, 8]],
  [x=>`De kast is ${nf(x)} m hoog. De kast is`, 'm', 'cm', [1.76, 1.85, 2.1, 1.92]],
  [x=>`De spiegel is ${nf(x)} cm breed. De spiegel is`, 'cm', 'm', [40, 45, 60, 75]],
  [x=>`De gsm is ${nf(x)} mm breed. De gsm is`, 'mm', 'cm', [71.5, 68.4, 75.2, 73.6]],
  [x=>`De auto is ${nf(x)} cm lang. De auto is`, 'cm', 'm', [382.1, 415.4, 368.7, 441.5]],
  [x=>`Na ${nf(x)} m mag je niet meer inhalen. Dat is na`, 'm', 'km', [500, 300, 800, 200]],
  [x=>`Je moet ${nf(x)} km fietsen tot in Brugge. Dat is`, 'km', 'm', [8.4, 6.2, 12.5, 3.7]],
  [x=>`Verboden voor voertuigen breder dan ${nf(x)} m. Dat is breder dan`, 'm', 'cm', [2.5, 2.3, 2.1, 2.8]],
  [x=>`Een tunnel is ${nf(x)} m lang. De tunnel is`, 'm', 'km', [690, 450, 1250, 820]],
  [x=>`Wc-papier is ${nf(x)} mm breed. Het is`, 'mm', 'cm', [100, 95, 110, 98]]
];
K({ id:'hl_zin', titel:'Herleid in een zin', niv:2, maak(R){
  const z = R.kies(HZIN, 4).map(([f, van, naar, xs])=>{ const x = R.pick(xs); return { t:f(x), x, van, naar, r:herleid('lengte', x, van, naar) }; });
  return { vragen:z.map(o=>({ t:o.t, a:o.r, na:o.naar, w:'md', toonA:nf(o.r) + ' ' + o.naar, hint:herleidHint('lengte', o.x, o.van, o.naar) })) };
} });
K({ id:'hl_fout', titel:'Waar staat de komma?', niv:2, maak(R){
  const items = R.kies([['Een konijn is', 38, 'cm'], ['Een appartement van tien verdiepingen is', 30, 'm'], ['Een potlood is', 17.5, 'cm'], ['Een kat is', 46, 'cm'], ['Een giraf is', 5.2, 'm'], ['Een voetbaldoel is', 7.32, 'm'], ['Een mier is', 4, 'mm']], 2);
  return { tekst:'<p>Iemand vergat de komma te zetten. Schrijf de lengte die kan.</p>', vragen:items.map(([t, x, e])=>{ const fout = String(Math.round(x * 100)); return { t:`${t} <s>${fout}</s>`, a:x, na:e, toonA:nf(x) + ' ' + e, uitleg:'Denk aan de referentiematen: hoe groot is dat ongeveer in het echt?' }; }) };
} });

/* ---------- 5 · Vraagstukken ---------- */
K({ id:'v_som', titel:'Hoe ver samen?', niv:1, maak(R){
  const w = R.naam(), a = R.int(11, 49) / 10, n = R.int(2, 4), b = R.int(3, 9), [c, d] = R.namen(2), x = R.int(21, 59), k = R.int(2, 4);
  return { vragen:[
    { t:`${w} loopt deze week één keer ${nf(a)} km en ${W_EEN[n]} keer ${b} km. Hoeveel km loopt ${w} in totaal?`, a:rnd(a + n * b), na:'km', hint:[{ t:`${n} x ${b} km =`, a:n * b, na:'km' }, { t:`${nf(a)} km + ${n * b} km =`, a:rnd(a + n * b), na:'km' }] },
    { t:`${c} fietst ${x} km. ${d} fietst ${W_EEN[k]} keer zo ver. Hoeveel km fietst ${d}?`, a:x * k, na:'km' },
    { t:'Hoeveel km fietsen ze samen?', a:x + x * k, na:'km' }] };
} });
K({ id:'v_verschil', titel:'Langer en korter', niv:1, maak(R){
  const [a, b] = R.namen(2), la = R.int(160, 190), lb = R.int(130, la - 5), r = R.int(3, 6) * 10, m = R.pick([5, 6, 8, 10]);
  return { vragen:[
    { t:`${a} is ${nf(la / 100)} m groot. ${a} is`, a:la, na:'cm' },
    { t:`${b} is ${lb} cm groot. Hoeveel cm is ${a} groter dan ${b}?`, a:la - lb, na:'cm' },
    { t:`Een rat is ${nf(r / 100)} m lang en een muis is ${m} cm lang. Hoeveel cm is de rat langer?`, a:r - m, na:'cm', hint:[{ t:`${nf(r / 100)} m =`, a:r, na:'cm' }, { t:`${r} cm – ${m} cm =`, a:r - m, na:'cm' }] }] };
} });
K({ id:'v_touw', titel:'Touw knippen', niv:2, maak(R){
  const rol = R.pick([15, 20, 25]), s1 = R.int(2, 5), s2 = R.int(35, 85), s3 = R.pick([1.5, 2.5, 1.2]);
  const weg = rnd(s1 + s2 / 100 + 2 * s3), L = R.pick([30, 40, 50, 60]), n = R.pick([8, 16, 20, 25]);
  return { tekst:`<p>Van een rol touw van <b>${rol} m</b> knip ik: een stuk van ${s1} m, een stuk van ${s2} cm en twee stukken van ${nf(s3)} m.</p>`, vragen:[
    { t:'Hoeveel m touw heb ik geknipt?', a:weg, na:'m', hint:[{ t:`${s2} cm =`, a:s2 / 100, na:'m' }, { t:`2 x ${nf(s3)} m =`, a:rnd(2 * s3), na:'m' }, { t:'Tel alles samen.', a:weg, na:'m' }] },
    { t:'Hoeveel m touw blijft er over?', a:rnd(rol - weg), na:'m' },
    { t:`Een ander touw van ${L} m verdeel je in ${n} gelijke stukken. Hoeveel m is één stuk?`, a:rnd(L / n), na:'m' },
    { t:'Hoeveel cm is één stuk?', a:rnd(L / n * 100), na:'cm' }] };
} });
/* verzonnen land met steden: afstanden uit coördinaten, zodat ze kloppen met elkaar */
const STEDEN = ['Aalbeek', 'Bergdonk', 'Zeewijk', 'Hoogstede', 'Molendaal', 'Rivierhem', 'Kasteelvoorde'];
K({ id:'v_tabel', titel:'Afstandentabel', niv:2, maak(R){
  const st = R.kies(STEDEN, 5); const p = st.map(()=>[R.int(0, 200), R.int(0, 160)]);
  const d = (i, j) => Math.round(Math.hypot(p[i][0] - p[j][0], p[i][1] - p[j][1]) * 1.2) || 5;
  const rijen = st.map((s, i)=>[s, ...st.map((t, j)=>i === j ? '–' : String(d(i, j)))]);
  const paren = []; st.forEach((_, i)=>st.forEach((__, j)=>{ if(i < j) paren.push([i, j, d(i, j)]); })); paren.sort((a, b)=>b[2] - a[2]);
  const [vi, vj] = paren[0], [a, b, c] = R.kies([0, 1, 2, 3, 4], 3);
  return { fig:tab(['km', ...st.map(s=>s.slice(0, 5) + '.')], rijen, { l:true, cls:'afst' }) + '<p class="klein">Een verzonnen land. Afstanden in km.</p>', vragen:[
    { t:`Hoeveel km is het van ${st[a]} naar ${st[b]}?`, a:d(a, b), na:'km' },
    { t:'Welke twee steden liggen het verst van elkaar?', soort:'keuze', keuzes:R.shuffle([[vi, vj], ...paren.slice(3, 5).map(q=>[q[0], q[1]])].map(q=>st[q[0]] + ' en ' + st[q[1]])), a:0, _juist:st[vi] + ' en ' + st[vj] },
    { t:`Je rijdt van ${st[a]} naar ${st[b]}, dan naar ${st[c]} en terug naar ${st[a]}. Hoeveel km rijd je?`, a:d(a, b) + d(b, c) + d(c, a), na:'km', hint:[{ t:`${st[a]} → ${st[b]}:`, a:d(a, b), na:'km' }, { t:`${st[b]} → ${st[c]}:`, a:d(b, c), na:'km' }, { t:`${st[c]} → ${st[a]}:`, a:d(c, a), na:'km' }, { t:'Samen:', a:d(a, b) + d(b, c) + d(c, a), na:'km' }] }].map(v=>{ if(v._juist){ v.a = v.keuzes.indexOf(v._juist); delete v._juist; } return v; }) };
} });
K({ id:'v_brug', titel:'Past de vrachtwagen onder de brug?', niv:2, maak(R){
  const h = R.int(330, 395), b = R.int(32, 40) / 10 + R.pick([0, .05]) , past = h <= b * 100;
  return { fig:`<div class="naast"><div class="bord">${nf(b)} m</div></div>`, tekst:`<p>De vrachtwagen is <b>${h} cm</b> hoog. Bij een brug staat dit verkeersbord: voertuigen tot ${nf(b)} m hoog mogen onder de brug.</p>`, vragen:[
    { t:'De vrachtwagen is', a:h / 100, na:'m', toonA:nf(h / 100) + ' m' },
    { t:'Kan de vrachtwagen onder de brug rijden?', soort:'keuze', keuzes:['ja', 'nee'], a:past ? 0 : 1, uitleg:'Vergelijk in dezelfde eenheid: zet beide hoogtes in cm of in m.' }] };
} });
/* ---------- 1B MODULE 3: uitleg bij Ik begrijp het niet (per kaart) ---------- */
UITLEG({
  e_grootheid:'<p>Een <b>grootheid</b> is iets dat je kan meten: lengte, inhoud, massa, temperatuur, tijd, snelheid.</p><p>De <b>eenheid</b> is de maat: km of cm (lengte), cl (inhoud), kg (massa), °C (temperatuur), min (tijd), km/uur (snelheid).</p>',
  e_kies:'<p>Denk aan de referentiematen:</p><ul><li>mm: de dikte van een muntstuk</li><li>cm: de breedte van een nagel</li><li>m: de breedte van een deur (een deur is 2 m hoog)</li><li>km: wat je wandelt in een kwartier</li></ul>',
  e_korter:'<p>Van groot naar klein: <b>km – m – dm – cm – mm</b>.</p><ul><li>1 m = 10 dm = 100 cm = 1 000 mm</li><li>1 km = 1 000 m</li></ul><p>Een maat die meer naar links staat, is langer.</p>',
  s_ref:'<ul><li>bus ≈ 10 m · deur ≈ 2 m hoog · verdieping ≈ 3 m</li><li>van ooghoek tot ooghoek ≈ 1 dm · nagel ≈ 1 cm breed · muntstuk van 5 cent ≈ 1 mm dik</li><li>voetbalveld ≈ 100 m · een kwartier wandelen ≈ 1 km</li></ul>',
  s_figuur:'<ol><li>Zoek iets waarvan je de maat kent: een deur is ongeveer 2 m, een verdieping ongeveer 3 m.</li><li>Vergelijk: is de persoon half zo groot als de deur? Dan is hij ongeveer 1 m.</li><li>Tel bij een gebouw de verdiepingen en doe x 3 m.</li></ol>',
  m_aflezen:'<ol><li>Tel de hele centimeters (de grote streepjes met een getal).</li><li>Tel daarna de kleine streepjes: elk klein streepje is 1 mm.</li><li>5 cm en 7 mm schrijf je als 5,7 cm.</li></ol>',
  m_cmmm:'<p>1 cm = 10 mm. Dus 7 mm = 0,7 cm.</p><p>11 cm en 6 mm = 11,6 cm.</p>',
  m_meet:'<ol><li>Versleep de meetlat tot de <b>0</b> precies aan het begin van het lijnstuk staat (de meetlat klikt vast).</li><li>Kijk waar het lijnstuk stopt.</li><li>Lees de hele centimeters en de millimeters af: 8 cm en 3 mm = 8,3 cm.</li></ol>',
  m_teken:'<ol><li>Het lijnstuk begint bij 0.</li><li>Zoek op de meetlat de hele centimeters, en tel dan de millimeters erbij.</li><li>9 mm is net voor de 1 cm.</li></ol>',
  hl_basis:'<p>De trap: <span class="fbox">km</span> <span class="fbox">100 m</span> <span class="fbox">10 m</span> <span class="fbox">m</span> <span class="fbox">dm</span> <span class="fbox">cm</span> <span class="fbox">mm</span></p><ul><li>Elke trede naar <b>beneden</b>: x 10.</li><li>Elke trede naar <b>boven</b>: : 10.</li></ul><p>5 m = 500 cm: twee treden naar beneden, dus x 100.</p>',
  hl_komma:'<p>Gebruik de trap. Bij een kommagetal schuift de komma: één plaats per trede.</p><ul><li>Naar beneden: komma naar rechts. 4,3 km = 4 300 m.</li><li>Naar boven: komma naar links. 54,6 cm = 0,546 m.</li></ul><p>Of gebruik de tabel: het cijfer van de eenheden komt in de kolom van de maat.</p>',
  hl_zin:'<ol><li>Zoek de maat in de zin en de maat waarnaar je moet herleiden.</li><li>Tel de treden op de trap.</li><li>x 10 per trede naar beneden, : 10 per trede naar boven.</li></ol>',
  hl_fout:'<p>Denk aan de echte grootte. Een konijn is ongeveer zo lang als je onderarm: ongeveer 40 cm, niet 3 800 cm.</p><p>Zet de komma zo dat het getal past bij wat je kent.</p>',
  v_som:'<ol><li>Lees wat er samen gelopen of gefietst wordt.</li><li>"keer" = vermenigvuldigen. "samen" = optellen.</li><li>Schrijf de eenheid achter je antwoord.</li></ol>',
  v_verschil:'<ol><li>Zet beide lengtes eerst in <b>dezelfde</b> eenheid: 1,72 m = 172 cm.</li><li>Hoeveel langer of groter? Trek af: grootste – kleinste.</li></ol>',
  v_touw:'<ol><li>Zet alles in meter: 65 cm = 0,65 m.</li><li>Tel alle stukken samen (twee stukken = 2 x).</li><li>Wat blijft over = de rol – wat je knipte.</li><li>Verdelen in gelijke stukken = delen.</li></ol>',
  v_tabel:'<p>Zoek de rij van de eerste stad en de kolom van de tweede stad. Waar ze kruisen, staat de afstand.</p><p>Een rit heen en terug: tel alle stukjes samen.</p>',
  v_brug:'<ol><li>Zet beide hoogtes in dezelfde eenheid: 385 cm = 3,85 m.</li><li>Is de vrachtwagen hoger dan op het bord staat? Dan kan hij er niet onder.</li></ol>',
  pz_som:'<p>Achteraan elke rij en onderaan elke kolom staat de <b>som</b>.</p><ol><li>Zoek een rij of kolom met maar <b>één</b> leeg vak.</li><li>Het lege vak = de som – de getallen die er al staan.</li></ol>',
  pz_sud4:'<p>In elke rij, elke kolom en elk vetgedrukt vierkant staan de cijfers 1 tot 4 juist één keer.</p><ol><li>Zoek een leeg vak. Welke cijfers staan al in die rij, kolom en dat vierkant?</li><li>Blijft er maar één cijfer over? Vul het in.</li></ol>'
});
/* ---------- 1B MODULE 3: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'eenheid', nav:'Grootheden en eenheden', title:'Grootheden en eenheden', ic:'lengte', tip:'Een <b>grootheid</b> kan je meten (lengte, inhoud, tijd …). De <b>eenheid</b> schrijf je achter het getal: 5 m.', kaarten:['e_grootheid', 'e_kies', 'e_korter'] },
  { id:'schat', nav:'Referentiematen en schatten', title:'Referentiematen en schatten', ic:'schat', tip:'Een deur is ongeveer <b>2 m</b> hoog, een verdieping ongeveer <b>3 m</b>, een bus ongeveer <b>10 m</b> lang.', kaarten:['s_ref', 's_figuur'] },
  { id:'meten', nav:'Meten', title:'Meten met een meetlat', ic:'meet', tip:'Leg de <b>0</b> van de meetlat aan het begin. Eén klein streepje is <b>1 mm</b>. Je kan de meetlat verslepen met je vinger.', kaarten:['m_aflezen', 'm_cmmm', 'm_meet', 'm_teken'] },
  { id:'herleiden', nav:'Herleiden', title:'Lengtematen herleiden', ic:'trap', tip:'Gebruik de <b>trap</b>: elke trede naar beneden x 10, elke trede naar boven : 10. Lukt het niet? Klik op 💡 Hint.', kaarten:['hl_basis', 'hl_komma', 'hl_zin', 'hl_fout'] },
  { id:'vraag', nav:'Vraagstukken', title:'Vraagstukken over lengte', ic:'vraag', tip:'Zet eerst alles in <b>dezelfde eenheid</b>. Schrijf de eenheid achter je antwoord.', kaarten:['v_som', 'v_verschil', 'v_touw', 'v_tabel', 'v_brug'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_som', 'pz_sud4'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets lengte', ic:'toets', soort:'toets', sepBefore:true, tip:'Zoals de grote toets: lengtematen kiezen, meten, tekenen, herleiden en vraagstukken.' }
];
const TOETS = { titel:'Proeftoets lengte', kaarten:['e_kies', 'm_meet', 'm_teken', 'hl_zin', 'hl_komma', 'hl_fout', 'v_verschil', 'v_touw', 'v_tabel', 'v_brug'],
  kan:{ e_kies:'lengtematen schatten', m_meet:'een lijnstuk nauwkeurig meten', m_teken:'een lijnstuk nauwkeurig tekenen', hl_zin:'lengtematen herleiden', hl_komma:'lengtematen herleiden', hl_fout:'lengtematen schatten',
    v_verschil:'vraagstukken oplossen over lengte', v_touw:'vraagstukken oplossen over lengte', v_tabel:'vraagstukken oplossen over lengte', v_brug:'vraagstukken oplossen over lengte' } };
const QUIZ = [
  R=>{ const x = R.int(2, 9); return { t:`${x} km = … m`, a:x * 1000, na:'m' }; },
  R=>{ const x = R.int(2, 9); return { t:`${x} m = … cm`, a:x * 100, na:'cm' }; },
  R=>{ const x = R.int(2, 9) * 10; return { t:`${x} mm = … cm`, a:x / 10, na:'cm' }; },
  R=>{ const x = R.int(11, 99) / 10; return { t:`${nf(x)} cm = … mm`, a:rnd(x * 10), na:'mm' }; },
  R=>{ const x = R.int(110, 990); return { t:`${x} cm = … m`, a:x / 100, na:'m' }; },
  R=>{ const x = R.int(1, 9) * 100; return { t:`${x} m = … km`, a:x / 1000, na:'km' }; },
  R=>{ const x = R.int(2, 9); return { t:`${x} dm = … cm`, a:x * 10, na:'cm' }; },
  R=>{ const z = R.pick([['Een deur is ongeveer … m hoog.', 2], ['Een bus is ongeveer … m lang.', 10], ['Een verdieping is ongeveer … m hoog.', 3]]); return { t:z[0], a:z[1], na:'m' }; },
  R=>{ const a = R.int(150, 190), b = R.int(120, a - 5); return { t:`${nf(a / 100)} m – ${b} cm = … cm`, a:a - b, na:'cm' }; },
  R=>{ const x = R.int(2, 6), n = R.int(2, 4); return { t:`${n} stukken van ${x} m = … m`, a:x * n, na:'m' }; }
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
