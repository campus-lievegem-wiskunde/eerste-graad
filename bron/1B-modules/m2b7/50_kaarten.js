/* ============================================================
   2B MODULE 7 · DRIEHOEK (Max wiskunde 2B, module 7)
   Gebaseerd op het werkboek, taak 7.1 en toets 7.1. Gelijkaardig, nooit identiek.
   Tekenen: hoekpunten aantikken op een rooster van 1 cm (zoals de vierhoeken in module 5).
   Basis en hoogte: de leerling tikt de basis (blauw) en de hoogte (rood) aan, zoals in de toets.
   ============================================================ */
const KL = 'var(--accent-dark)', VUL = 'var(--tq-soft, #dff5f6)';
const midden = pts => [som(pts.map(p=>p[0])) / pts.length, som(pts.map(p=>p[1])) / pts.length];
const cm = x => nf(x) + ' cm';

/* ---------- rooster van 1 cm om aan te tikken (uit 2B module 5, voor 3 punten) ---------- */
const RC = 26, RNX = 16, RNY = 10, RMG = 12;
const vk = (a, b) => [b[0] - a[0], b[1] - a[1]];
const kr = (a, b) => a[0] * b[1] - a[1] * b[0], dt = (a, b) => a[0] * b[0] + a[1] * b[1], l2 = a => dt(a, a);
function roosterSvg(vast, keuze, o = {}){
  const W = RMG * 2 + RNX * RC, H = RMG * 2 + RNY * RC, X = x=>RMG + x * RC, Y = y=>RMG + y * RC;
  let s = `<rect x="${RMG}" y="${RMG}" width="${RNX * RC}" height="${RNY * RC}" fill="var(--card)"/>`;
  for(let i = 0; i <= RNX; i++) s += lijn(X(i), Y(0), X(i), Y(RNY), { k:'var(--border)', w:1 });
  for(let j = 0; j <= RNY; j++) s += lijn(X(0), Y(j), X(RNX), Y(j), { k:'var(--border)', w:1 });
  if(vast.vlak) s += veelhoek(vast.vlak.map(([x, y])=>[X(x), Y(y)]), { f:VUL, k:KL, w:2.4 });
  (vast.lijnen || []).forEach(([a, b, k, d])=>{ s += lijn(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), { k:k || 'var(--ink)', w:2.6, d }); });
  if(keuze.length >= 2){ const pts = keuze.map(([x, y])=>[X(x), Y(y)]); s += keuze.length === (o.n || 3) ? veelhoek(pts, { f:'rgba(252,175,23,.18)', k:'var(--orange)', w:2.6 }) : `<polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--orange)" stroke-width="2.6"/>`; }
  (vast.punten || []).forEach(([x, y, n, dx = 0, dy = -12])=>{ s += cirkel(X(x), Y(y), 3.5, { f:'var(--ink)', k:'var(--ink)' }) + (n ? tekst(X(x) + dx, Y(y) + dy, n, { s:14 }) : ''); });
  keuze.forEach(([x, y])=>{ s += cirkel(X(x), Y(y), 5, { f:'var(--orange)', k:'#8a5a00', w:1.2 }); });
  return svg(W, H, s + (o.extra || ''), { label:'rooster met hokjes van 1 cm', cls:'tekenrooster', b:W });
}
/* eigen vraag: n hoekpunten aantikken. o = { n, vast, test(punten), voorbeeld, tekst } */
function roosterTekenen(o){
  const n = o.n || 3;
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:o.voorbeeld, toonA:o.tekst,
    eigen:{ tekst:o.tekst,
      maak(box, val, zet){
        let pts = Array.isArray(val) ? val.map(p=>p.slice()) : [];
        const wrap = el('div', 'e-rand klikfig teken-fig'), info = el('div', 'gk-tot');
        function teken(){ wrap.innerHTML = roosterSvg(o.vast || {}, pts, { n });
          info.innerHTML = pts.length < n ? `Tik nog <b>${n - pts.length}</b> ${n - pts.length === 1 ? 'hoekpunt' : 'hoekpunten'} aan. Tik nog eens op een punt om het weg te halen.` : 'Klaar? Tik op <b>Controleer</b>.'; }
        wrap.addEventListener('click', e=>{
          if(box.dataset.dicht) return; const s = wrap.querySelector('svg'); const q = s.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; const p = q.matrixTransform(s.getScreenCTM().inverse());
          const x = Math.round((p.x - RMG) / RC), y = Math.round((p.y - RMG) / RC); if(x < 0 || y < 0 || x > RNX || y > RNY) return;
          if(Math.hypot(p.x - (RMG + x * RC), p.y - (RMG + y * RC)) > 13) return;
          const i = pts.findIndex(q=>q[0] === x && q[1] === y);
          if(i >= 0) pts.splice(i, 1); else if(pts.length < n) pts.push([x, y]); else return;
          zet(pts.map(p=>p.slice())); box.classList.remove('e-ok', 'e-bad'); teken();
        });
        teken(); box.append(wrap, info, knop('linkbtn', 'Wis alles', ()=>{ if(box.dataset.dicht) return; pts = []; zet([]); box.classList.remove('e-ok', 'e-bad'); teken(); }));
      },
      check(val){ return Array.isArray(val) && val.length === n && !!o.test(val); } },
    uitleg:o.uitleg || 'Tel de hokjes nog eens: elk hokje is 1 cm. Kijk of de zijden en de hoeken kloppen.' };
}
/* eigenschappen van een driehoek met hoekpunten op het rooster */
function driehoekInfo(P){
  const L = [0, 1, 2].map(i=>l2(vk(P[i], P[(i + 1) % 3])));
  const opp = Math.abs(kr(vk(P[0], P[1]), vk(P[0], P[2]))) / 2;
  const hoek = [0, 1, 2].map(i=>dt(vk(P[i], P[(i + 1) % 3]), vk(P[i], P[(i + 2) % 3])));   /* > 0 scherp, 0 recht, < 0 stomp */
  const gelijk = (L[0] === L[1]) + (L[1] === L[2]) + (L[0] === L[2]);
  return { L, opp, geldig:opp > 0, recht:hoek.some(h=>h === 0), stomp:hoek.some(h=>h < 0), scherp:hoek.every(h=>h > 0), gelijkbenig:gelijk >= 1, ongelijkbenig:gelijk === 0 };
}
const ZIJ = ['gelijkzijdig', 'gelijkbenig', 'ongelijkbenig'], HOEK = ['scherphoekig', 'rechthoekig', 'stomphoekig'];

/* ---------- een driehoek tekenen (pixels) met namen, zijden of hoeken bij ---------- */
function driehoekFig(P, o = {}){
  const W = o.W || 230, H = o.H || 170;
  let s = veelhoek(P, { f:o.vul || VUL, k:KL, w:2.4 });
  const N = o.namen || ['A', 'B', 'C'], m = midden(P);
  P.forEach((p, i)=>{ const d = [p[0] - m[0], p[1] - m[1]], l = Math.hypot(...d) || 1; s += tekst(p[0] + d[0] / l * 14, p[1] + d[1] / l * 14, N[i], { s:14 }); });
  if(o.zijden) [0, 1, 2].forEach(i=>{ const a = P[i], b = P[(i + 1) % 3], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = [mx - m[0], my - m[1]], l = Math.hypot(...d) || 1; s += tekst(mx + d[0] / l * 16, my + d[1] / l * 16, o.zijden[i], { s:12.5, f:'var(--accent-dark)' }); });
  if(o.hoeken) [0, 1, 2].forEach(i=>{ const p = P[i], d = [m[0] - p[0], m[1] - p[1]], l = Math.hypot(...d) || 1; s += tekst(p[0] + d[0] / l * 26, p[1] + d[1] / l * 26, o.hoeken[i], { s:12, f:'#7a221b' }); });
  if(o.recht != null){ const i = o.recht; s += rhoekL(P[i], P[(i + 1) % 3], P[(i + 2) % 3], { s:9, g:3 }); }
  if(o.streepjes){ const L = [0, 1, 2].map(i=>Math.sqrt(l2(vk(P[i], P[(i + 1) % 3]))));
    [0, 1, 2].forEach(i=>{ if(![0, 1, 2].some(j=>j !== i && Math.abs(L[j] - L[i]) < 1)) return; const a = P[i], b = P[(i + 1) % 3], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, d = [b[0] - a[0], b[1] - a[1]], l = Math.hypot(...d), n = [-d[1] / l * 6, d[0] / l * 6];
      s += lijn(mx - n[0], my - n[1], mx + n[0], my + n[1], { k:'#e2574c', w:2.2 }); }); }
  return svg(W, H, s, { label:o.label || 'driehoek', b:o.b || W });
}
/* een willekeurige driehoek van een soort (zijden en hoeken), in pixels, basis onderaan */
function maakDriehoek(R, z, h){
  for(let p = 0; p < 400; p++){
    const b = R.int(90, 170), x0 = 30, y0 = 140; let B;
    if(z === 0){ const bb = Math.min(b, 140); B = [x0 + bb / 2, y0 - bb * Math.sqrt(3) / 2]; if(h !== 0) continue; return [[x0, y0], B, [x0 + bb, y0]]; }
    else if(z === 1){ const hh = R.int(40, 120); if(h === 1){ const k = R.int(60, 110); return [[x0, y0], [x0, y0 - k], [x0 + k, y0]]; } B = [x0 + b / 2, y0 - (h === 2 ? R.int(32, 44) : hh)]; }
    else { if(h === 1){ const a = R.int(60, 110), c = R.int(70, 150); if(Math.abs(a - c) < 15) continue; return [[x0, y0], [x0, y0 - a], [x0 + c, y0]]; }
      B = h === 2 ? [x0 + b + R.int(25, 55), y0 - R.int(40, 80)] : [x0 + R.int(Math.round(b * .2), Math.round(b * .4)), y0 - R.int(60, 110)]; }
    const P = [[x0, y0], B, [x0 + b, y0]];
    const hk = [0, 1, 2].map(i=>dt(vk(P[i], P[(i + 1) % 3]), vk(P[i], P[(i + 2) % 3])));
    const L = [0, 1, 2].map(i=>Math.sqrt(l2(vk(P[i], P[(i + 1) % 3]))));
    const soortH = hk.some(x=>Math.abs(x) < 1e-6) ? 1 : hk.some(x=>x < 0) ? 2 : 0;
    const gel = (Math.abs(L[0] - L[1]) < 1) + (Math.abs(L[1] - L[2]) < 1) + (Math.abs(L[0] - L[2]) < 1);
    const soortZ = gel === 3 ? 0 : gel >= 1 ? 1 : 2;
    const verschil = Math.min(Math.abs(L[0] - L[1]), Math.abs(L[1] - L[2]), Math.abs(L[0] - L[2]));
    if(soortZ === z && soortH === h && (z !== 2 || verschil > 12) && hk.every(x=>Math.abs(x) < 1e-6 || Math.abs(x) > 600)) return P;
  }
  return [[30, 140], [100, 40], [170, 140]];
}

/* de echte soort van een getekende driehoek (pixels): [zijden, hoeken] */
function soortVan(P){
  const L = [0, 1, 2].map(i=>Math.sqrt(l2(vk(P[i], P[(i + 1) % 3])))), hk = [0, 1, 2].map(i=>{ const u = vk(P[i], P[(i + 1) % 3]), w = vk(P[i], P[(i + 2) % 3]); return dt(u, w) / Math.sqrt(l2(u) * l2(w)); });
  const gel = (Math.abs(L[0] - L[1]) < 1) + (Math.abs(L[1] - L[2]) < 1) + (Math.abs(L[0] - L[2]) < 1);
  return [gel === 3 ? 0 : gel >= 1 ? 1 : 2, hk.some(c=>Math.abs(c) < 1e-6) ? 1 : hk.some(c=>c < 0) ? 2 : 0];
}

/* ---------- 1 · Zijden, hoeken, basis en hoogte ---------- */
K({ id:'z_namen', titel:'Zijden en hoekpunten', niv:1, maak(R){
  const N = R.pick([['A', 'B', 'C'], ['D', 'E', 'F'], ['K', 'L', 'M'], ['P', 'Q', 'R']]), P = maakDriehoek(R, 2, 0);
  const i = R.int(0, 2), tegen = `[${[N[(i + 1) % 3], N[(i + 2) % 3]].sort().join('')}]`;
  const zijden = [0, 1, 2].map(j=>`[${[N[j], N[(j + 1) % 3]].sort().join('')}]`);
  const j = (i + 1) % 3, k = (i + 2) % 3;   /* een andere zijde dan de vorige vraag */
  return { fig:driehoekFig(P, { namen:N }), vragen:[
    { t:`Welke zijde ligt tegenover hoekpunt ${N[i]}?`, soort:'keuze', keuzes:zijden, a:zijden.indexOf(tegen) },
    { t:`Welk hoekpunt ligt tegenover de zijde ${zijden[j]}?`, soort:'keuze', keuzes:N.slice(), a:(j + 2) % 3 }] };
} });
/* eigen vraag: tik eerst de basis aan (wordt blauw), dan de hoogte (wordt rood) */
function basisHoogte(P, kand, juistH, o = {}){
  return { soort:'eigen', blok:true, t:o.t || '', voorbeeld:{ b:1, h:juistH }, toonA:'basis [AC] blauw, hoogte rood',
    eigen:{ tekst:'basis [AC] blauw en de juiste hoogte rood',
      maak(box, val, zet){
        let v = Object.assign({}, val || {}); const wrap = el('div', 'e-rand klikfig bh');
        const zij = [[0, 1], [1, 2], [2, 0]];   /* [AB], [BC], [CA] */
        function teken(){
          let s = veelhoek(P, { f:VUL, k:'none' });
          if(o.verleng) s += lijn(o.verleng[0][0], o.verleng[0][1], o.verleng[1][0], o.verleng[1][1], { k:'var(--ink-soft)', w:1.6, d:'5 4' });
          kand.forEach((l, i)=>{ const k = v.h === i ? '#e2574c' : 'var(--ink-soft)'; s += lijn(l[0][0], l[0][1], l[1][0], l[1][1], { k, w:v.h === i ? 4 : 2, d:v.h === i ? '' : '4 4' }); });
          zij.forEach(([a, b], i)=>{ const k = v.b === (i + 2) % 3 ? '#2f6fd1' : 'var(--ink)'; s += lijn(P[a][0], P[a][1], P[b][0], P[b][1], { k, w:v.b === (i + 2) % 3 ? 5 : 2.4 }); });
          ['A', 'B', 'C'].forEach((n, i)=>{ const m = midden(P), d = [P[i][0] - m[0], P[i][1] - m[1]], l = Math.hypot(...d) || 1; s += tekst(P[i][0] + d[0] / l * 14, P[i][1] + d[1] / l * 14, n, { s:14 }); });
          zij.forEach(([a, b], i)=>{ s += `<line x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}" stroke="transparent" stroke-width="18" data-z="${(i + 2) % 3}" class="ak-zone"/>`; });
          kand.forEach((l, i)=>{ s += `<line x1="${l[0][0]}" y1="${l[0][1]}" x2="${l[1][0]}" y2="${l[1][1]}" stroke="transparent" stroke-width="16" data-h="${i}" class="ak-zone"/>`; });
          wrap.innerHTML = svg(o.W || 260, o.H || 180, s, { label:'driehoek: basis en hoogte aantikken', b:o.W || 260 });
        }
        /* bij een tik op een mogelijke hoogte telt de lijn die het dichtst bij de vinger ligt, niet de bovenste tikzone */
        const afstand = (q, l) => { const [a, c] = l, dx = c[0] - a[0], dy = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dy); };
        wrap.addEventListener('click', e=>{ if(box.dataset.dicht) return; const z = e.target.closest('[data-z],[data-h]'); if(!z) return;
          if(z.dataset.z != null) v.b = +z.dataset.z;
          else { let h = +z.dataset.h; const sv = wrap.querySelector('svg');
            if(e.isTrusted && sv && sv.getScreenCTM && sv.createSVGPoint){ const pt = sv.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const ctm = sv.getScreenCTM();
              if(ctm){ const q = pt.matrixTransform(ctm.inverse()); let best = 1e9; kand.forEach((l, i)=>{ const d = afstand([q.x, q.y], l); if(d < best){ best = d; h = i; } }); } }
            v.h = h; }
          zet(Object.assign({}, v)); box.classList.remove('e-ok', 'e-bad'); teken(); });
        teken(); box.append(wrap, el('div', 'gk-tot', 'Tik op de <b>basis</b> (wordt blauw) en daarna op de <b>hoogte</b> (wordt rood). De stippellijnen zijn mogelijke hoogtes.'));
      },
      check:val=>!!val && val.b === 1 && val.h === juistH },
    uitleg:'De basis is [AC]. De hoogte vertrekt in B en staat <b>loodrecht</b> op de basis (of op het verlengde ervan).' };
}
function bhOpgave(R, stomp){
  /* de voetpunten van de drie mogelijke hoogtes liggen altijd minstens 30 px uit elkaar, zodat de lijnen niet over elkaar vallen
     (melding Tom, 2 december 2026: de juiste hoogte en de lijn naar het midden van de basis lagen soms bijna op elkaar) */
  const x0 = 40, y0 = 140, b = R.int(110, 160), m = x0 + b / 2, MIN = 30;
  let bx;
  if(stomp) bx = x0 + b + R.int(25, 50);
  else { const links = R.int(Math.round(b * .2), Math.round(b / 2 - MIN)), rechts = R.int(Math.round(b / 2 + MIN), Math.round(b * .8)); bx = x0 + (R.int(0, 1) ? links : rechts); }
  const by = y0 - R.int(70, 110);
  const P = [[x0, y0], [bx, by], [x0 + b, y0]];
  const juist = [[bx, by], [bx, y0]];
  const mid = [[bx, by], [m, y0]];
  /* scheve lijn: een voetpunt op de basis, ver genoeg van de juiste voet en van het midden */
  const vrij = []; for(let x = x0 + 10; x <= x0 + b - 10; x += 2) if(Math.abs(x - bx) >= MIN && Math.abs(x - m) >= MIN) vrij.push(x);
  const scheef = [[bx, by], [stomp ? x0 + b - 10 : R.pick(vrij), y0]];
  const kand = R.shuffle([juist, mid, scheef]);
  const verleng = stomp ? [[x0 + b, y0], [bx + 14, y0]] : null;
  return { P, kand, juistH:kand.indexOf(juist), verleng, W:stomp ? bx + 40 : 260 };
}
K({ id:'z_hoogte', titel:'Basis en hoogte', niv:1, maak(R){
  const a = bhOpgave(R, false), b = bhOpgave(R, true);
  return { tekst:'<p>Als basis nemen we de zijde <b>[AC]</b>. Kleur de basis <b>blauw</b> en de hoogte <b>rood</b>: tik ze aan.</p>', q2:true, vragen:[
    basisHoogte(a.P, a.kand, a.juistH, { W:a.W }), basisHoogte(b.P, b.kand, b.juistH, { W:b.W, verleng:b.verleng })] };
} });
K({ id:'z_meet', titel:'Basis en hoogte op het rooster', niv:2, maak(R){
  const b = R.int(4, 9), h = R.int(2, 7), x = R.int(-1, b + 1), A = [2, 9], C = [2 + b, 9], B = [2 + x, 9 - h];
  const vast = { vlak:[A, B, C], punten:[[...A, 'A', -10, 10], [...B, 'B', 0, -12], [...C, 'C', 10, 10]], lijnen:[[B, [B[0], 9], '#e2574c', '4 3']].concat(x < 0 || x > b ? [[x < 0 ? A : C, [B[0], 9], 'var(--ink-soft)', '3 3']] : []) };
  return { fig:roosterSvg(vast, [], { n:3 }), tekst:'<p>Elk hokje is 1 cm. De rode stippellijn is de hoogte.</p>', vragen:[
    { t:'basis [AC] =', a:b, na:'cm' }, { t:'hoogte =', a:h, na:'cm' }] };
} });

/* ---------- 2 · Soorten driehoeken ---------- */
K({ id:'s_zijden', titel:'Soorten volgens de zijden', niv:1, maak(R){
  const soorten = R.shuffle([0, 1, 2]);
  const d = soorten.map(z=>{ const h = z === 0 ? 0 : R.pick([0, 2]); const P = maakDriehoek(R, z, h); const L = [0, 1, 2].map(i=>Math.round(Math.sqrt(l2(vk(P[i], P[(i + 1) % 3]))) / 4)); if(z === 0){ L[1] = L[0]; L[2] = L[0]; } if(z === 1){ L[1] = L[0]; if(L[2] === L[0]) L[2] += 3; } return { z, P, L }; });
  return { fig:`<div class="naast">${d.map((o, i)=>`<div class="naast-i">${driehoekFig(o.P, { zijden:o.L.map(x=>x + ' mm'), W:270, b:210, H:160, namen:[['A', 'B', 'C'], ['D', 'E', 'F'], ['G', 'H', 'I']][i] })}<div class="fig-lbl">driehoek ${i + 1}</div></div>`).join('')}</div>`, boven:true, q3:true,
    vragen:d.map((o, i)=>({ t:`driehoek ${i + 1}:`, soort:'keuze', keuzes:ZIJ, a:o.z })) };
} });
K({ id:'s_hoeken', titel:'Soorten volgens de hoeken', niv:1, maak(R){
  const soorten = R.shuffle([0, 1, 2]);
  const d = soorten.map(h0=>{ const z = h0 === 1 ? R.pick([1, 2]) : 2; const P = maakDriehoek(R, z, h0), h = soortVan(P)[1];
    const hk = [0, 1, 2].map(i=>{ const u = vk(P[i], P[(i + 1) % 3]), w = vk(P[i], P[(i + 2) % 3]); return Math.round(Math.acos(dt(u, w) / Math.sqrt(l2(u) * l2(w))) * 180 / Math.PI); });
    const s = som(hk); hk[hk.indexOf(Math.max(...hk))] += 180 - s; return { h, P, hk }; });
  return { fig:`<div class="naast">${d.map((o, i)=>`<div class="naast-i">${driehoekFig(o.P, { hoeken:o.hk.map(x=>x + '°'), recht:o.h === 1 ? o.hk.indexOf(90) : null, W:270, b:210, H:160 })}<div class="fig-lbl">driehoek ${i + 1}</div></div>`).join('')}</div>`, boven:true, q3:true,
    vragen:d.map((o, i)=>({ t:`driehoek ${i + 1}:`, soort:'keuze', keuzes:HOEK, a:o.h, uitleg:'Scherp: kleiner dan 90°. Recht: 90°. Stomp: groter dan 90°.' })) };
} });
K({ id:'s_beide', titel:'Twee namen voor elke driehoek', niv:2, maak(R){
  const combi = R.kies([[1, 0], [1, 1], [2, 1], [2, 2], [0, 0], [2, 0], [1, 2]], 3);
  const d = combi.map(([z, h])=>{ const P = maakDriehoek(R, z, h), [zz, hh] = soortVan(P); return { z:zz, h:hh, P }; });
  return { fig:`<div class="naast">${d.map((o, i)=>`<div class="naast-i">${driehoekFig(o.P, { recht:o.h === 1 ? [0, 1, 2].find(k=>dt(vk(o.P[k], o.P[(k + 1) % 3]), vk(o.P[k], o.P[(k + 2) % 3])) === 0) : null, streepjes:true, W:270, b:210, H:160, vul:'#fff4dc' })}<div class="fig-lbl">driehoek ${i + 1}</div></div>`).join('')}</div>`, boven:true, q3:true,
    tekst:'<p>Kijk naar de zijden én naar de hoeken. Kies telkens <b>twee</b> namen. Gelijke zijden hebben een rood streepje, een rechte hoek een losse L.</p>',
    vragen:d.map((o, i)=>({ t:`driehoek ${i + 1}:`, soort:'multi', keuzes:ZIJ.concat(HOEK), a:[o.z, 3 + o.h] })) };
} });

const WAARZIN = [['Een rechthoekige driehoek kan gelijkbenig zijn.', 0], ['Een driehoek kan twee rechte hoeken hebben.', 1], ['Een gelijkzijdige driehoek is ook scherphoekig.', 0], ['Een stomphoekige driehoek heeft twee stompe hoeken.', 1],
  ['Een gelijkzijdige driehoek kan rechthoekig zijn.', 1], ['Een ongelijkbenige driehoek heeft drie verschillende zijden.', 0], ['Een gelijkbenige driehoek kan stomphoekig zijn.', 0], ['In elke driehoek zijn minstens twee hoeken scherp.', 0]];
K({ id:'s_waar', titel:'Waar of niet waar?', niv:2, maak(R){
  const z = R.kies(WAARZIN, 4);
  return { tekst:'<p>Denk na of maak een schets op een kladblad.</p>', q2:true, vragen:z.map(([t, a])=>({ t, soort:'keuze', keuzes:['waar', 'niet waar'], a })) };
} });

/* ---------- 3 · Omtrek ---------- */
K({ id:'o_tabel', titel:'Bereken de omtrek', niv:1, maak(R){
  const r = [[R.int(3, 9), R.int(2, 9) + .5, R.int(3, 9), 'cm'], [R.int(3, 9), R.int(3, 9), R.int(3, 9), 'm'], [R.int(30, 90), R.int(30, 90), R.int(30, 90), 'mm']];
  return { tekst:'<p>De omtrek van een driehoek = zijde 1 + zijde 2 + zijde 3.</p>', vragen:r.map(([a, b, c, e])=>({ t:`${nf(a)} ${e} + ${nf(b)} ${e} + ${nf(c)} ${e} =`, a:rnd(a + b + c), na:e })) };
} });
K({ id:'o_eenheid', titel:'Omtrek met verschillende eenheden', niv:2, maak(R){
  const a = R.int(6, 12), b = R.int(5, 11), c = R.int(45, 95) * 10;
  const p = R.int(3, 9), q = R.int(30, 90), s = R.int(4, 9) * 10;
  return { vragen:[
    { t:`Je spant een draad rond een driehoekig terrein met zijden ${a} m, ${b} m en ${c} cm. Hoeveel m draad heb je nodig?`, a:rnd(a + b + c / 100), na:'m', hint:[{ t:`${c} cm =`, a:c / 100, na:'m' }, { t:'Tel de drie zijden op.', a:rnd(a + b + c / 100), na:'m' }] },
    { t:`De zijden van een driehoek zijn ${p} cm, ${q} mm en ${s} mm. Wat is de omtrek in mm?`, a:p * 10 + q + s, na:'mm', hint:[{ t:`${p} cm =`, a:p * 10, na:'mm' }] }] };
} });

K({ id:'o_vraag', titel:'Hoeveel lint, draad of stenen?', niv:2, maak(R){
  const w = R.naam(), a = R.int(8, 14), b = R.int(5, 9), c = R.int(6, 11), z = R.int(3, 7) * 10, d = R.int(4, 9), e = R.int(5, 9), f = R.int(40, 90) * 10;
  return { vragen:[
    { t:`${w} spant een lint rond een driehoekig stuk grond met zijden ${a} m, ${b} m en ${c} m. Hoe lang is het lint?`, a:a + b + c, na:'m' },
    { t:`Een gelijkzijdige driehoekige vlag heeft zijden van ${z} cm. Hoeveel cm boord naai je rond de vlag?`, a:3 * z, na:'cm' },
    { t:`Een bloemenperk is een driehoek met zijden ${d} m, ${e} m en ${f} cm. Hoeveel m stenen leg je eromheen?`, a:rnd(d + e + f / 100), na:'m', hint:[{ t:`${f} cm =`, a:f / 100, na:'m' }] }] };
} });

/* ---------- 4 · Oppervlakte ---------- */
K({ id:'p_formule', titel:'Bereken de oppervlakte', niv:1, maak(R){
  const r = [[R.int(4, 12), R.int(2, 9), 'cm'], [R.int(5, 20), R.int(4, 12), 'm'], [R.int(3, 9) + .5, R.int(2, 8), 'cm']];
  return { tekst:'<p>Oppervlakte driehoek = <b>basis x hoogte : 2</b></p>', vragen:r.map(([b, h, e])=>({ t:`basis ${nf(b)} ${e}, hoogte ${nf(h)} ${e}: oppervlakte =`, a:rnd(b * h / 2), na:e + '²', hint:[{ t:`${nf(b)} ${e} x ${nf(h)} ${e} =`, a:rnd(b * h), na:e + '²' }, { t:': 2 =', a:rnd(b * h / 2), na:e + '²' }] })) };
} });
K({ id:'p_rooster', titel:'Oppervlakte op het rooster', niv:2, maak(R){
  const b = R.int(4, 10), h = R.pick([2, 4, 6, 3, 5]), x = R.int(0, b), A = [2, 9], C = [2 + b, 9], B = [2 + x, 9 - h];
  const vast = { vlak:[A, B, C], punten:[[...A, 'A', -10, 10], [...B, 'B', 0, -12], [...C, 'C', 10, 10]] };
  return { fig:roosterSvg(vast, [], { n:3 }), tekst:'<p>Elk hokje is 1 cm.</p>', vragen:[
    { t:'basis [AC] =', a:b, na:'cm' }, { t:'hoogte =', a:h, na:'cm', uitleg:'De hoogte staat loodrecht op de basis: tel de hokjes recht naar boven tot B.' },
    { t:'oppervlakte =', a:b * h / 2, na:'cm²' }] };
} });
K({ id:'p_vraag', titel:'Vraagstukken over oppervlakte', niv:2, maak(R){
  const n = R.int(8, 15), v = R.pick([120, 140, 150, 160]), b = R.int(5, 12) * 10, h = R.int(2, 6) * 10 + 5, tb = R.int(8, 14), th = R.int(4, 9) * 2;
  return { vragen:[
    { t:`Eén vlaggetje van een slinger is ${v} cm². Er zijn ${n} vlaggetjes. Hoeveel cm² is dat samen?`, a:n * v, na:'cm²' },
    { t:'Hoeveel dm² is dat?', a:n * v / 100, na:'dm²', uitleg:'Bij vlaktematen: : 100 per trede naar boven.' },
    { t:`Een bouwgrond is een driehoek met basis ${b} m en hoogte ${h} m. Hoeveel m² is de bouwgrond?`, a:b * h / 2, na:'m²' },
    { t:`Een driehoekig stuk tuin heeft een basis van ${tb} m en een hoogte van ${th} m. Hoeveel m² is dat?`, a:tb * th / 2, na:'m²' }] };
} });

K({ id:'p_terug', titel:'Van oppervlakte naar hoogte', niv:2, maak(R){
  const v = rij(3, ()=>{ const b = R.int(4, 12), h = R.int(2, 10); return [b, h, b * h / 2]; });
  return { tekst:'<p>Oppervlakte = basis x hoogte : 2. Dus: basis x hoogte = oppervlakte x 2.</p>', vragen:v.map(([b, h, o])=>({ t:`oppervlakte ${nf(o)} cm², basis ${b} cm: hoogte =`, a:h, na:'cm', hint:[{ t:`${nf(o)} x 2 =`, a:o * 2 }, { t:`${o * 2} : ${b} =`, a:h, na:'cm' }] })) };
} });

/* ---------- 5 · Driehoeken tekenen ---------- */
const TSOORT = [
  ['een rechthoekige driehoek', i=>i.geldig && i.recht, [[0, 4], [0, 0], [5, 4]]],
  ['een stomphoekige driehoek', i=>i.geldig && i.stomp, [[0, 4], [7, 4], [9, 1]]],
  ['een scherphoekige driehoek', i=>i.geldig && i.scherp, [[0, 5], [6, 5], [3, 0]]],
  ['een gelijkbenige driehoek', i=>i.geldig && i.gelijkbenig, [[0, 5], [6, 5], [3, 1]]],
  ['een rechthoekige driehoek die gelijkbenig is (niet gelijkzijdig)', i=>i.geldig && i.recht && i.gelijkbenig, [[0, 4], [0, 0], [4, 4]]],
  ['een scherphoekige driehoek die ongelijkbenig is', i=>i.geldig && i.scherp && i.ongelijkbenig, [[0, 5], [7, 5], [2, 0]]],
  ['een stomphoekige driehoek die gelijkbenig is', i=>i.geldig && i.stomp && i.gelijkbenig, [[0, 4], [8, 4], [4, 2]]]
];
K({ id:'t_soort', titel:'Teken een driehoek', niv:1, maak(R){
  const [z, test, vb] = R.pick(TSOORT);
  return { tekst:`<p>Teken <b>${z}</b>. Tik de 3 hoekpunten aan op het rooster. Er zijn meerdere oplossingen.</p>`, vragen:[roosterTekenen({ test:P=>test(driehoekInfo(P)), voorbeeld:vb.map(([x, y])=>[x + 3, y + 3]), tekst:z })],
    hint:[{ t:'Een rechte hoek teken je langs de lijnen van het rooster. Een stompe hoek is groter dan een rechte hoek. Gelijkbenig: twee zijden even lang.' }] };
} });
K({ id:'t_maten', titel:'Teken op schaal', niv:2, maak(R){
  const a = R.int(3, 8), b = R.int(3, 8), dier = R.pick(['kippen', 'geiten', 'konijnen', 'schapen']);
  return { tekst:`<p>De ${dier} lopen op een stuk grond in de vorm van een <b>rechthoekige driehoek</b>. De zijden van de rechte hoek zijn <b>${a} m</b> en <b>${b} m</b>. Teken de driehoek kleiner: 1 m teken je als 1 cm (1 hokje).</p>`,
    vragen:[roosterTekenen({ test:P=>{ const i = driehoekInfo(P); if(!i.recht) return false; const s = i.L.slice().sort((x, y)=>x - y); return zelfdeSet2([s[0], s[1]], [a * a, b * b]) && s[2] === a * a + b * b; }, voorbeeld:[[3, 2], [3, 2 + a], [3 + b, 2 + a]], tekst:`een rechthoekige driehoek met zijden van ${a} cm en ${b} cm langs de rechte hoek` })],
    hint:[{ t:`Teken eerst een zijde van ${a} hokjes. Teken in het eindpunt recht (langs het rooster) een zijde van ${b} hokjes.` }] };
} });
const zelfdeSet2 = (a, b) => a.length === b.length && a.slice().sort((x, y)=>x - y).every((x, i)=>x === b.slice().sort((x, y)=>x - y)[i]);
/* passer: stap voor stap tonen (Toon mij hoe) en de passeropeningen vragen */
function passerStap(a, b, c, k){
  const sc = 26, x0 = 30, y0 = 150, A = [x0, y0], B = [x0 + a * sc, y0];
  const xC = (a * a + b * b - c * c) / (2 * a), yC = Math.sqrt(Math.max(0, b * b - xC * xC)), C = [x0 + xC * sc, y0 - yC * sc];
  let s = '';
  if(k >= 1) s += lijn(A[0], A[1], B[0], B[1], { w:2.6 }) + tekst((A[0] + B[0]) / 2, y0 + 14, cm(a), { s:12 });
  if(k >= 2){ const r = b * sc, an = Math.atan2(C[1] - A[1], C[0] - A[0]); s += pad(`M${A[0] + r * Math.cos(an - .35)} ${A[1] + r * Math.sin(an - .35)} A${r} ${r} 0 0 1 ${A[0] + r * Math.cos(an + .35)} ${A[1] + r * Math.sin(an + .35)}`, { k:'#2f6fd1', w:2 }); if(k === 2) s += lijn(A[0], A[1], C[0], C[1], { k:'#2f6fd1', w:1.4, d:'4 3' }) + tekst((A[0] + C[0]) / 2 - 16, (A[1] + C[1]) / 2, cm(b), { s:12, f:'#2f6fd1' }); }
  if(k >= 3){ const r = c * sc, an = Math.atan2(C[1] - B[1], C[0] - B[0]); s += pad(`M${B[0] + r * Math.cos(an - .35)} ${B[1] + r * Math.sin(an - .35)} A${r} ${r} 0 0 1 ${B[0] + r * Math.cos(an + .35)} ${B[1] + r * Math.sin(an + .35)}`, { k:'#e2574c', w:2 }); if(k === 3) s += lijn(B[0], B[1], C[0], C[1], { k:'#e2574c', w:1.4, d:'4 3' }) + tekst((B[0] + C[0]) / 2 + 18, (B[1] + C[1]) / 2, cm(c), { s:12, f:'#e2574c' }); }
  if(k >= 4) s += veelhoek([A, B, C], { f:'rgba(59,193,197,.15)', k:'var(--ink)', w:2.4 }) + cirkel(C[0], C[1], 3.5, { f:'var(--ink)' });
  s += cirkel(A[0], A[1], 3.5, { f:'var(--ink)' }) + cirkel(B[0], B[1], 3.5, { f:'var(--ink)' });
  return svg(x0 * 2 + a * sc + 20, 175, s, { label:'driehoek tekenen met een passer', b:320 });
}
K({ id:'t_passer', titel:'Tekenen met een passer', niv:2, maak(R){
  let a, b, c; do{ a = R.int(4, 8); b = R.int(3, 7); c = R.int(3, 7); } while(!(b + c > a + 1 && a + b > c && a + c > b));
  const st = [`<p><b>Stap 1</b>: teken een lijnstuk van ${cm(a)}.</p>`, `<p><b>Stap 2</b>: zet je passer open op ${cm(b)}. Zet de passerpunt op het linkse grenspunt en teken een boogje.</p>`, `<p><b>Stap 3</b>: zet je passer open op ${cm(c)}. Zet de passerpunt op het rechtse grenspunt en teken een boogje.</p>`, '<p><b>Stap 4</b>: verbind de grenspunten met het snijpunt van de boogjes.</p>'];
  return { tekst:`<p>Je tekent een driehoek met zijden van <b>${cm(a)}</b>, <b>${cm(b)}</b> en <b>${cm(c)}</b>. Klik op <b>▶ Toon mij hoe</b>.</p>`, toon:st.map((t, i)=>t + passerStap(a, b, c, i + 1)), vragen:[
    { t:'Hoe lang is het eerste lijnstuk dat je tekent?', a, na:'cm' }, { t:'Hoe ver zet je de passer open voor het eerste boogje?', a:b, na:'cm' }, { t:'Hoe ver zet je de passer open voor het tweede boogje?', a:c, na:'cm' }] };
} });

/* ---------- Puzzels (tellen niet mee) ---------- */
K({ id:'pz_raad', titel:'Raad slim en probeer', niv:2, maak(R){
  const x = R.int(3, 12), a = R.int(2, 9), y = R.int(2, 9);
  const dh = '<svg class="ic-b" viewBox="0 0 24 24" width="24" height="22"><polygon points="12,3 22,21 2,21" fill="#FCAF17" stroke="#8a5a00"/></svg>';
  return { tekst:'<p>De driehoek stelt telkens <b>hetzelfde getal</b> voor. Raad een getal, kijk wat je uitkomt en kies dan een beter getal.</p>' + `<div class="beeldr"><div>${dh} + ${dh} + ${a} = <b>${2 * x + a}</b></div><div>${dh} x ${y} = ${slot(1)}</div></div>`,
    vragen:[{ t:`${dh} =`, a:x }, { a:x * y, label:'uitkomst' }] };
} });
K({ id:'pz_hand', titel:'Handen schudden', niv:2, maak(R){
  const n = R.int(4, 8);
  return { tekst:`<p>${n} mensen ontmoeten elkaar. Iedereen geeft iedereen één keer een hand.</p><p class="klein">Maak een tekening: zet ${n} stippen en trek een lijn tussen elke twee stippen.</p>`, vragen:[{ t:'Hoeveel keer worden er handen geschud?', a:n * (n - 1) / 2 }], sol:`${n - 1} + ${n - 2} + … + 1 = ${n * (n - 1) / 2}` };
} });
