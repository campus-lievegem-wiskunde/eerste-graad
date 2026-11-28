/* ---------- 1B MODULE 1: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'lezen', nav:'Lezen en schrijven', title:'Getallen lezen en schrijven', ic:'lezen', tip:'Getallen lees je makkelijker als je de cijfers in groepjes van <b>drie</b> zet, van achter naar voor: 3 205 817.', kaarten:['l_soort', 'l_leesbaar', 'l_woorden', 'l_dictee', 'l_maak', 'l_kan'], verd:['r_naar', 'r_van'] },
  { id:'rang', nav:'Rang en waarde', title:'Rang en waarde van een cijfer', ic:'rang', tip:'M · HD · TD · D · H · T · E , t · h. Het cijfer vóór de komma is het cijfer van de <b>eenheden</b>.', kaarten:['rw_eenheid', 'rw_tabel', 'rw_rang', 'rw_splits', 'rw_vorm', 'rw_kleur'] },
  { id:'geld', nav:'Geld', title:'Geld', ic:'geld', tip:'Bij euro schrijven we <b>twee cijfers</b> na de komma: € 5,05.', kaarten:['g_komma', 'g_waarde', 'g_tel', 'g_munten', 'g_gepast'] },
  { id:'as', nav:'Getallenas en aflezen', title:'De getallenas en aflezen', ic:'as', tip:'Hoe meer naar rechts op de getallenas, hoe groter het getal. Kijk altijd eerst hoeveel <b>één streepje</b> is.', kaarten:['a_as', 'a_klik', 'a_reeks', 'a_beker', 'a_thermo'] },
  { id:'rangschik', nav:'Rangschikken', title:'Getallen rangschikken', ic:'rangschik', tip:'&lt; is kleiner dan, &gt; is groter dan, = is gelijk aan. De bek hapt naar het grootste getal.', kaarten:['rs_euro', 'rs_komma', 'rs_temp', 'rs_rij', 'rs_tabel', 'rs_vraag'] },
  { id:'afronden', nav:'Afronden', title:'Getallen afronden', ic:'schat', tip:'Kijk tussen welke twee getallen je getal ligt en neem het dichtste. Juist in het midden? Dan rond je af <b>naar boven</b>.', kaarten:['af_tien', 'af_honderd', 'af_nat', 'af_prijzen', 'af_zin'] },
  { id:'problemen', nav:'Problemen oplossen', title:'Problemen oplossen', ic:'vraag', tip:'Zoek het <b>patroon</b>. Lukt het niet van voor naar achter? Lees de opgave dan in een andere volgorde.', kaarten:['pr_veld', 'pr_kast', 'pr_huis', 'pr_wie'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_som', 'pz_sud4'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets getallen', ic:'toets', soort:'toets', sepBefore:true, tip:'Je mag <b>geen</b> rekenmachine gebruiken. Deel 2 (Romeinse cijfers) is Verdieping.' }
];
const TOETS = { titel:'Proeftoets getallen', kaarten:['g_waarde', 'g_komma', 'a_as', 'rs_euro', 'rs_temp', 'rs_vraag', 'g_tel', 'af_prijzen', 'a_beker', 'pr_veld', 'pr_wie'],
  verd:['r_naar', 'r_van'], verdTitel:'Romeinse cijfers',
  kan:{ g_waarde:'de waarde en de rang van een cijfer in een getal geven', g_komma:'bedragen schrijven als een kommagetal', a_as:'getallen op een getallenas plaatsen', a_beker:'een maatbeker aflezen',
    rs_euro:'getallen rangschikken', rs_temp:'getallen rangschikken', rs_vraag:'getallen rangschikken', g_tel:'geld tellen', af_prijzen:'getallen afronden',
    pr_veld:'patronen herkennen', pr_wie:'een probleem oplossen door de opgave in een andere volgorde te lezen', r_naar:'getallen schrijven in Romeinse cijfers', r_van:'Romeinse cijfers lezen' } };
const QUIZ = [
  R=>{ const x = R.int(10000, 999999); return { t:`Schrijf leesbaar: ${x}`, a:leesbaar(x), soort:'tekst' }; },
  R=>{ const x = R.int(1001, 99999); return { t:`${inWoorden(x)} =`, a:x }; },
  R=>{ const x = R.int(1000, 9999), i = R.int(0, 3), r = ['D', 'H', 'T', 'E'][i]; return { t:`Het cijfer van de ${r} in ${leesbaar(x)} =`, a:+String(x)[i] }; },
  R=>{ const e = R.int(2, 40), c = R.pick([5, 7, 9, 20, 50]); return { t:`${e} euro en ${c} cent =`, voor:'€', a:e + c / 100, geld:true }; },
  R=>{ const x = R.int(101, 9999); if(x % 10 === 0) return { t:`Rond ${leesbaar(x + 3)} af tot op een tiental:`, a:Math.round((x + 3) / 10) * 10 }; return { t:`Rond ${leesbaar(x)} af tot op een tiental:`, a:Math.round(x / 10) * 10 }; },
  R=>{ const x = R.int(101, 9999) + 1; return { t:`Rond ${leesbaar(x)} af tot op een honderdtal:`, a:Math.round(x / 100) * 100 }; },
  R=>{ const x = R.int(11, 999) / 10; return { t:`Rond € ${nf(x)} af tot op een hele euro:`, voor:'€', a:Math.round(x + 1e-9) }; },
  R=>{ const c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], 4); return { t:`Het grootste getal met de cijfers ${c.join(', ')} =`, a:+c.slice().sort((a, b)=>b - a).join('') }; },
  R=>{ const a = -R.int(1, 12), b = -R.int(1, 12); if(a === b) return { t:`Welke temperatuur is het koudst: ${minN(a)} °C of ${minN(a - 2)} °C?`, a:a - 2, na:'°C' }; return { t:`Welke temperatuur is het koudst: ${minN(a)} °C of ${minN(b)} °C?`, a:Math.min(a, b), na:'°C' }; },
  R=>{ const d = R.int(1, 9), x = R.int(1, 9); return { t:`${d} D + ${x} E =`, a:d * 1000 + x }; },
  R=>{ const a = R.int(11, 99) / 10, b = rnd(a + R.pick([-1, 1]) * R.int(1, 9) / 100, 2); return { t:`Welk getal is het grootst: ${nf(a)} of ${nf(b)}?`, a:Math.max(a, b) }; }
];
