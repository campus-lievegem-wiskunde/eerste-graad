/* ============================================================
   1B MODULE 4 · INHOUD (Max wiskunde 1B, module 4)
   Gebaseerd op het werkboek, taak 4.1 en 4.2 en toets 4.1 tot 4.3.
   Gelijkaardig, nooit identiek: andere getallen, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */
const IM = ['l', 'dl', 'cl', 'ml'];

/* ---------- 1 · Inhoudsmaten ---------- */
const IZIN = [['Een kookpot heeft een inhoud van 4', 'l'], ['Je drinkt best 2', 'l', ' water per dag'], ['Een wijnglas heeft een inhoud van 125', 'ml'], ['Een soepbord heeft een inhoud van 250', 'ml'], ['Een fles wijn heeft een inhoud van 75', 'cl'],
  ['Een pollepel heeft een inhoud van 1,5', 'dl'], ['Een bad heeft een inhoud van 200', 'l'], ['Een drinkfles heeft een inhoud van 600', 'ml'], ['Een blikje frisdrank heeft een inhoud van 33', 'cl'], ['Een emmer heeft een inhoud van 10', 'l'],
  ['Een koffiekopje heeft een inhoud van 1', 'dl'], ['Een eetlepel heeft een inhoud van 15', 'ml'], ['Een tube tandpasta heeft een inhoud van 75', 'ml'], ['De benzinetank van een auto heeft een inhoud van 50', 'l']];
K({ id:'im_kies', titel:'Vul de juiste inhoudsmaat in', niv:1, maak(R){
  const z = R.kies(IZIN, 4);
  return { tekst:'<p>Kies de inhoudsmaat die past.</p>', q2:true, vragen:z.map(([t, e])=>({ t:t + ' …', soort:'keuze', keuzes:IM.slice().reverse(), a:IM.slice().reverse().indexOf(e) })), sol:z.map(([t, e, n])=>`${t} <b>${e}</b>${n || ''}.`).join('<br>') };
} });
const MEER = [['een glas', 0], ['een blikje frisdrank', 0], ['een biervat', 1], ['een potje yoghurt', 0], ['een bus shampoo', 0], ['een emmer', 1], ['een grote pot verf', 1], ['een soepbord', 0], ['een bad', 1], ['een theekopje', 0], ['een gieter', 1], ['een aquarium', 1]];
K({ id:'im_meer', titel:'Meer of minder dan 1 liter?', niv:1, maak(R){
  const z = R.kies(MEER, 4);
  return { tekst:'<p>Denk aan een brik melk: daarin zit 1 liter.</p>', q2:true, vragen:z.map(([t, m])=>({ t:`In ${t} kan … dan 1 liter.`, soort:'keuze', keuzes:['minder', 'meer'], a:m })) };
} });
K({ id:'im_rij', titel:'Van groot naar klein', niv:2, maak(R){
  const items = R.shuffle(IM.map((e, i)=>[e, i])), keer = R.kies([[10, 'groter', 'cl', 'dl'], [10, 'kleiner', 'l', 'dl'], [100, 'kleiner', 'l', 'cl'], [1000, 'kleiner', 'l', 'ml'], [10, 'groter', 'ml', 'cl'], [100, 'groter', 'ml', 'dl']], 2);
  const naam = { l:'liter', dl:'deciliter', cl:'centiliter', ml:'milliliter' };
  return { vragen:[
    volgorde(items.map(x=>x[0]), items.map((x, i)=>[x[1], i]).sort((a, b)=>a[0] - b[0]).map(p=>p[1]), { t:'Zet de inhoudsmaten van <b>groot</b> naar <b>klein</b>:', teken:' – ', leeg:'Tik de inhoudsmaten aan, van groot naar klein.' }),
    ...keer.map(([n, w, van, naar])=>keuzelijst(IM, IM.indexOf(naar), { t:`${nf(n)} keer ${w} dan een ${naam[van]}:`, label:'inhoudsmaat' }))] };
} });

/* ---------- 2 · Meten en aflezen ---------- */
const BEKERS4 = [[500, 100, 25], [500, 100, 50], [1000, 100, 50], [250, 50, 10], [100, 20, 5], [100, 10, 2]];
K({ id:'a_beker', titel:'Hoeveel zit er in de maatbeker?', niv:1, maak(R){
  const b = R.kies(BEKERS4, 2).map(([mx, g, k])=>({ mx, g, k, v:rnd(R.int(2, Math.round(mx / k) - 1) * k, 6) }));
  const naar = b.map(o=>o.v % 100 === 0 ? 'dl' : 'cl');
  return { fig:`<div class="naast">${b.map((o, i)=>`<div class="naast-i">${maatbeker(o.mx, o.g, o.k, o.v, { kleur:i ? '#f6c945' : '#8fd3f0' })}<div class="fig-lbl">beker ${i + 1}</div></div>`).join('')}</div>`, q2:true,
    vragen:b.flatMap((o, i)=>[{ t:`beker ${i + 1}:`, a:o.v, na:'ml', hint:[{ t:`Eén klein streepje is`, a:o.k, na:'ml' }] }, { t:`= `, a:herleid('inhoud', o.v, 'ml', naar[i]), na:naar[i], toonA:nf(herleid('inhoud', o.v, 'ml', naar[i])) + ' ' + naar[i] }]) };
} });
K({ id:'a_spuit', titel:'Lees de spuit af', niv:2, maak(R){
  const v = [rnd(R.int(11, 49) / 5, 1), rnd(R.int(11, 49) / 5, 1)]; if(v[0] === v[1]) v[1] = rnd(v[1] + .4, 1);
  return { tekst:'<p>Een verpleegster vult een spuit. Hoeveel ml is er aangeduid?</p>' + v.map((x, i)=>`<div class="spuit">${spuitSvg(10, .2, x)}<span>spuit ${i + 1}: ${slot(i)}</span></div>`).join(''),
    vragen:v.map((x, i)=>({ a:x, na:'ml', label:'spuit ' + (i + 1), toonA:nf(x) + ' ml', uitleg:'Tussen twee getallen liggen 5 kleine streepjes: één streepje is 0,2 ml.' })) };
} });
K({ id:'a_aanduiden', titel:'Duid aan op de maatbeker', niv:2, maak(R){
  const c = R.pick([[[500, 100, 50], 'dl', R.int(1, 4)], [[500, 100, 50], 'cl', R.int(2, 9) * 5], [[1000, 100, 50], 'l', .5], [[250, 50, 10], 'cl', R.int(2, 20)]]);
  const [[mx, g, k], e, x] = c, doel = herleid('inhoud', x, e, 'ml');
  return { tekst:`<p>Voor een recept heb je <b>${nf(x)} ${e}</b> melk nodig. Tik op de maatbeker hoe hoog de melk moet komen.</p>`, vragen:[bekerKlik(mx, g, k, doel, { uitleg:`${nf(x)} ${e} = ${nf(doel)} ml. Zoek ${nf(doel)} ml op de maatbeker.` })] };
} });
K({ id:'a_liter', titel:'Hoeveel kan er in de maatbeker?', niv:2, maak(R){
  const groot = R.kans(.5);
  const b1 = groot ? { mx:10, g:2, k:1, e:'dl' } : { mx:500, g:100, k:50, e:'ml' }, b2 = groot ? { mx:500, g:100, k:50, e:'ml' } : { mx:10, g:2, k:1, e:'dl' };
  const liter = groot ? 0 : 1, mxDl = 10;
  return { fig:`<div class="naast">${[b1, b2].map((b, i)=>`<div class="naast-i">${maatbeker(b.mx, b.g, b.k, b.mx * .4, { eenheid:b.e, kleur:i ? '#f6c945' : '#8fd3f0' })}<div class="fig-lbl">beker ${i + 1}</div></div>`).join('')}</div>`, vragen:[
    { t:'In welke maatbeker kan 1 liter?', soort:'keuze', keuzes:['beker 1', 'beker 2'], a:liter, uitleg:'1 liter = 10 dl = 1 000 ml.' },
    { t:'Hoeveel liter kan er in de beker met de schaal in dl?', a:mxDl / 10, na:'l' },
    { t:'Hoeveel cl is dat?', a:100, na:'cl' }, { t:'Hoeveel ml is dat?', a:1000, na:'ml' }] };
} });

/* ---------- 3 · Referentiematen en schatten ---------- */
const IREF = [['In een halfvol bad kan ongeveer …', ['10 l', '100 l', '1 000 l'], 1], ['In een emmer kan ongeveer …', ['1 l', '10 l', '100 l'], 1], ['In een grote brik melk zit …', ['1 dl', '1 l', '10 l'], 1],
  ['In een klein koffiekopje kan ongeveer …', ['1 ml', '1 dl', '1 l'], 1], ['In een eetlepel kan ongeveer …', ['1 cl', '1 dl', '1 l'], 0], ['Enkele druppels zijn ongeveer …', ['1 ml', '1 cl', '1 dl'], 0]];
K({ id:'s_ref', titel:'Referentiematen', niv:1, maak(R){
  const z = R.kies(IREF, 3);
  return { tekst:'<p>Ken je deze handige maten? Ze helpen je om te schatten.</p>', vragen:z.map(([t, k, a])=>({ t, soort:'keuze', keuzes:k, a })) };
} });
const ISCHAT = [['De inhoud van een kleine drinkbus is 0,5', 'l'], ['De inhoud van de benzinetank van een auto is 50', 'l'], ['De inhoud van een klein spuitje is 2', 'ml'], ['De inhoud van een tube tandpasta is 75', 'ml'],
  ['De inhoud van een pot verf is 5', 'l'], ['In een glas limonade zit 2', 'dl'], ['In een soeplepel zit 10', 'ml'], ['In een fles water zit 1,5', 'l'], ['In een flesje frisdrank zit 50', 'cl']];
K({ id:'s_schat', titel:'Schat de inhoud', niv:2, maak(R){
  const z = R.kies(ISCHAT, 4);
  return { tekst:'<p>Welke inhoudsmaat past?</p>', q2:true, vragen:z.map(([t, e])=>keuzelijst(IM, IM.indexOf(e), { t:t + ' …', label:'inhoudsmaat' })) };
} });

/* ---------- 4 · Herleiden ---------- */
K({ id:'hl_basis', titel:'Herleid', niv:1, maak:R=>herleidKaartHeel(R, 'inhoud', IM, 4) });
K({ id:'hl_komma', titel:'Herleid: het wordt moeilijker', niv:2, maak:R=>herleidKaart(R, 'inhoud', IM, 4) });
const HIZIN = [
  [x=>`In deze drinkbus gaat ${nf(x)} ml. Dat is`, 'ml', 'cl', [450, 350, 650, 750]],
  [x=>`In deze drinkbus gaat ${nf(x)} l. Dat is`, 'l', 'ml', [.8, .6, .75, 1.2]],
  [x=>`In deze pollepel kan ${nf(x)} cl. Dat is`, 'cl', 'ml', [10, 12, 15, 8]],
  [x=>`De kookpot heeft een inhoud van ${nf(x)} l. Dat is`, 'l', 'ml', [7, 5, 6, 8]],
  [x=>`Voor pannenkoeken heb je ${nf(x)} dl melk nodig. Dat is`, 'dl', 'l', [5, 4, 6, 8]],
  [x=>`In een groot pak water zit ${nf(x)} l. Dat is`, 'l', 'ml', [5, 6, 2, 3]],
  [x=>`Kaat gebruikt ${nf(x)} dl melk. Dat is`, 'dl', 'ml', [8, 6, 7, 9]],
  [x=>`In een fles wijn zit ${nf(x)} cl. Dat is`, 'cl', 'ml', [75, 70, 50, 37.5]]
];
K({ id:'hl_zin', titel:'Herleid in een zin', niv:2, maak(R){
  const z = R.kies(HIZIN, 4).map(([f, van, naar, xs])=>{ const x = R.pick(xs); return { t:f(x), x, van, naar, r:herleid('inhoud', x, van, naar) }; });
  return { vragen:z.map(o=>({ t:o.t, a:o.r, na:o.naar, w:'md', toonA:nf(o.r) + ' ' + o.naar, hint:herleidHint('inhoud', o.x, o.van, o.naar) })) };
} });

/* ---------- 5 · Vraagstukken ---------- */
K({ id:'v_glazen', titel:'Glazen en blikjes', niv:1, maak(R){
  const g = R.pick([20, 25]), n = R.pick([6, 12, 24]), b = R.pick([250, 330, 500]), w = R.naam(), f = R.int(2, 4), fl = R.pick([1.5, .5, 2]);
  return { vragen:[
    { t:`Een glas heeft een inhoud van ${g} cl. Hoeveel glazen vul je met 1 liter?`, a:100 / g, na:'glazen', hint:[{ t:'1 liter =', a:100, na:'cl' }, { t:`100 cl : ${g} cl =`, a:100 / g }] },
    { t:`In een pak zitten ${n} blikjes van ${b} ml. Hoeveel ml is dat samen?`, a:n * b, na:'ml' },
    { t:'Hoeveel liter is dat?', a:n * b / 1000, na:'l' },
    { t:`${w} heeft ${f} flessen limonade van ${nf(fl)} liter. Hoeveel liter is dat?`, a:rnd(f * fl), na:'l' }] };
} });
const RECEPT = [['pudding', [['melk', 750, 'ml'], ['suiker', 70, 'g'], ['puddingpoeder', 50, 'g']], 6], ['milkshake', [['roomijs', 100, 'g'], ['aardbeien', 200, 'g'], ['melk', 300, 'ml']], 2],
  ['courgettesoep', [['courgettes', 6, ''], ['uien', 3, ''], ['bouillon', 2250, 'ml']], 6], ['smoothie', [['bananen', 2, ''], ['melk', 500, 'ml'], ['eetlepels honing', 4, '']], 2], ['pannenkoeken', [['eieren', 3, ''], ['melk', 600, 'ml'], ['bloem', 250, 'g']], 4]];
K({ id:'v_verhouding', titel:'Verhoudingstabel', niv:2, maak(R){
  const [naam, ingr, p] = R.pick(RECEPT), f = R.pick(p >= 4 ? [2, 3, .5] : [2, 3, 4]), q = p * f;
  const op = f >= 1 ? `x ${f}` : `: ${1 / f}`;
  const melk = ingr.find(i=>i[0] === 'melk' || i[0] === 'bouillon');
  const fig = `<div class="vtab"><div class="vt-op">${op}</div><div class="ttab"><table class="dtable"><tr><th>voor ${p} ${p === 1 ? 'persoon' : 'personen'}</th><th>voor ${q} personen</th></tr>${ingr.map((g, i)=>`<tr><td>${nf(g[1])} ${g[2]} ${g[0]}</td><td>${slot(i)} ${g[2]} ${g[0]}</td></tr>`).join('')}</table></div><div class="vt-op">${op}</div></div>`;
  return { tekst:`<p>Wat heb je nodig om ${naam} te maken voor <b>${q} personen</b>? Vul de verhoudingstabel in.</p>` + fig,
    vragen:[...ingr.map((g, i)=>({ a:rnd(g[1] * f), label:g[0], w:'sm' })), { t:`Hoeveel liter ${melk[0]} heb je nodig voor ${q} personen?`, a:rnd(melk[1] * f / 1000), na:'l' }],
    hint:[{ t:`Van ${p} naar ${q} personen: het getal wordt ${f >= 1 ? 'groter' : 'kleiner'}. Je doet`, a:f >= 1 ? ['x ' + f, 'x' + f, '*' + f, '* ' + f, 'maal ' + f] : [': ' + (1 / f), ':' + (1 / f), '/' + (1 / f), '/ ' + (1 / f), 'gedeeld door ' + (1 / f)] }] };
} });
K({ id:'v_zinvol', titel:'Zinvol afronden', niv:2, maak(R){
  const fles = R.pick([75, 70, 50]), gl = R.pick([100, 150, 200]), per = R.pick([4, 6]), nodig = per * R.int(2, 4) + R.int(1, per - 1);
  const sap = R.int(1, 2), an = R.int(4, 8) * 100, br = R.int(5, 9) * 100, gr = R.pick([20, 30, 50]), tot = sap * 1000 + an + br + gr;
  return { vragen:[
    { t:`Je giet een fles van ${fles} cl in glazen van ${gl} ml. Hoeveel <b>volle</b> glazen kan je vullen?`, a:Math.floor(fles * 10 / gl), na:'glazen', uitleg:`${fles} cl = ${fles * 10} ml. ${fles * 10} : ${gl} = ${nf(rnd(fles * 10 / gl, 2))}. Een half glas is niet vol: rond naar beneden af.` },
    { t:`Potjes yoghurt zijn per ${per} verpakt. Je hebt ${nodig} potjes nodig. Hoeveel pakken moet je kopen?`, a:Math.ceil(nodig / per), na:'pakken', uitleg:'Je moet genoeg potjes hebben: rond naar boven af.' },
    { t:`Gino mengt ${sap} liter sinaasappelsap, ${an} ml ananassap, ${br} ml bruiswater en ${gr} ml siroop. Hoeveel ml mocktail is dat?`, a:tot, na:'ml' },
    { t:'Hoeveel volle glazen van 200 ml kan hij vullen?', a:Math.floor(tot / 200), na:'glazen' }] };
} });
K({ id:'v_feest', titel:'Soep en drinkbussen', niv:2, maak(R){
  const p = R.int(10, 18), pp = R.pick([250, 300, 350]), pot = R.pick([4, 5, 6]), soep = p * pp;
  const n = R.int(12, 25), a = R.pick([8, 10]), b = R.pick([5, 6, 7]);
  return { vragen:[
    { t:`Voor een feest maak ik soep voor ${p} personen: ${pp} ml per persoon. Hoeveel liter soep is dat?`, a:soep / 1000, na:'l', hint:[{ t:`${p} x ${pp} ml =`, a:soep, na:'ml' }, { t:'In liter:', a:soep / 1000, na:'l' }] },
    { t:`Kan ik de soep maken in een kookpot van ${pot} liter?`, soort:'keuze', keuzes:['ja', 'nee'], a:soep <= pot * 1000 ? 0 : 1 },
    { t:`Hoeveel liter water heb je nodig om ${n} drinkbussen van 500 ml te vullen?`, a:n / 2, na:'l' },
    { t:'Waarin kun je het meeste water meenemen?', soort:'keuze', keuzes:[`${a} drinkbussen van 500 ml`, `${b} drinkbussen van 750 ml`], a:a * 500 >= b * 750 ? 0 : 1, uitleg:`${a} x 500 ml = ${nf(a * 500)} ml en ${b} x 750 ml = ${nf(b * 750)} ml.` }] };
} });
