/* ---------- 1B MODULE 4: onderdelen, proeftoets en snelle quiz ----------
   Nieuwe kaarten altijd achteraan een onderdeel toevoegen; kaart-id's nooit hernoemen (opslagsleutel en vraag-id). */
const SECS = [
  { id:'maten', nav:'Inhoudsmaten', title:'Inhoudsmaten', ic:'inhoud', tip:'Van groot naar klein: <b>l – dl – cl – ml</b>. In een brik melk zit 1 liter.', kaarten:['im_kies', 'im_meer', 'im_rij'] },
  { id:'aflezen', nav:'Meten en aflezen', title:'Meten en aflezen', ic:'meet', tip:'Kijk eerst hoeveel <b>één klein streepje</b> is. Daarna lees je af.', kaarten:['a_beker', 'a_spuit', 'a_aanduiden', 'a_liter'] },
  { id:'schat', nav:'Referentiematen en schatten', title:'Referentiematen en schatten', ic:'schat', tip:'bad ≈ 100 l · emmer ≈ 10 l · brik melk = 1 l · koffiekopje ≈ 1 dl · eetlepel ≈ 1 cl', kaarten:['s_ref', 's_schat'] },
  { id:'herleiden', nav:'Herleiden', title:'Inhoudsmaten herleiden', ic:'trap', tip:'Gebruik de <b>trap</b>: elke trede naar beneden x 10, elke trede naar boven : 10. Lukt het niet? Klik op 💡 Hint.', kaarten:['hl_basis', 'hl_komma', 'hl_zin'] },
  { id:'vraag', nav:'Vraagstukken', title:'Vraagstukken over inhoud', ic:'vraag', tip:'Zet eerst alles in <b>dezelfde eenheid</b>. Denk na: rond je naar boven of naar beneden af?', kaarten:['v_glazen', 'v_verhouding', 'v_zinvol', 'v_feest'] },
  { id:'puzzels', nav:'Puzzels', title:'Puzzels', ic:'puzzel', telt:false, tip:'Puzzels om je hersenen te trainen. Ze tellen niet mee voor je resultaten.', kaarten:['pz_som', 'pz_sud4'] },
  { id:'quiz', nav:'Snelle quiz', title:'Snelle quiz', ic:'quiz', soort:'quiz', telt:false },
  { id:'toets', nav:'Proeftoets', title:'Proeftoets inhoud', ic:'toets', soort:'toets', sepBefore:true, tip:'Zoals de grote toets: inhoudsmaten, aflezen, herleiden en vraagstukken.' }
];
const TOETS = { titel:'Proeftoets inhoud', kaarten:['im_kies', 'im_meer', 'a_liter', 'a_spuit', 'hl_zin', 'hl_komma', 'v_glazen', 'v_feest', 'v_zinvol', 'v_verhouding'],
  kan:{ im_kies:'inhoudsmaten schatten', im_meer:'inhoudsmaten schatten', a_liter:'een maatbeker aflezen', a_spuit:'een spuit aflezen', hl_zin:'inhoudsmaten herleiden', hl_komma:'inhoudsmaten herleiden',
    v_glazen:'vraagstukken oplossen over inhoud', v_feest:'vraagstukken oplossen over inhoud', v_zinvol:'zinvol afronden', v_verhouding:'een verhoudingstabel invullen' } };
const QUIZ = [
  R=>{ const x = R.int(2, 9); return { t:`${x} l = … ml`, a:x * 1000, na:'ml' }; },
  R=>{ const x = R.int(2, 9); return { t:`${x} l = … cl`, a:x * 100, na:'cl' }; },
  R=>{ const x = R.int(2, 9); return { t:`${x} dl = … ml`, a:x * 100, na:'ml' }; },
  R=>{ const x = R.int(2, 9) * 10; return { t:`${x} ml = … cl`, a:x / 10, na:'cl' }; },
  R=>{ const x = R.int(2, 9); return { t:`${x} dl = … l`, a:x / 10, na:'l' }; },
  R=>{ const x = R.int(11, 99); return { t:`${x} cl = … ml`, a:x * 10, na:'ml' }; },
  R=>{ const x = R.int(110, 990); return { t:`${x} cl = … l`, a:x / 100, na:'l' }; },
  R=>{ const g = R.pick([20, 25, 50]); return { t:`Hoeveel glazen van ${g} cl vul je met 1 liter?`, a:100 / g }; },
  R=>{ const n = R.int(2, 8); return { t:`${n} drinkbussen van een halve liter = … l`, a:n / 2, na:'l' }; },
  R=>{ const z = R.pick([['In een brik melk zit … l.', 1], ['In een emmer kan ongeveer … l.', 10], ['In een halfvol bad kan ongeveer … l.', 100]]); return { t:z[0], a:z[1], na:'l' }; }
];
