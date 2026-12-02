/* ---------- 2B MODULE 7: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'zijden', nav:'Zijden, basis en hoogte', title:'Zijden, hoeken, basis en hoogte', ic:'hoek', tip:'De <b>hoogte</b> vertrekt in het hoekpunt tegenover de basis en staat <b>loodrecht</b> op de basis.', kaarten:['z_namen', 'z_hoogte', 'z_meet'] },
  { id:'soorten', nav:'Soorten driehoeken', title:'Soorten driehoeken', ic:'vlak', tip:'Volgens de zijden: gelijkzijdig, gelijkbenig, ongelijkbenig. Volgens de hoeken: scherphoekig, rechthoekig, stomphoekig.', kaarten:['s_zijden', 's_hoeken', 's_beide', 's_waar'] },
  { id:'omtrek', nav:'Omtrek', title:'De omtrek van een driehoek', ic:'lengte', rm:true, tip:'Omtrek = zijde 1 + zijde 2 + zijde 3. Zet eerst alles in dezelfde eenheid.', kaarten:['o_tabel', 'o_eenheid', 'o_vraag'] },
  { id:'opp', nav:'Oppervlakte', title:'De oppervlakte van een driehoek', ic:'opp', rm:true, tip:'Oppervlakte driehoek = <b>basis x hoogte : 2</b>.', kaarten:['p_formule', 'p_rooster', 'p_vraag', 'p_terug'] },
  { id:'tekenen', nav:'Driehoeken tekenen', title:'Driehoeken tekenen', ic:'teken', tip:'Tik de hoekpunten aan op het rooster: elk hokje is 1 cm. Met de passer teken je in de klas.', kaarten:['t_soort', 't_maten', 't_passer'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels: raad slim en probeer', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_raad', 'pz_hand'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets driehoek', ic:'toets', soort:'toets', sepBefore:true, rm:true, tip:'Zoals toets 7.1: soorten driehoeken, basis en hoogte, omtrek, oppervlakte en tekenen.' }
];
const TOETS = { titel:'Proeftoets driehoek', kaarten:['s_beide', 'z_hoogte', 'o_tabel', 'p_rooster', 'o_eenheid', 'p_vraag', 't_soort', 't_maten'],
  kan:{ s_beide:'driehoeken benoemen volgens de zijden en de hoeken', z_hoogte:'de basis en de hoogte van een driehoek aanduiden', o_tabel:'de omtrek van een driehoek berekenen', o_eenheid:'de omtrek van een driehoek berekenen',
    p_rooster:'de oppervlakte van een driehoek berekenen', p_vraag:'vraagstukken over de oppervlakte van een driehoek oplossen', t_soort:'een driehoek tekenen', t_maten:'een driehoek op schaal tekenen' } };
const QUIZ = [
  R=>{ const a = R.int(3, 9), b = R.int(3, 9), c = R.int(3, 9); return { t:`Omtrek driehoek met zijden ${a} cm, ${b} cm en ${c} cm =`, a:a + b + c, na:'cm' }; },
  R=>{ const b = R.int(2, 9) * 2, h = R.int(2, 9); return { t:`Oppervlakte driehoek: basis ${b} cm, hoogte ${h} cm =`, a:b * h / 2, na:'cm²' }; },
  R=>({ t:'Hoeveel gelijke zijden heeft een gelijkbenige driehoek minstens?', a:2 }),
  R=>({ t:'Hoeveel graden is een rechte hoek?', a:90, na:'°' }),
  R=>({ t:'Hoeveel gelijke zijden heeft een gelijkzijdige driehoek?', a:3 }),
  R=>{ const n = R.int(3, 6); return { t:`Hoeveel keer schudden ${n} mensen elkaar de hand?`, a:n * (n - 1) / 2 }; },
  R=>{ const x = R.int(2, 9) * 100; return { t:`${x} cm = … m`, a:x / 100, na:'m' }; },
  R=>{ const x = R.int(2, 9) * 100; return { t:`${x} cm² = … dm²`, a:x / 100, na:'dm²' }; },
  R=>{ const a = R.int(30, 90); return { t:`Een hoek van ${a}° is scherp, recht of stomp? (typ scherp, recht of stomp)`, a:'scherp', soort:'tekst' }; },
  R=>{ const s = R.int(4, 9); return { t:`Omtrek gelijkzijdige driehoek met zijde ${s} cm =`, a:3 * s, na:'cm' }; }
];
