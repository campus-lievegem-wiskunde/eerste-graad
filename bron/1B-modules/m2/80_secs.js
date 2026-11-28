/* ---------- 1B MODULE 2: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'handig', nav:'Handig rekenen', title:'Handig optellen en aftrekken', ic:'reken', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Schrijf tussenstappen op een kladblad.', kaarten:['h_plus', 'h_min', 'h_nul', 'h_kies'] },
  { id:'tafels', nav:'Maaltafels', title:'Maaltafels en deeltafels', ic:'tafel', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Ken je de tafels vlot? Dan reken je overal sneller.', kaarten:['t_mix', 't_deel', 't_rooster', 't_keer', 't_rest'] },
  { id:'maaldeel', nav:'Vermenigvuldigen en delen', title:'Vermenigvuldigen en delen', ic:'maal', tip:'Je mag <b>geen</b> rekenmachine gebruiken. x 10: het getal wordt groter. : 10: het getal wordt kleiner.', kaarten:['v_10', 'v_d10', 'v_dubbel', 'v_nullen', 'v_ctx'] },
  { id:'negatief', nav:'Negatieve getallen', title:'Rekenen met negatieve getallen', ic:'min', tip:'Gebruik de getallenas: optellen (warmer, naar boven) is naar <b>rechts</b>, aftrekken (kouder, naar beneden) is naar <b>links</b>.', kaarten:['n_temp', 'n_lift', 'n_verschil'] },
  { id:'taal', nav:'Wiskundetaal', title:'Wiskundetaal', ic:'lezen', tip:'Som: + · verschil: – · product: x · quotiënt: :', kaarten:['w_bew', 'w_vraag', 'w_termen'] },
  { id:'schatten', nav:'Schatten', title:'Schatten', ic:'schat', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Rond de getallen af en reken met de afgeronde getallen.', kaarten:['s_winkel', 's_lijst'] },
  { id:'rekmach', nav:'Rekenmachine en zinvol afronden', title:'Rekenmachine en zinvol afronden', ic:'rm', rm:true, tip:'Schat eerst, reken dan uit. Bij zinvol afronden: denk na of je naar boven of naar beneden afrondt.', kaarten:['r_schat', 'r_kg', 'r_uitstap', 'z_nodig', 'z_ploeg'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_piramide', 'pz_beeld', 'pz_som'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets rekenen', ic:'toets', soort:'toets', sepBefore:true, rm:true, tip:'Deel 1: <b>zonder</b> rekenmachine. Deel 2: met de rekenmachine.' }
];
const TOETS = { titel:'Proeftoets rekenen', kaarten:['h_plus', 'h_min', 'h_nul', 't_mix', 'v_10', 'v_d10', 'v_dubbel', 'v_ctx', 'n_temp', 's_winkel', 'r_kg', 'r_uitstap', 'z_nodig', 'n_lift'],
  koppen:{ 0:'<h3>Deel 1 · zonder rekenmachine</h3><p>Reken uit het hoofd of op een kladblad.</p>', 10:'<h3>Deel 2 · met rekenmachine</h3><p>Nu mag je de rekenmachine gebruiken. Schrijf je tussenstappen op een kladblad.</p>' },
  kan:{ h_plus:'handig optellen', h_min:'handig aftrekken', h_nul:'rekenen met nullen', t_mix:'de maaltafels', v_10:'vermenigvuldigen met 10, 100 en 1 000', v_d10:'delen door 10, 100 en 1 000',
    v_dubbel:'het dubbel en de helft berekenen', v_ctx:'vraagstukken oplossen met vermenigvuldigen en delen', n_temp:'rekenen met negatieve getallen', n_lift:'rekenen met negatieve getallen',
    s_winkel:'een uitkomst schatten', r_kg:'vraagstukken oplossen met de rekenmachine', r_uitstap:'vraagstukken oplossen met de rekenmachine', z_nodig:'zinvol afronden' } };
const QUIZ = [
  R=>{ const a = R.int(2, 10), b = R.int(2, 10); return { t:`${a} x ${b} =`, a:a * b }; },
  R=>{ const d = R.int(2, 9), q = R.int(2, 10); return { t:`${d * q} : ${d} =`, a:q }; },
  R=>{ const a = R.int(21, 89), b = R.int(5, 9); return { t:`${a} + ${b} =`, a:a + b }; },
  R=>{ const a = R.int(41, 99), b = R.int(12, 39); return { t:`${a} – ${b} =`, a:a - b }; },
  R=>{ const a = R.int(11, 99) / 10, m = R.pick([10, 100]); return { t:`${nf(a)} x ${m} =`, a:rnd(a * m) }; },
  R=>{ const a = R.int(11, 99), m = R.pick([10, 100]); return { t:`${a} : ${m} =`, a:rnd(a / m) }; },
  R=>{ const a = R.int(13, 49); return { t:`Het dubbel van ${a} =`, a:a * 2 }; },
  R=>{ const a = R.int(21, 99) * 2; return { t:`De helft van ${a} =`, a:a / 2 }; },
  R=>{ const t = -R.int(1, 6), d = R.int(2, 9); return { t:`Het is ${minN(t)} °C. Het wordt ${d} °C warmer. Hoeveel graden is het dan?`, a:t + d, na:'°C' }; },
  R=>{ const p = R.int(3, 6), n = p * R.int(2, 5) + R.int(1, p - 1); return { t:`${n} personen, ${p} per auto. Hoeveel auto's minstens?`, a:Math.ceil(n / p) }; },
  R=>{ const a = R.int(2, 9), b = R.int(2, 9); return { t:`${a * 10} x ${b * 10} =`, a:a * b * 100 }; }
];
