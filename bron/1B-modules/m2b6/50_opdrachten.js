/* ============================================================
   2B MODULE 6 · ESCAPE ROOM "Backstage op Festival Klankveld"
   Herhaling van 2B module 1 tot 5 (in plaats van de codekraker Code Max 1 uit het werkboek).
   Zelfde werking als de escape room van 1B (bron/45_escape.js), met een eigen verhaal en tekening.
   Een opdracht: R => { t, fig, a, voor, na, w, hint, cijfer, welk, mount }  (a is altijd één getal)
   ============================================================ */
const cijferVan = (x, plaats) => { const s = String(Math.round(Math.abs(x))); return +s[Math.max(0, s.length - 1 - plaats)] || 0; };
const PUNT_NR = 'PQRS';
function figuurKlein(soort){
  const f = { rechthoek:'<rect x="6" y="14" width="44" height="26" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>', vierkant:'<rect x="12" y="8" width="32" height="32" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>',
    driehoek:'<polygon points="6,40 50,40 28,8" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>', ruit:'<polygon points="28,4 50,24 28,44 6,24" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>',
    trapezium:'<polygon points="4,40 52,40 40,12 16,12" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>', parallellogram:'<polygon points="4,40 40,40 52,12 16,12" fill="#cfe9f6" stroke="#26508f" stroke-width="2"/>',
    kubus:'<path d="M10 18h26v26H10z M10 18l10-10h26L36 18 M36 44l10-10V8" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/>', balk:'<path d="M4 22h36v20H4z M4 22l10-10h36L40 22 M40 42l10-10V12" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/>',
    cilinder:'<ellipse cx="28" cy="10" rx="16" ry="5" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/><path d="M12 10v30a16 5 0 0 0 32 0V10" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/>',
    bol:'<circle cx="28" cy="24" r="18" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/><ellipse cx="28" cy="24" rx="18" ry="5" fill="none" stroke="#8a5a00" stroke-dasharray="3 2"/>',
    kegel:'<path d="M28 4 L46 40 A18 5 0 0 1 10 40 Z" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/>', piramide:'<path d="M28 4 L48 40 H8 Z M28 4 L36 34" fill="#ffe7b0" stroke="#8a5a00" stroke-width="2"/>' }[soort];
  return `<svg viewBox="0 0 56 48" width="56" height="48" class="fk" aria-label="${soort}">${f}</svg>`;
}
const VLAK = ['rechthoek', 'vierkant', 'driehoek', 'ruit', 'trapezium', 'parallellogram'], RUIMTE = ['kubus', 'balk', 'cilinder', 'bol', 'kegel', 'piramide'];

const KAMERS = {
  /* ---------- kamer 1: de kleedkamer (rekenen, module 1) ---------- */
  kleed:{ naam:'De kleedkamer', ic:'gem', module:'module 1 · rekenen',
    verhaal:'Over een uur moet zangeres Nova op het podium van Festival Klankveld staan. Maar de deur van haar kleedkamer zit op slot, en haar microfoon ligt binnen! Kraak het slot.',
    opdrachten:[
      R=>{ const g = R.int(45, 62), n = 5, d = [-6, -2, 0, 3, 5].map(x=>g + x); const l = R.shuffle(d); return { t:`De vijf dansers wegen ${l.map(x=>x + ' kg').join(', ')}. Hoeveel wegen ze gemiddeld?`, a:g, na:'kg', hint:`Tel alles op en deel door ${n}.`, rm:true, cijfer:cijferVan(g, 0), welk:'het laatste cijfer' }; },
      R=>{ const t = R.kies([-6, -4, -2, 0, 1, 2, 3, 5, 7], 7); const s = t.slice().sort((a, b)=>a - b); return { t:`De temperatuur 's nachts op het festivalterrein deze week: ${t.map(x=>minN(x) + ' °C').join(', ')}. Wat is de mediaan?`, a:s[3], na:'°C', hint:'Zet de temperaturen van klein naar groot en neem de middelste.', cijfer:Math.abs(s[3]) % 10, welk:'het getal zonder minteken' }; },
      R=>{ const p = R.pick([[2.5, 4], [3.5, 6], [4.5, 2], [1.5, 8]]); const n = R.int(3, 8); return { t:`Een flesje water kost € ${nf(p[0], 2)}. De band koopt er ${n * 2}. Hoeveel betalen ze?`, a:rnd(p[0] * n * 2, 2), voor:'€', geld:true, rm:true, hint:`Reken eerst ${n * 2} x € ${nf(p[0])}. Tip: het dubbel van ${n} flesjes.`, cijfer:cijferVan(Math.floor(p[0] * n * 2), 0), welk:'het cijfer van de eenheden (vóór de komma)' }; },
      R=>{ const t = -R.int(2, 7), d = R.int(4, 12); return { t:`In de koelcel van de kleedkamer is het ${minN(t)} °C. De deur blijft open en het wordt ${d} °C warmer. Hoeveel graden is het nu?`, a:t + d, na:'°C', hint:'Warmer: naar rechts op de getallenas.', cijfer:Math.abs(t + d) % 10, welk:'het getal zonder minteken' }; }
    ] },
  /* ---------- kamer 2: de opslagruimte (meten, module 2) ---------- */
  opslag:{ naam:'De opslagruimte', ic:'massa', module:'module 2 · meten',
    verhaal:'De microfoon is terug, maar de kabels liggen in de opslagruimte. Op de kisten staan allemaal maten. Herleid ze om het slot te openen.',
    opdrachten:[
      R=>{ const x = R.int(2, 9) * 100; return { t:`Een kabelrol is ${nf(x)} cm lang. Hoeveel m is dat?`, a:x / 100, na:'m', hint:'Van cm naar m: twee treden naar boven, : 100.', cijfer:x / 100, welk:'het antwoord zelf' }; },
      R=>{ const x = R.int(2, 9) * 100; return { t:`Een luidspreker weegt ${nf(x)} kg. Hoeveel ton is dat?`, a:x / 1000, na:'ton', hint:'1 ton = 1 000 kg.', cijfer:x / 100, welk:'het cijfer na de komma' }; },
      R=>{ const g = R.pick([25, 50]), n = R.int(2, 6), w = R.int(2, 4) * 100, k = R.int(1, 3); const tot = g * n * 10 + w * k; return { t:`De drummer drinkt ${n} glazen van ${g} cl en ${k} flesjes van ${w} ml. Hoeveel ml is dat samen?`, a:tot, na:'ml', hint:`${g} cl = ${g * 10} ml. Reken elk deel uit en tel samen.`, cijfer:cijferVan(tot, 2), welk:'het cijfer van de honderdtallen' }; },
      R=>{ const x = R.int(2, 9); return { t:`Een podiumplaat is ${x} m² groot. Hoeveel dm² is dat?`, a:x * 100, na:'dm²', hint:'Bij vlaktematen is elke trede x 100.', cijfer:x, welk:'het cijfer van de honderdtallen' }; }
    ] },
  /* ---------- kamer 3: de foodtruck (verhoudingen en geld) ---------- */
  food:{ naam:'De foodtruck', ic:'geld', module:'module 1 en 2 · verhoudingen',
    verhaal:'De band heeft honger. De foodtruck achter het podium zit op slot en de kok is zijn code vergeten. Reken met prijzen en verhoudingen.',
    opdrachten:[
      R=>{ const pk = R.int(2, 6), g = R.pick([200, 250, 500]); const p = rnd(pk * g / 1000, 2); return { t:`${g} g kaas kost ${eur(p)}. Wat is de prijs per kg?`, a:pk, voor:'€', hint:`Hoe vaak gaat ${g} g in 1 000 g? Doe de prijs ook zoveel keer.`, cijfer:pk, welk:'het antwoord zelf' }; },
      R=>{ const p = R.pick([2, 4, 6]), m = R.pick([150, 200, 300]), q = p * R.int(2, 3); return { t:`Voor ${p} broodjes heb je ${m} g ham nodig. Hoeveel gram voor ${q} broodjes?`, a:m * q / p, na:'g', hint:'Gebruik een verhoudingstabel.', cijfer:cijferVan(m * q / p, 2), welk:'het cijfer van de honderdtallen' }; },
      R=>{ const st = geldHoop(R, { bmin:1, bmax:2, mmin:3, mmax:5 }); const T = som(st); return { t:'Hoeveel geld zit er in de kassa van de foodtruck?', fig:geldFig(st, { b:330 }), a:E(T), voor:'€', geld:true, hint:'Tel de biljetten, dan de munten.', cijfer:cijferVan(Math.floor(E(T)), 0), welk:'het cijfer van de eenheden (vóór de komma)' }; },
      R=>{ const p = R.int(3, 7) + .5, n = R.int(3, 6); const t = rnd(p * n, 2), b = Math.ceil(t / 10) * 10 + (t % 10 === 0 ? 10 : 0); return { t:`${n} hamburgers van ${eur(p)}. Je betaalt met € ${b}. Hoeveel krijg je terug?`, a:rnd(b - t, 2), voor:'€', geld:true, hint:`Reken eerst ${n} x ${eur(p)}. Dan: betaald – prijs.`, cijfer:cijferVan(Math.floor(b - t), 0), welk:'het cijfer van de eenheden (vóór de komma)' }; }
    ] },
  /* ---------- kamer 4: de lichtregie (coördinaten, module 3) ---------- */
  licht:{ naam:'De lichtregie', ic:'assen', module:'module 3 · coördinaten',
    verhaal:'Alles is klaar, maar het podium blijft donker. In de lichtregie hangen de spots in een assenstelsel. Zoek de juiste spots en kraak het slot.',
    opdrachten:[
      R=>{ const pts = willekeurigePunten(R, 4, -4, 4, { nietNul:true }).map((p, i)=>({ n:String(i + 1), x:p.x, y:p.y })); const d = R.pick(pts); return { t:`Welk nummer heeft de spot op (${minN(d.x)},${minN(d.y)})?`, fig:assenstelsel({ min:-5, max:5, cel:20, punten:pts.map(p=>({ n:p.n, x:p.x, y:p.y, k:'var(--orange)' })) }).html, a:+d.n, hint:'Eerst x (groen, horizontaal), dan y (rood, verticaal).', cijfer:+d.n, welk:'het antwoord zelf' }; },
      R=>{ const x = R.int(1, 4), y = -R.int(1, 4); return { t:'Spot A staat in het assenstelsel. Wat is de <b>x-coördinaat</b> van A?', fig:assenstelsel({ min:-5, max:5, cel:20, punten:[{ n:'A', x, y, k:'var(--orange)' }] }).html, a:x, hint:'De x-coördinaat lees je af op de groene as.', cijfer:x, welk:'het antwoord zelf' }; },
      R=>{ const x = -R.int(1, 4), y = R.int(1, 4); return { t:'Spot B staat in het assenstelsel. Wat is de <b>y-coördinaat</b> van B?', fig:assenstelsel({ min:-5, max:5, cel:20, punten:[{ n:'B', x, y, k:'var(--orange)' }] }).html, a:y, hint:'De y-coördinaat lees je af op de rode as.', cijfer:y, welk:'het antwoord zelf' }; },
      R=>{ const k = R.int(1, 5), r = R.int(1, 5); const L = 'ABCDEF'; return { t:'Op het plan van het festivalterrein staat de geluidstoren in het oranje vak. Welk <b>cijfer</b> hoort bij dat vak?', fig:letterRooster(6, 5, { cel:28, vul:(kk, rr)=>kk === L[k - 1] && rr === r ? 'var(--orange)' : null }), a:r, hint:'De cijfers (rood) staan verticaal.', cijfer:r, welk:'het antwoord zelf' }; }
    ] },
  /* ---------- kamer 5: het podium (figuren, omtrek en oppervlakte, module 4 en 5) ---------- */
  podium:{ naam:'Het podium', ic:'opp', module:'module 4 en 5 · figuren en vierhoeken',
    verhaal:'Laatste deur! Het hek voor het podium zit op slot. Op het hek staan figuren en maten. Los ze op en Nova kan beginnen.',
    opdrachten:[
      R=>{ const l = R.shuffle(R.kies(VLAK, R.int(2, 5)).concat(R.kies(RUIMTE, 3))); const n = l.filter(x=>VLAK.includes(x)).length; return { t:'Hoeveel van deze figuren zijn <b>vlakke figuren</b>?', fig:`<div class="fk-rij">${l.map(figuurKlein).join('')}</div>`, a:n, hint:'Een vlakke figuur is plat (2D). Een ruimtefiguur kan je vastnemen (3D).', cijfer:n, welk:'het antwoord zelf' }; },
      R=>{ const l = R.int(6, 12) * 2, b = R.int(3, 8); return { t:`Het podium is een rechthoek van ${l} m op ${b} m. Hoeveel m lint span je rond het podium?`, a:2 * (l + b), na:'m', rm:true, hint:'Omtrek rechthoek = 2 x (lengte + breedte).', cijfer:cijferVan(2 * (l + b), 0), welk:'het laatste cijfer' }; },
      R=>{ const l = R.int(8, 15), b = R.int(4, 9); return { t:`Hoeveel m² is een dansvloer van ${l} m op ${b} m?`, a:l * b, na:'m²', rm:true, hint:'Oppervlakte rechthoek = lengte x breedte.', cijfer:cijferVan(l * b, 0), welk:'het laatste cijfer' }; },
      R=>{ const z = R.int(3, 9); return { t:`Een vierkante tegel op het podium heeft een omtrek van ${4 * z} dm. Hoe lang is één zijde?`, a:z, na:'dm', rm:true, hint:'Een vierkant heeft 4 gelijke zijden: omtrek : 4.', cijfer:z, welk:'het antwoord zelf' }; }
    ] }
};
const SYMBOLEN = [['noot', '♪', '#8a6fd1'], ['ster', '★', '#4f8fd9'], ['bliksem', 'ϟ', '#e0a800'], ['hart', '♥', '#e2574c']];
const ESCAPE = {
  dicht:'Deze deur zit nog op slot', uitgangDicht:'Het podium is nog niet klaar',
  eindeTitel:'Proficiat! Nova staat op het podium.', eindeTekst:'Het publiek juicht en jij staat vooraan. Nova draagt haar eerste lied op aan jou!',
  beeld:`<svg viewBox="0 0 160 110" width="150" aria-label="podium"><path d="M10 104h140v-14H10z" fill="#173436"/><path d="M20 90V30h120v60" fill="none" stroke="#127A7F" stroke-width="4"/><path d="M20 30h120" stroke="#127A7F" stroke-width="6"/>${[40, 80, 120].map((x, i)=>`<path d="M${x} 32 L${x - 18} 90 H${x + 18} Z" fill="${['#FCAF17', '#3BC1C5', '#e2574c'][i]}" fill-opacity=".35"/><circle cx="${x}" cy="32" r="5" fill="#FCAF17"/>`).join('')}<circle cx="80" cy="70" r="6" fill="#f2c9a0" stroke="#333"/><path d="M80 76v14M72 82h16" stroke="#8a6fd1" stroke-width="4" stroke-linecap="round"/><text x="128" y="62" font-size="18" fill="#8a6fd1">♪</text><text x="30" y="58" font-size="14" fill="#8a6fd1">♫</text></svg>`
};
