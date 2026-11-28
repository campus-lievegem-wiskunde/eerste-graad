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
