/* Tafeltrainer (site tafels), met de nep-Firebase.
   node test/tafeltrainer.js   (eerst test/serve.sh; SCHERMEN=map voor schermafdrukken)
   Tegel op de startpagina; altijd open, ook voor een leerling zonder groep en zonder openzetten; maal en deel door elkaar;
   brons na 10 juist, zilver na 20 na elkaar, goud na 20 na elkaar snel met een stuk van het superheldenpak; fout zet de reeks op 0;
   deeltafels, sprint, rooster, tafel van de dag; voortgang onder tafels; dashboard: badges, moeilijke tafels en oefentijd. */
const H = require('./helpers'); const fs = require('fs'); const path = require('path');
(async()=>{
  const SCH = process.env.SCHERMEN;
  const { b, ctx } = await H.context({ breedte:1366 }); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  const shot = async (p, naam) => { if(SCH){ fs.mkdirSync(SCH, { recursive:true }); await p.screenshot({ path:path.join(SCH, naam + '.png') }); } };
  const LL = { uid:'llt', email:'peeters.noor@svsl.be', displayName:'Noor Peeters' };
  const LZ = { uid:'llz', email:'zonder.groep@svsl.be', displayName:'Zonder Groep' };
  const LK = { uid:'lk', email:'dejaeger.jeroen@svsl.be', displayName:'Jeroen De Jaeger' };
  const start = { 'leerkrachten/dejaeger.jeroen@svsl.be':{ naam:'Jeroen De Jaeger' },
    'leerlingen/peeters.noor@svsl.be':{ familienaam:'Peeters', voornaam:'Noor', klas:'1E', jaar:'1', stroom:'B' },
    'groepen/1B':{ naam:'1B', jaar:'1', stroom:'B', soort:'klas B-stroom', leerkrachten:[LK.email], leerlingen:[LL.email], aan:{} } };
  const P = 'tafels_v1_';
  const p = await H.pagina(ctx, start); await p.setViewportSize({ width:1366, height:650 });
  await H.aanmelden(p, '', LL); await p.waitForTimeout(800);
  check(await p.locator('a.tegel[href="tafeltrainer/"]:visible').count() === 1, 'tegel Tafeltrainer bij Hulpmiddelen op de startpagina');
  for(const j of ['1A', '1B', '2A', '2B']){ await p.goto(H.B + j + '/'); await p.waitForTimeout(500); check(await p.locator('a.tegel[href="../tafeltrainer/"]:visible').count() === 1, 'tegel Tafeltrainer op de pagina ' + j); }
  await p.goto(H.B + 'tafeltrainer/'); await p.waitForTimeout(1500);
  const nav = await p.locator('nav.side .lbl').allTextContents();
  check(nav.join('|') === 'Oefenen|Sprint van 1 minuut|Rooster|Tafel van de dag|Mijn badges', 'altijd open zonder openzetten: ' + nav.join(', '));
  check(!(await p.locator('.melding, .cl-melding').count()) && !(await p.locator('.ti30-knop, #ti30xbKnop').count()), 'geen melding "nog niet open" en geen rekentoestelknop');
  /* oefenen: tafel van 7, door elkaar */
  await p.click('.tt-chip.alle'); await p.click('.tt-chip.alle'); await p.click('.tt-chip[data-n="7"]'); await p.click('.tt-start');
  /* een cijfer twee keer na elkaar (100): het cijferblok telt twee tikken op dezelfde knop binnen 60 ms als één (dubbel gemeld door het scherm),
     dus even wachten voor hetzelfde cijfer; anders wordt 100 soms 10 en blijft het rooster eindeloos op 10 × 10 staan */
  const typ = async (getal)=>{ let vorig = ''; for(const c of String(getal)){ if(c === vorig) await p.waitForTimeout(90); await p.click(`.tt-blok button[data-c="${c}"]`); vorig = c; } };
  const antwoord = async (fout)=>{ const html = await p.locator('.tt-q').innerHTML(); const tekst = await p.locator('.tt-q').innerText();
    let a; const m = tekst.replace(/\s/g, '').match(/^(\d+)([×:])(\d+)=$/); if(m) a = m[2] === '×' ? m[1] * m[3] : m[1] / m[3];
    else { const g = tekst.replace(/\s/g, '').match(/^(\?|\d+)×(\?|\d+)=(\d+)$/); a = g[3] / Number(g[1] === '?' ? g[2] : g[1]); }
    if(fout) a = a + 1;
    await typ(a);
    await p.click('.tt-blok button[data-c="ok"]'); await p.waitForTimeout(fout ? 2300 : 620); return html; };
  const soorten = new Set();
  for(let i = 0; i < 10; i++){ const h = await antwoord(); soorten.add(/<i>:<\/i>/.test(h) ? 'deel' : 'maal'); }
  let S = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + 'staat')), P);
  check(S.t[7].j === 10 && S.t[7].b >= 1, 'brons voor de tafel van 7 na 10 juist');
  check(soorten.has('maal') && soorten.has('deel'), 'maal en deel door elkaar: ' + [...soorten].join(' en '));
  check(/Brons|Zilver|Goud/.test(await p.locator('.tt-melding').innerText().catch(()=>'')), 'melding bij een nieuwe badge');
  await shot(p, '1_oefenen');
  await antwoord(true);
  S = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + 'staat')), P);
  check(S.t[7].r === 0 && S.t[7].f === 1, 'een fout antwoord zet de reeks op 0');
  for(let i = 0; i < 20; i++) await antwoord();
  S = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + 'staat')), P);
  check(S.t[7].b === 3, 'zilver en goud na 20 na elkaar juist, elk binnen 4 s (badge ' + S.t[7].b + ')');
  check(S.dag.reeks === 1, 'vlammetje: 1 dag op rij na 20 juist vandaag');
  await p.click('.tt-stop'); await p.waitForTimeout(200);
  /* tempo: traag juist telt voor zilver, niet voor goud */
  const traag = await p.evaluate(()=>{ const T = window.__tafels; for(let i = 0; i < 25; i++) T.verwerk({ n:6, k:(i % 10) + 1 }, true, 6000); return T.lees().t[6]; });
  check(traag.b === 2 && traag.g === 0, 'tafel van 6 traag juist: zilver, geen goud');
  /* enkel deel (het aparte onderdeel Deeltafels is geschrapt, 29 november 2026) */
  await p.click('nav.side button[data-h="oefenen"]'); await p.click('.tt-soort input[value="d"]'); await p.click('.tt-start');
  const dh = []; for(let i = 0; i < 6; i++) dh.push(await antwoord());
  check(dh.every(h=>/<i>:<\/i>/.test(h)), 'oefenen, enkel deel: enkel delingen');
  await p.click('.tt-stop'); await p.waitForTimeout(200);
  await p.goto(H.B + 'tafeltrainer/#deel'); await p.waitForTimeout(1200);
  check(await p.locator('nav.side button[aria-current="page"]').getAttribute('data-h') === 'oefenen', 'oude link #deel opent Oefenen');
  /* rooster */
  await p.click('nav.side button[data-h="rooster"]'); await p.waitForTimeout(200);
  check(await p.locator('.tt-rooster .gat').count() === 15, 'rooster met 15 lege vakjes');
  await shot(p, '3_rooster');
  while(await p.locator('.tt-rooster .gat').count()){ const k = await p.locator('.tt-rooster .gat.sel').getAttribute('data-k'); const [r, c] = k.split('x').map(Number);
    await typ(r * c); await p.click('.tt-blok button[data-c="ok"]'); }
  check(/Rooster vol/.test(await p.locator('.tt-links .tt-fb').innerText()), 'rooster volledig ingevuld');
  /* sprint (verkort: de klok loopt echt 60 s, hier enkel de start en een paar oefeningen) */
  await p.click('nav.side button[data-h="sprint"]'); await p.click('.tt-start');
  for(let i = 0; i < 3; i++) await antwoord();
  check(/3 juist/.test(await p.locator('.tt-tel').innerText()) && Number(await p.locator('.tt-klok b').innerText()) <= 60, 'sprint: klok loopt, juiste antwoorden geteld');
  await shot(p, '4_sprint');
  /* tafel van de dag */
  await p.click('nav.side button[data-h="dag"]'); await p.waitForTimeout(200);
  const tv = await p.evaluate(()=>window.__tafels.lees().tvd.t);
  check(tv !== 7 && tv > 1, 'tafel van de dag: een tafel zonder goud (' + tv + ')');
  await p.click('.tt-start'); for(let i = 0; i < 20; i++) await antwoord();
  check(/Tafel van de dag gedaan/.test(await p.locator('.tt-einde').innerText()), 'tafel van de dag: 20 oefeningen gedaan');
  /* mijn badges */
  await p.click('nav.side button[data-h="badges"]'); await p.waitForTimeout(200);
  check(await p.locator('.tt-med .medaille.b3').count() >= 1 && /[12] van 10/.test(await p.locator('.tt-heldvak').innerText()), 'mijn badges: goud en stukken van het superheldenpak (tafel van 7 en die van de dag)');
  await shot(p, '5_badges');
  const hoogte = await p.evaluate(()=>document.querySelector('.tt-bord').getBoundingClientRect().height);
  check(hoogte < 600, 'badges en superheld passen op één scherm (' + Math.round(hoogte) + ' px)');
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(800);
  const doc = (await H.fakedb(p))['voortgang/llt_tafels'];
  check(doc && doc.data && /"b":3/.test(doc.data.staat || ''), 'voortgang staat in Firestore onder tafels');
  check(!p.fouten.length, 'leerling: geen JavaScript-fouten ' + p.fouten.join(' | '));
  /* leerling zonder groep: toch open */
  const z = await H.pagina(ctx, await H.fakedb(p)); await H.aanmelden(z, 'tafeltrainer/', LZ); await z.waitForTimeout(1500);
  check(await z.locator('.tt-chip').count() === 11, 'leerling zonder groep: de tafeltrainer staat toch open');
  /* dashboard */
  const r = await H.pagina(ctx, await H.fakedb(p));
  await H.aanmelden(r, 'dashboard/', LK); await r.waitForTimeout(1500);
  await r.click('.chip-btn:has-text("1B")'); await r.waitForTimeout(500);
  await r.click('.tab:has-text("Voortgang")'); await r.waitForTimeout(800);
  check(/Tafels/.test(await r.locator('table.dt').first().innerText().catch(()=>'')), 'dashboard: tafeltrainer in het overzicht, zonder openzetten');
  await r.locator('#siteSel').selectOption('tafels'); await r.waitForTimeout(800);
  const txt = await r.locator('table.dt').innerText();
  check(/Moeilijke tafels/.test(txt) && /\bG\b/.test(txt) && /\bZ\b/.test(txt), 'dashboard: badges per tafel en moeilijke tafels');
  await shot(r, '6_dashboard');
  await r.click('.naam-btn'); await r.waitForTimeout(300);
  check(/tafel van 7\s+goud/.test(await r.locator('.detail').innerText()), 'dashboard: detail per tafel');
  await r.click('.tab:has-text("Openzetten")').catch(()=>{}); await r.waitForTimeout(400);
  check(!/Tafeltrainer/.test(await r.locator('main').innerText()), 'Openzetten: tafeltrainer staat er niet bij (altijd open)');
  check(!r.fouten.length, 'leerkracht: geen JavaScript-fouten ' + r.fouten.join(' | '));
  /* één tik = één cijfer (melding Tom, 28 november 2026): pointerdown gevolgd door click met detail 0, zoals op een touchscreen */
  await p.click('nav.side button[data-h="oefenen"]'); await p.click('.tt-start'); await p.waitForTimeout(900);
  await p.evaluate(()=>{ const k = document.querySelector('.tt-blok button[data-c="4"]'); k.dispatchEvent(new PointerEvent('pointerdown', { bubbles:true })); k.dispatchEvent(new MouseEvent('click', { bubbles:true, detail:0 })); });
  check(await p.locator('.tt-in').innerText() === '4', 'één tik op het cijferblok geeft één cijfer');
  await b.close(); process.exit(ok ? 0 : 1);
})();
