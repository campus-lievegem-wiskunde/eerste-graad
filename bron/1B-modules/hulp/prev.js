/* Schermafbeeldingen en één-schermmeting: node hulp/prev.js <map> [uitmap]
   Opent de module zonder aanmelden (index.html met inhoud.js), toont elk onderdeel en elke kaart op 1366 x 650. */
const { chromium } = require(require.resolve('playwright', { paths:[require('path').join(__dirname, '..', '..', '..')] }));
const fs = require('fs');
(async()=>{
  const [map, uit = '/tmp/prev'] = process.argv.slice(2); fs.mkdirSync(uit, { recursive:true });
  const html = fs.readFileSync(require('path').join(__dirname, '..', '..', '..') + `/${process.env.JAAR || '1B'}/modules/${map}/index.html`, 'utf8').replace(/<script type="module" src="[^"]*aanmelden\.js"><\/script>/, '<script src="inhoud.js"></script>');
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport:{ width:1366, height:650 } });
  await ctx.route(/fonts\.googleapis|fonts\.gstatic/, r=>r.fulfill({ contentType:'text/css', body:'' }));
  await ctx.route(/\/_prev\.html/, r=>r.fulfill({ contentType:'text/html', body:html }));
  const p = await ctx.newPage(); const fouten = []; p.on('pageerror', e=>fouten.push(e.message));
  await p.goto(`http://localhost:8765/${process.env.JAAR || '1B'}/modules/${map}/_prev.html`); await p.waitForTimeout(500);
  const secs = await p.evaluate(()=>SECTIONS.map(s=>s.id));
  const te = [];
  for(const id of secs){
    await p.evaluate(id=>show(id, false), id); await p.waitForTimeout(200);
    for(const tabI of [0, 1]){
      const tabs = await p.$$(`#${id} .tabs .tab`); if(tabI && !tabs.length) break; if(tabs.length) await tabs[tabI].click();
      const kaarten = await p.$$(`#${id} .tabpane:not([hidden]) .card.kaart, #${id} > .kaarten > .card.kaart, #${id} .proeftoets, #${id} .quiz`);
      for(const [i, k] of kaarten.entries()){
        const h = await k.evaluate(e=>e.getBoundingClientRect().height);
        const kid = await k.evaluate(e=>e.dataset.kaart || e.className);
        if(h > 600 && !/proeftoets|quiz/.test(kid)) te.push(`${kid}: ${Math.round(h)} px`);
        await k.screenshot({ path:`${uit}/${id}_${tabI}_${i}_${kid}.png` });
      }
    }
  }
  console.log('Te hoog voor één scherm (> 600 px):', te.length ? '\n  ' + te.join('\n  ') : 'geen');
  console.log(fouten.length ? 'JS-fouten: ' + fouten.join(' | ') : 'geen JS-fouten');
  await b.close();
})();
