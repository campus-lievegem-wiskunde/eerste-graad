/* ============================================================
   1B MODULE 6 · ESCAPE ROOM "De sleutels van Pretpark Zonnedal"
   Herhaling van module 1 tot 5 (in plaats van de codekraker Code Max 1 uit het werkboek).
   Elke kamer is een attractie met 4 opdrachten. Elke juiste opdracht geeft één cijfer met een symbool.
   Het slot vraagt de cijfers in de volgorde van de symbolen. Bij elke nieuwe poging nieuwe getallen.
   Een opdracht: R => { t, fig, a, voor, na, w, hint, cijfer, mount }  (a is altijd één getal)
   ============================================================ */
const cijferVan = (x, plaats) => { const s = String(Math.round(Math.abs(x))); return +s[Math.max(0, s.length - 1 - plaats)] || 0; };

const KAMERS = {
  /* ---------- kamer 1: de kassa (getallen en geld, module 1) ---------- */
  kassa:{ naam:'De kassa', ic:'geld', module:'module 1 · getallen',
    verhaal:'Jullie staan aan de ingang van Pretpark Zonnedal. Maar de kassa zit op slot! Directeur Smits is al zijn sleutels kwijt. Help hem: kraak het slot van de kassa.',
    opdrachten:[
      R=>{ const x = R.int(1, 9) * 1000 + R.int(101, 999); return { t:`Op het kassaticket staat het aantal bezoekers van gisteren: <b>${inWoorden(x)}</b>. Schrijf het getal in cijfers.`, a:x, w:'md', hint:'Na het woord duizend komen nog drie cijfers.', cijfer:cijferVan(x, 2), welk:'het cijfer van de honderdtallen' }; },
      R=>{ const st = geldHoop(R, { bmax:2, mmin:3, mmax:6 }); const T = som(st); return { t:'Hoeveel geld zit er al in de kassa?', fig:geldFig(st, { b:340 }), a:E(T), voor:'€', geld:true, hint:'Tel eerst de biljetten, dan de munten.', cijfer:cijferVan(Math.floor(E(T)), 0), welk:'het cijfer van de eenheden (vóór de komma)' }; },
      R=>{ let x; do{ x = R.int(101, 999); } while(x % 10 === 0 || Math.round(x / 10) % 10 === 0); return { t:`Een jaarabonnement kost <b>€ ${x}</b>. Rond af tot op een tiental.`, a:Math.round(x / 10) * 10, voor:'€', hint:'Kijk naar het cijfer van de eenheden: 5 of meer is naar boven.', cijfer:cijferVan(Math.round(x / 10) * 10, 1), welk:'het cijfer van de tientallen' }; },
      R=>{ const c = R.kies([1, 2, 3, 4, 5, 6, 7, 8, 9], 5); const x = +c.join(''); const i = R.int(0, 3); const r = ['TD', 'D', 'H', 'T'][i], n = ['tienduizendtallen', 'duizendtallen', 'honderdtallen', 'tientallen'][i]; return { t:`Op het slot staat het getal <b>${leesbaar(x)}</b>. Welk cijfer staat op de plaats van de <b>${n}</b> (${r})?`, a:c[i], hint:'M HD TD D H T E: tel van achter naar voor.', cijfer:c[i], welk:'het antwoord zelf' }; }
    ] },
  /* ---------- kamer 2: de snoepkraam (rekenen, module 2) ---------- */
  snoep:{ naam:'De snoepkraam', ic:'reken', module:'module 2 · rekenen',
    verhaal:'De kassa is open! Maar aan de snoepkraam hangt een groot hangslot. Zonder snoep geen pretpark. Reken je een weg naar binnen.',
    opdrachten:[
      R=>{ const a = R.int(3, 9), b = R.int(3, 9); return { t:`Een zakje snoep kost € ${a}. Je koopt ${b} zakjes. Hoeveel betaal je?`, a:a * b, voor:'€', hint:`Reken ${b} x ${a}.`, cijfer:cijferVan(a * b, 0), welk:'het laatste cijfer' }; },
      R=>{ const p = R.pick([4, 6, 8]), n = p * R.int(3, 6) + R.int(1, p - 1); return { t:`In een doos passen ${p} lolly's. Er zijn ${n} lolly's. Hoeveel dozen heb je minstens nodig?`, a:Math.ceil(n / p), hint:'De lolly\'s die overblijven, hebben ook een doos nodig.', cijfer:Math.ceil(n / p) % 10, welk:'het antwoord zelf' }; },
      R=>{ const x = R.int(11, 99) / 10; return { t:`Eén snoepje weegt ${nf(x)} g. Hoeveel gram wegen 100 snoepjes?`, a:rnd(x * 100), na:'g', hint:'x 100: de komma schuift twee plaatsen naar rechts.', cijfer:cijferVan(x * 100, 1), welk:'het cijfer van de tientallen' }; },
      R=>{ const t = -R.int(2, 6), d = R.int(t * -1 + 1, 9); return { t:`In de ijskast van de snoepkraam is het ${minN(t)} °C. Na een stroompanne wordt het ${d} °C warmer. Hoeveel graden is het nu?`, a:t + d, na:'°C', hint:'Warmer: naar rechts op de getallenas.', cijfer:Math.abs(t + d) % 10, welk:'het antwoord zelf' }; }
    ] },
  /* ---------- kamer 3: de achtbaan (lengte, module 3) ---------- */
  achtbaan:{ naam:'De achtbaan', ic:'lengte', module:'module 3 · lengte',
    verhaal:'Iedereen wil in de nieuwe achtbaan, maar de poort blijft dicht. Op het bord staan allemaal metingen. Meet en herleid om de poort te openen.',
    opdrachten:[
      R=>{ const x = R.int(120, 150); return { t:`Je moet minstens <b>${nf(x / 100)} m</b> groot zijn om mee te mogen. Hoeveel cm is dat?`, a:x, na:'cm', hint:'1 m = 100 cm: x 100.', cijfer:cijferVan(x, 0), welk:'het laatste cijfer' }; },
      R=>{ const mm = R.pick([R.int(31, 39), R.int(51, 59), R.int(71, 79), R.int(91, 99)]), x0 = R.int(70, 160); return { t:'Meet het stukje rails met de meetlat. Hoeveel cm is het?', fig:lijnMetLat(mm, { x0 }), a:mm / 10, na:'cm', hint:'Leg de 0 van de meetlat aan het begin van de rails.', cijfer:Math.floor(mm / 10), welk:'het aantal hele centimeters', mount:root=>latSlepen(root, x0, 46) }; },
      R=>{ const a = R.int(25, 45) * 10, b = R.int(12, 22) * 10; return { t:`De achtbaan is ${a} m lang. De oude achtbaan was ${b} m lang. Hoeveel meter langer is de nieuwe?`, a:a - b, na:'m', hint:'Langer: trek af.', cijfer:cijferVan(a - b, 1), welk:'het cijfer van de tientallen' }; },
      R=>{ const x = R.int(2, 9); return { t:`De hoogste top is ${x} dam hoog. Hoeveel meter is dat? (1 dam = 10 m)`, a:x * 10, na:'m', hint:'Eén trede naar beneden op de trap: x 10.', cijfer:x, welk:'het cijfer van de tientallen' }; }
    ] },
  /* ---------- kamer 4: de waterglijbaan (inhoud, module 4) ---------- */
  glijbaan:{ naam:'De waterglijbaan', ic:'inhoud', module:'module 4 · inhoud',
    verhaal:'Het is warm! Maar de waterglijbaan staat droog: de kraan zit op slot. Meet het water, dan gaat de kraan open.',
    opdrachten:[
      R=>{ const v = R.int(3, 9) * 100; return { t:'Hoeveel ml water zit er in de maatbeker?', fig:maatbeker(1000, 100, 50, v), a:v, na:'ml', hint:'Kijk welk getal bij de waterlijn staat.', cijfer:cijferVan(v, 2), welk:'het cijfer van de honderdtallen' }; },
      R=>{ const x = R.int(2, 9); return { t:`Een emmer van ${x} liter. Hoeveel dl is dat?`, a:x * 10, na:'dl', hint:'Van l naar dl: één trede naar beneden, x 10.', cijfer:x, welk:'het cijfer van de tientallen' }; },
      R=>{ const fl = R.pick([1, 1.5, 2]), g = R.pick([200, 250, 300]); const n = Math.floor(fl * 1000 / g); return { t:`Je giet een fles van ${nf(fl)} liter in bekers van ${g} ml. Hoeveel <b>volle</b> bekers kan je vullen?`, a:n, hint:`${nf(fl)} l = ${nf(fl * 1000)} ml. Een halve beker telt niet.`, cijfer:n % 10, welk:'het antwoord zelf' }; },
      R=>{ const p = R.pick([2, 3, 4]), m = R.pick([150, 200, 250]); return { t:`Voor 1 persoon heb je ${m} ml limonade nodig. Hoeveel ml voor ${p * 2} personen?`, a:m * p * 2, na:'ml', hint:'Gebruik een verhoudingstabel: x het aantal personen.', cijfer:cijferVan(m * p * 2, 2), welk:'het cijfer van de honderdtallen' }; }
    ] },
  /* ---------- kamer 5: het scorebord (grafieken, module 5) ---------- */
  scorebord:{ naam:'Het scorebord', ic:'gem', module:'module 5 · grafieken',
    verhaal:'Bijna klaar! De laatste sleutel ligt in de kast onder het scorebord van het park. Lees de grafieken en kraak het laatste slot.',
    opdrachten:[
      R=>{ const c = ['ma', 'di', 'wo', 'do', 'vr']; const w = c.map(()=>R.int(1, 9)); const i = R.int(0, 4); return { t:`Hoeveel honderd bezoekers kwamen er op <b>${['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag'][i]}</b>?`, fig:staafSvg(c, w, { max:10, stap:2, fijn:1, ylabel:'honderd bezoekers', b:380, h:220 }), a:w[i], na:'honderd', hint:'Volg de bovenkant van de staaf naar de as links.', cijfer:w[i], welk:'het antwoord zelf' }; },
      R=>{ const c = ['achtbaan', 'glijbaan', 'draaimolen', 'botsauto\'s']; const w = c.map(()=>R.int(2, 9)); return { t:'Hoeveel kinderen kozen hun lievelingsattractie?', fig:cirkelSvg(c, w), a:som(w), hint:'Tel alle getallen in het cirkeldiagram samen.', cijfer:cijferVan(som(w), 0), welk:'het laatste cijfer' }; },
      R=>{ const a = R.int(20, 45) * 10, b = R.int(5, 15) * 10; return { t:'Hoeveel cent duurder is een ijsje bij kraam A dan bij kraam B?', fig:tab(['kraam', 'ijsje'], [['A', eur((a + b) / 100)], ['B', eur(a / 100)]], { l:true }), a:b, na:'cent', hint:'Prijsverschil = duurste – goedkoopste.', cijfer:cijferVan(b, 1), welk:'het cijfer van de tientallen' }; },
      R=>{ const d = rij(R.int(10, 14), ()=>R.pick(['ja', 'nee', 'ja'])); const n = d.filter(x=>x === 'ja').length; return { t:`Wie wil nog eens in de achtbaan? Tel het aantal keer "ja": <span class="data">${d.join(', ')}</span>`, a:n, hint:'Zet een streepje bij elke ja.', cijfer:n % 10, welk:'het laatste cijfer' }; }
    ] }
};
const SYMBOLEN = [['ster', '★', '#4f8fd9'], ['hart', '♥', '#e2574c'], ['zon', '☀', '#e0a800'], ['maan', '☾', '#8a6fd1']];
/* teksten en tekening van het verhaal */
const ESCAPE = {
  dicht:'Deze attractie zit nog op slot', uitgangDicht:'De uitgang van het park is nog dicht',
  eindeTitel:'Proficiat! Alle sleutels zijn terug.', eindeTekst:'Directeur Smits is heel blij. Jij mag als eerste in de nieuwe achtbaan!',
  beeld:`<svg viewBox="0 0 160 110" width="150" aria-label="pretpark"><circle cx="52" cy="48" r="36" fill="none" stroke="#3BC1C5" stroke-width="4"/>${[0, 45, 90, 135].map(h=>`<line x1="16" y1="48" x2="88" y2="48" stroke="#3BC1C5" stroke-width="2" transform="rotate(${h} 52 48)"/>`).join('')}${[0, 60, 120, 180, 240, 300].map(h=>`<rect x="48" y="8" width="8" height="8" rx="2" fill="#FCAF17" transform="rotate(${h} 52 48)"/>`).join('')}<path d="M52 48 L36 104 M52 48 L68 104" stroke="#127A7F" stroke-width="4"/><path d="M84 104 C96 30 116 30 124 70 S146 104 156 40" fill="none" stroke="#e2574c" stroke-width="4"/><path d="M84 104h76" stroke="#173436" stroke-width="3"/></svg>`
};
