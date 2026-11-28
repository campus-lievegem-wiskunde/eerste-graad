/* Controle van alle kaarten van een 1B-module: node hulp/controle.js <map> [aantal]  (server: test/serve.sh)
   Per kaart: vast aantal vragen, geen NaN/undefined in de tekst, het juiste antwoord wordt aanvaard, keuzes uniek. */
const { chromium } = require(require.resolve('playwright', { paths:[require('path').join(__dirname, '..', '..', '..')] }));
(async()=>{
  const [map, n = '300'] = process.argv.slice(2);
  const b = await chromium.launch(); const ctx = await b.newContext();
  await ctx.route(/fonts\.googleapis/, r=>r.fulfill({ contentType:'text/css', body:'' }));
  await ctx.route(/\/_prev\.html/, r=>r.fulfill({ contentType:'text/html', body:`<!DOCTYPE html><html><head><meta charset="utf-8"></head><body data-prefix="ctl_"><div id="nav"></div><div id="app"></div><div id="pager"></div><script src="inhoud.js"></script></body></html>` }));
  const p = await ctx.newPage(); const fouten = []; p.on('pageerror', e=>fouten.push(e.message));
  await p.goto(`http://localhost:8765/${process.env.JAAR || '1B'}/modules/${map}/_prev.html`); await p.waitForTimeout(300);
  const res = await p.evaluate(N=>{
    const { KAARTEN, maakKaart, vraagJuist } = window.__m1b; const uit = [];
    const voorbeeld = v=>{ if(v.soort === 'keuze' || v.soort === 'multi') return v.a; if(v.soort === 'eigen' || v.voorbeeld != null) return v.voorbeeld; let a = Array.isArray(v.a) ? v.a[0] : v.a; if(a && typeof a === 'object' && a.min != null) a = (a.min + a.max) / 2 - ((a.min + a.max) / 2) % (a.veelvoud || 1); return typeof a === 'number' ? String(a).replace('.', ',') : a; };
    for(const kid of Object.keys(KAARTEN)){
      let nV = null, prob = []; const t0 = performance.now();
      for(let s = 1; s <= N; s++){
        let inst; try{ inst = maakKaart(kid, s * 7919); }catch(e){ prob.push('fout ' + e.message); break; }
        if(nV == null) nV = inst.vragen.length; else if(inst.vragen.length !== nV) prob.push(`seed ${s}: ${inst.vragen.length} vragen i.p.v. ${nV}`);
        const txt = JSON.stringify([inst.tekst, inst.fig, inst.sol, inst.vragen.map(v=>[v.t, v.keuzes, v.toonA])]);
        if(/NaN|undefined|Infinity/.test(txt)) prob.push(`seed ${s}: NaN/undefined in tekst`);
        inst.vragen.forEach((v, i)=>{ const x = voorbeeld(v); if(x == null || !vraagJuist(v, x)) prob.push(`seed ${s} vraag ${i}: juist antwoord niet aanvaard (${JSON.stringify(v.a)})`);
          if(v.soort === 'keuze' && (v.a < 0 || v.a >= v.keuzes.length)) prob.push(`seed ${s} vraag ${i}: keuze buiten bereik`);
          if(v.soort === 'multi' && !v.a.length) prob.push(`seed ${s} vraag ${i}: geen juiste keuze`);
          if((v.soort === 'keuze' || v.soort === 'multi') && new Set(v.keuzes).size !== v.keuzes.length) prob.push(`seed ${s} vraag ${i}: dubbele keuzes`); });
        if(prob.length > 3) break;
      }
      uit.push([kid, nV, prob.slice(0, 3), Math.round((performance.now() - t0) / N)]);
    }
    return uit;
  }, +n);
  let slecht = 0; res.forEach(([k, nV, pr, ms])=>{ if(pr.length) slecht++; console.log((pr.length ? 'NIET OK ' : 'ok      ') + k.padEnd(14) + String(nV).padStart(3) + ' vragen ' + String(ms).padStart(4) + ' ms ' + pr.join(' | ')); });
  console.log(`${res.length} kaarten, ${slecht} met problemen`, fouten.length ? 'JS-fouten: ' + fouten.join(' | ') : '');
  await b.close(); process.exit(slecht || fouten.length ? 1 : 0);
})();
