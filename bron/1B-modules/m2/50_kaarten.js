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
