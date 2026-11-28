/* ---------- 1B MODULE 5: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'tabel', nav:'Tabellen lezen', title:'Tabellen lezen', ic:'rooster', tip:'Zoek de juiste <b>rij</b> en de juiste <b>kolom</b>. Waar ze kruisen, staat het antwoord.', kaarten:['t_lees', 't_ijs'] },
  { id:'grafiek', nav:'Grafieken lezen', title:'Grafieken lezen', ic:'gem', tip:'Lees de titel en de assen. Volg de bovenkant van een staaf of een bolletje naar de as links.', kaarten:['g_staaf', 'g_cirkel', 'g_lijn', 'g_beeld', 'g_dubbel', 'g_waar'] },
  { id:'freq', nav:'Frequentietabel', title:'Frequentietabel', ic:'rangschik', tip:'In een frequentietabel zie je <b>hoeveel keer</b> een gegeven voorkomt.', kaarten:['f_tabel', 'f_lijst'] },
  { id:'maken', nav:'Een staafdiagram maken', title:'Zelf een staafdiagram maken', ic:'teken', tip:'Tik in een kolom op de juiste hoogte, of sleep het oranje streepje van de staaf.', kaarten:['mk_staaf', 'mk_lijst'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_som', 'pz_sud4'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets grafieken', ic:'toets', soort:'toets', sepBefore:true, tip:'Zoals de toets: een cirkeldiagram en een staafdiagram lezen, een tabel invullen en vergelijken.' }
];
const TOETS = { titel:'Proeftoets grafieken', kaarten:['g_cirkel', 'g_staaf', 'g_dubbel', 't_lees', 'g_lijn', 'f_tabel', 'mk_staaf'],
  kan:{ g_cirkel:'een cirkeldiagram lezen', g_staaf:'een staafdiagram lezen', g_dubbel:'prijzen vergelijken in een staafdiagram', t_lees:'een tabel lezen en prijzen vergelijken', g_lijn:'een lijndiagram lezen', f_tabel:'een frequentietabel maken', mk_staaf:'een staafdiagram maken' } };
const QUIZ = [
  R=>{ const w = rij(4, ()=>R.int(1, 9)); return { t:`In een tabel staan de aantallen ${w.join(', ')}. Hoeveel samen?`, a:som(w) }; },
  R=>{ const a = R.int(150, 250), b = R.int(60, a - 20); return { t:`Prijsverschil tussen € ${nf(a / 100, 2)} en € ${nf(b / 100, 2)} in cent?`, a:a - b, na:'cent' }; },
  R=>{ const e = R.pick([10, 20, 50]), n = R.int(2, 6); return { t:`Eén icoontje staat voor ${e}. Hoeveel is ${n} icoontjes?`, a:e * n }; },
  R=>{ const a = R.int(2, 9); return { t:`Het dubbel van ${a} jongeren =`, a:2 * a }; },
  R=>{ const w = R.kies([3, 5, 6, 8, 9, 11], 4); return { t:`Welk getal is het grootst: ${w.join(', ')}?`, a:Math.max(...w) }; },
  R=>{ const a = R.int(15, 25), b = R.int(8, a - 2); return { t:`Zaterdag ${a} °C, maandag ${b} °C. Hoeveel graden verschil?`, a:a - b, na:'°C' }; },
  R=>{ const c = R.pick([['blauw, rood, blauw, groen, blauw', 'blauw', 3], ['kat, hond, kat, kat, vis, hond', 'kat', 3], ['ja, nee, ja, ja, nee', 'ja', 3]]); return { t:`Hoeveel keer komt ${c[1]} voor? ${c[0]}`, a:c[2] }; },
  R=>{ const a = R.int(2, 9); return { t:`3 keer meer dan ${a} =`, a:3 * a }; },
  R=>{ const a = R.int(11, 30), b = R.int(2, 10); return { t:`Van ${a} jongeren kiezen ${b} thee. Hoeveel kiezen geen thee?`, a:a - b }; },
  R=>{ const a = R.int(2, 9) * 2; return { t:`De helft van ${a} jongeren =`, a:a / 2 }; }
];
