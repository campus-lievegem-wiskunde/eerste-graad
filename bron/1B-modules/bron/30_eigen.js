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
