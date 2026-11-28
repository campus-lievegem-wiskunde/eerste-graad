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
