/* 1B Modules (sites 1b-m1 tot 1b-m6, motor van de 2B-modules), met de nep-Firebase.
   node test/modules1b.js   (eerst test/serve.sh)
   Leerling van klas 1B: tegel Modules op de 1B-pagina, verborgen onderdeel weg, kaart fout en juist, Nieuwe opgave,
   Verdieping (Romeinse cijfers), keuzelijst (wie is wie), volgorde aantikken, plaats aantikken op de getallenas,
   puzzels tellen niet mee, Ik begrijp het niet, proeftoets met een apart deel Verdieping en feedback, voortgang in Firestore.
   Leerkracht: Bord op een kaart, niet in de proeftoets. */
const H = require('./helpers');
(async()=>{
  const { b, ctx } = await H.context({ breedte:1366 }); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  const LL = { uid:'ll1b', email:'peeters.lina@svsl.be', displayName:'Lina Peeters' };
  const LK = { uid:'lk', email:'vandaele.tom@svsl.be', displayName:'Tom Van Daele' };
  const start = { 'leerkrachten/vandaele.tom@svsl.be':{ naam:'Tom Van Daele' },
    'leerlingen/peeters.lina@svsl.be':{ familienaam:'Peeters', voornaam:'Lina', klas:'1B', jaar:'1', stroom:'B' },
    'groepen/1B':{ naam:'1B', jaar:'1', stroom:'B', soort:'klas B-stroom', leerkrachten:[LK.email], leerlingen:[LL.email], aan:{ '1b-m1':{ on:true, uit:['afronden'] }, '1b-m2':{ on:true, uit:[] }, '1b-m3':{ on:true, uit:[] }, '1b-m4':{ on:true, uit:[] }, '1b-m5':{ on:true, uit:[] }, '1b-m6':{ on:true, uit:[] } } } };
  const P = '1b_m1_getallen_v1_';
  const p = await H.pagina(ctx, start);
  await H.aanmelden(p, '1B/', LL); await p.waitForTimeout(1000);
  check(await p.locator('a.tegel[href="modules/"]:visible').count() === 1, 'tegel Modules op de 1B-pagina');
  await p.goto(H.B + '1B/modules/'); await p.waitForTimeout(1000);
  check(await p.locator('a.tegel[data-site="1b-m1"]:visible').count() === 1, 'module 1 staat open bij Modules');

  await p.goto(H.B + '1B/modules/module-1-getallen/'); await p.waitForTimeout(1500);
  const nav = await p.locator('nav.side .lbl').allTextContents();
  check(nav.join('|') === 'Lezen en schrijven|Rang en waarde|Geld|Getallenas en aflezen|Rangschikken|Problemen oplossen|Puzzels|Snelle quiz|Proeftoets', 'onderdelen zonder het verborgen Afronden: ' + nav.join(', '));

  /* een kaart: fout, dan juist, nieuwe opgave */
  const kaart = p.locator('[data-kaart="l_leesbaar"]');
  await kaart.locator('.inp').first().fill('12'); await kaart.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/Nog niet juist/.test(await kaart.locator('.kfb').innerText()), 'fout antwoord: Nog niet juist');
  await p.evaluate(()=>document.querySelector('[data-kaart="l_leesbaar"]')._vulJuist()); await kaart.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await kaart.locator('.kfb').innerText()), 'juiste antwoorden: Juist!');
  const res = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + '_res') || '{}'), P);
  check(['0', '1', '2'].every(i=>res['lezen_l_leesbaar_' + i] === 1), 'juist per vraag bewaard onder lezen_l_leesbaar_…');
  const zaad = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + 'k_l_leesbaar')).seed, P);
  await kaart.locator('.refresh-btn').click(); await p.waitForTimeout(100);
  check(zaad !== await p.evaluate(P=>JSON.parse(localStorage.getItem(P + 'k_l_leesbaar')).seed, P), 'Nieuwe opgave geeft nieuwe getallen');

  /* Verdieping: Romeinse cijfers */
  await p.click('section#lezen .tabs .tab:has-text("Verdieping")'); await p.waitForTimeout(100);
  const rom = p.locator('[data-kaart="r_naar"]');
  const romA = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_r_naar')); return window.__m1b.maakKaart('r_naar', st.seed).vragen.map(v=>v.toonA); }, P);
  for(const [i, a] of romA.entries()) await rom.locator('.inp').nth(i).fill(a.toLowerCase());
  await rom.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await rom.locator('.kfb').innerText()), 'Verdieping: Romeinse cijfers (ook in kleine letters) juist');
  check(await rom.locator('.hintlink, .q-act .btn:has-text("Hint")').count() === 0, 'geen hints in Verdieping');

  /* volgorde aantikken */
  await p.click('nav.side button:has-text("Rangschikken")'); await p.waitForTimeout(200);
  const vo = p.locator('[data-kaart="rs_rij"]');
  const volg = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_rs_rij')); return window.__m1b.maakKaart('rs_rij', st.seed).vragen.map(v=>v.voorbeeld); }, P);
  for(const [q, lijst] of volg.entries()) for(const i of lijst) await vo.locator('.vin').nth(q).locator('.vo-k').nth(i).click();
  await vo.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await vo.locator('.kfb').innerText()), 'getallen en temperaturen in volgorde aantikken: Juist!');
  /* vergelijken met de knoppen tussen de getallen */
  const vg = p.locator('[data-kaart="rs_temp"]');
  check(await vg.locator('.vgl-rij .choices').count() === 3, 'vergelijken: keuzeknoppen tussen de twee getallen');

  /* plaats aantikken op de getallenas */
  await p.click('nav.side button:has-text("Getallenas")'); await p.waitForTimeout(200);
  const ak = p.locator('[data-kaart="a_klik"]');
  const doel = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_a_klik')); return window.__m1b.maakKaart('a_klik', st.seed).vragen.map(v=>v.voorbeeld); }, P);
  for(const [q, i] of doel.entries()){ await ak.locator('.ak').nth(q).locator(`[data-i="${i}"]`).click(); }
  await ak.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await ak.locator('.kfb').innerText()), 'getal aantikken op de getallenas: Juist!');

  /* keuzelijst: wie rijdt met welke auto */
  await p.click('nav.side button:has-text("Problemen oplossen")'); await p.waitForTimeout(200);
  const wie = p.locator('[data-kaart="pr_wie"]');
  const namen = await p.evaluate(P=>{ const st = JSON.parse(localStorage.getItem(P + 'k_pr_wie')); return window.__m1b.maakKaart('pr_wie', st.seed).vragen.map(v=>v.voorbeeld); }, P);
  for(const [i, n] of namen.entries()) await wie.locator('select.kl-sel').nth(i).selectOption(String(n));
  await wie.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await wie.locator('.kfb').innerText()), 'wie is wie met keuzelijsten onder de auto\'s: Juist!');

  /* Ik begrijp het niet */
  const resVoor = await p.evaluate(P=>localStorage.getItem(P + '_res'), P);
  await p.locator('[data-kaart="pr_veld"] .ibn-btn').click(); await p.waitForTimeout(150);
  check(await p.locator('.ibn-venster .ibn-uitleg li').count() > 0 && await p.locator('.ibn-venster .vb-sol').count() === 1, 'Ik begrijp het niet: uitleg en een opgelost voorbeeld');
  await p.keyboard.press('Escape'); await p.waitForTimeout(100);
  check(await p.locator('.ibn-over').count() === 0 && resVoor === await p.evaluate(P=>localStorage.getItem(P + '_res'), P), 'venster sluit met Escape en er wordt niets bewaard');

  /* puzzels tellen niet mee */
  await p.click('nav.side button:has-text("Puzzels")'); await p.waitForTimeout(200);
  await p.evaluate(()=>document.querySelector('[data-kaart="pz_som"]')._vulJuist()); await p.locator('[data-kaart="pz_som"] .q-act .btn').first().click(); await p.waitForTimeout(100);
  const res2 = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + '_res') || '{}'), P);
  check(/^Juist/.test(await p.locator('[data-kaart="pz_som"] .kfb').innerText()) && !Object.keys(res2).some(k=>/^puzzels_/.test(k)), 'puzzel opgelost, telt niet mee');

  /* proeftoets met deel Verdieping */
  await p.click('nav.side button:has-text("Proeftoets")'); await p.waitForTimeout(300);
  check(await p.locator('.proeftoets .pt-deel:has-text("Verdieping")').count() === 1, 'proeftoets heeft een apart deel Verdieping (Romeinse cijfers)');
  check(await p.locator('.proeftoets .tkaart').count() === 13, 'proeftoets: 11 vragen + 2 vragen Verdieping');
  await p.evaluate(()=>document.querySelector('.proeftoets')._vulJuist()); await p.waitForTimeout(100);
  await p.click('.proeftoets .pt-actions .btn'); await p.waitForTimeout(300);
  const sc = await p.locator('.proeftoets .score .big').innerText(); const [s1, n1] = sc.split('/').map(Number);
  check(s1 === n1 && n1 >= 25 && /Verdieping: 8\/8/.test(await p.locator('.proeftoets .score').innerText()), 'proeftoets volledig juist: ' + sc + ' en Verdieping 8/8');
  check(/Niets/.test(await p.locator('.tfeedback .tf-nog').innerText()), 'feedback: niets bij Dit oefen je nog best');
  const toets = await p.evaluate(P=>JSON.parse(localStorage.getItem(P + '_toets') || '{}'), P);
  check(toets.toets_1 && toets.toets_1.score === s1 + 8, 'score (basis + verdieping) bewaard onder toets_1');
  await p.evaluate(()=>window.dispatchEvent(new Event('pagehide'))); await p.waitForTimeout(800);
  const doc = (await H.fakedb(p))['voortgang/ll1b_1b-m1'];
  check(doc && doc.data && doc.data._res && doc.data._toets, 'voortgang staat in Firestore onder 1b-m1');
  check(!p.fouten.length, 'leerling: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* module 2: rekenmachine en proeftoets in twee delen (zonder en met rekenmachine) */
  await p.goto(H.B + '1B/modules/module-2-rekenen/'); await p.waitForTimeout(1500);
  const nav2 = await p.locator('nav.side .lbl').allTextContents();
  check(nav2.length === 10 && nav2[1] === 'Maaltafels', 'module 2: tien onderdelen: ' + nav2.join(', '));
  await p.click('nav.side button:has-text("Rekenmachine")'); await p.waitForTimeout(200);
  check(await p.locator('section#rekmach .rm-knop').count() === 1 && await p.locator('section#handig .rm-knop').count() === 0, 'module 2: knop Rekenmachine enkel bij het onderdeel met rekenmachine');
  const kr = p.locator('[data-kaart="z_nodig"]'); await p.evaluate(()=>document.querySelector('[data-kaart="z_nodig"]')._vulJuist()); await kr.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await kr.locator('.kfb').innerText()), 'module 2: zinvol afronden juist');
  await kr.locator('.inp').first().fill('1'); await kr.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/Nog niet juist/.test(await kr.locator('.kfb').innerText()) && /naar boven/.test(await kr.locator('.vfb').first().innerText()), 'module 2: fout bij zinvol afronden geeft de tip naar boven af te ronden');
  await p.click('nav.side button:has-text("Proeftoets")'); await p.waitForTimeout(300);
  const delen = await p.locator('section#toets .pt-deel h3').allTextContents();
  check(delen.length === 2 && /zonder/.test(delen[0]) && /met rekenmachine/.test(delen[1]), 'module 2: proeftoets in twee delen: ' + delen.join(' / '));
  await p.evaluate(()=>document.querySelector('.proeftoets')._vulJuist()); await p.click('.proeftoets .pt-actions .btn'); await p.waitForTimeout(300);
  const sc2 = await p.locator('.proeftoets .score .big').innerText(); const [a2, b2] = sc2.split('/').map(Number);
  check(a2 === b2 && b2 >= 30, 'module 2: proeftoets volledig juist: ' + sc2);
  check(!p.fouten.length, 'module 2: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* module 3: meetlat verslepen (vastklikken aan het lijnstuk) en een lijnstuk tekenen door te slepen */
  await p.goto(H.B + '1B/modules/module-3-lengte/'); await p.waitForTimeout(1500);
  await p.click('nav.side button:has-text("Meten")'); await p.waitForTimeout(200);
  const mk = p.locator('[data-kaart="m_meet"]'); await mk.scrollIntoViewIfNeeded();
  const lat = mk.locator('.sleeplat'), lijn = mk.locator('svg.lat-svg line').first();
  const lb = await lat.boundingBox(), sb = await mk.locator('svg.lat-svg').boundingBox(), vbw = await mk.locator('svg.lat-svg').evaluate(s=>s.viewBox.baseVal.width), f = sb.width / vbw;
  const x0 = Number(await lijn.getAttribute('x1'));
  /* de 0 van de meetlat ligt 12 eenheden rechts van de linkerrand van de groep */
  await p.mouse.move(lb.x + 40, lb.y + 20); await p.mouse.down(); await p.mouse.move(lb.x + 40 + (x0 - 30 + 3) * f, lb.y + 20 + (46 - 120 + 4) * f, { steps:8 }); await p.mouse.up();
  check(/translate\(\s*\d+(\.\d+)?,\s*46\)/.test(await lat.getAttribute('transform')) && (await lat.getAttribute('transform')).startsWith('translate(' + x0 + ','), 'module 3: meetlat klikt vast aan het begin van het lijnstuk: ' + await lat.getAttribute('transform'));
  const tk = p.locator('[data-kaart="m_teken"]'); await tk.scrollIntoViewIfNeeded();
  const doelen = await p.evaluate(()=>{ const st = JSON.parse(localStorage.getItem('1b_m3_lengte_v1_k_m_teken')); return window.__m1b.maakKaart('m_teken', st.seed).vragen.map(v=>v.voorbeeld); });
  for(const [i, mm] of doelen.entries()){
    const sv = tk.locator('.teken-lijn svg').nth(i); const b = await sv.boundingBox(); const w = await sv.evaluate(s=>s.viewBox.baseVal.width); const sc = b.width / w;
    const gr = await sv.locator('.greep circle').last().boundingBox();
    await p.mouse.move(gr.x + gr.width / 2, gr.y + gr.height / 2); await p.mouse.down(); await p.mouse.move(b.x + (40 + mm * 4) * sc, gr.y + gr.height / 2, { steps:10 }); await p.mouse.up();
  }
  await tk.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await tk.locator('.kfb').innerText()), 'module 3: lijnstukken tekenen door het bolletje te verslepen: Juist!');
  check(!p.fouten.length, 'module 3: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* module 4: maatbeker vullen door op een streepje te tikken, verhoudingstabel */
  await p.goto(H.B + '1B/modules/module-4-inhoud/'); await p.waitForTimeout(1500);
  await p.click('nav.side button:has-text("Meten en aflezen")'); await p.waitForTimeout(200);
  const ad = p.locator('[data-kaart="a_aanduiden"]'); await ad.scrollIntoViewIfNeeded();
  const w4 = await p.evaluate(()=>{ const st = JSON.parse(localStorage.getItem('1b_m4_inhoud_v1_k_a_aanduiden')); return window.__m1b.maakKaart('a_aanduiden', st.seed).vragen[0].voorbeeld; });
  await ad.locator(`.bk [data-w="${w4}"]`).click(); await ad.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await ad.locator('.kfb').innerText()), 'module 4: maatbeker aanduiden door op het streepje te tikken: Juist!');
  await p.click('nav.side button:has-text("Vraagstukken")'); await p.waitForTimeout(200);
  await p.evaluate(()=>document.querySelector('[data-kaart="v_verhouding"]')._vulJuist()); await p.locator('[data-kaart="v_verhouding"] .q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await p.locator('[data-kaart="v_verhouding"] .kfb').innerText()), 'module 4: verhoudingstabel invullen: Juist!');
  check(!p.fouten.length, 'module 4: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* module 5: zelf een staafdiagram maken door te tikken en te slepen */
  await p.goto(H.B + '1B/modules/module-5-grafieken/'); await p.waitForTimeout(1500);
  await p.click('nav.side button:has-text("Een staafdiagram maken")'); await p.waitForTimeout(200);
  const sm = p.locator('[data-kaart="mk_staaf"]'); await sm.scrollIntoViewIfNeeded();
  const hoog = await p.evaluate(()=>{ const st = JSON.parse(localStorage.getItem('1b_m5_grafieken_v1_k_mk_staaf')); return window.__m1b.maakKaart('mk_staaf', st.seed).vragen[0].voorbeeld; });
  for(const [i, h] of hoog.entries()){
    const sv = sm.locator('.staaf-maken svg'); const b = await sv.boundingBox(); const w = await sv.evaluate(s=>s.viewBox.baseVal.width); const sc = b.width / w;
    /* as: x0 56, x1 446, y0 224, yT 18, max 8 */
    const band = (446 - 56) / hoog.length, cx = 56 + band * (i + .5), y = 224 - (224 - 18) * h / 8;
    if(i % 2){ await p.mouse.move(b.x + cx * sc, b.y + 222 * sc); await p.mouse.down(); await p.mouse.move(b.x + cx * sc, b.y + y * sc, { steps:6 }); await p.mouse.up(); }
    else await p.mouse.click(b.x + cx * sc, b.y + y * sc);
  }
  await sm.locator('.q-act .btn').first().click(); await p.waitForTimeout(100);
  check(/^Juist/.test(await sm.locator('.kfb').innerText()), 'module 5: staafdiagram maken door te tikken en te slepen: Juist!');
  check(!p.fouten.length, 'module 5: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* module 6: escape room, kamers na elkaar, hint na twee fouten, slot met de symbolen */
  await p.goto(H.B + '1B/modules/module-6-escaperoom/'); await p.waitForTimeout(1500);
  await p.click('nav.side button:has-text("De snoepkraam")'); await p.waitForTimeout(200);
  check(await p.locator('#snoep .kamer-dicht').count() === 1, 'module 6: de snoepkraam zit op slot zolang de kassa dicht is');
  await p.click('nav.side button:has-text("De kassa")'); await p.waitForTimeout(200);
  const k1 = p.locator('#kassa .op-kaart').first();
  for(let i = 0; i < 2; i++){ await k1.locator('.inp').fill('123456789'); await k1.locator('.op-rij .btn').click(); await p.waitForTimeout(80); }
  check(await k1.locator('.op-hint:not([hidden])').count() === 1, 'module 6: na twee foute pogingen verschijnt een hint');
  await p.evaluate(()=>document.querySelector('#kassa .kamer')._vulJuist()); await p.waitForTimeout(100);
  for(let i = 0; i < 4; i++){ await p.locator('#kassa .op-kaart').nth(i).locator('.op-rij .btn').click(); await p.waitForTimeout(60); }
  check(await p.locator('#kassa .op-cijfer').count() === 4, 'module 6: vier juiste opdrachten geven vier cijfers met een symbool');
  await p.locator('#kassa .code-inp').fill('0000'); await p.locator('#kassa .slot-kaart .btn').click(); await p.waitForTimeout(100);
  const fout0 = /niet open/.test(await p.locator('#kassa .slot-kaart .fb').innerText());
  const code = await p.evaluate(()=>document.querySelector('#kassa .kamer')._code());
  if(code === '0000') await p.locator('#kassa .code-inp').fill(code); else await p.locator('#kassa .code-inp').fill(code);
  await p.locator('#kassa .slot-kaart .btn').click(); await p.waitForTimeout(200);
  check((fout0 || code === '0000') && await p.locator('#kassa .slot-kaart.open').count() === 1, 'module 6: foute code houdt het slot dicht, de juiste code opent het');
  await p.click('nav.side button:has-text("De snoepkraam")'); await p.waitForTimeout(200);
  check(await p.locator('#snoep .kamer-dicht').count() === 0 && await p.locator('#snoep .op-kaart').count() === 4, 'module 6: daarna gaat de snoepkraam open');
  const res6 = await p.evaluate(()=>JSON.parse(localStorage.getItem('1b_m6_escape_v1__res') || '{}'));
  check(res6.kassa_0 === 1 && res6.kassa_slot === 1, 'module 6: opdrachten en slot tellen mee onder kassa_…');
  check(!p.fouten.length, 'module 6: geen JavaScript-fouten ' + p.fouten.join(' | '));

  /* leerkracht: alle onderdelen, Bord op een kaart, niet in de proeftoets */
  const q = await H.pagina(ctx, await H.fakedb(p));
  await H.aanmelden(q, '1B/modules/module-1-getallen/', LK); await q.waitForTimeout(1500);
  check(await q.locator('nav.side button:has-text("Afronden")').count() === 1, 'leerkracht ziet ook het verborgen onderdeel Afronden');
  check(await q.locator('section#lezen .card .px-bord-btn').count() > 3, 'leerkracht: knop Bord op de kaarten');
  await q.click('nav.side button:has-text("Proeftoets")'); await q.waitForTimeout(300);
  check(await q.locator('section#toets .px-bord-btn').count() === 0, 'geen Bord in de proeftoets');
  check(!q.fouten.length, 'leerkracht: geen JavaScript-fouten ' + q.fouten.join(' | '));
  await b.close(); process.exit(ok ? 0 : 1);
})();
