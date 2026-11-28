/* ============================================================
   1B MODULE 5 · GRAFIEKEN (Max wiskunde 1B, module 5)
   Gebaseerd op het werkboek, taak 5.1 en toets 5.1.
   Gelijkaardig, nooit identiek: andere gegevens, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */
const WAAR = ['waar', 'niet waar'];
const centen = c => c >= 100 ? eur(c / 100) : c + ' cent';

/* ---------- 1 · Tabellen lezen ---------- */
K({ id:'t_lees', titel:'Prijzen in een tabel', niv:1, maak(R){
  const prod = R.kies(['komkommer', 'tomaten', 'sla', 'paprika', 'wortelen', 'uien'], 3), win = ['winkel A', 'winkel B', 'winkel C'];
  let p; do{ p = win.map(()=>prod.map(()=>R.int(14, 26) * 5)); } while(prod.some((_, j)=>new Set(p.map(r=>r[j])).size < 3) || p.some(r=>new Set(r).size < 3));
  const j = R.int(0, 2), k = (j + 1) % 3, i = R.int(0, 2);
  const kol = q => p.map(r=>r[q]), mn = q => kol(q).indexOf(Math.min(...kol(q))), mx = q => kol(q).indexOf(Math.max(...kol(q)));
  return { fig:tab(['', ...prod], win.map((w, a)=>[w, ...p[a].map(c=>eur(c / 100))]), { l:true }), vragen:[
    { t:`In welke winkel zijn ${prod[j]} het goedkoopst?`, soort:'keuze', keuzes:win, a:mn(j) },
    { t:`In welke winkel zijn ${prod[k]} het duurst?`, soort:'keuze', keuzes:win, a:mx(k) },
    { t:`Welke groente is het duurst in ${win[i]}?`, soort:'keuze', keuzes:prod, a:p[i].indexOf(Math.max(...p[i])) },
    { t:`Hoeveel prijsverschil is er voor ${prod[j]} tussen de duurste en de goedkoopste winkel?`, voor:'€', a:(Math.max(...kol(j)) - Math.min(...kol(j))) / 100, geld:true, uitleg:'prijsverschil = duurste – goedkoopste' }] };
} });
K({ id:'t_ijs', titel:'Een tabel met aantallen', niv:1, maak(R){
  const c = R.kies(['aardbei', 'chocolade', 'mango', 'vanille', 'yoghurt', 'citroen', 'pistache'], 5); let w; do{ w = c.map(()=>R.int(1, 7)); } while(w.filter(x=>x === Math.max(...w)).length > 1);
  const i = R.int(0, 4);
  return { fig:`<div class="ttab"><table class="dtable"><tr><th class="l">lievelingsijs</th>${c.map(x=>`<th>${x}</th>`).join('')}</tr><tr><th class="l">aantal tieners</th>${w.map(x=>`<td>${x}</td>`).join('')}</tr></table></div>`, boven:true, q3:true, vragen:[
    { t:'Aan hoeveel tieners werd het gevraagd?', a:som(w) },
    { t:'Welk ijs eten de tieners het liefst?', soort:'keuze', keuzes:c, a:w.indexOf(Math.max(...w)) },
    { t:`Hoeveel tieners kiezen ${c[i]}?`, a:w[i] }] };
} });

/* ---------- 2 · Grafieken lezen ---------- */
K({ id:'g_staaf', titel:'Een staafdiagram lezen', niv:1, maak(R){
  const c = ['te voet', 'fiets', 'bus', 'trein']; let w; do{ w = c.map(()=>R.int(1, 9)); } while(new Set(w).size < 4);
  const [a, b] = [R.int(0, 3), R.int(0, 3)]; const pa = [0, 1, 2, 3].flatMap(x=>[0, 1, 2, 3].map(y=>[x, y])).filter(([x, y])=>w[x] === 2 * w[y]);
  const dub = pa.length ? R.pick(pa) : null;
  const v = [{ t:`Hoeveel leerlingen komen met de ${c[2]} naar school?`, a:w[2] }, { t:`Hoeveel leerlingen meer komen er met de ${c[1]} dan met de ${c[3]}?`, a:w[1] - w[3], uitleg:'Trek af: groot – klein.' },
    { t:'Hoeveel leerlingen komen met het openbaar vervoer (bus of trein)?', a:w[2] + w[3] }, { t:'Van hoeveel leerlingen staan de gegevens in het staafdiagram?', a:som(w) }];
  if(w[1] < w[3]) v[1] = { t:`Hoeveel leerlingen minder komen er met de ${c[1]} dan met de ${c[3]}?`, a:w[3] - w[1] };
  return { fig:staafSvg(c, w, { max:10, stap:2, fijn:1, ylabel:'aantal leerlingen', xlabel:'vervoermiddel', titel:'Vervoer naar school' }), vragen:v };
} });
K({ id:'g_cirkel', titel:'Een cirkeldiagram lezen', niv:1, maak(R){
  const c = R.pick([['water', 'frisdrank', 'limonade', 'thee', 'chocomelk'], ['popcorn', 'chips', 'nacho\'s', 'ijs', 'chocolade'], ['voetbal', 'dans', 'basketbal', 'zwemmen', 'geen sport']]);
  let w; do{ w = c.map(()=>R.int(1, 9)); } while(w.filter(x=>x === Math.max(...w)).length > 1);
  const [i, j] = R.kies([0, 1, 2, 3, 4], 2), dub = w[i] === 2 * w[j];
  const k = R.int(1, 3);
  return { fig:cirkelSvg(c, w), vragen:[
    { t:'Hoeveel jongeren werden bevraagd?', a:som(w) },
    { t:'Wat wordt het meest gekozen?', soort:'keuze', keuzes:c, a:w.indexOf(Math.max(...w)) },
    { t:`Hoeveel jongeren kiezen ${c[0]} of ${c[k]}?`, a:w[0] + w[k] },
    { t:`Er zijn dubbel zoveel jongeren die ${c[i]} kiezen als ${c[j]}.`, soort:'keuze', keuzes:WAAR, a:dub ? 0 : 1, uitleg:`${c[i]}: ${w[i]}, ${c[j]}: ${w[j]}. Het dubbel van ${w[j]} is ${2 * w[j]}.` }] };
} });
const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'], DAGNAAM = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
K({ id:'g_lijn', titel:'Een lijndiagram lezen', niv:2, maak(R){
  let w; do{ w = DAGEN.map(()=>R.int(9, 24)); } while(w.filter(x=>x === Math.max(...w)).length > 1 || w.filter(x=>x === Math.min(...w)).length > 1);
  const [a, b] = R.kies([0, 1, 2, 3, 4, 5, 6], 2).sort((x, y)=>w[y] - w[x]);
  return { fig:lijnSvg(DAGEN, w, { max:25, stap:5, fijn:1, ylabel:'graden Celsius', titel:'De temperatuur deze week' }), vragen:[
    { t:'Wat is de warmste dag van de week?', soort:'keuze', keuzes:DAGNAAM, a:w.indexOf(Math.max(...w)), kol:false },
    { t:'Hoe warm is het dan?', a:Math.max(...w), na:'°C' },
    { t:'Hoe warm is het op de koudste dag?', a:Math.min(...w), na:'°C' },
    { t:`Hoeveel graden is het op ${DAGNAAM[a]} warmer dan op ${DAGNAAM[b]}?`, a:w[a] - w[b], na:'°C' }] };
} });
K({ id:'g_beeld', titel:'Een beelddiagram lezen', niv:2, maak(R){
  const e = R.pick([10, 20, 50]), t = [R.int(2, 6), R.int(2, 6), R.int(1, 5)].map(x=>x * e);
  const i = t.indexOf(Math.max(...t)), j = t.indexOf(Math.min(...t)); const k = [0, 1, 2].find(x=>x !== i && x !== j) ?? 1;
  return { fig:beeldSvg(['camping 1', 'camping 2', 'camping 3'], t, e, ICOON.tent, { titel:'Tenten op de camping', wat:'tenten' }), q2:true, vragen:[
    { t:'camping 1:', a:t[0], na:'tenten' }, { t:'camping 2:', a:t[1], na:'tenten' }, { t:'camping 3:', a:t[2], na:'tenten' },
    { t:`Hoeveel tenten meer staan er op camping ${i + 1} dan op camping ${j + 1}?`, a:t[i] - t[j], na:'tenten' }] };
} });
K({ id:'g_dubbel', titel:'Prijzen vergelijken in een staafdiagram', niv:2, maak(R){
  const prod = R.kies(['appel', 'peer', 'banaan', 'mandarijn', 'kiwi'], 3); const jaar = [{ naam:'vorig jaar', w:[] }, { naam:'dit jaar', w:[] }];
  prod.forEach(()=>{ const a = R.int(10, 24), b = a + R.pick([-3, -2, -1, 1, 2, 3, 4]); jaar[0].w.push(a / 10 * 1); jaar[1].w.push(Math.max(1, b) / 10); });
  const i = R.int(0, 2), duurder = prod.filter((_, q)=>jaar[1].w[q] > jaar[0].w[q]);
  const v = [{ t:`Hoeveel kost 1 kg ${prod[i]} dit jaar?`, voor:'€', a:jaar[1].w[i], geld:true },
    { t:`Hoeveel kostte 1 kg ${prod[i]} vorig jaar?`, voor:'€', a:jaar[0].w[i], geld:true },
    { t:`Hoeveel cent is het verschil voor ${prod[i]}?`, a:Math.round(Math.abs(jaar[1].w[i] - jaar[0].w[i]) * 100), na:'cent' },
    { t:'Welk fruit is dit jaar duurder dan vorig jaar?', soort:'multi', keuzes:prod, a:prod.map((p, q)=>jaar[1].w[q] > jaar[0].w[q] ? q : -1).filter(q=>q >= 0) }];
  if(!duurder.length) v[3] = { t:'Welk fruit is dit jaar goedkoper dan vorig jaar?', soort:'multi', keuzes:prod, a:[0, 1, 2] };
  return { fig:staafSvg(prod, jaar, { max:3, stap:.5, fijn:.1, ylabel:'prijs per kg (€)', fmt:v=>nf(v, 2), titel:'Prijs van fruit per kg' }), vragen:v };
} });
K({ id:'g_waar', titel:'Juist of fout?', niv:2, maak(R){
  let w; do{ w = DAGEN.map(()=>R.int(4, 24) * 10); } while(w.filter(x=>x === Math.max(...w)).length > 1 || w.filter(x=>x === Math.min(...w)).length > 1);
  const [a, b] = R.kies([0, 1, 2, 3, 4, 5, 6], 2), g = R.pick([100, 150, 200]), c = R.int(0, 6);
  const st = R.shuffle([
    [`Op ${DAGNAAM[a]} waren er meer overnachtingen dan op ${DAGNAAM[b]}.`, w[a] > w[b]],
    [`Op ${DAGNAAM[c]} waren er minder dan ${g} overnachtingen.`, w[c] < g],
    [`De meeste overnachtingen waren op ${DAGNAAM[R.int(0, 6)]}.`, null],
    [`Op ${DAGNAAM[a]} en ${DAGNAAM[b]} samen waren er meer dan ${Math.round((w[a] + w[b]) / 50) * 50} overnachtingen.`, null]
  ]).map(([t, ok])=>{ if(ok == null && /meeste/.test(t)){ const d = DAGNAAM.find(x=>t.includes(x)); ok = w[DAGNAAM.indexOf(d)] === Math.max(...w); } if(ok == null){ const gg = +t.match(/meer dan (\d+)/)[1]; ok = w[a] + w[b] > gg; } return [t, ok]; });
  return { fig:staafSvg(DAGEN, w, { max:250, stap:50, fijn:10, ylabel:'aantal overnachtingen', titel:'Hotel De Zeemeeuw', b:470 }), tekst:'<p>Juist of fout?</p>', vragen:st.map(([t, ok])=>({ t, soort:'keuze', keuzes:['juist', 'fout'], a:ok ? 0 : 1 })) };
} });

/* ---------- 3 · Frequentietabel ---------- */
const KLR = ['blauw', 'zwart', 'rood', 'groen', 'paars', 'roze'];
K({ id:'f_tabel', titel:'Maak de frequentietabel', niv:1, maak(R){
  const c = R.kies(KLR, 5), n = R.int(14, 20); const data = rij(n, i=>i < 5 ? c[i] : R.pick(c)); const ant = R.shuffle(data);
  const f = c.map(x=>data.filter(y=>y === x).length);
  return { tekst:`<p>Dit zijn de lievelingskleuren van de leerlingen van een klas:</p><p class="data">${ant.join(', ')}</p>` + `<div class="ttab"><table class="dtable"><tr><th class="l">lievelingskleur</th><th>aantal leerlingen</th></tr>${c.map((x, i)=>`<tr><td class="l">${x}</td><td>${slot(i)}</td></tr>`).join('')}</table></div>`,
    vragen:[...f.map((x, i)=>({ a:x, label:c[i] })), { t:'Hoeveel leerlingen zitten er in de klas?', a:n }], uitleg:'' };
} });
K({ id:'f_lijst', titel:'Tel en vergelijk', niv:2, maak(R){
  const sp = R.kies(['basketbal', 'fietsen', 'tennis', 'voetbal', 'zwemmen', 'dans'], 4); const nm = R.namen(16); let keuze; do{ keuze = nm.map(()=>R.pick(sp)); } while(new Set(keuze).size < 4 || sp.map(s=>keuze.filter(k=>k === s).length).filter(x=>x === Math.max(...sp.map(s=>keuze.filter(k=>k === s).length))).length > 1);
  const f = sp.map(s=>keuze.filter(k=>k === s).length);
  return { tekst:'<p>We vroegen 16 jongeren naar hun lievelingssport.</p>' + `<div class="naamlijst">${nm.map((n, i)=>`<span><b>${n}</b> ${keuze[i]}</span>`).join('')}</div>`, q2:true,
    vragen:[...sp.map((s, i)=>({ t:`${s}:`, a:f[i] })), { t:'Welke sport is het populairst?', soort:'keuze', keuzes:sp, a:f.indexOf(Math.max(...f)) }] };
} });

/* ---------- 4 · Zelf een staafdiagram maken ---------- */
K({ id:'mk_staaf', titel:'Maak het staafdiagram', niv:2, maak(R){
  const c = R.kies(['aardbei', 'chocolade', 'mango', 'vanille', 'citroen'], 4), w = c.map(()=>R.int(1, 8));
  return { fig:`<div class="ttab"><table class="dtable"><tr><th class="l">lievelingsijs</th>${c.map(x=>`<th>${x}</th>`).join('')}</tr><tr><th class="l">aantal</th>${w.map(x=>`<td>${x}</td>`).join('')}</tr></table></div>`, boven:true,
    vragen:[staafMaken(c, w, { max:8, stap:1, labelStap:2, ylabel:'aantal tieners', t:'Maak het staafdiagram bij de tabel.' })] };
} });
K({ id:'mk_lijst', titel:'Van gegevens naar staafdiagram', niv:2, maak(R){
  const c = R.kies(['hond', 'kat', 'konijn', 'vis', 'cavia'], 4); const data = rij(R.int(12, 18), i=>i < 4 ? c[i] : R.pick(c)); const f = c.map(x=>data.filter(y=>y === x).length);
  return { tekst:`<p>Huisdieren van de leerlingen: <span class="data">${R.shuffle(data).join(', ')}</span></p><p class="klein">Tel eerst hoeveel keer elk dier voorkomt. Maak dan de staven.</p>`,
    vragen:[staafMaken(c, f, { max:Math.max(8, Math.ceil(Math.max(...f) / 2) * 2), stap:1, labelStap:2, ylabel:'aantal leerlingen' })] };
} });
