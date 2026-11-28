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
