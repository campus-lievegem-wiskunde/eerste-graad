/* 2A Module 6 (veeltermen vermenigvuldigen): elke vraag met een veeltermvak, termvak of tekenvak aanvaardt haar eigen oplossing,
   en elk onderdeel opent zonder JavaScript-fouten, ook na een nieuwe opgave.
   node test/veeltermen2a.js   (eerst test/serve.sh) */
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const ctx = await b.newContext(); let ok = true; const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  await ctx.route(/fonts\.googleapis/, r=>r.fulfill({ contentType:'text/css', body:'' }));
  await ctx.route(/\/_test6\.html/, r=>r.fulfill({ contentType:'text/html', body:`<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../../../gedeeld/stijl.css"></head>
    <body data-site="2a-m6" data-prefix="2a_m6_product_v1_"><header class="top"><h1>t</h1></header><div class="shell"><nav class="side"><ol id="nav"></ol></nav><main id="main"><div id="app"></div><div class="pager" id="pager"></div></main></div>
    <script>window.__M4TEST = []; window.__VPREC = new WeakMap(); window.CL = { vraag(){}, res(){}, toets(){} };</script>
    <script src="../../../gedeeld/kop.js"></script><script src="inhoud.js"></script></body></html>` }));
  for(let ronde = 0; ronde < 8; ronde++){
    const p = await ctx.newPage(); const fout = []; p.on('pageerror', e=>fout.push(e.message)); p.on('console', m=>{ if(m.type()==='error') fout.push(m.text()); });
    const url = 'http://localhost:8765/2A/modules/module-6-veeltermen-vermenigvuldigen/_test6.html';
    await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.goto(url); await p.waitForTimeout(400);
    const res = await p.evaluate(()=>{
      SECTIONS.forEach(s=>show(s.id, false)); document.querySelectorAll('.tabpane').forEach(x=>x.hidden = false);
      const som = L => L.map(P=>PV.str(P)).map((x, i)=>(i && !/^-/.test(x) ? '+' : '') + x).join('');
      const bouw = r => r.k==='z' ? {s:r.d} : {r:[...(r.toon ? [{b:EX.parse(r.toon)}] : []), ...(r.tus ? [{b:EX.parse(r.tus.txt.map((t, i) => i && t[0]!=='-' ? '+' + t : t).join(''))}] : []), {b:EX.parse(PV.str(PV.sort(r.d)))}]};
      const uit = { n:0, mis:[], over:[], tus:0, tusMis:[] };
      for(const t of __M4TEST){
        const keys = [...String(t.html).matchAll(/\{\{(\w):(\w+)/g)].map(m=>[m[1], m[2]]);
        if(!keys.length) continue; const V = {}; keys.forEach(([, k])=>V[k] = {}); const klaar = new Set();
        for(let i = 0; i < 4; i++){ try{ t.check(V); }catch(e){}
          keys.forEach(([ty, k])=>{ if(klaar.has(k)) return; const r = __VPREC.get(V[k]); if(r){ V[k] = bouw(r); klaar.add(k);
            if(r.tus){ uit.tus++; const z = t.check(Object.assign({}, V, { [k]:{r:[{b:EX.parse(PV.str(PV.sort(r.d)))}]} })); if(!z || z.ok || !/producten/.test(z.msg || '')) uit.tusMis.push(t.id); } } }); }
        const vreemd = keys.filter(([, k])=>!klaar.has(k)); if(vreemd.length){ uit.over.push(t.id + ' ' + vreemd.map(x=>x.join(':')).join(',')); continue; }
        let r; try{ r = t.check(V); }catch(e){ r = { msg:'fout: ' + e.message }; }
        uit.n++; if(!r || !r.ok) uit.mis.push(t.id + ' → ' + JSON.stringify(r).slice(0, 200));
      }
      return uit; });
    check(res.mis.length === 0, `ronde ${ronde+1}: ${res.n} vragen aanvaarden hun eigen oplossing` + (res.mis.length ? '\n  ' + res.mis.join('\n  ') : ''));
    if(res.over.length) console.log('     zonder automatische oplossing: ' + res.over.join(' | '));
    check(res.tus > 0 && res.tusMis.length === 0, `ronde ${ronde+1}: ${res.tus} vragen met verplichte regel van de producten: enkel de uitkomst is bijna juist` + (res.tusMis.length ? ' ' + res.tusMis.join(', ') : ''));
    /* snelle quiz en meerkeuze: elke vraag van de quiz aanvaardt haar eigen oplossing, de keuzes zijn verschillend en bevatten het juiste antwoord */
    const qz = await p.evaluate(()=>{ const uit = { n:0, mis:[] };
      const bouw = r => ({r:[{b:EX.parse(PV.str(PV.sort(r.d)))}]});
      for(let s = 0; s < 6; s++) QUIZ6.forEach((gen, gi)=>{ const q = gen(makeR({seed:1 + Math.floor(Math.random() * 2e9)})); uit.n++;
        if(q.kind==='ch'){ const l = q.opts.map(o=>o[1]); if(!q.opts.some(o=>o[0]===q.ans) || new Set(l).size!==l.length || l.length < 3) uit.mis.push('quiz ' + gi + ' keuzes ' + l.join(' | ')); return; }
        const keys = [...q.q.matchAll(/\{\{(\w):(\w+)/g)].map(m=>m[2]); const V = {}; keys.forEach(k=>V[k] = {});
        for(let i = 0; i < 3; i++){ try{ q.check(V); }catch(e){} keys.forEach(k=>{ const r = __VPREC.get(V[k]); if(r) V[k] = bouw(r); }); }
        let r; try{ r = q.check(V); }catch(e){ r = { msg:e.message }; } if(!r || !r.ok) uit.mis.push('quiz ' + gi + ' → ' + JSON.stringify(r).slice(0, 160)); });
      return uit; });
    check(qz.mis.length === 0, `ronde ${ronde+1}: ${qz.n} quizvragen kloppen` + (qz.mis.length ? '\n  ' + qz.mis.join('\n  ') : ''));
    const keus = await p.evaluate(()=>{ const n = [...document.querySelectorAll('.q')].filter(r=>r._qc); return { n:n.length, mis:n.filter(r=>{ const l = [...r.querySelectorAll(':scope > .choices .opt')].map(b=>b.textContent.replace(/\s+/g, ''));
      return new Set(l).size!==l.length || !r.querySelector(`:scope > .choices .opt[data-val="${r._qc.ans}"]`); }).map(r=>(r.closest('.card')?.querySelector('h3')?.textContent || '?') + ': ' + r.querySelector('.q-text').textContent.slice(0, 50)) }; });
    check(keus.mis.length === 0, `ronde ${ronde+1}: ${keus.n} meerkeuzevragen hebben verschillende keuzes met het juiste antwoord` + (keus.mis.length ? '\n  ' + keus.mis.join('\n  ') : ''));
    check(!fout.length, `ronde ${ronde+1}: geen JavaScript-fouten ` + fout.slice(0, 3).join(' | '));
    await p.close();
  }
  /* boogjes bij Werk uit en herleid: eerst tekenen, bij a) en b) schrijft elk boogje zijn product in de tussenstap, bij c) en d) niet */
  { const p = await ctx.newPage(); const fout = []; p.on('pageerror', e=>fout.push(e.message));
    const url = 'http://localhost:8765/2A/modules/module-6-veeltermen-vermenigvuldigen/_test6.html';
    await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.goto(url); await p.waitForTimeout(400);
    await p.evaluate(()=>show('vv', false)); await p.waitForTimeout(300);
    const k = p.locator('.card', { has:p.locator('.card-head h3', { hasText:'Werk uit en herleid' }) }).first();
    const qa = k.locator('.m4-q').nth(0), qc = k.locator('.m4-q').nth(2);
    check(!(await qa.locator('.m4-wp').isVisible()), 'boogjes: het vrije vak wacht tot de boogjes getekend zijn');
    const B = qa.locator('.m6-bg-b'); const nb = await B.count(), na = await qa.locator('.m6-bg-a').count();
    for(let i = 0; i < na; i++) for(let j = 0; j < nb; j++) await B.nth(j).click();
    const uit = (await qa.locator('.m6-bg-uit').innerText()).replace(/\s+/g, ' ');
    const verwacht = await p.evaluate(()=>{ const c = [...document.querySelectorAll('.card')].find(x=>x.querySelector('h3').textContent.startsWith('Werk uit en herleid'));
      const t = [...c.querySelectorAll('.m4-q')][0].querySelector('.sol .m4-is').nextElementSibling.textContent; return t.replace(/\s+/g, ' ').trim(); });
    check(await qa.locator('.m4-wp').isVisible() && uit.includes(verwacht), `boogjes: ${na * nb} boogjes schrijven de tussenstap (${uit})`);
    check(await qa.locator('.m6-bg-svg path').count() === 2 * na * nb, 'boogjes: elk boogje is getekend');
    check(await qc.locator('.m6-bg-uit').count() === 0 && !(await qc.locator('.m4-wp').isVisible()), 'boogjes: bij c) geen tussenstap van de boogjes, vrij vak wacht');
    await p.reload(); await p.waitForTimeout(400); await p.evaluate(()=>show('vv', false)); await p.waitForTimeout(300);
    check(await k.locator('.m4-q').nth(0).locator('.m4-wp').isVisible(), 'boogjes: blijven bewaard na herladen');
    check(!fout.length, 'boogjes: geen JavaScript-fouten ' + fout.slice(0, 3).join(' | '));
    await p.close(); }
  /* Zoek de trio's: drie trio's kriskras door elkaar in een rooster van 3 bij 3, drie niveaus (feedback beheerder, 30 november 2026) */
  { const p = await ctx.newPage(); const fout = []; p.on('pageerror', e=>fout.push(e.message));
    const url = 'http://localhost:8765/2A/modules/module-6-veeltermen-vermenigvuldigen/_test6.html';
    await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.goto(url); await p.waitForTimeout(400);
    const gen = await p.evaluate(()=>{ const mis = [];
      for(const niv of ['m', 'g', 'z']) for(let i = 0; i < 300; i++){ const T = trioMaak(makeR({}, 's'), niv); if(!T){ mis.push(niv + ': geen rooster'); continue; }
        const G = T.G, w = G.map(P=>PV.str(P)).join(' | '), lt = Object.keys(Object.assign({}, ...G.map(P=>P[0].v)));
        const tr = []; for(let a = 0; a < 9; a++) for(let b2 = a + 1; b2 < 9; b2++) for(let c = b2 + 1; c < 9; c++) if(trioUit(G, [a, b2, c]) >= 0) tr.push([a, b2, c].join());
        const ok3 = tr.length===3 && T.juist.every(t=>tr.includes(t.join())) && new Set(T.juist.flat()).size===9;
        if(G.length!==9 || !ok3) mis.push(niv + ': ' + tr.length + ' trio\'s in plaats van 3: ' + w);
        const lijn = t => [0, 3, 6].some(r => t.every(i => i >= r && i < r + 3)) || [0, 1, 2].some(c => t.every(i => i % 3===c));
        if(T.juist.some(lijn)) mis.push(niv + ': een trio staat in één rij of kolom: ' + w);
        if(new Set(G.map(P=>PV.str(P))).size!==9) mis.push(niv + ': twee gelijke vakjes: ' + w);
        if(niv==='m' && (G.some(P=>P[0].c.n < 0 || P[0].c.d > 1) || lt.join()!=='x')) mis.push('makkelijk: minteken, breuk of andere letter: ' + w);
        if(niv==='g' && (lt.length!==1 || G.some(P=>P[0].c.d > 1) || !G.some(P=>P[0].c.n < 0))) mis.push('gemiddeld: geen minteken, meer dan één letter of een breuk: ' + w);
        if(niv==='z' && lt.length!==2) mis.push('moeilijk: geen twee letters: ' + w); }
      return mis; });
    check(!gen.length, `trio's: 900 roosters met precies 3 trio's door elkaar (geen toevallige vierde, geen trio in één rij of kolom), per niveau de juiste getallen en letters` + (gen.length ? '\n  ' + gen.slice(0, 5).join('\n  ') : ''));
    await p.evaluate(()=>show('evv', false)); await p.waitForTimeout(300);
    const k = p.locator('.card').filter({ has:p.locator('.m6-trio') }).first();
    for(const niv of ['m', 'g', 'z']){
      await k.locator(`.m6-niv-b[data-niv="${niv}"]`).click(); await p.waitForTimeout(100);
      const juist = await k.locator('.m6-trio').evaluate(x=>x._trio);
      const vals = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i=>!juist[0].includes(i)).slice(0, 3);
      const fout3 = juist.some(t=>t.join()===vals.join()) ? null : vals;
      if(fout3){ for(const i of fout3) await k.locator(`.m6-trio-c[data-i="${i}"]`).click(); }
      const meldFout = fout3 ? /geen trio/.test(await k.locator('.fb').innerText()) : true;
      for(const t of juist) for(const i of t.slice().reverse()) await k.locator(`.m6-trio-c[data-i="${i}"]`).click();
      check(await k.locator('.m6-trio-c').count() === 9 && meldFout && /Knap/.test(await k.locator('.fb').innerText()) && await k.locator('.m6-trio-c:disabled').count() === 9 && await k.locator('.m6-niv-b.aan').getAttribute('data-niv') === niv,
        `trio's ${niv}: 9 vakjes, een fout drietal krijgt uitleg, de 3 trio's worden in eender welke volgorde herkend`); }
    await k.locator('.refresh-btn').click(); await p.waitForTimeout(150);
    check(await k.locator('.m6-niv-b.aan').getAttribute('data-niv') === 'z', "trio's: het gekozen niveau blijft na Nieuwe opgave");
    check(!fout.length, "trio's: geen JavaScript-fouten " + fout.slice(0, 3).join(' | '));
    await p.close(); }
  await b.close(); process.exit(ok ? 0 : 1);
})();
