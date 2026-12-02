/* 2B Module 7 · driehoek (site 2b-m7), met de nep-Firebase.
   node test/driehoek2b.js   (eerst test/serve.sh)
   Leerling van klas 2B: tegel, onderdelen, basis en hoogte aantikken, driehoek tekenen op het rooster, twee namen kiezen,
   proeftoets volledig juist, voortgang onder 2b-m7. */
const H = require('./helpers');
(async()=>{
  const { b, ctx } = await H.context({ breedte:1366 }); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  const LL = { uid:'ll7', email:'jacobs.senne@svsl.be', displayName:'Senne Jacobs' };
  const start = { 'leerlingen/jacobs.senne@svsl.be':{ familienaam:'Jacobs', voornaam:'Senne', klas:'2B', jaar:'2', stroom:'B' },
    'groepen/2B':{ naam:'2B', jaar:'2', stroom:'B', soort:'klas B-stroom', leerkrachten:[], leerlingen:[LL.email], aan:{ '2b-m7':{ on:true, uit:[] } } } };
  const P = '2b_m7_driehoek_v1_';
  const p = await H.pagina(ctx, start);
  await H.aanmelden(p, '2B/modules/', LL); await p.waitForTimeout(1000);
  check(await p.locator('a.tegel[data-site="2b-m7"]:visible').count() === 1, 'tegel module 7 bij Modules');
  await p.goto(H.B + '2B/modules/module-7-driehoek/'); await p.waitForTimeout(1500);
  const nav = await p.locator('nav.side .lbl').allTextContents();
  check(nav.length === 8 && nav[0] === 'Zijden, basis en hoogte', 'onderdelen: ' + nav.join(', '));
  /* basis en hoogte aantikken */
  const bh = p.locator('[data-kaart="z_hoogte"]');
  const juist = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_z_hoogte')); return window.__m2b.maakKaart('z_hoogte', st.seed).vragen.map(v=>v.voorbeeld.h); }, P);
  for(const [i, h] of juist.entries()){ const w = bh.locator('.bh').nth(i); await w.locator('[data-z="1"]').dispatchEvent('click'); await w.locator(`[data-h="${h}"]`).dispatchEvent('click'); }
  await bh.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await bh.locator('.kfb').innerText()), 'basis (blauw) en hoogte (rood) aantikken: Juist!');
  /* echte tik vlak naast de juiste hoogte: de dichtstbijzijnde lijn telt (melding Tom, 2 december 2026) */
  await bh.locator('button:has-text("Nieuwe opgave")').click().catch(()=>{}); await p.waitForTimeout(300);
  const kand = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_z_hoogte')); return window.__m2b.maakKaart('z_hoogte', st.seed).vragen.map(v=>v.voorbeeld.h); }, P);
  for(const [i, h] of kand.entries()){ const w = bh.locator('.bh').nth(i); await w.locator('[data-z="1"]').dispatchEvent('click');
    const ln = w.locator(`[data-h="${h}"]`); const bb = await ln.boundingBox(); await p.mouse.click(bb.x + bb.width * .5 + 3, bb.y + bb.height * .75); }
  await bh.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await bh.locator('.kfb').innerText()), 'echte tik naast de juiste hoogte telt als de juiste hoogte');
  const fout = kand.map(h=>(h + 1) % 3); await bh.locator('.bh').first().locator(`[data-h="${fout[0]}"]`).dispatchEvent('click');
  await bh.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/Nog niet juist/.test(await bh.locator('.kfb').innerText()), 'een verkeerde hoogte: Nog niet juist');
  /* driehoek tekenen op het rooster */
  await p.click('nav.side button:has-text("Driehoeken tekenen")'); await p.waitForTimeout(200);
  const tk = p.locator('[data-kaart="t_maten"]'); await tk.scrollIntoViewIfNeeded();
  const pts = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_t_maten')); return window.__m2b.maakKaart('t_maten', st.seed).vragen[0].voorbeeld; }, P);
  for(const [x, y] of pts){ const sv = tk.locator('.teken-fig svg'); const box = await sv.boundingBox(); const w = await sv.evaluate(s=>s.viewBox.baseVal.width); const f = box.width / w; await p.mouse.click(box.x + (12 + x * 26) * f, box.y + (12 + y * 26) * f); }
  await tk.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await tk.locator('.kfb').innerText()), 'rechthoekige driehoek op schaal tekenen door aan te tikken: Juist!');
  /* proeftoets */
  await p.click('nav.side button:has-text("Proeftoets")'); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('.proeftoets')._vulJuist()); await p.click('.proeftoets .pt-actions .btn'); await p.waitForTimeout(300);
  const sc = await p.locator('.proeftoets .score .big').innerText(); const [a1, b1] = sc.split('/').map(Number);
  check(a1 === b1 && b1 >= 15, 'proeftoets volledig juist: ' + sc);
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(800);
  const doc = (await H.fakedb(p))['voortgang/ll7_2b-m7'];
  check(doc && doc.data && doc.data._res && doc.data._toets, 'voortgang staat in Firestore onder 2b-m7');
  check(!p.fouten.length, 'geen JavaScript-fouten ' + p.fouten.join(' | '));
  await b.close(); process.exit(ok ? 0 : 1);
})();
