/* ============================================================
   1B MODULE 1 · GETALLEN (Max wiskunde 1B, module 1)
   Gebaseerd op het werkboek, taak 1.1 en 1.2+, toets 1.2 en toets 1.3 (versie /25 en /30).
   Gelijkaardig, nooit identiek: andere getallen, woorden en situaties; alles wordt door de code berekend.
   ============================================================ */

/* ---------- 1 · Lezen en schrijven ---------- */
K({ id:'l_soort', titel:'Soorten getallen', niv:1, maak(R){
  const nat = [R.pick([R.int(12, 999), R.int(1000, 60000)])], kom = [R.pick([R.int(11, 99) / 10, R.int(101, 999) / 100])], neg = [-R.int(2, 70)]; if(R.kans(.5)) nat.push(R.int(100, 9999)); else kom.push(R.int(11, 99) / 10);
  const items = R.shuffle(nat.map(x=>[nf(x), 0]).concat(kom.map(x=>[nf(x), 1]), neg.map(x=>[minN(x), 2])));
  return { tekst:'<p>Welk soort getal is het?</p>', q2:true,
    vragen:items.map(([t, a])=>({ t:`<b class="groot">${t}</b>`, soort:'keuze', keuzes:['natuurlijk getal', 'kommagetal', 'negatief getal'], a })),
    sol:'Natuurlijk getal: zonder komma. Kommagetal: met een komma. Negatief getal: kleiner dan 0, met een minteken.' };
} });
K({ id:'l_leesbaar', titel:'Schrijf de getallen leesbaar', niv:1, maak(R){
  const g = [R.int(10000, 99999), R.int(100000, 999999), R.int(1000000, 9999999)];
  g[1] = Math.floor(g[1] / 1000) * 1000 + R.int(0, 9) * 10 + R.int(0, 9);   /* nul in het midden: 602 304 */
  return { tekst:'<p>Verdeel de cijfers in groepjes van drie. Begin <b>achteraan</b>. Zet een spatie tussen de groepjes.</p><p class="klein">Voorbeeld: 213417 wordt 213 417.</p>', q2:true,
    vragen:g.map(x=>({ t:`<b>${x}</b> →`, soort:'tekst', w:'md', a:leesbaar(x), uitleg:'Tel van achter naar voor drie cijfers en zet daar een spatie.' })) };
} });
K({ id:'l_woorden', titel:'Van woorden naar cijfers', niv:2, maak(R){
  const g = [R.pick([R.int(1001, 9999), R.int(1, 9) * 1000 + R.int(1, 99)]), R.int(10, 99) * 1000 + R.pick([R.int(1, 99), R.int(100, 999)]), R.int(1, 9) * 1e6 + R.int(1, 99) * 1000 + R.int(0, 999)];
  return { tekst:'<p>Schrijf de getallen in cijfers.</p>',
    vragen:g.map(x=>({ t:`${inWoorden(x)} =`, a:x, w:'md', toonA:leesbaar(x), uitleg:'Zoek eerst het woord <b>miljoen</b> en <b>duizend</b>. Na duizend komen nog drie cijfers (soms met nullen).' })),
    sol:g.map(x=>`${inWoorden(x)} = <b>${leesbaar(x)}</b>`).join('<br>') };
} });
K({ id:'l_dictee', titel:'Getallendictee', niv:2, maak(R){
  const g = [R.int(1001, 9999), R.int(10, 99) * 1000 + R.int(0, 99), R.pick([R.int(100, 999) * 1000 + R.int(1, 999), R.int(1, 9) * 1e6 + R.int(0, 999) * 1000 + R.int(0, 999)])];
  const id = 'dic' + R.int(1, 1e9);
  return { tekst:`<p>Klik op 🔊. Je hoort een getal. Schrijf het in cijfers.</p><p class="klein">Hoor je niets? Zet het geluid aan. Lukt het niet, klik dan op <b>Lees het zelf</b>.</p>`, q2:true,
    vragen:g.map((x, i)=>({ t:`<button type="button" class="btn ghost klein dic-knop" data-dic="${id}" data-n="${x}">🔊 Getal ${i + 1}</button> <button type="button" class="linkbtn dic-lees" data-w="${inWoorden(x)}">Lees het zelf</button>`, a:x, w:'md', toonA:leesbaar(x), blok:true })),
    sol:g.map((x, i)=>`${i + 1}. ${inWoorden(x)} = <b>${leesbaar(x)}</b>`).join('<br>'),
    mount(card){
      card.querySelectorAll('.dic-knop').forEach(b=>b.addEventListener('click', ()=>{
        try{ const u = new SpeechSynthesisUtterance(inWoorden(+b.dataset.n)); u.lang = 'nl-BE'; u.rate = .8;
          const st = speechSynthesis.getVoices(); const v = st.find(v=>/nl[-_]BE/i.test(v.lang)) || st.find(v=>/^nl/i.test(v.lang)); if(v) u.voice = v;
          speechSynthesis.cancel(); speechSynthesis.speak(u); }catch(e){}
      }));
      card.querySelectorAll('.dic-lees').forEach(b=>b.addEventListener('click', ()=>{ b.outerHTML = `<i class="dic-w">${b.dataset.w}</i>`; }));
    } };
} });
K({ id:'l_maak', titel:'Het grootste en het kleinste getal', niv:2, maak(R){
  const n = R.int(4, 6); let c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], n - 1); c.push(R.kans(.7) ? 0 : R.int(1, 9)); c = R.shuffle(c);
  const groot = +c.slice().sort((a, b)=>b - a).join('');
  const k = c.slice().sort((a, b)=>a - b); if(k[0] === 0){ const i = k.findIndex(x=>x > 0); [k[0], k[i]] = [k[i], k[0]]; }
  const klein = +k.join('');
  return { tekst:`<p>Gebruik de cijfers <b>${c.join(', ')}</b>. Je gebruikt elk cijfer één keer.</p>`,
    vragen:[{ t:'Het grootste natuurlijk getal:', a:groot, w:'md', toonA:leesbaar(groot), uitleg:'Zet het grootste cijfer vooraan, dan het volgende grootste …' },
      { t:'Het kleinste natuurlijk getal (niet beginnen met 0):', a:klein, w:'md', toonA:leesbaar(klein), uitleg:'Zet het kleinste cijfer vooraan, maar een getal begint nooit met 0. Zet de 0 op de tweede plaats.' }] };
} });
const BERICHTEN = [
  ['Een pasgeboren baby weegt 3 kg.', 'Een pasgeboren baby weegt 30 kg.'],
  ['Saar fietst 15 km op 1 uur.', 'Saar fietst 150 km op 1 uur.'],
  ['In België wonen ongeveer 12 miljoen mensen.', 'In België wonen ongeveer 12 miljard mensen.'],
  ['Voor 10 pannenkoeken gebruik je een halve liter melk.', 'Voor 10 pannenkoeken gebruik je 5 liter melk.'],
  ['Een volwassen man is 1,80 m groot.', 'Een volwassen man is 18 m groot.'],
  ['In onze klas staan 24 stoelen.', 'In onze klas staan 2 400 stoelen.'],
  ['Een flesje water kost € 1,20.', 'Een flesje water kost € 120.'],
  ['Een voetbalmatch duurt 90 minuten.', 'Een voetbalmatch duurt 9 minuten.'],
  ['Een kat weegt 4 kg.', 'Een kat weegt 400 kg.'],
  ['Een deur is 2 m hoog.', 'Een deur is 20 m hoog.']
];
K({ id:'l_kan', titel:'Kan dat?', niv:2, maak(R){
  const items = R.kies(BERICHTEN, 3).map(p=>{ const k = R.int(0, 1); return [p[k], k]; });
  return { tekst:'<p>Soms staan er fouten in berichten op internet of in een tijdschrift. Kan het of kan het niet?</p>', q2:true,
    vragen:items.map(([t, k])=>({ t, soort:'keuze', keuzes:['kan wel', 'kan niet'], a:k })) };
} });
/* Verdieping: Romeinse cijfers */
const romA = s => [s, s.toLowerCase()];
K({ id:'r_naar', titel:'Schrijf in Romeinse cijfers', niv:3, maak(R){
  const g = [R.int(4, 39), R.int(40, 399), R.int(400, 1999), R.int(2000, 3999)];
  return { fig:romTabel(), tekst:'<p>Schrijf de getallen in Romeinse cijfers.</p>',
    vragen:g.map(x=>({ t:`${leesbaar(x)} =`, soort:'tekst', w:'md', a:romA(romeins(x)), toonA:romeins(x), uitleg:'Splits het getal: duizendtallen, honderdtallen, tientallen en eenheden. Schrijf elk deel apart.' })),
    sol:g.map(x=>{ const d = [1000, 100, 10, 1].map(s=>Math.floor(x / s) % 10 * s).filter(v=>v); return `${leesbaar(x)} = ${d.map(x=>nf(x)).join(' + ')} → ${d.map(romeins).join(' ')} = <b>${romeins(x)}</b>`; }).join('<br>') };
} });
K({ id:'r_van', titel:'Van Romeinse naar Arabische cijfers', niv:3, maak(R){
  const g = [R.int(11, 89), R.int(90, 499), R.int(500, 1999), R.int(1000, 3999)];
  return { fig:romTabel(), tekst:'<p>Welk getal is het?</p>',
    vragen:g.map(x=>({ t:`${romeins(x)} =`, a:x, w:'md', toonA:leesbaar(x), uitleg:'Lees van links naar rechts. Staat een kleiner teken vóór een groter, dan trek je het af (IV = 4, XC = 90).' })) };
} });
function romTabel(){ return tab(['M', 'D', 'C', 'L', 'X', 'V', 'I'], [['1 000', '500', '100', '50', '10', '5', '1']]); }

/* ---------- 2 · Rang en waarde ---------- */
const RANG = [['M', 'miljoentallen', 1e6], ['HD', 'honderdduizendtallen', 1e5], ['TD', 'tienduizendtallen', 1e4], ['D', 'duizendtallen', 1e3], ['H', 'honderdtallen', 100], ['T', 'tientallen', 10], ['E', 'eenheden', 1], ['t', 'tienden', .1], ['h', 'honderdsten', .01]];
const rangVan = w => RANG.find(r=>Math.abs(r[2] - w) < 1e-9);
/* cijfers van een getal met hoogstens 2 cijfers na de komma: [{ c, w }] van groot naar klein */
function cijfersVan(x){ const n = Math.round(x * 100), ip = Math.floor(n / 100), dp = n % 100, t = String(ip), uit = t.split('').map((c, i)=>({ c:+c, w:10 ** (t.length - 1 - i) })); if(dp){ uit.push({ c:Math.floor(dp / 10), w:.1 }); if(dp % 10) uit.push({ c:dp % 10, w:.01 }); } return uit; }
function plaatsTabel(cols, rijen){ return `<div class="ttab"><table class="dtable ptab"><tr>${cols.map(c=>`<th>${c}</th>`).join('')}</tr>${rijen.map(r=>'<tr>' + r.map(v=>`<td>${v}</td>`).join('') + '</tr>').join('')}</table></div>`; }
K({ id:'rw_eenheid', titel:'Het cijfer van de eenheden', niv:1, maak(R){
  const g = R.shuffle([R.int(1000, 9999), R.int(100, 999) + R.int(1, 9) / 10, R.int(10, 99) + R.int(11, 99) / 100, R.int(10000, 99999)]);
  return { tekst:'<p>Welk cijfer is het cijfer van de <b>eenheden</b>?</p><p class="klein">Tip: bij een kommagetal staat het cijfer van de eenheden vlak vóór de komma.</p>', q2:true,
    vragen:g.map(x=>({ t:`<b>${nf(x)}</b> →`, a:Math.floor(x) % 10, uitleg:'Het cijfer van de eenheden is het laatste cijfer vóór de komma.' })) };
} });
K({ id:'rw_tabel', titel:'Lees de tabel', niv:1, maak(R){
  const c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], 7), x = +c.join('');
  const kies = R.kies([0, 1, 2, 3, 4, 5, 6], 3);
  return { fig:plaatsTabel(RANG.slice(0, 7).map(r=>r[0]), [c]), tekst:`<p>In <b>${leesbaar(x)}</b> is …</p>`,
    vragen:kies.map(i=>({ t:`het cijfer van de ${RANG[i][1]}:`, a:c[i], uitleg:`Zoek de kolom ${RANG[i][0]} in de tabel.` })) };
} });
K({ id:'rw_rang', titel:'Rang en waarde', niv:2, maak(R){
  const metKomma = R.kans(.5);
  let x; do{ x = metKomma ? R.int(1000, 99999) + R.int(11, 99) / 100 : R.int(100000, 9999999); } while(new Set(cijfersVan(x).map(o=>o.c)).size < cijfersVan(x).length);
  const cs = R.kies(cijfersVan(x).filter(o=>o.c !== 0), 2);
  const labels = RANG.map(r=>`${r[0]} (${r[1]})`);
  const v = [];
  cs.forEach(o=>{ const r = rangVan(o.w); v.push(keuzelijst(labels, RANG.indexOf(r), { t:`cijfer <b>${o.c}</b>: rang`, label:'rang van ' + o.c })); v.push({ t:'waarde', a:rnd(o.c * o.w, 6), w:'sm', uitleg:'Waarde = het cijfer met nullen tot op zijn plaats, bv. 5 op de plaats van de D = 5 000.' }); });
  return { tekst:`<p>Geef de rang en de waarde van de cijfers in <b class="groot">${nf(x)}</b>.</p>`, fig:plaatsTabel(RANG.map(r=>r[0]), [RANG.map(()=>'')]) + '<p class="klein">Schrijf het getal eerst in de tabel (op een kladblad).</p>', q2:true, vragen:v,
    sol:cs.map(o=>`${o.c}: ${rangVan(o.w)[0]} (${rangVan(o.w)[1]}), waarde ${nf(rnd(o.c * o.w, 6))}`).join('<br>') };
} });
K({ id:'rw_splits', titel:'Splits het getal', niv:2, maak(R){
  const g = [R.int(1001, 9999), R.int(101, 999) + R.int(1, 9) / 10, R.int(11, 99) + R.int(11, 99) / 100];
  const delen = x => cijfersVan(x).filter(o=>o.c).map(o=>rnd(o.c * o.w, 6));
  const re = x => new RegExp('^' + delen(x).map(d=>nf(d).replace(/\s/g, '').replace(',', '[.,]')).join('\\+') + '$');
  return { tekst:'<p>Splits de getallen volgens de waarde van elk cijfer. Zet een + tussen de delen.</p><p class="klein">Voorbeeld: 806,5 = 800 + 6 + 0,5</p>',
    vragen:g.map(x=>({ t:`${nf(x)} =`, soort:'tekst', w:'lg', a:re(x), toonA:delen(x).map(x=>nf(x)).join(' + '), voorbeeld:delen(x).map(x=>nf(x)).join(' + '), uitleg:'Schrijf elk cijfer met zijn waarde. Een 0 schrijf je niet.' })) };
} });
K({ id:'rw_vorm', titel:'Vorm het getal', niv:2, maak(R){
  const maak = (rangen, door)=>{ const delen = rangen.map(i=>({ i, c:R.int(1, 9) })); const x = rnd(som(delen.map(d=>d.c * RANG[d.i][2])), 6); const volg = door ? R.shuffle(delen) : delen; return { t:volg.map(d=>`${d.c} ${RANG[d.i][0]}`).join(' + ') + ' =', a:x, w:'md', toonA:nf(x) }; };
  const v = [maak(R.pick([[3, 4, 6], [2, 5]])), maak([4, 7]), maak([1, 3, 5], true), maak([5, 6, 8], true)];
  return { tekst:'<p>Vorm het getal. Let op de volgorde bij de laatste twee.</p><p class="klein">Voorbeeld: 4 D + 2 T + 3 E = 4 023</p>', q2:false,
    vragen:v.map(o=>Object.assign(o, { uitleg:'Zet elk cijfer op zijn plaats in de tabel. Lege plaatsen worden een 0.' })) };
} });
K({ id:'rw_kleur', titel:'Welke getallen?', niv:2, maak(R){
  const vraag = ()=>{ const ri = R.pick([3, 4, 5]), d = R.int(2, 9), w = d * RANG[ri][2];
    const getallen = new Set(); const juist = [];
    while(getallen.size < 6){
      const goed = juist.length < 3 && (getallen.size < 2 || R.kans(.45));
      let x = R.int(100, 99999); const s = String(x).split(''); const pos = s.length - 1 - (6 - ri);
      if(pos < 0) continue;
      if(goed){ s[pos] = String(d); } else { if(s[pos] === String(d)) continue; const p2 = R.pick(s.map((_, j)=>j).filter(j=>j !== pos)); s[p2] = String(d); if(p2 === 0 && d === 0) continue; }
      x = +s.join(''); if(String(x).length !== s.length || getallen.has(x)) continue;
      getallen.add(x); if(String(x)[pos] === String(d)) juist.push(x);
    }
    const lijst = R.shuffle([...getallen]);
    return { t:`In welke getallen heeft het cijfer ${d} de waarde van <b>${inWoorden(w)}</b>?`, soort:'multi', keuzes:lijst.map(leesbaar), a:lijst.map((x, i)=>String(x)[String(x).length - 1 - (6 - ri)] === String(d) ? i : -1).filter(i=>i >= 0), uitleg:`${inWoorden(w)} = ${leesbaar(w)}: het cijfer ${d} staat op de plaats van de ${RANG[ri][1]}.` }; };
  return { tekst:'<p>Klik alle juiste getallen aan.</p>', vragen:[vraag(), vraag()] };
} });

/* ---------- 3 · Geld ---------- */
K({ id:'g_komma', titel:'Schrijf als een kommagetal', niv:1, maak(R){
  const v = [[R.int(2, 9), R.pick([1, 2, 5, 7, 9])], [R.int(10, 49), R.pick([5, 8])], [R.int(2, 60), R.stap(10, 90, 10)], [R.int(10, 99), R.int(11, 99)]];
  const t = ([e, c]) => c < 10 || c % 10 ? `${e} euro en ${c} cent` : `${e} euro en ${c} cent`;
  return { tekst:'<p>Bij euro schrijven we <b>twee cijfers</b> na de komma.</p><p class="klein">5 cent = € 0,05 · 50 cent = € 0,50</p>', q2:true,
    vragen:R.shuffle(v).map(p=>({ t:t(p), voor:'€', a:E(p[0] * 100 + p[1]), geld:true, uitleg:'Na de komma staan de centen, altijd met twee cijfers: 5 cent → ,05.' })) };
} });
K({ id:'g_waarde', titel:'De waarde van een cijfer in een bedrag', niv:1, maak(R){
  const euro = ()=>{ const d = R.int(2, 9), ri = R.pick([3, 4]), w = d * RANG[ri][2]; const lijst = new Set(), juist = new Set();
    while(lijst.size < 6){ const goed = juist.size < 2 || (juist.size < 3 && R.kans(.3)); let x;
      if(R.kans(.25)){ x = R.int(10, 99) + R.int(1, 99) / 100; if(goed) continue; const s = nf(x, 2).replace(',', ''); if(!s.includes(String(d))) x = +(String(d) + nf(x, 2).slice(1).replace(',', '.')); }
      else { const s = String(R.int(10000, 999999)).split(''); const pos = s.length - 1 - (6 - ri); if(goed) s[pos] = String(d); else { if(s[pos] === String(d)) s[pos] = String((d + 1) % 10); s[R.pick(s.map((_, j)=>j).filter(j=>j !== pos && j > 0))] = String(d); } x = +s.join(''); }
      const t = eur(x, true); if([...lijst].some(y=>eur(y, true) === t)) continue; lijst.add(x);
      if(Number.isInteger(x) && String(x)[String(x).length - 1 - (6 - ri)] === String(d)) juist.add(x); }
    const L = R.shuffle([...lijst]);
    return { t:`In welke bedragen heeft het cijfer ${d} de waarde van <b>${inWoorden(w)} euro</b>?`, soort:'multi', keuzes:L.map(x=>eur(x, true)), a:L.map((x, i)=>juist.has(x) ? i : -1).filter(i=>i >= 0), uitleg:`${inWoorden(w)} euro = € ${leesbaar(w)}.` }; };
  const cent = ()=>{ const d = R.int(1, 9), tien = R.kans(.5), w = tien ? d * 10 : d; const lijst = []; const keys = new Set();
    while(lijst.length < 6){ const e = R.int(1, 99), c1 = R.int(0, 9), c2 = R.int(0, 9); const c = c1 * 10 + c2; const s = eur(e + c / 100);
      if(keys.has(s) || !s.includes(String(d))) continue; keys.add(s); lijst.push({ s, ok:tien ? c1 === d : c2 === d }); }
    if(!lijst.some(o=>o.ok)){ const e = R.int(1, 99); lijst[0] = { s:eur(e + (tien ? d * 10 + R.int(0, 9) : R.int(0, 9) * 10 + d) / 100), ok:true }; }
    return { t:`In welke bedragen heeft ${d} de waarde van <b>${w} cent</b>?`, soort:'multi', keuzes:lijst.map(o=>o.s), a:lijst.map((o, i)=>o.ok ? i : -1).filter(i=>i >= 0), uitleg:`${w} cent = € ${nf(w / 100, 2)}: het cijfer ${d} staat ${tien ? 'meteen na de komma' : 'op de tweede plaats na de komma'}.` }; };
  return { tekst:'<p>Klik alle juiste bedragen aan.</p>', vragen:[euro(), cent()] };
} });
function geldHoop(R, o = {}){
  const b = R.kies([500, 1000, 2000, 5000], R.int(o.bmin == null ? 1 : o.bmin, o.bmax || 2));
  const m = rij(R.int(o.mmin || 4, o.mmax || 7), ()=>R.pick([200, 200, 100, 100, 50, 50, 20, 20, 10, 5, 2, 1]));
  return b.concat(m);
}
K({ id:'g_tel', titel:'Hoeveel geld ligt er?', niv:2, maak(R){
  const st = geldHoop(R), T = som(st), bilj = st.filter(isBiljet), munt = st.filter(c=>!isBiljet(c));
  return { fig:geldFig(st, { b:380 }), vragen:[
    { t:'Hoeveel geld ligt er?', voor:'€', a:E(T), geld:true, hint:[{ t:'Tel eerst de biljetten.', voor:'€', a:E(som(bilj)) }, { t:'Tel nu de munten. Begin bij de grootste.', voor:'€', a:E(som(munt)) }, { t:'Tel beide samen.', voor:'€', a:E(T) }] },
    { t:'Rond af tot op een hele euro. Er ligt ongeveer', voor:'€', a:Math.round(E(T)), uitleg:'Kijk naar de centen: 50 cent of meer → naar boven, minder dan 50 cent → naar beneden.' }] };
} });
K({ id:'g_munten', titel:'Munten tellen', niv:2, maak(R){
  const soorten = R.kies([200, 100, 50, 20, 10, 5], 3).sort((a, b)=>b - a), aant = soorten.map(()=>R.int(2, 9)), wie = R.naam();
  const T = som(soorten.map((c, i)=>c * aant[i]));
  const t = soorten.map((c, i)=>`${W_EEN[aant[i]]} ${aant[i] === 1 ? 'munt' : 'muntstukken'} van ${geldNaam(c)}`);
  return { tekst:`<p>${wie} heeft ${t.slice(0, -1).join(', ')} en ${t[t.length - 1]}.</p>`, vragen:[
    { t:`Hoeveel geld heeft ${wie}?`, voor:'€', a:E(T), geld:true, hint:soorten.map((c, i)=>({ t:`${aant[i]} x ${geldNaam(c)} =`, voor:'€', a:E(c * aant[i]) })).concat([{ t:'Tel alles samen.', voor:'€', a:E(T) }]) },
    { t:`Rond af tot op een hele euro. ${wie} heeft ongeveer`, voor:'€', a:Math.round(E(T)) }] };
} });
K({ id:'g_gepast', titel:'Betaal gepast', niv:2, maak(R){
  const ding = R.pick(['een drinkfles', 'een sjaal', 'een boek', 'een pet', 'een bal', 'een rugzak', 'oortjes']), p = R.int(3, 48) * 100 + R.pick([5, 10, 15, 20, 25, 35, 40, 45, 50, 55, 65, 70, 75, 80, 85, 90, 95]);
  return { tekst:`<p>${R.naam()} koopt ${ding} voor <b>${eur(E(p))}</b>.</p><p>Betaal <b>gepast</b> met zo weinig mogelijk biljetten en munten.</p>`,
    vragen:[geldKlik(p, { soorten:[5000, 2000, 1000, 500, 200, 100, 50, 20, 10, 5, 2, 1] })] };
} });

/* ---------- 4 · Getallenas en aflezen ---------- */
K({ id:'a_as', titel:'Vul de getallen in op de getallenas', niv:1, maak(R){
  const stap = R.pick([1, 2, 3, 5, 10, 25, .5]), n = 13, i0 = R.int(2, 6);
  const waarde = i => rnd((i - i0) * stap, 6);
  const vak = R.shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(i=>i !== i0 && i !== i0 + 1 && Math.abs(i - i0) > 1)).slice(0, 3).sort((a, b)=>a - b);
  const labels = { [i0]:'0', [i0 + 1]:nf(stap) };
  return { tekst:'<p>Welke getallen horen in de vakjes? <span class="klein">Kijk eerst hoeveel er bij elk streepje bijkomt.</span></p>' + asFig(0, stap, n, labels, vak),
    vragen:vak.map(i=>({ a:waarde(i), toonA:minN(waarde(i)), label:'getal op de getallenas', w:'xs' })),
    hint:[{ t:'Hoeveel komt er bij één streepje bij?', a:stap }, { t:`Links van 0 zijn de getallen negatief. Eén streepje links van 0 is:`, a:-stap }],
    sol:'Elk streepje is ' + nf(stap) + ' verder. ' + vak.map(i=>minN(waarde(i))).join(', ') };
} });
K({ id:'a_klik', titel:'Waar ligt het getal?', niv:2, maak(R){
  const v = rij(2, ()=>{ const stap = R.pick([1, 2, 5, 10, 100, .1, .5]), n = 11, a0 = R.int(-4, 4) * stap * (stap < 1 ? 10 : 1), i1 = R.int(0, 3), i2 = R.int(7, 10);
    const w = i => rnd(a0 + i * stap, 6); let d; do{ d = R.int(0, 10); } while(d === i1 || d === i2);
    return asKlik(a0, stap, n, { [i1]:minN(w(i1)), [i2]:minN(w(i2)) }, d, { t:`Tik op de plaats van <b>${minN(w(d))}</b>.`, naam:minN(w(d)), toonA:'het streepje van ' + minN(w(d)) }); });
  return { tekst:'<p>Tik op het juiste streepje.</p>', vragen:v };
} });
K({ id:'a_reeks', titel:'Vul de getallenas aan', niv:2, maak(R){
  const stap = R.pick([4, 6, 7, 8, 25, .2, .5]), start = stap < 1 ? R.int(10, 40) / 10 : R.int(0, 6) * stap, n = 12;
  const w = i => rnd(start + i * stap, 6);
  const vak = R.pick([[3, 7, 10], [2, 5, 9], [4, 8, 11], [3, 6, 10]]);
  const labels = {}; [0, 1].forEach(i=>labels[i] = nf(w(i)));
  return { tekst:`<p>Vul aan. Bij elk streepje komt er telkens evenveel bij.</p>` + asFig(start, stap, n, labels, vak),
    vragen:vak.map(i=>({ a:w(i), label:'getal', w:'xs', toonA:nf(w(i)) })), sol:'+ ' + nf(stap) + ' per streepje: ' + rij(n, w).map(x=>nf(x)).join(', ') };
} });
const BEKERS = [[1000, 100, 50], [500, 100, 25], [500, 100, 20], [100, 20, 5], [100, 10, 2], [10, 1, .2], [250, 50, 10]];
K({ id:'a_beker', titel:'Lees de inhoud af', niv:2, maak(R){
  const twee = R.kies(BEKERS, 2).map(([mx, g, k])=>({ mx, g, k, v:rnd(R.int(1, Math.round(mx / k) - 2) * k, 6) }));
  return { fig:`<div class="naast">${twee.map((b, i)=>`<div class="naast-i">${maatbeker(b.mx, b.g, b.k, b.v, { kleur:i ? '#f6c945' : '#8fd3f0' })}<div class="fig-lbl">beker ${i + 1}</div></div>`).join('')}</div>`,
    tekst:'<p>Hoeveel ml zit er in elke maatbeker?</p><p class="klein">Kijk eerst hoeveel één klein streepje is.</p>',
    vragen:twee.map((b, i)=>({ t:`beker ${i + 1}:`, a:b.v, na:'ml', toonA:nf(b.v) + ' ml', hint:[{ t:`Tussen twee getallen (${nf(b.g)} ml) liggen ${Math.round(b.g / b.k)} stapjes. Eén klein streepje is`, a:b.k, na:'ml' }] })) };
} });
K({ id:'a_thermo', titel:'Lees de temperatuur af', niv:2, maak(R){
  const t = [R.int(-14, -1), R.int(-9, 14)]; if(t[0] === t[1]) t[1] = t[0] + 3;
  const stad = R.kies(['Brussel', 'Gent', 'Oslo', 'Wenen', 'Parijs', 'Madrid', 'Rome', 'Berlijn'], 2);
  return { fig:`<div class="naast">${t.map((v, i)=>`<div class="naast-i">${thermometer(-15, 15, v, { sc:7 })}<div class="fig-lbl">${stad[i]}</div></div>`).join('')}</div>`, tekst:'<p>Lees de temperatuur af.</p>',
    vragen:[{ t:`In ${stad[0]} is het`, a:t[0], na:'°C', toonA:minN(t[0]) + ' °C' }, { t:`In ${stad[1]} is het`, a:t[1], na:'°C', toonA:minN(t[1]) + ' °C' },
      { t:'Waar is het het koudst?', soort:'keuze', keuzes:stad, a:t[0] < t[1] ? 0 : 1 }] };
} });

/* ---------- 5 · Rangschikken ---------- */
const VGL = ['&lt;', '&gt;', '='];
const vgl = (a, b) => Math.abs(a - b) < 1e-9 ? 2 : a < b ? 0 : 1;
const vglVraag = (ta, tb, a, b) => ({ ta, tb, soort:'keuze', keuzes:VGL, a:vgl(a, b), toonA:`${ta} ${['<', '>', '='][vgl(a, b)]} ${tb}`, uitleg:'De bek van het teken hapt naar het grootste getal.' });
/* de paren als rijen in de tekst: getal · keuzeknoppen · getal */
const vglRijen = v => `<div class="vgl-rijen">${v.map((q, i)=>`<div class="vgl-rij"><span class="vgl l">${q.ta}</span>${slot(i)}<span class="vgl">${q.tb}</span></div>`).join('')}</div>`;
const vglKaart = (intro, v) => ({ tekst:intro + vglRijen(v), vragen:v });
K({ id:'rs_euro', titel:'Vergelijk de bedragen', niv:1, maak(R){
  const p = rij(3, i=>{ const x = R.int(100, 99999); const s = String(x).split(''); let y;
    if(i === 0){ const j = R.int(0, s.length - 2); [s[j], s[j + 1]] = [s[j + 1], s[j]]; y = +s.join(''); if(y === x || String(y).length !== String(x).length) y = x + 90; }
    else if(i === 1) y = x + R.pick([-1, 1]) * R.pick([1, 10, 100]);
    else y = R.int(100, 99999);
    return R.kans(.5) ? [x, y] : [y, x]; });
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p>', p.map(([a, b])=>vglVraag(eur(a, true), eur(b, true), a, b)));
} });
K({ id:'rs_komma', titel:'Vergelijk de kommagetallen', niv:1, maak(R){
  const p = [];
  const a1 = R.int(11, 99) / 10; if(R.kans(.5)) p.push([a1, a1, nf(a1), nf(a1, 2)]);
  const a2 = R.int(100, 999) / 100, b2 = rnd(Math.floor(a2 * 10) / 10 + .1, 2); p.push([a2, b2, nf(a2), nf(b2)]);
  const a3 = R.int(10, 99); if(p.length < 2) p.push([a3, a3, nf(a3), nf(a3, 1)]);
  const a4 = R.int(101, 999) / 10, b4 = rnd(a4 - R.int(1, 9) / 100 - .1, 2); p.push([a4, b4, nf(a4), nf(b4)]);
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p><p class="klein">Tip: vul aan met nullen tot er evenveel cijfers na de komma staan: 4,3 = 4,30.</p>',
    R.shuffle(p).map(([a, b, ta, tb])=>R.kans(.5) ? vglVraag('€ ' + ta, '€ ' + tb, a, b) : vglVraag('€ ' + tb, '€ ' + ta, b, a)));
} });
K({ id:'rs_temp', titel:'Vergelijk de temperaturen', niv:1, maak(R){
  const p = [[-R.int(10, 25), -R.int(2, 9)], [-R.int(2, 9), -R.int(2, 9)], [R.int(1, 9), -R.int(1, 9)]].map(q=>R.kans(.5) ? q : [q[1], q[0]]);
  return vglKaart('<p>Vul in. Kies uit &lt;, &gt; of =.</p><p class="klein">Denk aan een thermometer: hoe kouder, hoe kleiner het getal.</p>',
    p.map(([a, b])=>vglVraag(minN(a) + ' °C', minN(b) + ' °C', a, b)));
} });
K({ id:'rs_rij', titel:'Zet in de juiste volgorde', niv:2, maak(R){
  const basis = R.int(2, 8) * 1000 + R.int(0, 9) * 100; const c = String(R.int(100, 999)).split('');
  const nat = R.shuffle([0, 1, 2, 3].map(i=>{ const s = c.slice(); if(i){ const j = (i - 1) % 3, k = (j + 1) % 3; [s[j], s[k]] = [s[k], s[j]]; } return basis + +s.join(''); }).filter((x, i, a)=>a.indexOf(x) === i));
  const temp = R.kies([-12, -8, -5, -3, -1, 0, 2, 5, 8, 11], 5);
  const juistN = nat.map((x, i)=>[x, i]).sort((a, b)=>a[0] - b[0]).map(p=>p[1]);
  const juistT = temp.map((x, i)=>[x, i]).sort((a, b)=>a[0] - b[0]).map(p=>p[1]);
  return { tekst:'<p>Tik de getallen aan in de juiste volgorde.</p>', vragen:[
    volgorde(nat.map(leesbaar), juistN, { t:'Van <b>klein</b> naar <b>groot</b>:' }),
    volgorde(temp.map(t=>minN(t) + ' °C'), juistT, { t:'Van <b>koud</b> naar <b>warm</b>:', leeg:'Tik de temperaturen aan, van koud naar warm.' })] };
} });
K({ id:'rs_tabel', titel:'Wie heeft het meest?', niv:2, maak(R){
  const soort = R.int(0, 2), namen = R.namen(4);
  if(soort === 0){ const c = String(R.int(1, 9)) + R.kies(['0', '6', '7', '3'], 3).join(''); const perm = R.shuffle([c, c[0] + c[2] + c[1] + c[3], c[0] + c[3] + c[2] + c[1], c[0] + c[1] + c[3] + c[2]]).map(Number);
    const uniek = [...new Set(perm)]; while(uniek.length < 4) uniek.push(uniek[uniek.length - 1] + 9);
    const v = uniek.slice(0, 4); const max = v.indexOf(Math.max(...v)), min = v.indexOf(Math.min(...v));
    return { fig:tab(['naam', 'op de bankrekening'], namen.map((n, i)=>[n, eur(v[i], true)]), { l:true }), vragen:[
      { t:'Wie heeft het meeste geld?', soort:'keuze', keuzes:namen, a:max }, { t:'Wie heeft het minste geld?', soort:'keuze', keuzes:namen, a:min }] }; }
  if(soort === 1){ let v; do{ v = namen.map(()=>R.int(50, 99) / 10 + R.pick([0, R.int(1, 9) / 100])); } while(new Set(v.map(x=>nf(x))).size < 4);
    const max = v.indexOf(Math.max(...v)), min = v.indexOf(Math.min(...v));
    return { fig:tab(['naam', 'kogelstoten'], namen.map((n, i)=>[n, nf(v[i]) + ' m']), { l:true }), vragen:[
      { t:'Wie gooit het verst?', soort:'keuze', keuzes:namen, a:max }, { t:'Wie gooit het minst ver?', soort:'keuze', keuzes:namen, a:min }] }; }
  const steden = R.kies(['Helsinki', 'Stockholm', 'Brussel', 'Amsterdam', 'Oslo', 'Berlijn', 'Warschau', 'Praag'], 5); const t = R.kies([-9, -7, -6, -4, -2, -1, 1, 3, 4, 6], 5);
  const ref = R.int(0, 4); const warmer = t.map((x, i)=>x > t[ref] ? i : -1).filter(i=>i >= 0);
  if(!warmer.length) return KAARTEN.rs_tabel.maak(RNG(Math.floor(R.r() * 1e9) + 7));
  return { fig:tab(['stad', 'temperatuur'], steden.map((s, i)=>[s, minN(t[i]) + ' °C']), { l:true }), vragen:[
    { t:'In welke stad is het het koudst?', soort:'keuze', keuzes:steden, a:t.indexOf(Math.min(...t)) },
    { t:`In welke steden is het warmer dan in ${steden[ref]}?`, soort:'multi', keuzes:steden, a:warmer }] };
} });
K({ id:'rs_vraag', titel:'Wie of waar?', niv:2, maak(R){
  const [a, b] = R.namen(2); const g1 = R.int(100, 999) + R.int(1, 99) / 100; let g2 = +(String(Math.floor(g1)).split('').reverse().join('')) + R.int(1, 99) / 100; if(Math.abs(g1 - g2) < .01) g2 += 10;
  const [p1, p2] = R.kies(['Geel', 'Mol', 'Lier', 'Aalst', 'Ronse', 'Tielt', 'Eeklo', 'Hasselt'], 2), t1 = -R.int(1, 9); let t2 = -R.int(1, 9); if(t2 === t1) t2 = t1 - 2;
  const [c, d] = R.namen(2); const v1 = -R.int(1, 6); let v2 = -R.int(1, 6); if(v1 === v2) v2 = v1 + 2;
  return { vragen:[
    { t:`${a} heeft ${eur(g1)} en ${b} heeft ${eur(g2)}. Wie heeft het meeste geld?`, soort:'keuze', keuzes:[a, b], a:g1 > g2 ? 0 : 1 },
    { t:`In ${p1} is het ${minN(t1)} °C en in ${p2} is het ${minN(t2)} °C. Waar is het het koudst?`, soort:'keuze', keuzes:[p1, p2], a:t1 < t2 ? 0 : 1 },
    { t:`${c} parkeert op verdieping ${minN(v1)} en ${d} op verdieping ${minN(v2)}. Wie parkeert het laagst?`, soort:'keuze', keuzes:[c, d], a:v1 < v2 ? 0 : 1 }] };
} });

/* ---------- 6 · Afronden ---------- */
function afrondKaart(R, s){
  /* s = 10 (tiental), 100 (honderdtal) of 1 (natuurlijk getal: stappen van 0,1) */
  const klein = s === 1 ? .1 : s / 10;
  let laag = s === 1 ? R.int(1, 60) : R.int(s === 10 ? 2 : 1, s === 10 ? 99 : 79) * s, i = R.int(1, 9);
  if(R.kans(.15)) i = 5;
  const x = rnd(laag + i * klein, 6), hoog = laag + s, af = i >= 5 ? hoog : laag;
  const naam = s === 10 ? 'tiental' : s === 100 ? 'honderdtal' : 'natuurlijk getal';
  const extra = rij(1, ()=>{ const y = s === 1 ? rnd(R.int(10, 999) / R.pick([10, 100]), 6) : R.int(s === 10 ? 11 : 101, s === 10 ? 9999 : 99999); if(y % s === 0) return { y:y + klein * 3 }; return { y }; }).map(o=>o.y);
  const afr1 = y => Math.round(y / s + 1e-9) * s;
  return { tekst:`<p>Rond <b>${nf(x)}</b> af tot op een <b>${naam}</b>. Tussen welke twee getallen ligt het?</p>` + asFig(laag, klein, 11, {}, [0, 10], { punten:[{ i, n:nf(x) }] }),
    vragen:[{ a:laag, label:'kleiner ' + naam, toonA:nf(laag) }, { a:hoog, label:'groter ' + naam, toonA:nf(hoog) },
      { t:`Welk ${naam} ligt het dichtst bij ${nf(x)}? ${nf(x)} ≈`, a:af, uitleg:i === 5 ? 'Het getal ligt juist in het midden. Afspraak: dan rond je af naar boven.' : `Kijk op de getallenas: ligt ${nf(x)} dichter bij ${nf(laag)} of bij ${nf(hoog)}?` },
      ...extra.map(y=>({ t:`Rond ${nf(y)} af tot op een ${naam}: ≈`, a:afr1(y), toonA:nf(afr1(y)) }))],
    sol:`${nf(x)} ligt tussen ${nf(laag)} en ${nf(hoog)}. Het dichtst bij: <b>${nf(af)}</b>.${i === 5 ? ' (Juist in het midden: naar boven.)' : ''}<br>` + extra.map(y=>`${nf(y)} ≈ ${nf(afr1(y))}`).join('<br>') };
}
K({ id:'af_tien', titel:'Afronden tot op een tiental', niv:1, maak:R=>afrondKaart(R, 10) });
K({ id:'af_honderd', titel:'Afronden tot op een honderdtal', niv:1, maak:R=>afrondKaart(R, 100) });
K({ id:'af_nat', titel:'Afronden tot op een natuurlijk getal', niv:1, maak:R=>afrondKaart(R, 1) });
const SPULLEN = [['mixer', 20, 90], ['kruiwagen', 60, 190], ['T-shirt', 9, 39], ['koptelefoon', 30, 250], ['konijnenhok', 40, 160], ['sneakers', 50, 180], ['boormachine', 40, 140],
  ['elektrische step', 200, 690], ['elektrische fiets', 900, 2900], ['microgolfoven', 90, 480], ['tv', 290, 1490], ['laptop', 300, 1300], ['gsm', 150, 990], ['scooter', 1500, 3800]];
const KLEIN = [['kauwgom', 1, 6], ['brood', 2, 5], ['drinkbus', 6, 19], ['hondenmand', 15, 45], ['zakje snoep', 1, 4], ['pak koekjes', 2, 6]];
K({ id:'af_prijzen', titel:'Rond de prijzen af', niv:2, maak(R){
  const tien = R.kies(SPULLEN.filter(s=>s[2] < 700), 2), hon = R.kies(SPULLEN.filter(s=>s[1] >= 90 && !tien.includes(s)), 2), heel = R.kies(KLEIN, 2);
  const p = (s, g) => { let x; do{ x = R.int(s[1], s[2]); } while(x % g === 0); return x; };
  const v = [];
  tien.slice(0, 1).forEach(s=>{ const x = p(s, 10); v.push({ t:`${s[0]} ${eur(x, true)} → tiental:`, voor:'€', a:Math.round(x / 10) * 10 }); });
  hon.forEach(s=>{ const x = p(s, 100); v.push({ t:`${s[0]} ${eur(x, true)} → honderdtal:`, voor:'€', a:Math.round(x / 100) * 100 }); });
  heel.slice(0, 1).forEach(s=>{ const x = R.int(s[1] * 100, s[2] * 100 - 1) / 100; v.push({ t:`${s[0]} ${eur(x)} → hele euro:`, voor:'€', a:Math.round(x + 1e-9) }); });
  return { tekst:'<p>Rond de prijzen af zoals gevraagd.</p>', q2:true, vragen:v.map(o=>Object.assign(o, { uitleg:'Kijk tussen welke twee getallen de prijs ligt en neem het dichtste. Juist in het midden: naar boven.' })) };
} });
K({ id:'af_zin', titel:'Ongeveer', niv:2, maak(R){
  const s = [];
  const berg = R.pick([['De Mont Blanc', 4500, 4900], ['De Kilimanjaro', 5600, 5990], ['De Mount Everest', 8600, 8890], ['De Aconcagua', 6700, 6990]]); const h = R.int(berg[1], berg[2]);
  s.push({ t:`${berg[0]} is ${leesbaar(h)} m hoog. Rond af tot op een honderdtal. Hij is ongeveer`, a:Math.round(h / 100) * 100, na:'m' });
  const stad = R.pick(['Parijs', 'Rome', 'Madrid', 'Athene', 'Berlijn', 'Wenen']); const km = R.int(301, 2999);
  s.push({ t:`Van Brussel naar ${stad} is het ${leesbaar(km)} km. Rond af tot op een honderdtal. Ongeveer`, a:Math.round(km / 100) * 100, na:'km' });
  const toe = R.int(12000, 49999), [p1, p2] = R.kies(['Gent', 'Club Brugge', 'Antwerp', 'Genk', 'Anderlecht', 'Standard'], 2);
  s.push({ t:`Bij de match ${p1} – ${p2} waren er ${leesbaar(toe)} toeschouwers. Rond af tot op een duizendtal. Ongeveer`, a:Math.round(toe / 1000) * 1000, na:'toeschouwers', w:'md' });
  const wie = R.naam(), b = R.int(101, 9999); s.push({ t:`${wie} heeft ${eur(b, true)} op de bankrekening. Rond af tot op een tiental. Ongeveer`, voor:'€', a:Math.round(b / 10) * 10 });
  return { vragen:s.map(o=>Object.assign({ w:'md' }, o)) };
} });

/* ---------- 7 · Problemen oplossen ---------- */
K({ id:'pr_veld', titel:'Patronen in het honderdveld', niv:1, maak(R){
  const perKolom = R.kans(.5); const toon = new Set();
  for(let i = 1; i <= 10; i++){ toon.add(perKolom ? i : i); toon.add(perKolom ? (i - 1) * 10 + 1 : (i - 1) * 10 + 1); }
  toon.add(100); R.kies(rij(100, i=>i + 1), 4).forEach(g=>toon.add(g));
  const L = 'ABCD'.split(''), letters = {}; const kandidaten = rij(100, i=>i + 1).filter(g=>!toon.has(g));
  const gekozen = R.kies(kandidaten, 4).sort((a, b)=>a - b); gekozen.forEach((g, i)=>letters[g] = L[i]);
  return { fig:honderdveld(perKolom, toon, letters), tekst:`<p>De getallen 1 tot 100 staan in het honderdveld${perKolom ? ', <b>per kolom</b> van boven naar beneden' : ', <b>per rij</b> van links naar rechts'}.</p><p>Welke getallen horen bij de letters?</p>`, q2:true,
    vragen:gekozen.map((g, i)=>({ t:`${L[i]} =`, a:g, uitleg:perKolom ? 'Naar beneden: +1. Naar rechts: +10.' : 'Naar rechts: +1. Naar beneden: +10.' })),
    hint:[{ t:perKolom ? 'Hoeveel komt erbij als je één vakje naar rechts gaat?' : 'Hoeveel komt erbij als je één vakje naar beneden gaat?', a:10 }] };
} });
K({ id:'pr_kast', titel:'De lockers in het zwembad', niv:2, maak(R){
  const rijen = R.int(3, 4), kol = 4, s = R.int(10, 70);
  const nr = (r, k) => s + k * rijen + r;
  const alle = []; for(let k = 0; k < kol; k++) for(let r = 0; r < rijen; r++) alle.push([r, k]);
  const zicht = new Set(); [0, 1].forEach(r=>zicht.add('0,' + r)); zicht.add(`${rijen - 1},0`); zicht.add('0,1'); zicht.add(`1,1`); zicht.add(`${rijen - 1},1`);
  const vraagCel = R.kies(alle.filter(([r, k])=>!zicht.has(r + ',' + k) && k >= 1), 3);
  const L = 'ABC';
  let fig = '<div class="kasten">';
  for(let r = 0; r < rijen; r++){ for(let k = 0; k < kol; k++){ const i = vraagCel.findIndex(([a, b])=>a === r && b === k); fig += `<div class="kast">${i >= 0 ? `<b class="kl">${L[i]}</b>` : zicht.has(r + ',' + k) || (k === 0) ? `<b>${nr(r, k)}</b>` : '<span class="kq"></span>'}</div>`; } }
  fig += '</div>';
  return { fig, tekst:'<p>Op sommige lockers is het getal niet meer leesbaar.</p><p>Welke getallen horen bij de letters?</p>',
    vragen:vraagCel.map(([r, k], i)=>({ t:`${L[i]} =`, a:nr(r, k), uitleg:`Naar beneden: +1. Eén kolom naar rechts: +${rijen}.` })),
    hint:[{ t:'Hoeveel komt erbij als je één kolom naar rechts gaat?', a:rijen }] };
} });
K({ id:'pr_huis', titel:'Huisnummers', niv:2, maak(R){
  const start = R.int(20, 160) * 2 + R.pick([0, 1]), n = 7, nr = i => start + 2 * i;
  const j = R.int(2, 4), wie = R.naam(), vriend = R.naam(), r = R.int(1, n - 1 - j), l = R.int(1, j);
  let fig = '<div class="huizen">'; for(let i = 0; i < n; i++) fig += `<div class="huis"><div class="dak"></div><div class="gevel">${i === j ? `<b>${nr(i)}</b>` : i === 0 ? `<b>${nr(0)}</b>` : '<span>?</span>'}</div></div>`; fig += '</div>';
  return { fig, boven:true, tekst:`<p>${wie} woont op nummer <b>${nr(j)}</b>. Aan deze kant van de straat gaan de huisnummers telkens <b>2</b> omhoog naar rechts.</p>`,
    vragen:[{ t:`${vriend} woont ${W_EEN[r]} ${r === 1 ? 'huis' : 'huizen'} verder naar rechts. Welk huisnummer?`, a:nr(j + r) },
      { t:`Oma woont ${W_EEN[l]} ${l === 1 ? 'huis' : 'huizen'} naar links. Welk huisnummer?`, a:nr(j - l) },
      { t:'Welk huisnummer heeft het laatste huis rechts?', a:nr(n - 1) }].map(o=>Object.assign(o, { uitleg:'Elk huis verder is +2. Naar links: –2.' })) };
} });
/* wie is wie: auto's met kleur, open dak en elektrisch; aanwijzingen tot er maar één oplossing is */
function perms(a){ if(a.length <= 1) return [a]; const u = []; a.forEach((x, i)=>perms(a.slice(0, i).concat(a.slice(i + 1))).forEach(p=>u.push([x].concat(p)))); return u; }
K({ id:'pr_wie', titel:'Wie rijdt met welke auto?', niv:2, maak(R){
  const kleuren = R.kies(Object.keys(AUTO_KLEUR), 3);
  let autos; do{ autos = rij(5, ()=>({ kleur:R.pick(kleuren), open:R.kans(.4), elek:R.kans(.45) })); } while(new Set(autos.map(a=>a.kleur + a.open + a.elek)).size < 5);
  const namen = R.namen(5), opl = R.shuffle([0, 1, 2, 3, 4]);   /* opl[p] = auto van persoon p */
  const pool = [];
  namen.forEach((n, p)=>{ const a = autos[opl[p]];
    pool.push({ t:`De auto van ${n} is ${a.kleur}.`, f:(q)=>autos[q[p]].kleur === a.kleur });
    kleuren.filter(k=>k !== a.kleur).forEach(k=>pool.push({ t:`De auto van ${n} is niet ${k}.`, f:q=>autos[q[p]].kleur !== k }));
    pool.push({ t:a.open ? `${n} rijdt in een auto met open dak.` : `${n} rijdt niet in een auto met open dak.`, f:q=>autos[q[p]].open === a.open });
    pool.push({ t:a.elek ? `${n} rijdt elektrisch.` : `${n} rijdt niet elektrisch.`, f:q=>autos[q[p]].elek === a.elek }); });
  const alle = perms([0, 1, 2, 3, 4]); const telOpl = cl => alle.filter(q=>cl.every(c=>c.f(q))).length;
  let cl = []; const rest = R.shuffle(pool);
  while(telOpl(cl) > 1 && rest.length) cl.push(rest.pop());
  for(let i = cl.length - 1; i >= 0; i--){ const z = cl.slice(0, i).concat(cl.slice(i + 1)); if(telOpl(z) === 1) cl = z; }
  const persVan = c => opl.indexOf(c);
  const autoRij = `<div class="autos">${autos.map((a, c)=>`<div class="auto">${autoSvg(a, c + 1)}<span data-v="${c}"></span></div>`).join('')}</div>`;
  return { boven:true, fig:`<ul class="aanw">${R.shuffle(cl).map(c=>`<li>${c.t}</li>`).join('')}</ul>`, tekst:`<p>${namen.slice(0, 4).join(', ')} en ${namen[4]} hebben elk een auto. Lees de aanwijzingen en kies onder elke auto de juiste naam.</p>` + autoRij,
    vragen:autos.map((a, c)=>keuzelijst(namen, persVan(c), { label:'naam bij auto ' + (c + 1) })),
    sol:autos.map((a, c)=>`auto ${c + 1}: ${namen[persVan(c)]}`).join('<br>') };
} });

/* ---------- Puzzels (tellen niet mee) ---------- */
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
