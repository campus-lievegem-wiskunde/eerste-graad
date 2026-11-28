/* Controle van de escape room (1B module 6): node bron/1B-modules/hulp/escape.js [aantal]
   Elke opdracht vele keren: antwoord is een getal, cijfer is 0 tot 9, geen NaN in de tekst, het juiste antwoord wordt aanvaard. */
const { chromium } = require(require.resolve('playwright', { paths:[require('path').join(__dirname, '..', '..', '..')] }));
(async()=>{
  const N = +(process.argv[2] || 300);
  const b = await chromium.launch(); const p = await b.newPage(); const f = []; p.on('pageerror', e=>f.push(e.message));
  await p.route(/_prev\.html/, r=>r.fulfill({ contentType:'text/html', body:'<!DOCTYPE html><html><head><meta charset=utf-8></head><body data-prefix="ctl_"><div id=nav></div><div id=app></div><div id=pager></div><script src="inhoud.js"></script></body></html>' }));
  await p.goto(`http://localhost:8765/${process.argv[3] || '1B'}/modules/module-6-escaperoom/_prev.html`); await p.waitForTimeout(300);
  const res = await p.evaluate(N=>{ const uit = [];
    for(const [kid, K0] of Object.entries(window.__esc.KAMERS)) K0.opdrachten.forEach((fn, i)=>{ const pr = [];
      for(let s = 1; s <= N; s++){ const o = fn(window.__esc.RNG(s * 7919)); const txt = JSON.stringify([o.t, o.fig, o.hint]);
        if(typeof o.a !== 'number' || !isFinite(o.a)) pr.push('antwoord geen getal'); if(!(o.cijfer >= 0 && o.cijfer <= 9 && Number.isInteger(o.cijfer))) pr.push('cijfer ' + o.cijfer);
        if(/NaN|undefined/.test(txt)) pr.push('NaN in tekst'); if(!window.__esc.vraagJuist({ a:o.a, voor:o.voor, na:o.na }, String(o.a).replace('.', ','))) pr.push('antwoord niet aanvaard');
        if(pr.length) break; }
      uit.push(`${pr.length ? 'NIET OK' : 'ok     '} ${kid} ${i + 1} ${pr.join(' | ')}`); });
    return uit; }, N);
  console.log(res.join('\n')); console.log(f.length ? 'JS-fouten: ' + f.join(' | ') : 'geen JS-fouten');
  await b.close(); process.exit(res.some(r=>r.startsWith('NIET')) || f.length ? 1 : 0);
})();
