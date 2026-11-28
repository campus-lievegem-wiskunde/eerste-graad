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
