/* Test van Niveaugroepen wijzigen in Beheer: naam, jaar/stroom en soort aanpassen, dubbele naam geweigerd,
   leerkrachten, leerlingen en openzetten blijven bij de groep, en een nieuwe import vindt de hernoemde groep terug.
   node test/groepwijzigen.js   (eerst test/serve.sh); schermafbeeldingen met SCHERM=map */
const path = require('path'); const H = require('./helpers');
(async()=>{
  const { b, ctx } = await H.context(); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  const shot = async (p, n)=>{ if(process.env.SCHERM) await p.screenshot({ path:path.join(process.env.SCHERM, n + '.png'), fullPage:true }); };
  const JER = { uid:'jer', email:'dejaeger.jeroen@svsl.be', displayName:'Jeroen' };
  const p0 = await H.pagina(ctx, { 'beheerders/dejaeger.jeroen@svsl.be':{ naam:'Jeroen De Jaeger' }, 'leerkrachten/dejaeger.jeroen@svsl.be':{ naam:'Jeroen De Jaeger' } });
  await H.aanmelden(p0, 'dashboard/', JER);
  await p0.setInputFiles('input[type=file]', path.join(__dirname, 'voorbeeld.xlsx')); await p0.waitForTimeout(600);
  await p0.click('text=Importeren'); await p0.waitForTimeout(3000);
  let db = await H.fakedb(p0);
  const voor = JSON.parse(JSON.stringify(db['groepen/1ANg1']));
  db['groepen/1ANg1'].leerkrachten = ['dejaeger.jeroen@svsl.be']; db['groepen/1ANg1'].aan = { 'proef':{ on:true, uit:[] } };
  const p = await H.pagina(ctx, db); await H.aanmelden(p, 'dashboard/', JER); await p.waitForTimeout(800);
  if(!(await p.locator('.dash-card', { hasText:'Niveaugroepen' }).count())){ await p.click('.tab:text-is("Beheer")'); await p.waitForTimeout(600); }
  const kaart = p.locator('.dash-card', { has:p.locator('h3:text-is("Niveaugroepen")') });
  const rij = naam => kaart.locator('tbody tr', { has:p.locator(`td:first-child:text-is("${naam}")`) });
  const rij2 = () => kaart.locator('tbody tr', { has:p.locator('input[aria-label="Naam van de groep"]') });
  /* annuleren verandert niets */
  await rij('1ANg1').locator('button:text-is("Wijzigen")').click(); await p.waitForTimeout(200);
  check(await rij2().count() === 1, 'Wijzigen opent naam, jaar en soort');
  await rij2().locator('input').fill('iets anders'); await rij2().locator('button:text-is("Annuleren")').click(); await p.waitForTimeout(300);
  check(await rij('1ANg1').count() === 1, 'Annuleren laat de naam staan');
  /* dubbele naam */
  await rij('1ANg1').locator('button:text-is("Wijzigen")').click(); await p.waitForTimeout(200);
  await rij2().locator('input').fill('1ang2a'); await rij2().locator('button:text-is("Bewaren")').click(); await p.waitForTimeout(300);
  check(/bestaat al/.test(await rij2().innerText()), 'dubbele naam geweigerd');
  /* hernoemen, soort en jaar */
  await rij2().locator('input').fill('1ANg1 sterk'); await rij2().locator('select[aria-label="Soort"]').selectOption('klasgroep');
  await rij2().locator('select[aria-label="Jaar en stroom"]').selectOption('2A');
  await shot(p, 'groep-wijzigen');
  await rij2().locator('button:text-is("Bewaren")').click(); await p.waitForTimeout(700);
  db = await H.fakedb(p); const g = db['groepen/1ANg1'];
  check(g && g.naam === '1ANg1 sterk' && g.jaar === '2' && g.stroom === 'A' && g.soort === 'klasgroep', 'naam, jaar, stroom en soort bewaard (zelfde document)');
  check(g.leerlingen.length === voor.leerlingen.length && g.leerkrachten.includes('dejaeger.jeroen@svsl.be') && g.aan.proef && g.aan.proef.on, 'leerlingen, leerkracht en openzetten blijven bij de groep');
  check(!Object.keys(db).some(k=>k.startsWith('groepen/') && k !== 'groepen/1ANg1' && db[k].naam === '1ANg1 sterk'), 'geen tweede document');
  check(await rij('1ANg1 sterk').count() === 1 && /2A/.test(await rij('1ANg1 sterk').innerText()), 'tabel toont de nieuwe naam en 2A');
  await shot(p, 'groep-gewijzigd');
  /* terug naar de oude naam via Enter, daarna opnieuw importeren: geen dubbele groep */
  await rij('1ANg1 sterk').locator('button:text-is("Wijzigen")').click(); await p.waitForTimeout(200);
  await rij2().locator('select[aria-label="Jaar en stroom"]').selectOption('1A');
  await rij2().locator('input').fill('1ANg1'); await rij2().locator('input').press('Enter'); await p.waitForTimeout(700);
  db = await H.fakedb(p); check(db['groepen/1ANg1'].naam === '1ANg1' && db['groepen/1ANg1'].jaar === '1', 'Enter bewaart');
  /* import vindt een hernoemde groep terug op naam */
  await rij('1ANg1').locator('button:text-is("Wijzigen")').click(); await p.waitForTimeout(200);
  await rij2().locator('input').fill('1ANG1'); await rij2().locator('button:text-is("Bewaren")').click(); await p.waitForTimeout(700);
  await p.setInputFiles('input[type=file]', path.join(__dirname, 'voorbeeld.xlsx')); await p.waitForTimeout(600);
  await p.click('text=Importeren'); await p.waitForTimeout(3000);
  db = await H.fakedb(p); const dubbel = Object.keys(db).filter(k=>k.startsWith('groepen/') && db[k].naam.toLowerCase() === '1ang1');
  check(dubbel.length === 1, `import maakt geen tweede groep naast de hernoemde (${dubbel.join(', ')})`);
  await b.close(); console.log(ok ? '\nAlles OK' : '\nEr zijn fouten'); process.exit(ok ? 0 : 1);
})().catch(e=>{ console.error(e); process.exit(1); });
