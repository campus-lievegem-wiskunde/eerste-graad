/* 2B Module 6 · escape room "Backstage op Festival Klankveld" (site 2b-m6), met de nep-Firebase.
   node test/escaperoom2b.js   (eerst test/serve.sh)
   Leerling van klas 2B: tegel bij Modules, eerste kamer open en de tweede dicht, hint na twee fouten, cijfers met symbolen,
   foute en juiste code, volgende kamer open, voortgang in Firestore onder 2b-m6. Leerkracht: alle kamers open. */
const H = require('./helpers');
(async()=>{
  const { b, ctx } = await H.context({ breedte:1366 }); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  const LL = { uid:'ll2b', email:'jacobs.senne@svsl.be', displayName:'Senne Jacobs' };
  const LK = { uid:'lk', email:'vandaele.tom@svsl.be', displayName:'Tom Van Daele' };
  const start = { 'leerkrachten/vandaele.tom@svsl.be':{ naam:'Tom Van Daele' },
    'leerlingen/jacobs.senne@svsl.be':{ familienaam:'Jacobs', voornaam:'Senne', klas:'2B', jaar:'2', stroom:'B' },
    'groepen/2B':{ naam:'2B', jaar:'2', stroom:'B', soort:'klas B-stroom', leerkrachten:[LK.email], leerlingen:[LL.email], aan:{ '2b-m6':{ on:true, uit:[] } } } };
  const p = await H.pagina(ctx, start);
  await H.aanmelden(p, '2B/modules/', LL); await p.waitForTimeout(1000);
  check(await p.locator('a.tegel[data-site="2b-m6"]:visible').count() === 1, 'tegel escape room bij Modules');
  await p.goto(H.B + '2B/modules/module-6-escaperoom/'); await p.waitForTimeout(1500);
  const nav = await p.locator('nav.side .lbl').allTextContents();
  check(nav.join('|') === 'De kleedkamer|De opslagruimte|De foodtruck|De lichtregie|Het podium|Het optreden', 'vijf ruimtes en het optreden: ' + nav.join(', '));
  await p.click('nav.side button:has-text("De opslagruimte")'); await p.waitForTimeout(200);
  check(await p.locator('#opslag .kamer-dicht').count() === 1, 'de opslagruimte zit op slot zolang de kleedkamer dicht is');
  await p.click('nav.side button:has-text("De kleedkamer")'); await p.waitForTimeout(200);
  const k1 = p.locator('#kleed .op-kaart').first();
  /* basisrekentoestel bij het gemiddelde en bij het bedrag met kommagetallen (vraag Tom, 2 december 2026) */
  check(await p.locator('#kleed .rm-knop').count() === 2, 'kleedkamer: knop Rekenmachine bij het gemiddelde en bij de flesjes water');
  await p.locator('#kleed .rm-knop').first().click(); await p.waitForTimeout(300);
  check(await p.locator('#basisrekentoestel:visible, .rm-venster:visible').count() === 1, 'de knop opent de rekenmachine van de module');
  await p.locator('#kleed .rm-knop').first().click(); await p.waitForTimeout(200);
  for(let i = 0; i < 2; i++){ await k1.locator('.inp').fill('99999'); await k1.locator('.op-rij .btn:not(.rm-knop)').click(); await p.waitForTimeout(80); }
  check(await k1.locator('.op-hint:not([hidden])').count() === 1, 'na twee foute pogingen verschijnt een hint');
  await p.evaluate(()=>document.querySelector('#kleed .kamer')._vulJuist()); await p.waitForTimeout(100);
  for(let i = 0; i < 4; i++){ await p.locator('#kleed .op-kaart').nth(i).locator('.op-rij .btn:not(.rm-knop)').click(); await p.waitForTimeout(60); }
  check(await p.locator('#kleed .op-cijfer').count() === 4, 'vier juiste opdrachten geven vier cijfers met een symbool');
  const code = await p.evaluate(()=>document.querySelector('#kleed .kamer')._code());
  await p.locator('#kleed .code-inp').fill(code === '1234' ? '4321' : '1234'); await p.locator('#kleed .slot-kaart .btn').click(); await p.waitForTimeout(100);
  check(await p.locator('#kleed .slot-kaart.open').count() === 0, 'een foute code houdt het slot dicht');
  await p.locator('#kleed .code-inp').fill(code); await p.locator('#kleed .slot-kaart .btn').click(); await p.waitForTimeout(200);
  check(await p.locator('#kleed .slot-kaart.open').count() === 1, 'de juiste code opent het slot');
  await p.click('nav.side button:has-text("De opslagruimte")'); await p.waitForTimeout(200);
  check(await p.locator('#opslag .op-kaart').count() === 4, 'daarna gaat de opslagruimte open');
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(800);
  const doc = (await H.fakedb(p))['voortgang/ll2b_2b-m6'];
  check(doc && doc.data && doc.data._res && /kleed_slot/.test(doc.data._res), 'voortgang staat in Firestore onder 2b-m6');
  check(!p.fouten.length, 'leerling: geen JavaScript-fouten ' + p.fouten.join(' | '));
  const q = await H.pagina(ctx, await H.fakedb(p));
  await H.aanmelden(q, '2B/modules/module-6-escaperoom/', LK); await q.waitForTimeout(1500);
  await q.click('nav.side button:has-text("Het podium")'); await q.waitForTimeout(200);
  check(await q.locator('#podium .op-kaart').count() === 4, 'leerkracht: elke ruimte staat open');
  check(await q.locator('#podium .rm-knop').count() === 3, 'podium: knop Rekenmachine bij omtrek en oppervlakte');
  check(!q.fouten.length, 'leerkracht: geen JavaScript-fouten ' + q.fouten.join(' | '));
  await b.close(); process.exit(ok ? 0 : 1);
})();
