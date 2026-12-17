/* 1A Module 6 (onderlinge ligging van rechten): elk onderdeel opent zonder JavaScript-fouten, elke tekenopdracht aanvaardt
   haar eigen (canonieke) oplossing, elke meerkeuzevraag bevat het juiste antwoord en elke schets kan kloppen.
   node test/module6_1a.js   (eerst test/serve.sh) */
const { chromium } = require('playwright');
(async()=>{
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{ width:1280, height:900 } }); let ok = true;
  const check = (c, t)=>{ console.log((c ? 'OK   ' : 'FOUT ') + t); if(!c) ok = false; };
  await ctx.route(/fonts\.googleapis/, r=>r.fulfill({ contentType:'text/css', body:'' }));
  await ctx.route(/\/_test6\.html/, r=>r.fulfill({ contentType:'text/html', body:`<!DOCTYPE html><html><head><meta charset="utf-8"><link rel="stylesheet" href="../../../gedeeld/stijl.css"></head>
    <body data-site="m6" data-prefix="m6_rechten_v1_"><header class="top"><h1>t</h1></header><div class="shell"><nav class="side"><ol id="nav"></ol></nav><main id="main"><div id="app"></div><div class="pager" id="pager"></div></main></div>
    <script>window.__M6TEST = []; window.CL = { vraag(){}, res(){}, toets(){} };</script>
    <script src="../../../gedeeld/kop.js"></script><script src="inhoud.js"></script></body></html>` }));
  const url = 'http://localhost:8765/1A/modules/module-6-rechten/_test6.html';
  const RONDES = +(process.env.RONDES || 4);
  for(let ronde = 0; ronde < RONDES; ronde++){
    const p = await ctx.newPage(); const fout = []; p.on('pageerror', e=>fout.push(e.message)); p.on('console', m=>{ if(m.type()==='error') fout.push(m.text()); });
    p.on('popup', w=>w.close());
    await p.goto(url); await p.evaluate(()=>localStorage.clear()); await p.goto(url); await p.waitForTimeout(400);
    const ids = await p.evaluate(()=>SECTIONS.map(s=>s.id));
    for(const id of ids){
      await p.evaluate(i=>{ show(i, false); document.querySelectorAll('.tabpane').forEach(x=>x.hidden = false); }, id); await p.waitForTimeout(150);
      const res = await p.evaluate(()=>{ const uit = { n:0, mis:[], keus:0, keusMis:[], sch:0, schMis:[], klik:0 };
        for(const t of window.__M6TEST){ if(!t.q.toets) continue; const T = t.q.toets; uit.n++;
          try{ if(t.B && T.u){ t.B._inject([]); const r0 = t.q.check(T.v || [], T.c || null, t.B); if(r0 && r0.ok) uit.mis.push(t.kaart + ' / ' + t.id + ' → een leeg tekenblad wordt aanvaard'); t.B._inject(T.u); } const r = t.q.check(T.v || [], T.c || null, t.B); if(!r || !r.ok) uit.mis.push(t.kaart + ' / ' + t.id + ' → ' + JSON.stringify(r).slice(0, 220)); }
          catch(e){ uit.mis.push(t.kaart + ' / ' + t.id + ' → fout ' + e.message); } }
        const vis = [...document.querySelectorAll('.section:not([hidden]) .q, #app .q')];
        vis.filter(r=>r._qc).forEach(r=>{ uit.keus++; const l = [...r.querySelectorAll(':scope > .choices .opt')].map(x=>x.dataset.val);
          if(new Set(l).size!==l.length || !l.includes(r._qc.ans)) uit.keusMis.push((r.closest('.card')?.querySelector('h3')?.textContent || '?') + ': ' + r.textContent.slice(0, 60)); });
        vis.filter(r=>r._schets).forEach(r=>{ uit.sch++; r._schets.zetJuist(); const f = r._schets.oordeel(); if(f.length) uit.schMis.push(f.join(', ')); });
        document.querySelectorAll('.fig-card').forEach(c=>{ if(!c._toets) return; uit.klik++; c._toets.zet(); c._toets.btn.click(); const fb = c.querySelector('.fb'); if(!fb.classList.contains('ok')) uit.schMis.push('klik: ' + fb.textContent); });
        window.__M6TEST.length = 0; return uit; });
      check(!res.mis.length && !res.keusMis.length && !res.schMis.length, `ronde ${ronde+1} ${id}: ${res.n} opdrachten met oplossing, ${res.keus} keuzevragen, ${res.sch} schetsen, ${res.klik} klikfiguren` +
        [...res.mis, ...res.keusMis, ...res.schMis].map(x=>'\n     ' + x).join(''));
      check(!fout.length, `ronde ${ronde+1} ${id}: geen JavaScript-fouten ` + fout.slice(0, 3).join(' | ')); fout.length = 0;
    }
    await p.close();
  }
  await b.close(); process.exit(ok ? 0 : 1);
})();
