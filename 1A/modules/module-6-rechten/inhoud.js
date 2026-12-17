/* 1A Module 6 · onderlinge ligging van rechten. GEBOUWD uit bron/ (bash build.sh): niet rechtstreeks aanpassen. */

/* ---- 00_motor.js ---- */
/* ============================================================
   HULPFUNCTIES
   ============================================================ */
/* koppeling met het platform (voortgang per vraag); doet niets zonder aanmelding */
const CLres = (id, ok, info) => { try{ window.CL && window.CL.res(id, ok, info); }catch(e){} };
const CLvraag = id => { try{ window.CL && window.CL.vraag(id); }catch(e){} };
const CLtoets = (key, score, n) => { try{ window.CL && window.CL.toets(key, score, n); }catch(e){} };
let CURKEY = ''; /* sleutel van de kaart die nu opgebouwd wordt: elk vraag-id begint met onderdeel-id + '_' (nodig voor het dashboard) */
const QID = id => (CURKEY && !String(id).startsWith(CURKEY + '_')) ? CURKEY + '_' + id : String(id);
const PREFIX = 'm6_rechten_v1_';
let QZ = null; /* verzamelt beoordelaars tijdens het opbouwen van een proeftoetsvraag */
function load(k){ try{ const r = localStorage.getItem(PREFIX+k); if(r){ const p = JSON.parse(r); if(p && typeof p === 'object') return p; } }catch(e){} return {}; }
function store(k,v){ try{ localStorage.setItem(PREFIX+k, JSON.stringify(v)); }catch(e){} }
function wipe(k){ try{ localStorage.removeItem(PREFIX+k); }catch(e){} }
function el(tag, cls, html){ const e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function shuffle(arr){ const a = arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; }

/* ---------- toevalsgenerator met zaadje (zelfde opgave na herladen) ---------- */
function mulberry(seed){ let a = seed>>>0; return ()=>{ a = (a + 0x6D2B79F5)>>>0; let t = a; t = Math.imul(t ^ (t>>>15), t | 1); t ^= t + Math.imul(t ^ (t>>>7), t | 61); return ((t ^ (t>>>14))>>>0) / 4294967296; }; }
const UPP = 'ABDEFGHLMNQRT'; /* geen C, I, J, K, O, P, S, U, V, W, X, Y, Z (afspraak puntnamen) */
const LOW = 'abcdefghkmnprstuvwxyz';
const GREEK = ['α','β','γ','δ','ε'];
function makeR(st, key='seed'){
  if(!st[key]) st[key] = 1 + Math.floor(Math.random()*2e9);
  const f = mulberry(st[key]);
  const R = {
    f, int:(a,b)=>a + Math.floor(f()*(b-a+1)), real:(a,b)=>a + f()*(b-a),
    pick:arr=>arr[Math.floor(f()*arr.length)],
    sign:()=> f()<.5?-1:1,
    shuffle:arr=>{ const a=arr.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(f()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
    letters:(n, pool=UPP)=> R.shuffle(pool.split('')).slice(0,n),
    /* opeenvolgende letters vermijden we niet: willekeurige letters uit de pool */
  };
  return R;
}

/* ---------- getallen ---------- */
const nrm = s => String(s).replace(/\s+/g,'').replace(/[−–]/g,'-');
function parseNum(s){ const t = nrm(s).replace(',', '.'); if(!/^-?\d*(\.\d+)?$/.test(t) || t==='' || t==='-' ) return NaN; return Number(t); }
function roundTo(x, d){ const m = Math.pow(10,d); return Math.round(x*m)/m; }
function fmtN(x, dec){ let s = (dec!=null ? roundTo(x,dec) : roundTo(x,6)).toString(); if(s.includes('e')) s = x.toFixed(8).replace(/0+$/,''); s = s.replace('.',','); return s.replace('-','−'); }
/* graden: "67,5" "67°30'" "67 30" "67°30′20″" */
function parseDeg(s){
  let t = String(s).trim().replace(/[−–]/g,'-').replace(/’|'|′/g,"'").replace(/"|″|''/g,'"').replace(/º/g,'°');
  if(t==='') return NaN;
  let m = t.match(/^(-?\d+(?:[.,]\d+)?)\s*°?\s*(?:(\d+(?:[.,]\d+)?)\s*'\s*)?(?:(\d+(?:[.,]\d+)?)\s*"\s*)?$/);
  if(!m) m = t.match(/^(-?\d+)\s*°?\s+(\d+)(?:\s*'?\s+(\d+)\s*"?)?\s*'?$/);
  if(!m) return NaN;
  const d = parseFloat(m[1].replace(',','.')), mi = m[2]?parseFloat(m[2].replace(',','.')):0, se = m[3]?parseFloat(m[3].replace(',','.')):0;
  if(mi>=60 || se>=60) return NaN;
  return d + Math.sign(d||1)*(mi/60 + se/3600);
}
function fmtDeg(x){ /* 67.5 -> 67°30′ ; 20.511 -> 20°30′40″ */
  const neg = x<0; x = Math.abs(x);
  let tot = Math.round(x*3600); const d = Math.floor(tot/3600); tot -= d*3600; const m = Math.floor(tot/60); const s = tot - m*60;
  return (neg?'−':'') + d + '°' + (m||s ? ' ' + m + '′' : '') + (s ? ' ' + s + '″' : '');
}
const degIs = (t, tol=0.01) => v => { const x = parseDeg(v[0]); if(isNaN(x)) return {ok:false, msg:'Noteer een hoekgrootte, bijvoorbeeld 47 of 47°.'}; return {ok:Math.abs(x-t)<=tol+1e-9}; };
const numIs = (t, tol=1e-9) => v => { const x=parseNum(v[0]); if(isNaN(x)) return {ok:false, msg:'Typ enkel een getal.'}; return {ok:Math.abs(x-t)<=tol+1e-9}; };

/* ---------- notatie ---------- */
const hat = L => `<span class="ht">${L}&#770;</span>`;     /* Â via combinerend dakje */
const hatT = L => L + '̂';
const ang3 = (a,b,c) => a + hat(b) + c;
const bars = s => `|${s}|`;

/* ---------- iconen ---------- */
const T = (s, size=9, y=15.5) => `<text x="12" y="${y}" text-anchor="middle" font-size="${size}">${s}</text>`;
const ICONS = {
  tools:'<path d="M3 20L12 4l9 16z"/><path d="M12 9.5v10.5"/><path d="M7.5 16.5a5.5 5.5 0 0 1 9 0"/>',
  punt:'<circle cx="5" cy="17" r="1.6" fill="currentColor"/><path d="M8 14.5l13-8"/><path d="M3 10.5h8"/><circle cx="3" cy="10.5" r="1.3" fill="currentColor"/>',
  element:T('∈',17,18),
  liniaal:'<rect x="2.5" y="8" width="19" height="8" rx="1.2"/><path d="M6 8v3M9.5 8v4.5M13 8v3M16.5 8v4.5M20 8v3"/>',
  passer:'<circle cx="12" cy="4.5" r="1.6"/><path d="M11 6L6 20M13 6l4.5 12"/><path d="M17.5 18l.8 2.5"/><path d="M3 14.5a10 10 0 0 0 4 4.5" stroke-dasharray="1.5 1.5"/>',
  hoek:'<path d="M3.5 19.5h17M3.5 19.5L15 5"/><path d="M10 19.5a6.5 6.5 0 0 0-2.4-5"/>',
  gradenboog:'<path d="M3 18h18"/><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 18V11M7.5 13.5l1.2 1.2M16.5 13.5l-1.2 1.2"/>',
  inspringend:'<path d="M12 12l8-6M12 12h9"/><path d="M14.5 10.2a3.2 3.2 0 1 0 1 1.8" />',
  bissectrice:'<path d="M3 19.5h18M3 19.5L18 6M3 19.5l18-6.3"/><path d="M9.5 19.5a6.5 6.5 0 0 0-1-3.6M9 16.1a6.5 6.5 0 0 0-1.6-1.9"/>',
  verband:'<path d="M3 17L21 7M5 5l14 14"/><path d="M9.5 14.5a3 3 0 0 0 5 0" />',
  fout:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3l5 5"/><path d="M8.3 8.3l4.4 4.4M12.7 8.3l-4.4 4.4"/>',
  toets:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3.2H9zM8.5 12l2 2 4.5-4.5M8.5 17.5h7"/>',
  cheat:'<path d="M5.5 3h9l4 4v14h-13z"/><path d="M14.5 3v4h4M8.5 11h7M8.5 14.5h7M8.5 18h4"/>',
  bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  play:'<path d="M7 4.5v15l12-7.5z"/>',
  vraag:'<path d="M4 4.5h16v11.5H10l-6 4.5z"/>'+T('?',9,13.8)
};
const icon = k => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const LVL = {1:'<span class="lvl-badge l1">basis</span>', 2:'<span class="lvl-badge l2">oefenen</span>', 3:'<span class="lvl-badge l3">verdieping</span>'};

/* ============================================================
   VRAAG-BLOKKEN
   ============================================================ */
function fillInputs(html, id, defSize, mode){
  return html.replace(/\[\[(\d+)(?::(\w+))?\]\]/g, (m,i,sz)=>
    `<input type="text" class="inp ${sz||defSize||''}" id="${id}-f${i}" data-f="${i}" autocomplete="off" spellcheck="false" ${mode?`inputmode="${mode}"`:''} aria-label="antwoordvak ${+i+1}">`);
}
function helpHTML(html){ return `<span class="help"><button type="button" class="help-btn" aria-label="Hulp">${icon('info')}</button><span class="help-pop" role="tooltip">${html}</span></span>`; }
document.addEventListener('click', e=>{
  const b = e.target.closest('.help-btn');
  document.querySelectorAll('.help.open').forEach(h=>{ if(!b || h!==b.parentElement) h.classList.remove('open'); });
  if(b) b.parentElement.classList.toggle('open');
});

/* qBlock: tekst met invulvakjes, optioneel keuzeknoppen en/of een tekenblad.
   q.check(vals, keuze, B) -> {ok, msg, info, fields} */
function qBlock(parent, st, save, id, q){
  const row = el('div','q'); const qid = QID(id); if(!QZ && !q.noCL) CLvraag(qid);
  row.append(el('div', 'q-text'+(q.block?' block':''), (q.nr?`<span class="q-num">${q.nr}</span>`:'') + (q.help?helpHTML(q.help)+' ':'') + fillInputs(q.html, id, q.size, q.mode)));
  let optBtns = [], wrap = null;
  if(q.choice){
    wrap = el('div','choices');
    if(q.choiceLabel) wrap.append(el('span','step-lab', q.choiceLabel));
    q.choice.forEach(([val,label])=>{ const b=el('button','opt',label); b.type='button'; b.dataset.val=val; wrap.append(b); optBtns.push(b); });
  }
  let B = null;
  const s = st[id] || (st[id] = {v:[], c:null});
  if(q.board){ const host = el('div'); row.append(host); B = makeBoard(host, s, save, id, q.board); B._demo = ()=> q.demo ? (typeof q.demo==='function' ? q.demo(B) : q.demo) : null; }
  if(wrap && !q.choiceLast) row.append(wrap);
  if(q.html2) row.append(el('div', q.block2?'':'q-text', fillInputs(q.html2, id, q.size, q.mode)));
  if(wrap && q.choiceLast) row.append(wrap);
  const act = el('div','q-act');
  const btn = el('button','btn','Controleer'); btn.type='button';
  const solBtn = el('button','linkbtn','Toon oplossing'); solBtn.type='button'; solBtn.hidden = true;
  const demoLbl = q.demoFirst ? ' Bekijk hoe het moet' : ' Toon de werkwijze';
  const demoBtn = el('button','btn ghost demo-btn', icon('play')+demoLbl); demoBtn.type='button'; demoBtn.hidden = !(q.demoFirst && q.demo);
  demoBtn.style.display='inline-flex'; demoBtn.style.alignItems='center'; demoBtn.style.gap='.3rem';
  act.append(btn, demoBtn, solBtn);
  const fb = el('div','fb');
  const sol = el('div','sol', q.sol||''); sol.hidden = true;
  row.append(act, fb, sol);
  parent.append(row);
  row._q = q; row._B = B;
  const quiz = QZ; if(quiz){ btn.hidden = true; }

  const inputs = [...row.querySelectorAll('.inp')].filter(i=>!i.closest('.board')).sort((a,b)=>a.dataset.f-b.dataset.f);
  function paintChoice(){ optBtns.forEach(b=>{ b.classList.toggle('chosen', b.dataset.val===s.c); b.classList.remove('good','wrong'); }); if(q.onChoice) q.onChoice(row, s.c); }
  inputs.forEach((inp,i)=>{
    if(s.v[i]!=null) inp.value = s.v[i];
    inp.addEventListener('input', ()=>{ s.v[i]=inp.value; save(); inp.classList.remove('ok','bad'); });
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter' && !quiz){ e.preventDefault(); run(); } });
  });
  optBtns.forEach(b=> b.addEventListener('click', ()=>{ if(b.disabled) return; s.c=b.dataset.val; save(); paintChoice(); fb.textContent=''; }));
  paintChoice();
  if(q.hint && !quiz) hintBox(row, act, s, save, id, q.hint);

  function evaluate(){
    const vals = inputs.map(i=>i.value.trim());
    try{ return q.check(vals, s.c, B) || {ok:false}; }catch(e){ console.error(e); return {ok:false, msg:''}; }
  }
  function run(silent){
    const vals = inputs.map(i=>i.value.trim());
    if(!q.board && inputs.length && vals.every(v=>v==='') && !(q.choice && s.c)){ fb.textContent=''; fb.className='fb'; return; }
    if(q.choice && !s.c && !q.choiceOptional){ fb.className='fb info'; fb.textContent='Kies eerst een van de knoppen.'; return; }
    if(inputs.length && vals.some(v=>v==='') && !q.allowEmpty){ fb.className='fb info'; fb.textContent='Vul eerst alle vakjes in.'; return; }
    const r = evaluate();
    const kind = r.ok ? 'ok' : (r.info ? 'info' : 'bad');
    fb.className = 'fb ' + kind;
    fb.innerHTML = (r.ok ? '✅ Juist! ' : r.info ? '' : '❌ Nog niet juist. ') + (r.msg || (r.ok && q.why ? q.why : ''));
    inputs.forEach((inp,i)=>{ inp.classList.remove('ok','bad');
      if(r.fields){ if(r.fields[i]!=null) inp.classList.add(r.fields[i]?'ok':'bad'); }
      else if(r.ok) inp.classList.add('ok'); else if(!r.info) inp.classList.add('bad'); });
    if(q.choice && r.choiceOk!=null){ optBtns.forEach(b=>{ if(b.dataset.val===s.c) b.classList.add(r.choiceOk?'good':'wrong'); }); }
    if(!r.ok && q.sol) solBtn.hidden = false;
    if(!r.ok && q.demo && B) demoBtn.hidden = false;
    s.checked = true; save(); if(!q.noCL) CLres(qid, !!r.ok, !!r.info);
  }
  btn.addEventListener('click', ()=>run());
  solBtn.addEventListener('click', ()=>{ sol.hidden=!sol.hidden; solBtn.textContent = sol.hidden ? 'Toon oplossing' : 'Verberg oplossing'; });
  demoBtn.addEventListener('click', ()=>{
    if(B.demoActive()){ B.stopDemo(); demoBtn.innerHTML = icon('play')+demoLbl; return; }
    demoBtn.innerHTML = '■ Stop';
    B.playDemo(typeof q.demo==='function' ? q.demo(B) : q.demo, ()=>{});
  });
  if(quiz){
    quiz.push({
      pts: q.pts || 1,
      grade:()=>{ const vals=inputs.map(i=>i.value.trim());
        if(q.choice && !s.c && !q.choiceOptional) return false;
        if(!q.board && inputs.length && vals.every(v=>v==='') && !q.choice) return false;
        if(inputs.length && vals.some(v=>v==='') && !q.allowEmpty) return false;
        return !!evaluate().ok; },
      reveal:(ok)=>{ inputs.forEach(inp=>{ inp.classList.remove('ok','bad'); inp.classList.add(ok?'ok':'bad'); }); optBtns.forEach(b=>{ if(b.dataset.val===s.c) b.classList.add(ok?'good':'wrong'); });
        if(!ok){ const r = evaluate(); if(r.msg){ fb.className='fb bad'; fb.innerHTML = '❌ ' + r.msg; } if(q.demo && B) demoBtn.hidden=false; if(q.sol) solBtn.hidden=false; } },
      lock:()=>{ inputs.forEach(i=>i.readOnly=true); optBtns.forEach(b=>b.disabled=true); if(B) B.lock(); }
    });
  } else if(s.checked) run(true);
  return {row, B, fb};
}

/* ============================================================
   INVULBARE HINTS (afspraak: elke basisoefening met meer dan één stap krijgt een hint
   met invulvakjes voor de tussenstappen, eventueel met "Meer uitleg"; niet in verdieping)
   Gebruik in een vraag: hint:{ stappen:['12 + 18 = [[0]]', ...], ans:[30, ...], extra:'uitleg', titel:'...', sets:[[1,2,3]] }
   sets: groepen vakjes waarvan de volgorde niet uitmaakt. Een stap zonder vakjes is een tussentitel of uitleg.
   De hint telt niet mee in het dashboard en verschijnt niet in een proeftoets.
   ============================================================ */
(function(){
  const css = `
  .q-act .hint-knop{ border-style:dashed; }
  .q-act .hint-knop.on{ border-style:solid; border-color:var(--orange); background:var(--or-soft); }
  .hintbox{ margin:.5rem 0 .3rem; padding:.7rem .9rem; border:2px dashed var(--or-line); border-radius:12px; background:var(--or-soft); }
  .hintbox h4{ margin:0 0 .35rem; font-size:.98rem; }
  /* stappen genummerd; een tussentitel (Manier 1, Manier 2) begint opnieuw bij 1, een uitleg telt niet mee */
  .hintbox ol{ margin:.2rem 0 .5rem; padding:0; list-style:none; display:grid; gap:.45rem; }
  .hintbox li{ line-height:1.9; }
  .hintbox li.hb-stap{ padding-left:1.6rem; position:relative; }
  .hintbox .hb-nr{ position:absolute; left:0; font-weight:700; }
  .hintbox li.hb-kop{ font-weight:800; color:var(--accent-dark); margin-top:.3rem; }
  .hintbox li.hb-uitleg{ line-height:1.5; }
  .hintbox .inp{ min-width:3.2rem; width:4.2rem; margin:0 .25rem; }
  .hintbox .ladder{ margin:.3rem 0 .2rem; }
  .hintbox .ladder td{ padding:.15rem .5rem; }
  .hintbox .ladder .inp{ margin:0; width:3.6rem; }
  .hintbox .hb-figs{ display:flex; flex-wrap:wrap; gap:.6rem 1rem; align-items:flex-end; margin:.35rem 0; }
  .hintbox .hb-figs figure{ margin:0; text-align:center; font-size:.85rem; line-height:1.35; max-width:100%; }
  .hintbox .hb-figs svg{ display:block; margin:0 auto .2rem; max-width:100%; height:auto; }
  .fig-row > .fig-card.hint-open{ grid-column:1 / -1; }
  .fig-card.hint-open > div:first-child{ align-self:flex-start; max-width:260px; }
  .hintbox .hb-bar{ display:flex; flex-wrap:wrap; gap:.4rem; align-items:center; }
  .hintbox .hb-extra{ margin-top:.5rem; padding:.55rem .75rem; border-left:4px solid var(--accent); background:var(--card); border-radius:8px; line-height:1.55; }
  .hintbox .hb-extra p{ margin:.3rem 0; }
  .hintbox .fb{ margin-top:.35rem; }
  `;
  const s = document.createElement('style'); s.textContent = css; document.head.append(s);
})();

/* vergelijk één hintvakje met het verwachte antwoord (getal, woord of lijst van mogelijkheden) */
function hintJuist(v, a){
  if(Array.isArray(a)) return a.some(x=>hintJuist(v, x));
  if(typeof a === 'number'){ const x = parseDeg(v); return !isNaN(x) && Math.abs(x - a) < 1e-6; }
  return String(v).trim().toLowerCase().replace(/\s+/g,' ') === String(a).toLowerCase();
}

function hintBox(row, act, s, save, id, h){
  const hs = s.h || (s.h = {v:[]});
  const knop = el('button','btn ghost hint-knop','💡 Hint'); knop.type = 'button'; act.append(knop);
  const box = el('div','hintbox'); box.hidden = true;
  box.append(el('h4','', '💡 ' + (h.titel || 'Hint: vul de tussenstappen in')));
  const ol = el('ol'); box.append(ol);
  let nr = 0;
  h.stappen.forEach(st=>{ const t = typeof st === 'string' ? st : st.t;
    if(st.kop){ nr = 0; ol.append(el('li','hb-kop', t)); return; }
    if(st.uitleg){ ol.append(el('li','hb-uitleg', fillInputs(t, id+'-h', 'xs', 'decimal'))); return; }
    ol.append(el('li','hb-stap', `<span class="hb-nr">${++nr}.</span>` + fillInputs(t, id+'-h', 'xs', 'decimal'))); });
  const bar = el('div','hb-bar'); box.append(bar);
  const ctl = el('button','btn ghost','Controleer de hint'); ctl.type = 'button'; bar.append(ctl);
  let extra = null;
  if(h.extra){ const xk = el('button','btn ghost','🔍 Meer uitleg'); xk.type = 'button'; bar.append(xk);
    extra = el('div','hb-extra', h.extra); extra.hidden = !hs.x; box.append(extra);
    xk.addEventListener('click', ()=>{ extra.hidden = !extra.hidden; hs.x = !extra.hidden; save(); }); }
  const fb = el('div','fb'); box.append(fb);
  row.append(box);
  const inps = [...box.querySelectorAll('.inp')].sort((a,b)=>a.dataset.f-b.dataset.f);
  inps.forEach((inp,i)=>{ if(typeof h.ans[i] === 'string' || (Array.isArray(h.ans[i]) && typeof h.ans[i][0] === 'string')) inp.inputMode = 'text'; });
  inps.forEach((inp,i)=>{ if(hs.v[i]!=null) inp.value = hs.v[i];
    inp.addEventListener('input', ()=>{ hs.v[i] = inp.value; save(); inp.classList.remove('ok','bad'); });
    inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); e.stopPropagation(); controle(); } }); });
  function oordeel(vals){
    const ok = vals.map((v,i)=>v==='' ? null : hintJuist(v, h.ans[i]));
    (h.sets||[]).forEach(g=>{ const nodig = g.map(i=>h.ans[i]), gezien = [];
      g.forEach(i=>{ if(vals[i]==='') return; const x = parseDeg(vals[i]); const hit = nodig.some(a=>hintJuist(vals[i], a)) && !gezien.includes(x); ok[i] = hit; if(hit) gezien.push(x); }); });
    return ok;
  }
  function controle(){
    const vals = inps.map(i=>i.value.trim());
    if(vals.every(v=>v==='')){ fb.className = 'fb info'; fb.textContent = 'Vul eerst de vakjes van de hint in.'; return; }
    const ok = oordeel(vals); let goed = 0;
    inps.forEach((inp,i)=>{ inp.classList.remove('ok','bad'); if(ok[i]==null) return; inp.classList.add(ok[i]?'ok':'bad'); if(ok[i]) goed++; });
    const leeg = vals.filter(v=>v==='').length;
    if(goed === inps.length){ fb.className = 'fb ok'; fb.innerHTML = '✅ Alle tussenstappen kloppen. Gebruik ze nu voor je antwoord.'; }
    else { fb.className = 'fb bad'; fb.innerHTML = (goed < inps.length - leeg ? 'De rode vakjes kloppen nog niet. ' : '') + (leeg ? 'Vul ook de lege vakjes in.' : '') + (h.extra && extra.hidden ? ' Kijk eens bij 🔍 Meer uitleg.' : ''); }
  }
  ctl.addEventListener('click', controle);
  /* in een smal figuurkaartje krijgt een open hint de volle breedte van de rij */
  const kaartje = row.parentElement && row.parentElement.classList.contains('fig-card') ? row.parentElement : null;
  const open = o => { box.hidden = !o; knop.classList.toggle('on', o); knop.textContent = o ? '💡 Verberg hint' : '💡 Hint'; if(kaartje) kaartje.classList.toggle('hint-open', o); };
  open(!!hs.o);
  knop.addEventListener('click', ()=>{ hs.o = box.hidden; save(); open(hs.o); });
}

/* één oefening op één scherm: figuur links, vragen rechts (smal scherm: onder elkaar).
   .mee: de figuur loopt mee bij het scrollen, zodat ze naast elke vraag zichtbaar blijft */
(function(){ const st = document.createElement('style'); st.textContent = `
  .naast2{ display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); gap:1.4rem; align-items:start; margin-bottom:1rem; }
  .naast2 > div{ min-width:0; }
  .naast2 > .mee{ position:sticky; top:8px; }
  @media (max-width: 760px){ .naast2{ grid-template-columns:minmax(0,1fr); } .naast2 > .mee{ position:static; } }`; document.head.append(st); })();
const naast2 = (b, mee) => { const w = el('div','naast2'), L = el('div', mee ? 'mee' : ''), R = el('div'); w.append(L, R); b.append(w); return [L, R]; };

function qChoice(parent, st, save, id, q){
  const row = el('div','q'); const qid = QID(id); if(!QZ) CLvraag(qid);
  row.append(el('div','q-text', (q.nr?`<span class="q-num">${q.nr}</span>`:'') + `<span class="stmt">${q.html}</span>`));
  if(q.fig) row.append(el('div','', q.fig));
  const wrap = el('div','choices');
  const btns = q.opts.map(([val,label])=>{ const b=el('button','opt'+(q.sym?' sym':''),label); b.type='button'; b.dataset.val=val; wrap.append(b); return b; });
  const fb = el('div','fb');
  row.append(wrap, fb); parent.append(row); row._qc = q;
  const quiz = QZ;
  function apply(val, doSave){
    if(quiz){ btns.forEach(b=>b.classList.toggle('chosen', b.dataset.val===val)); if(doSave){ st[id]=val; save(); } return; }
    const ok = val === q.ans;
    btns.forEach(b=>{ b.classList.remove('chosen','good','wrong'); if(b.dataset.val===val) b.classList.add('chosen', ok?'good':'wrong'); });
    fb.className = 'fb ' + (ok?'ok':'bad');
    fb.innerHTML = (ok ? '✅ Juist! ' : '❌ Niet juist. ') + (ok ? (q.why||'') : (q.whyBad||q.why||''));
    if(doSave){ st[id]=val; save(); CLres(qid, ok); }
  }
  btns.forEach(b=> b.addEventListener('click', ()=>{ if(b.disabled) return; apply(b.dataset.val, true); }));
  if(st[id]) apply(st[id], false);
  if(quiz) quiz.push({ pts:q.pts||1, grade:()=>st[id]===q.ans,
    reveal:(ok)=>btns.forEach(b=>{ if(b.dataset.val===st[id]) b.classList.add(ok?'good':'wrong'); if(!ok && b.dataset.val===q.ans) b.style.outline='2px dashed var(--ok)'; }),
    lock:()=>btns.forEach(b=>b.disabled=true) });
}

/* ============================================================
   SLEEP-MOTOR (slepen of aantikken)
   ============================================================ */
let selChip = null;
function clearSel(){ if(selChip){ selChip.classList.remove('chip-sel'); selChip=null; } }
function toggleSel(chip){ if(selChip===chip){ clearSel(); return; } clearSel(); selChip=chip; chip.classList.add('chip-sel'); }
function resetChipStyle(chip){ ['position','left','top','transform','zIndex'].forEach(p=>chip.style[p]=''); }
function draggable(chip, onDrop){
  chip.tabIndex = 0;
  chip.addEventListener('pointerdown', e=>{
    if(e.button!==0 || chip.dataset.locked) return;
    e.preventDefault();
    const sx=e.clientX, sy=e.clientY; let moved=false;
    const r = chip.getBoundingClientRect(); const ox=sx-r.left, oy=sy-r.top;
    const mv = e2=>{
      if(!moved && Math.hypot(e2.clientX-sx, e2.clientY-sy) > 5){
        moved = true; clearSel(); chip.classList.add('dragging');
        chip.style.position='fixed'; chip.style.left=r.left+'px'; chip.style.top=r.top+'px'; chip.style.transform='none';
        document.body.append(chip);
      }
      if(moved){ chip.style.left=(e2.clientX-ox)+'px'; chip.style.top=(e2.clientY-oy)+'px'; }
    };
    const up = e2=>{
      document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', up);
      if(moved){ chip.classList.remove('dragging'); resetChipStyle(chip); onDrop(e2.clientX, e2.clientY); }
      else toggleSel(chip);
    };
    document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', up);
  });
  chip.addEventListener('keydown', e=>{ if(chip.dataset.locked) return; if(e.key==='Enter' || e.key===' '){ e.preventDefault(); toggleSel(chip); } });
}
const inRect = (elm,x,y)=>{ const r=elm.getBoundingClientRect(); return x>=r.left && x<=r.right && y>=r.top && y<=r.bottom; };

/* woorden/notaties naar vakjes slepen. lines: [{pre (html links), ans, why}] */
function bankEx(b, st, save, key, lines, words){
  const pool = el('div','pool'); b.append(pool);
  const list = el('div');
  const blanks = [], fbs = [];
  lines.forEach((ln,i)=>{
    const row = el('div','bank-line', `<span class="expr">${ln.expr||''}</span><span>${ln.pre||''}</span>`);
    const bl = el('span','blank'); bl.tabIndex=0; bl.dataset.i=i; bl.setAttribute('aria-label','vakje '+(i+1));
    const fb = el('div','fb');
    row.append(bl); if(ln.post) row.append(el('span','',ln.post)); row.append(fb); list.append(row); blanks.push(bl); fbs.push(fb);
  });
  b.append(list);
  const chips = {};
  const quiz = QZ; const qid = QID('sleep'); if(!quiz) CLvraag(qid);
  const okW = (i,w)=> Array.isArray(lines[i].ans) ? lines[i].ans.includes(w) : w===lines[i].ans;
  function toPool(chip){
    const par = chip.parentElement;
    if(par && par.classList.contains('blank')){ const i=+par.dataset.i; delete st[i]; fbs[i].textContent=''; }
    chip.classList.remove('chip-ok','chip-bad'); pool.append(chip); save();
  }
  function place(bl, chip){
    const i = +bl.dataset.i;
    if(bl.firstElementChild && bl.firstElementChild!==chip) toPool(bl.firstElementChild);
    const par = chip.parentElement;
    if(par && par.classList.contains('blank') && par!==bl){ const j=+par.dataset.i; delete st[j]; fbs[j].textContent=''; }
    bl.append(chip);
    st[i] = chip.dataset.w; save();
    if(quiz) return;
    const ok = okW(i, chip.dataset.w);
    chip.classList.remove('chip-ok','chip-bad'); chip.classList.add(ok?'chip-ok':'chip-bad');
    fbs[i].className = 'fb '+(ok?'ok':'bad');
    fbs[i].innerHTML = ok ? '✅ Juist! ' + (lines[i].why||'') : '❌ Niet juist. ' + (lines[i].bad||'Probeer een ander.');
    if(lines.every((ln,j)=>st[j]!=null)) CLres(qid, lines.every((ln,j)=>okW(j, st[j])));
  }
  words.forEach(w=>{
    const c = el('span','chip', w); c.dataset.w = w; c.dataset.grp = key;
    draggable(c, (x,y)=>{ const bl = blanks.find(z=>inRect(z,x,y)); if(bl) place(bl,c); else toPool(c); });
    chips[w] = c; pool.append(c);
  });
  const tapPlace = bl => { if(selChip && selChip.dataset.grp===key){ const c=selChip; clearSel(); place(bl,c); } };
  blanks.forEach(bl=>{ bl.addEventListener('click', e=>{ if(e.target.closest('.chip')) return; tapPlace(bl); }); bl.addEventListener('keydown', e=>{ if(e.key==='Enter') tapPlace(bl); }); });
  pool.addEventListener('click', e=>{ if(e.target===pool && selChip && selChip.dataset.grp===key){ const c=selChip; clearSel(); toPool(c); } });
  Object.keys(st).forEach(i=>{ if(!/^\d+$/.test(i)) return; const c=chips[st[i]]; if(c && blanks[i]) place(blanks[i], c); });
  if(quiz) quiz.push({ pts:1, grade:()=>lines.every((ln,i)=>okW(i, st[i])),
    reveal:()=>blanks.forEach((bl,i)=>{ const c=bl.firstElementChild; if(c) c.classList.add(okW(i,st[i])?'chip-ok':'chip-bad'); else bl.style.borderColor='var(--bad)'; }),
    lock:()=>Object.values(chips).forEach(c=>c.dataset.locked='1') });
}

/* --- zoek de fout --- */
function errBlock(parent, st, save, id, e){
  const row = el('div','q');
  row.append(el('div','q-text block', `<span class="q-num">${e.nr}</span><b>${e.task}</b>`));
  if(e.fig) row.append(el('div','', e.fig));
  const ol = el('ol','err-lines');
  const s = st[id] || (st[id] = {tried:[], found:false});
  const fb = el('div','fb');
  const fixBox = el('div','fix'); fixBox.hidden = true;
  const quiz = QZ; let qLocked = false; const qid = QID(id); if(!quiz) CLvraag(qid);
  const btns = e.lines.map((ln,i)=>{
    const li = el('li'); const b = el('button','err-line', `<span class="ln">Stap ${i+1}</span><span>${ln}</span>`); b.type='button';
    li.append(b); ol.append(li);
    b.addEventListener('click', ()=>{
      if(quiz){ if(qLocked) return; s.pick=i; save(); btns.forEach((x,j)=>x.classList.toggle('picked', j===i)); return; }
      if(s.found) return;
      if(i===e.wrong){ s.found=true; save(); paint(); CLres(qid, true); }
      else { const cons = (e.cons||[]).includes(i); if(!cons && !s.tried.includes(i)) s.tried.push(i); save(); paint(); CLres(qid, false); fb.className='fb bad'; fb.textContent = !cons ? `❌ Stap ${i+1} klopt wel. Zoek verder.` : `❌ In stap ${i+1} loopt het mis, maar de fout begint vroeger. Zoek de eerste stap die fout is.`; }
    });
    return b;
  });
  row.append(ol, fb, fixBox);
  parent.append(row);
  function paint(){
    btns.forEach((b,i)=>{ b.classList.toggle('nope', s.tried.includes(i)); b.classList.toggle('found', s.found && i===e.wrong); });
    if(s.found){
      fb.className='fb ok'; fb.innerHTML = `✅ Juist, de fout zit in stap ${e.wrong+1}. ${e.why}`;
      if(fixBox.hidden){ fixBox.hidden=false; fixBox.append(el('div','sub','Verbeter deze stap:')); qBlock(fixBox, st, save, id+'_fix', {noCL:true, html:e.fix, check:e.fixCheck, sol:e.fixSol, mode:e.mode}); }
    }
  }
  if(quiz){
    btns.forEach((x,j)=>x.classList.toggle('picked', j===s.pick));
    quiz.push({ pts:e.pts||1, grade:()=>s.pick===e.wrong, reveal:()=>{ btns[e.wrong].classList.add('found'); }, lock:()=>{ qLocked=true; } });
  } else paint();
}

/* --- proeftoets (met punten) --- */
function proeftoets(b, st, save, key, items){
  const scoreTop = el('div'); b.append(scoreTop);
  const rows = [];
  items.forEach((q,i)=>{
    const row = el('div','q pt-q');
    const head = el('div','pt-sec', `Vraag ${i+1} · ${q.sec}`);
    const ptsTag = el('span','pt-pts',''); head.append(ptsTag);
    row.append(head);
    if(q.prompt) row.append(el('div','q-text block', q.prompt));
    const body = el('div'); row.append(body);
    const fb = el('div','fb'); row.append(fb);
    b.append(row);
    const sub = st['q'+i] || (st['q'+i] = {});
    QZ = [];
    try{ q.build(body, sub, save, key+'_q'+i); }
    catch(err){ console.error(err); }
    finally{ const g = QZ; QZ = null; const tot = g.reduce((s,x)=>s+(x.pts!=null?x.pts:1),0); ptsTag.textContent = '/ ' + fmtN(tot); rows.push({q, row, fb, graders:g, tot, ptsTag}); }
  });
  const actions = el('div','pt-actions');
  const bGrade = el('button','btn big','Verbeter mijn proeftoets'); bGrade.type='button';
  const bReset = el('button','btn ghost big','Nieuwe proeftoets'); bReset.type='button';
  actions.append(bGrade, bReset); b.append(actions);
  const scoreBottom = el('div'); scoreBottom.style.marginTop='1rem'; b.append(scoreBottom);
  function grade(){
    let score = 0, total = 0;
    rows.forEach(({q,row,fb,graders,tot,ptsTag})=>{
      let got = 0;
      const res = graders.map(g=>{ let ok=false; try{ ok = !!g.grade(); }catch(e){ ok=false; } if(ok) got += (g.pts!=null?g.pts:1); return ok; });
      total += tot; score += got;
      graders.forEach((g,k)=>{ try{ g.reveal && g.reveal(res[k]); g.lock && g.lock(); }catch(e){} });
      const full = got===tot && tot>0;
      row.classList.toggle('right', full); row.classList.toggle('wrongq', !full);
      ptsTag.textContent = fmtN(got) + ' / ' + fmtN(tot);
      fb.className = 'fb '+(full?'ok':'bad');
      fb.innerHTML = full ? '✅ Alles juist.' : (got>0 ? '◐ Gedeeltelijk juist. ' : '❌ Nog niet juist. ') + (q.show ? 'Juist antwoord: ' + (typeof q.show==='function'?q.show():q.show) : '');
    });
    const pct = total ? score/total : 0;
    const lvl = pct>=.9?'prima':pct>=.7?'goed':pct>=.5?'voldoende':'onvoldoende';
    const html = `<div class="score"><span class="big">${fmtN(score)} / ${fmtN(total)}</span><span>Ik ken de leerstof:</span><span class="lvl">${lvl}</span></div>`;
    scoreTop.innerHTML = html; scoreBottom.innerHTML = html; CLtoets(key, score, total);
    bGrade.disabled = true;
    st.done = true; save();
  }
  bGrade.addEventListener('click', ()=>{ grade(); scoreTop.scrollIntoView({behavior:'smooth', block:'start'}); });
  bReset.addEventListener('click', ()=>{ wipe(key); renderers[key](); });
  if(st.done) grade();
}

/* ============================================================
   MEETKUNDE-HULPFUNCTIES (eenheid: mm, y naar beneden zoals SVG;
   hoeken in graden, tegenwijzerzin zoals op papier)
   ============================================================ */
const D2R = Math.PI/180;
const P = (x,y)=>({x,y});
const dist = (a,b)=>Math.hypot(a.x-b.x, a.y-b.y);
const norm360 = a => ((a%360)+360)%360;
const dirAng = (a,b)=> norm360(Math.atan2(-(b.y-a.y), b.x-a.x)/D2R);
const polar = (c,r,a)=>({x:c.x + r*Math.cos(a*D2R), y:c.y - r*Math.sin(a*D2R)});
const sdiff = (a,b)=>{ let d = norm360(a-b); return d>180? d-360 : d; };
const adiff = (a,b)=>Math.abs(sdiff(a,b));
const ldiff = (a,b)=>{ const d = norm360(a-b)%180; return Math.min(d, 180-d); };
const lerp = (a,b,t)=>({x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t});
const mid = (a,b)=>lerp(a,b,.5);
/* geodriehoek om twee punten te verbinden: het midden van de tekenzijde tussen beide punten, zodat je de volle breedte gebruikt */
const geoOn = (a,b)=>{ const m = mid(a,b); return {x:m.x, y:m.y, rot:dirAng(a,b)}; };
function lineDist(p,a,b){ const dx=b.x-a.x, dy=b.y-a.y, L=Math.hypot(dx,dy); if(L<1e-9) return dist(p,a); return Math.abs((p.x-a.x)*dy - (p.y-a.y)*dx)/L; }
function projT(p,a,b){ const dx=b.x-a.x, dy=b.y-a.y, L2=dx*dx+dy*dy; return L2? ((p.x-a.x)*dx+(p.y-a.y)*dy)/L2 : 0; }
function projP(p,a,b){ return lerp(a,b,projT(p,a,b)); }
function segDist(p,a,b){ const t = Math.max(0,Math.min(1,projT(p,a,b))); return dist(p,lerp(a,b,t)); }
function lineInter(a,b,c,d){
  const r={x:b.x-a.x,y:b.y-a.y}, s={x:d.x-c.x,y:d.y-c.y}; const den = r.x*s.y - r.y*s.x;
  if(Math.abs(den)<1e-9) return null;
  const t = ((c.x-a.x)*s.y - (c.y-a.y)*s.x)/den; const u = ((c.x-a.x)*r.y - (c.y-a.y)*r.x)/den;
  return {x:a.x+t*r.x, y:a.y+t*r.y, t, u};
}
function lineCircle(a,b,c,r){
  const dx=b.x-a.x, dy=b.y-a.y, fx=a.x-c.x, fy=a.y-c.y; const A=dx*dx+dy*dy, Bq=2*(fx*dx+fy*dy), C=fx*fx+fy*fy-r*r; const disc=Bq*Bq-4*A*C;
  if(disc<0||A<1e-12) return []; const sq=Math.sqrt(disc);
  return [(-Bq-sq)/(2*A), (-Bq+sq)/(2*A)].map(t=>({x:a.x+t*dx, y:a.y+t*dy, t}));
}
function circleCircle(c1,r1,c2,r2){
  const d=dist(c1,c2); if(d<1e-9 || d>r1+r2+1e-9 || d<Math.abs(r1-r2)-1e-9) return [];
  const a=(r1*r1-r2*r2+d*d)/(2*d); const h=Math.sqrt(Math.max(0,r1*r1-a*a));
  const mx=c1.x+a*(c2.x-c1.x)/d, my=c1.y+a*(c2.y-c1.y)/d;
  return [{x:mx+h*(c2.y-c1.y)/d, y:my-h*(c2.x-c1.x)/d},{x:mx-h*(c2.y-c1.y)/d, y:my+h*(c2.x-c1.x)/d}];
}
const inArc = (arc, ang) => norm360(ang - arc.a0) <= (arc.a1-arc.a0) + 1e-6;
/* hoek tussen twee richtingen (0..180) */
const angBetween = (d1,d2)=>adiff(d1,d2);
/* richting van de bissectrice tussen d1 en d2 (binnen de hoek < 180) */
function bisDir(d1,d2){ const s = sdiff(d2,d1); return norm360(d1 + s/2); }
function r1(x){ return Math.round(x*10)/10; }
function clamp(x,a,b){ return Math.max(a, Math.min(b, x)); }
function triArea(a,b,c){ return Math.abs((b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y))/2; }
function incenter(a,b,c){ const la=dist(b,c), lb=dist(a,c), lc=dist(a,b), s=la+lb+lc; return {x:(la*a.x+lb*b.x+lc*c.x)/s, y:(la*a.y+lb*b.y+lc*c.y)/s}; }
/* lijn tot aan de rand van een rechthoek verlengen */
function clipLine(a, b, w, h, pad=2){
  const d = {x:b.x-a.x, y:b.y-a.y}; const ts=[];
  const xs=[pad, w-pad], ys=[pad, h-pad];
  if(Math.abs(d.x)>1e-9) xs.forEach(x=>{ const t=(x-a.x)/d.x; const y=a.y+t*d.y; if(y>=ys[0]-1e-6 && y<=ys[1]+1e-6) ts.push(t); });
  if(Math.abs(d.y)>1e-9) ys.forEach(y=>{ const t=(y-a.y)/d.y; const x=a.x+t*d.x; if(x>=xs[0]-1e-6 && x<=xs[1]+1e-6) ts.push(t); });
  if(ts.length<2) return [a,b];
  return [lerp(a,b,Math.min(...ts)), lerp(a,b,Math.max(...ts))];
}
function clipRay(a, b, w, h, pad=2){ const [p,q] = clipLine(a,b,w,h,pad); const tq = projT(q,a,b), tp = projT(p,a,b); return [a, tq>tp? q : p]; }

/* collineaire lijnstukken samenvoegen (een lijn in twee stukken getekend telt als één lijn) */
function mergeStrokes(list){
  let segs = list.map(s=>({a:{...s.a}, b:{...s.b}}));
  let changed = true;
  while(changed){
    changed = false;
    outer: for(let i=0;i<segs.length;i++) for(let j=i+1;j<segs.length;j++){
      const g = segs[i], s = segs[j];
      const L = dist(g.a,g.b); if(L<1e-6) continue;
      if(ldiff(dirAng(g.a,g.b), dirAng(s.a,s.b))>0.9) continue;
      if(lineDist(s.a,g.a,g.b)>0.45 || lineDist(s.b,g.a,g.b)>0.45) continue;
      const t1 = projT(s.a,g.a,g.b)*L, t2 = projT(s.b,g.a,g.b)*L;
      const lo = Math.min(t1,t2), hi = Math.max(t1,t2);
      if(lo > L+1.2 || hi < -1.2) continue;
      const nlo = Math.min(0,lo), nhi = Math.max(L,hi);
      const A = lerp(g.a,g.b,nlo/L), Bp = lerp(g.a,g.b,nhi/L);
      segs[i] = {a:A, b:Bp}; segs.splice(j,1); changed = true; break outer;
    }
  }
  return segs;
}

/* ---------- SVG-tekenfuncties (gedeeld door tekenblad en figuren) ---------- */
const INK = '#1d2327', PENCIL = '#3b4247', DEMO = '#f5a40f', HILITE = '#1fa6ab';
const f2 = x => Math.round(x*100)/100;
function arcPath(c, r, a0, a1){
  const sweep = a1-a0;
  if(sweep >= 359.9){ const p0=polar(c,r,a0), p1=polar(c,r,a0+180); return `M${f2(p0.x)} ${f2(p0.y)}A${f2(r)} ${f2(r)} 0 1 0 ${f2(p1.x)} ${f2(p1.y)}A${f2(r)} ${f2(r)} 0 1 0 ${f2(p0.x)} ${f2(p0.y)}`; }
  const p0 = polar(c,r,a0), p1 = polar(c,r,a1);
  return `M${f2(p0.x)} ${f2(p0.y)}A${f2(r)} ${f2(r)} 0 ${sweep>180?1:0} 0 ${f2(p1.x)} ${f2(p1.y)}`;
}
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;'); }
/* tekst met dakje: "A^" -> A met ^ erboven */
function svgText(x,y,s,o={}){
  const size = o.size||4.2, col = o.color||INK, anc = o.anchor||'middle', w = o.weight||600, it = o.italic?' font-style="italic"':'';
  let t = esc(s);
  t = t.replace(/(.)\^/g, '$1&#770;');
  return `<text x="${f2(x)}" y="${f2(y)}" font-size="${size}" fill="${col}" text-anchor="${anc}" font-weight="${w}"${it} dominant-baseline="middle">${t}</text>`;
}
function tickMarks(p, dir, n, col, w=.3, len=2.6){
  if(!n) return '';
  const u = polar(P(0,0),1,dir), nv = polar(P(0,0),1,dir+90);
  let s=''; const gap = 0.9;
  for(let i=0;i<n;i++){ const off = (i-(n-1)/2)*gap; const c = {x:p.x+u.x*off, y:p.y+u.y*off};
    s += `<line x1="${f2(c.x-nv.x*len/2)}" y1="${f2(c.y-nv.y*len/2)}" x2="${f2(c.x+nv.x*len/2)}" y2="${f2(c.y+nv.y*len/2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; }
  return s;
}
function amSVG(o, col){
  const v = {x:o.vx, y:o.vy}; const r = o.r||7; let s='';
  const w = o.w || .3;
  if(o.style==='right'){
    /* een kleine L met even lange benen, los in de hoek: de hoek van de L ligt vlak bij het hoekpunt,
       de benen lopen evenwijdig met de benen van de rechte hoek en raken ze niet */
    const g = o.g||1.1, q = o.q||3.2, e1 = polar({x:0,y:0},1,o.a0), e2 = polar({x:0,y:0},1,o.a0+90);
    const c = {x:v.x+g*(e1.x+e2.x), y:v.y+g*(e1.y+e2.y)}, u1 = {x:c.x+q*e1.x, y:c.y+q*e1.y}, u2 = {x:c.x+q*e2.x, y:c.y+q*e2.y};
    s += `<polyline points="${f2(u2.x)},${f2(u2.y)} ${f2(c.x)},${f2(c.y)} ${f2(u1.x)},${f2(u1.y)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="square"/>`;
    s += `<circle cx="${f2(v.x)}" cy="${f2(v.y)}" r=".01" fill="none"/>`;
  } else {
    if(o.fill) s += `<path d="M${f2(v.x)} ${f2(v.y)}L${arcPath(v,r,o.a0,o.a1).slice(1)}Z" fill="${o.fill}" stroke="none"/>`;
    s += `<path d="${arcPath(v,r,o.a0,o.a1)}" fill="none" stroke="${col}" stroke-width="${w}"/>`;
    if(o.n){ const ma = (o.a0+o.a1)/2; s += tickMarks(polar(v,r,ma), ma+90, o.n, col, w, 2.2); }
  }
  if(o.txt){ const ma=(o.a0+o.a1)/2; const tr = o.tr || (r + (o.a1-o.a0<40 ? 5.5 : 3.6)); const tp = polar(v,tr,ma); s += svgText(tp.x,tp.y,o.txt,{size:o.size||3.6, color:o.tcol||col, weight:600}); }
  return s;
}
/* één object tekenen. o.t: pt | seg | arc | am | tk | lb | txt | poly | circ */
function objSVG(o, opt={}){
  const col = opt.color || o.color || (opt.user ? PENCIL : INK);
  const w = o.w || (opt.user ? .32 : .42);
  switch(o.t){
    case 'pt': {
      if(o.hidden) return '';
      let s = `<circle cx="${f2(o.x)}" cy="${f2(o.y)}" r="${o.small? .55 : .78}" fill="${col}"/>`;
      if(o.name){ const lx = o.lx!=null? o.lx : 1.9, ly = o.ly!=null? o.ly : -2.4; s += svgText(o.x+lx, o.y+ly, o.name, {size:o.size||4.4, color:col, anchor:o.anc||'middle', weight:600}); }
      return s;
    }
    case 'seg': {
      const dash = o.dash ? ` stroke-dasharray="${o.dash}"` : '';
      let s = `<line x1="${f2(o.x1)}" y1="${f2(o.y1)}" x2="${f2(o.x2)}" y2="${f2(o.y2)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"${dash}/>`;
      if(o.name){ const t = o.nt!=null ? o.nt : .9; const a = lerp(P(o.x1,o.y1),P(o.x2,o.y2),t); const d = dirAng(P(o.x1,o.y1),P(o.x2,o.y2)); const off = polar(a, o.no!=null?o.no:3.4, d+90); s += svgText(off.x, off.y, o.name, {size:4.2, color:col, italic:false, weight:600}); }
      return s;
    }
    case 'arc': return `<path d="${arcPath(P(o.cx,o.cy),o.r,o.a0,o.a1)}" fill="none" stroke="${opt.user? '#4d5459' : col}" stroke-width="${o.w||.28}"/>`;
    case 'circ': return `<circle cx="${f2(o.cx)}" cy="${f2(o.cy)}" r="${f2(o.r)}" fill="${o.fill||'none'}" stroke="${col}" stroke-width="${w}"/>`;
    case 'am': return amSVG(o, o.color || col);
    case 'tk': return tickMarks(P(o.x,o.y), o.dir, o.n, col, .3);
    case 'lb': return svgText(o.x, o.y, o.s, {size:o.size||4.2, color:col, weight:600});
    case 'txt': return svgText(o.x, o.y, o.s, {size:o.size||4, color:o.color||col, anchor:o.anchor||'middle', weight:o.weight||600, italic:o.italic});
    case 'poly': return `<polygon points="${o.pts.map(p=>f2(p.x)+','+f2(p.y)).join(' ')}" fill="${o.fill||'none'}" stroke="${o.stroke||'none'}" stroke-width="${w}" ${o.op?`opacity="${o.op}"`:''}/>`;
  }
  return '';
}
/* statische figuur */
function objBBox(objs){
  let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity; const add=(x,y)=>{ if(!isFinite(x)||!isFinite(y)) return; x0=Math.min(x0,x); y0=Math.min(y0,y); x1=Math.max(x1,x); y1=Math.max(y1,y); };
  objs.forEach(o=>{
    if(o.t==='pt'){ add(o.x,o.y); if(o.name){ const lx=o.lx!=null?o.lx:1.9, ly=o.ly!=null?o.ly:-2.4; add(o.x+lx-2,o.y+ly-2.4); add(o.x+lx+2,o.y+ly+2.4); } }
    if(o.t==='seg'){ add(o.x1,o.y1); add(o.x2,o.y2); }
    if(o.t==='am'){ const r=o.r||7; for(let a=o.a0;a<=o.a1;a+=10){ const p=polar(P(o.vx,o.vy),r,a); add(p.x,p.y); } if(o.txt){ const ma=(o.a0+o.a1)/2; const tr=o.tr||(r+(o.a1-o.a0<40?5.5:3.6)); const p=polar(P(o.vx,o.vy),tr,ma); add(p.x-3,p.y-2.5); add(p.x+3,p.y+2.5); } }
    if(o.t==='txt'||o.t==='lb'){ add(o.x-3,o.y-2.6); add(o.x+3,o.y+2.6); }
    if(o.t==='poly') o.pts.forEach(p=>add(p.x,p.y));
    if(o.t==='circ'||o.t==='arc'){ add(o.cx-o.r,o.cy-o.r); add(o.cx+o.r,o.cy+o.r); }
  });
  return {x0,y0,x1,y1};
}
function fig(w, h, objs, o={}){
  const scale = o.scale || 3.4;
  let vx=0, vy=0, vw=w, vh=h;
  if(o.fit!==false){ const bb = objBBox(objs); if(isFinite(bb.x0)){ const m = o.margin||3; vx = bb.x0-m; vy = bb.y0-m; vw = Math.max(bb.x1-bb.x0+2*m, 20); vh = Math.max(bb.y1-bb.y0+2*m, 12);
    if(o.minw && vw<o.minw){ vx -= (o.minw-vw)/2; vw = o.minw; } if(o.minh && vh<o.minh){ vy -= (o.minh-vh)/2; vh = o.minh; } } }
  return `<svg class="fig" viewBox="${f2(vx)} ${f2(vy)} ${f2(vw)} ${f2(vh)}" style="width:${o.full?'100%':Math.round(vw*scale)+'px'};max-width:100%" role="img" aria-label="${esc(o.alt||'figuur')}">${o.bg===false?'':`<rect x="${f2(vx)}" y="${f2(vy)}" width="${f2(vw)}" height="${f2(vh)}" fill="#fffefa"/>`}${objs.map(x=>objSVG(x)).join('')}</svg>`;
}
/* handige constructors voor gegeven objecten */
const G = {
  pt:(p,name,o={})=>Object.assign({t:'pt', x:p.x, y:p.y, name}, o),
  seg:(a,b,o={})=>Object.assign({t:'seg', x1:a.x, y1:a.y, x2:b.x, y2:b.y, kind:'seg'}, o),
  ray:(a,b,o={})=>Object.assign({t:'seg', x1:a.x, y1:a.y, x2:b.x, y2:b.y, kind:'ray'}, o),     /* a = grenspunt, b = ver punt */
  line:(a,b,o={})=>Object.assign({t:'seg', x1:a.x, y1:a.y, x2:b.x, y2:b.y, kind:'line'}, o),
  am:(v,a0,a1,o={})=>Object.assign({t:'am', vx:v.x, vy:v.y, a0, a1: a1<a0? a1+360 : a1, r:7}, o),
  txt:(p,s,o={})=>Object.assign({t:'txt', x:p.x, y:p.y, s}, o),
  tk:(a,b,n)=>({t:'tk', x:(a.x+b.x)/2, y:(a.y+b.y)/2, dir:dirAng(a,b), n})
};
/* hoek a0 -> a1 tegenwijzerzin, kleinste kant tussen twee richtingen */
function amBetween(v, d1, d2, o={}){ let a0=d1, a1=d2; if(norm360(d2-d1)>180){ a0=d2; a1=d1; } return G.am(v, a0, a1<a0?a1+360:a1, o); }

/* ============================================================
   TEKENBLAD: potlood, gom, geodriehoek, passer, benoemen,
   boogjes, merktekens, zoom, ongedaan maken, geanimeerde werkwijze
   ============================================================ */
const GEO_HALF = 80;           /* halve tekenzijde (mm) */
const PROT_R = 50;             /* straal gradenboog (mm) */
const CMP_LEG = 80;            /* lengte passerbeen (mm) */
const GEO_MOVE_V = 22, GEO_ROT_V = 56;  /* plaats van de handvatten (afstand boven de tekenzijde) */
const TOOL_ICONS = {
  pencil:'<path d="M4 20l1.2-4.6L16.5 4.1a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z"/><path d="M14.5 6l3.5 3.5"/>',
  eraser:'<path d="M8.5 20h11"/><path d="M4.6 14.6l9-9a2 2 0 0 1 2.8 0l3 3a2 2 0 0 1 0 2.8L12 19.8H8.8z"/><path d="M8.6 10.6l5.8 5.8"/>',
  label:'<path d="M4 18l4.5-12L13 18M5.6 14h5.8"/><path d="M15.5 12.5a2.5 2.5 0 1 1 0 5h0a2.5 2.5 0 0 1 0-5zM18 12v6"/>',
  arc:'<path d="M3.5 19.5h17M3.5 19.5L15 6"/><path d="M11.5 19.5a8 8 0 0 0-2.4-5.8"/>',
  tick:'<path d="M3 15l18-6"/><path d="M10 9l1.8 5.4M13.2 8l1.8 5.4"/>',
  geo:'<path d="M2.5 18h19L12 8.5z"/><path d="M8 18a4 4 0 0 1 8 0"/><path d="M12 18v-3"/>',
  compass:'<circle cx="12" cy="4.2" r="1.6"/><path d="M11 5.8L6 20M13 5.8l4.6 12.4"/><path d="M17.6 18.2l.7 2"/>',
  rotL:'<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>',
  rotR:'<path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v4h-4"/>',
  undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
  redo:'<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 0 0 0 12h3"/>',
  zin:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M8 10.5h5M10.5 8v5"/>',
  zout:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="M20 20l-4.8-4.8M8 10.5h5"/>',
  trash:'<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>',
  home:'<rect x="3.5" y="5.5" width="17" height="13" rx="1.5"/><path d="M7 9.5h4M7 12.5h7"/>',
  lift:'<path d="M4 20l1-4L14.5 6.5l3 3L8 19z"/><path d="M3 22h9" stroke-dasharray="2 2"/><path d="M19 2v6M16.5 4.5L19 2l2.5 2.5"/>'
};
const CMP_HELP = '<b>Passer</b>: <span style="color:var(--accent-dark)">✥ blauw midden</span> = verplaatsen (de opening blijft) · <b>potloodbeen</b> slepen = open of dicht · <span style="color:#d4452b">⟳ kleine rode knop</span> = draaien zonder te tekenen · <span style="color:#7c5cd6">✎ paarse knop</span> bovenaan = draaien en een boog tekenen.';
const HANDLE_HELP = {
  cmpMove:'<span style="color:var(--accent-dark)">✥</span> <b>Midden van de passer</b>: sleep om de passer te verplaatsen. De opening blijft hetzelfde.',
  cmpPen:'<b>Potloodbeen</b>: sleep om de passer verder open of dicht te doen.',
  cmpRot:'<span style="color:#7c5cd6">✎</span> <b>Tekenknop</b> (paars, bovenaan): draai rond om een boog te tekenen.',
  cmpTurn:'<span style="color:#d4452b">⟳</span> <b>Draaiknop</b> (rood, klein): draai de passer zonder te tekenen.',
  geoMove:'<span style="color:var(--accent-dark)">✥</span> Sleep om je geodriehoek te verplaatsen. De tekenzijde klikt licht vast op punten.',
  geoRot:'<span style="color:#d4452b">⟳</span> Draai je geodriehoek. Ligt er een punt op de tekenzijde, dan draait hij rond dat punt.'
};
const tIcon = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${TOOL_ICONS[k]}</svg>`;
const TOOL_HELP = {
  pencil:'<b>Potlood</b>: tik om een punt te zetten. Sleep langs een rand van je geodriehoek om een lijn te trekken.',
  eraser:'<b>Gom</b>: wrijf over wat je getekend hebt om het uit te gommen.',
  label:'<b>Benoem</b>: tik op een punt om het een naam te geven, of tik ergens om iets te noteren (bv. b, α of 72°).',
  arc:'<b>Boogje</b>: tik in een hoek, dicht bij het hoekpunt. Tik nog eens op het boogje voor het teken ∟ van een rechte hoek, nog eens om het weg te halen.',
  tick:'<b>Merkteken</b>: tik op een lijnstuk of op een boogje. Elke tik zet een streepje extra (tot 3), daarna verdwijnt het.'
};

/* ---------- markup van de geodriehoek (lokale coördinaten: tekenzijde op y=0, top naar boven) ---------- */
function geoMarkup(mode, ghost){
  const cons = mode==='constructie';
  let s = '';
  const body = ghost ? 'rgba(245,164,15,.10)' : 'rgba(150,205,225,.30)';
  const edge = ghost ? DEMO : '#4f8c9c';
  s += `<path d="M${-GEO_HALF} 0 L${GEO_HALF} 0 L0 ${-GEO_HALF} Z" fill="${body}" stroke="${edge}" stroke-width=".4" stroke-linejoin="round"/>`;
  /* gradenboog-band */
  s += `<path d="M${PROT_R} 0 A${PROT_R} ${PROT_R} 0 0 0 ${-PROT_R} 0 L${-(PROT_R-14)} 0 A${PROT_R-14} ${PROT_R-14} 0 0 1 ${PROT_R-14} 0 Z" fill="${ghost?'rgba(245,164,15,.08)':'rgba(255,205,70,.26)'}" stroke="none"/>`;
  /* evenwijdige lijnen en loodlijn */
  const glow = cons && !ghost;
  const lineCol = glow ? '#f5a40f' : (ghost? DEMO : '#3f7f90');
  const lw = glow ? .34 : .14;
  const fil = glow ? ' filter="url(#glow)"' : '';
  let par = '';
  for(let v=10; v<=70; v+=5){ const hw = GEO_HALF - v - 2; if(hw<3) continue; par += `<line x1="${-hw}" y1="${-v}" x2="${hw}" y2="${-v}" stroke="${lineCol}" stroke-width="${v%10?lw*.7:lw}" opacity="${glow?.85:.55}"/>`; }
  s += `<g${fil}>${par}<line x1="0" y1="-1.5" x2="0" y2="${-(GEO_HALF-4)}" stroke="${lineCol}" stroke-width="${glow?.5:.24}" opacity="${glow?1:.85}"/></g>`;
  /* lat op de tekenzijde */
  const tc = ghost ? DEMO : '#173c46';
  for(let u=-77; u<=77; u++){ const len = u%10===0 ? 4.2 : (u%5===0 ? 2.9 : 1.7); s += `<line x1="${u}" y1="0" x2="${u}" y2="${-len}" stroke="${tc}" stroke-width="${u%10===0?.22:.13}"/>`; }
  if(!cons) for(let k=-7;k<=7;k++){ s += `<text x="${k*10}" y="-6.6" font-size="2.7" text-anchor="middle" fill="${tc}" font-weight="600">${Math.abs(k)}</text>`; }
  /* graden */
  for(let d=0; d<=180; d++){ const len = d%10===0 ? 3.6 : (d%5===0 ? 2.5 : 1.4); const a = polar(P(0,0),PROT_R,d), b = polar(P(0,0),PROT_R-len,d);
    s += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${tc}" stroke-width="${d%10===0?.2:.11}"/>`; }
  if(!cons) for(let d=0; d<=180; d+=10){
    const dd = d===0 ? 2.6 : d===180 ? 177.4 : d;
    const a = polar(P(0,0),PROT_R-6,dd), b = polar(P(0,0),PROT_R-10.3,dd);
    s += `<text x="${f2(a.x)}" y="${f2(a.y)}" font-size="2.35" text-anchor="middle" dominant-baseline="middle" fill="${tc}" font-weight="700" transform="rotate(${90-dd} ${f2(a.x)} ${f2(a.y)})">${d}</text>`;
    s += `<text x="${f2(b.x)}" y="${f2(b.y)}" font-size="2" text-anchor="middle" dominant-baseline="middle" fill="${ghost?DEMO:'#b2452f'}" font-weight="600" transform="rotate(${90-dd} ${f2(b.x)} ${f2(b.y)})">${180-d}</text>`;
  }
  /* gradenschaal langs de schuine zijden (vanuit het nulpunt gemeten) */
  const legR = d => d<=90 ? GEO_HALF/(Math.cos(d*D2R)+Math.sin(d*D2R)) : GEO_HALF/(Math.sin(d*D2R)-Math.cos(d*D2R));
  for(let d=1; d<=179; d++){ if(d===90) continue;
    const r = legR(d); const e = polar(P(0,0), r, d); const inw = d<90 ? {x:-Math.SQRT1_2, y:Math.SQRT1_2} : {x:Math.SQRT1_2, y:Math.SQRT1_2};
    const len = d%10===0 ? 3.4 : (d%5===0 ? 2.4 : 1.3);
    s += `<line x1="${f2(e.x)}" y1="${f2(e.y)}" x2="${f2(e.x+inw.x*len)}" y2="${f2(e.y+inw.y*len)}" stroke="${tc}" stroke-width="${d%10===0?.2:.11}"/>`;
    if(!cons && d%10===0){
      const a = polar(P(0,0), r-5.2, d), b = polar(P(0,0), r-8.6, d);
      s += `<text x="${f2(a.x)}" y="${f2(a.y)}" font-size="2.35" text-anchor="middle" dominant-baseline="middle" fill="${tc}" font-weight="700" transform="rotate(${90-d} ${f2(a.x)} ${f2(a.y)})">${d}</text>`;
      s += `<text x="${f2(b.x)}" y="${f2(b.y)}" font-size="2" text-anchor="middle" dominant-baseline="middle" fill="${ghost?DEMO:'#b2452f'}" font-weight="600" transform="rotate(${90-d} ${f2(b.x)} ${f2(b.y)})">${180-d}</text>`;
    }
  }
  /* nulpunt */
  s += `<circle cx="0" cy="0" r=".9" fill="none" stroke="${tc}" stroke-width=".25"/>`;
  { /* ook in de filmpjes: blauw handvat en rode draaiknop */
    /* handvatten */
    s += `<g class="geo-move"><circle cx="0" cy="${-GEO_MOVE_V}" r="4.4" fill="#1fa6ab" opacity=".92"/><path d="M0 ${-GEO_MOVE_V-3.2}v6.4M-3.2 ${-GEO_MOVE_V}h6.4M0 ${-GEO_MOVE_V-3.2}l-1.1 1.1M0 ${-GEO_MOVE_V-3.2}l1.1 1.1M0 ${-GEO_MOVE_V+3.2}l-1.1-1.1M0 ${-GEO_MOVE_V+3.2}l1.1-1.1M-3.2 ${-GEO_MOVE_V}l1.1-1.1M-3.2 ${-GEO_MOVE_V}l1.1 1.1M3.2 ${-GEO_MOVE_V}l-1.1-1.1M3.2 ${-GEO_MOVE_V}l-1.1 1.1" stroke="#fff" stroke-width=".45" fill="none" stroke-linecap="round"/></g>`;
    s += `<g class="geo-rot"><circle cx="0" cy="${-GEO_ROT_V}" r="4.3" fill="#e0583f"/><path d="M-2.2 ${-GEO_ROT_V-1.6}a2.6 2.6 0 1 1 .2 3.4" stroke="#fff" stroke-width=".55" fill="none" stroke-linecap="round"/><path d="M-2.8 ${-GEO_ROT_V-3.2}l.5 1.8 1.7-.6" stroke="#fff" stroke-width=".5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }
  return s;
}
/* hulppunt aan de rand van de geodriehoek: je kan niet dóór de geodriehoek tekenen */
function geoEdgeT(th){ const c = Math.abs(Math.cos(th*D2R)), sn = Math.sin(th*D2R); return sn > .02 ? GEO_HALF/(c+sn) : GEO_HALF; }
function geoEdgePt(g, th, out=1.2){ const t = geoEdgeT(th)+out; return geoL2W(g, t*Math.cos(th*D2R), t*Math.sin(th*D2R)); }
function edgeHp(V, rot, wa){ const th = norm360(wa-rot); return (th>.5 && th<179.5) ? geoEdgePt({x:V.x, y:V.y, rot}, th) : polar(V, PROT_R+1.2, wa); }
function geoTransform(g){ return `translate(${f2(g.x)} ${f2(g.y)}) rotate(${f2(-g.rot)})`; }
function geoAxes(g){ return { eu:{x:Math.cos(g.rot*D2R), y:-Math.sin(g.rot*D2R)}, ev:{x:-Math.sin(g.rot*D2R), y:-Math.cos(g.rot*D2R)} }; }
function geoL2W(g,u,v){ const {eu,ev}=geoAxes(g); return {x:g.x+u*eu.x+v*ev.x, y:g.y+u*eu.y+v*ev.y}; }
function geoW2L(g,p){ const {eu,ev}=geoAxes(g); const dx=p.x-g.x, dy=p.y-g.y; return {u:dx*eu.x+dy*eu.y, v:dx*ev.x+dy*ev.y}; }
function geoEdges(g){
  const A = geoL2W(g,-GEO_HALF,0), Bp = geoL2W(g,GEO_HALF,0), C = geoL2W(g,0,GEO_HALF);
  return [{a:A,b:Bp,kind:'hyp'},{a:Bp,b:C,kind:'leg'},{a:C,b:A,kind:'leg'}];
}

/* ---------- markup van de passer ---------- */
function cmpGeom(c, p, side=1){
  const r = dist(c,p);
  const m = mid(c,p);
  let n = r>1e-6 ? {x:side*(p.y-c.y)/r, y:-side*(p.x-c.x)/r} : {x:0,y:-side};
  const h = Math.max(7, Math.sqrt(Math.max(0, CMP_LEG*CMP_LEG - (r/2)*(r/2))) * .45);
  const H = {x:m.x+n.x*h, y:m.y+n.y*h};
  const wp = (()=>{ const d=dist(p,H); return {x:(H.x-p.x)/d, y:(H.y-p.y)/d}; })();
  const wc = (()=>{ const d=dist(c,H); return {x:(H.x-c.x)/d, y:(H.y-c.y)/d}; })();
  const knob = {x:H.x+n.x*14, y:H.y+n.y*14}, turn = {x:H.x+n.x*7.6, y:H.y+n.y*7.6};
  const needleBadge = lerp(c, H, .5), penBadge = lerp(p, H, .5);
  /* richting loodrecht op het potloodbeen: daarlangs wijzen de pijltjes van de opening */
  const legDir = norm360(dirAng(p, H) + 90);
  return {r, H, n, wp, wc, knob, turn, needleBadge, penBadge, legDir, penTop:{x:p.x+wp.x*12, y:p.y+wp.y*12}, needleTop:{x:c.x+wc.x*4.2, y:c.y+wc.y*4.2}};
}
function cmpMarkup(c, p, ghost, active, side=1){
  const g = cmpGeom(c,p,side); const H = g.H;
  const metal = ghost ? 'rgba(245,164,15,.55)' : '#8f9aa2', dark = ghost ? DEMO : '#5d6870';
  const pw1 = {x:p.x+g.wp.x*2.4, y:p.y+g.wp.y*2.4};
  let s = '';
  s += `<line x1="${f2(H.x)}" y1="${f2(H.y)}" x2="${f2(g.needleTop.x)}" y2="${f2(g.needleTop.y)}" stroke="${metal}" stroke-width="2.1" stroke-linecap="round"/>`;
  s += `<line x1="${f2(g.needleTop.x)}" y1="${f2(g.needleTop.y)}" x2="${f2(c.x)}" y2="${f2(c.y)}" stroke="${dark}" stroke-width=".55" stroke-linecap="round"/>`;
  s += `<line x1="${f2(H.x)}" y1="${f2(H.y)}" x2="${f2(g.penTop.x)}" y2="${f2(g.penTop.y)}" stroke="${metal}" stroke-width="2.1" stroke-linecap="round"/>`;
  s += `<line x1="${f2(g.penTop.x)}" y1="${f2(g.penTop.y)}" x2="${f2(pw1.x)}" y2="${f2(pw1.y)}" stroke="${ghost?'rgba(245,164,15,.7)':'#f0b93a'}" stroke-width="1.9"/>`;
  s += `<polygon points="${f2(pw1.x+g.n.x*.9)},${f2(pw1.y+g.n.y*.9)} ${f2(pw1.x-g.n.x*.9)},${f2(pw1.y-g.n.y*.9)} ${f2(p.x)},${f2(p.y)}" fill="${ghost?DEMO:'#d9b38c'}"/>`;
  s += `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r=".45" fill="${ghost?DEMO:'#2b2b2b'}"/>`;
  s += `<line x1="${f2(H.x)}" y1="${f2(H.y)}" x2="${f2(g.knob.x)}" y2="${f2(g.knob.y)}" stroke="${dark}" stroke-width="2.4" stroke-linecap="round"/>`;
  if(ghost) s += `<circle cx="${f2(H.x)}" cy="${f2(H.y)}" r="2.6" fill="${dark}"/>`;
  s += `<circle cx="${f2(g.knob.x)}" cy="${f2(g.knob.y)}" r="${active?3.8:3.4}" fill="#7c5cd6" ${active?'stroke="#e3dcf3" stroke-width="1"':''}/>`;
  {
    /* tekenknop (paars): potloodje dat een boog trekt = draaien en tekenen */
    { const k = g.knob, u = {x:.707, y:-.707}, v = {x:.707, y:.707}, A = (d,e)=>`${f2(k.x+.3+u.x*d+v.x*e)},${f2(k.y-.3+u.y*d+v.y*e)}`;
      s += `<polygon points="${A(1.7,.55)} ${A(-.5,.55)} ${A(-1.45,0)} ${A(-.5,-.55)} ${A(1.7,-.55)}" fill="#fff"/><path d="${arcPath({x:k.x,y:k.y},2.3,200,250)}" stroke="#fff" stroke-width=".4" fill="none" stroke-linecap="round"/>`; }
    /* draaiknop (rood, kleiner): draaien zonder te tekenen */
    { const t = g.turn; s += `<circle cx="${f2(t.x)}" cy="${f2(t.y)}" r="2.35" fill="#e0583f" stroke="#fff" stroke-width=".4"/><path d="${arcPath(t,1.25,40,320)}" stroke="#fff" stroke-width=".42" fill="none"/><path d="M${f2(polar(t,1.25,40).x)} ${f2(polar(t,1.25,40).y)}l.65 .95" stroke="#fff" stroke-width=".42" fill="none" stroke-linecap="round"/>`; }
    /* scharnier (midden): verplaatsen (blauw, ✥) */
    const nb = H; s += `<circle cx="${f2(nb.x)}" cy="${f2(nb.y)}" r="3.6" fill="#1fa6ab" stroke="#fff" stroke-width=".45"/>`;
    s += `<path d="M${f2(nb.x)} ${f2(nb.y-2.1)}v4.2M${f2(nb.x-2.1)} ${f2(nb.y)}h4.2" stroke="#fff" stroke-width=".45" stroke-linecap="round"/><path d="M${f2(nb.x-.75)} ${f2(nb.y-1.35)}l.75-.75.75.75M${f2(nb.x-.75)} ${f2(nb.y+1.35)}l.75.75.75-.75M${f2(nb.x-1.35)} ${f2(nb.y-.75)}l-.75.75.75.75M${f2(nb.x+1.35)} ${f2(nb.y-.75)}l.75.75-.75.75" stroke="#fff" stroke-width=".4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  }
  return s;
}

/* beste plaats voor de geodriehoek: zo weinig mogelijk van de figuur bedekken, handvatten op het blad */
function bestGeoPose(W, H, objs){
  const samples = [];
  objs.forEach(o=>{
    if(o.t==='pt' && !o.hidden) samples.push({x:o.x,y:o.y,w:4});
    if(o.t==='seg'){ const a=P(o.x1,o.y1), b=P(o.x2,o.y2), L=dist(a,b); for(let k=0;k<=L;k+=4) samples.push({...lerp(a,b,L?k/L:0), w:1}); }
    if(o.t==='txt' || o.t==='lb') samples.push({x:o.x,y:o.y,w:2});
    if(o.t==='am') samples.push({x:o.vx,y:o.vy,w:2});
    if(o.t==='arc'){ for(let a=o.a0;a<=o.a1;a+=8) samples.push({...polar(P(o.cx,o.cy),o.r,a), w:1}); }
  });
  const tri = []; for(let v=0; v<=70; v+=10) for(let u=-(GEO_HALF-v); u<=GEO_HALF-v; u+=10) tri.push([u,v]);
  const inPaper = p => p.x>=2 && p.x<=W-2 && p.y>=2 && p.y<=H-2;
  let best = null;
  for(const rot of [0,180,90,270,45,135,225,315]){
    for(let x=0; x<=W; x+=10) for(let y=0; y<=H; y+=10){
      const g = {x,y,rot};
      const handles = [geoL2W(g,0,GEO_MOVE_V), geoL2W(g,0,GEO_ROT_V)];
      if(!inPaper(handles[0]) || !inPaper(handles[1])) continue;
      let cover = 0; samples.forEach(p=>{ const l = geoW2L(g,p); if(l.v>=-2 && l.v<=GEO_HALF-Math.abs(l.u)+2) cover += p.w; });
      let vis = 0; tri.forEach(([u,v])=>{ if(inPaper(geoL2W(g,u,v))) vis++; });
      const out = [geoL2W(g,-GEO_HALF,0), geoL2W(g,GEO_HALF,0), geoL2W(g,0,GEO_HALF)].filter(p=>!inPaper(p)).length;
      const score = cover*15 - vis + out*400 + ({0:0, 180:12, 90:8, 270:8}[rot] ?? 10);
      if(!best || score < best.score) best = {score, g};
    }
  }
  return best ? best.g : {x:W/2, y:H-6, rot:0};
}
/* ============================================================ */
function makeBoard(host, sst, save, id, cfg){
  const W = cfg.w || 200, H = cfg.h || 120;
  const tools = cfg.tools || ['pencil','eraser','label','arc','tick','geo','compass'];
  const geoMode = (cfg.geo && cfg.geo.mode) || 'meet';
  const given = cfg.given || [];
  const S = sst.bd || (sst.bd = {
    u: (cfg.user||[]).map(o=>({...o})),
    geo: Object.assign({on: tools.includes('geo') && (!cfg.geo || cfg.geo.on!==false)}, (cfg.geo && cfg.geo.pose) || (tools.includes('geo') ? bestGeoPose(W,H,(cfg.given||[]).concat(cfg.user||[])) : {x:W/2,y:H-6,rot:0})),
    cmp: Object.assign({cx:W*0.78, cy:H*0.45, px:W*0.78+30, py:H*0.45, on: !!(cfg.compass && cfg.compass.on)}, (cfg.compass && cfg.compass.pose)||{}),
    tool: ['pencil','label','arc','tick','eraser'].find(t=>tools.includes(t)) || 'none', z:1, vx:0, vy:0
  });
  if(!tools.includes(S.tool)) S.tool = ['pencil','label','arc','tick','eraser'].find(t=>tools.includes(t)) || 'none';
  let locked = false, demoOn = false, demoTok = 0;
  const undoSt = [], redoSt = [];

  /* ---------- DOM ---------- */
  const wrap = el('div','board'); wrap.tabIndex = 0; wrap.setAttribute('aria-label','tekenblad');
  const tb = el('div','tb'); wrap.append(tb);
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('class','paper'); svg.setAttribute('role','img'); svg.setAttribute('aria-label','tekenblad');
  svg.style.aspectRatio = `${W} / ${H}`;
  svg.innerHTML = `<defs><filter id="glow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation=".55" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
    <rect class="bg" x="${-3*W}" y="${-3*H}" width="${7*W}" height="${7*H}" fill="#fffefa"/>
    <g class="L-given"></g><g class="L-user"></g><g class="L-demo"></g><g class="L-prev"></g><g class="L-geo"></g><g class="L-ggeo"></g><g class="L-cmp"></g><g class="L-gcmp"></g><g class="L-top"></g>`;
  wrap.append(svg);
  const status = el('div','bstatus',''); wrap.append(status);
  const cap = el('div','demo-cap',''); wrap.append(cap);
  host.append(wrap);
  const Lg = svg.querySelector('.L-given'), Lu = svg.querySelector('.L-user'), Ld = svg.querySelector('.L-demo'), Lp = svg.querySelector('.L-prev'),
        Lgeo = svg.querySelector('.L-geo'), Lggeo = svg.querySelector('.L-ggeo'), Lc = svg.querySelector('.L-cmp'), Lgc = svg.querySelector('.L-gcmp'), Ltop = svg.querySelector('.L-top');
  Lgeo.innerHTML = geoMarkup(geoMode,false);

  /* toolbar */
  const tbtn = (key, label, title, cls='') => { const b = el('button','tbtn '+cls, tIcon(key) + (label?`<span class="t">${label}</span>`:'')); b.type='button'; b.title = title||label; b.setAttribute('aria-label', title||label); tb.append(b); return b; };
  const toolBtns = {};
  [['pencil','Potlood'],['eraser','Gom'],['label','Benoem'],['arc','Boogje'],['tick','Merkteken']].forEach(([k,l])=>{ if(tools.includes(k)){ toolBtns[k] = tbtn(k,l); toolBtns[k].addEventListener('click',()=>setTool(k)); } });
  if(tools.includes('geo') || tools.includes('compass')) tb.append(el('span','gap'));
  let geoBtn=null, cmpBtn=null, rotL=null, rotR=null;
  if(tools.includes('geo')){ geoBtn = tbtn('geo','Geodriehoek','Geodriehoek nemen of opbergen'); geoBtn.addEventListener('click',()=>{ S.geo.on=!S.geo.on; if(S.geo.on) bringIntoView('geo'); save(); paintTools(); });
    rotL = tbtn('rotL','','Draai je geodriehoek 1° naar links (toets Q)','icon-only'); rotR = tbtn('rotR','','Draai je geodriehoek 1° naar rechts (toets E)','icon-only');
    rotL.addEventListener('click',e=>rotateGeo(e.shiftKey?.2:1)); rotR.addEventListener('click',e=>rotateGeo(e.shiftKey?-.2:-1)); }
  if(tools.includes('compass')){ cmpBtn = tbtn('compass','Passer','Passer nemen of opbergen'); cmpBtn.addEventListener('click',()=>{ S.cmp.on=!S.cmp.on; if(S.cmp.on){ bringIntoView('cmp'); setStatus(CMP_HELP); } save(); paintTools(); }); }
  tb.append(el('span','gap'));
  const bUndo = tbtn('undo','','Ongedaan maken (Ctrl+Z)','icon-only'), bRedo = tbtn('redo','','Opnieuw doen (Ctrl+Y)','icon-only');
  bUndo.addEventListener('click',undo); bRedo.addEventListener('click',redo);
  const bZin = tbtn('zin','','Inzoomen','icon-only'), bZout = tbtn('zout','','Uitzoomen','icon-only'), bHome = tbtn('home','','Toon het hele blad (met geodriehoek en passer)','icon-only');
  bHome.addEventListener('click', homeView);
  bZin.addEventListener('click',()=>zoomBy(1,null)); bZout.addEventListener('click',()=>zoomBy(-1,null));
  const bClear = tbtn('trash','','Wis alles wat je tekende','icon-only'); bClear.addEventListener('click',()=>{ if(!userObjs().length) return; pushUndo(); S.u = S.u.filter(o=>o.fixed); changed(); setStatus('Alles gewist. Klik op ↶ om het terug te halen.'); });

  function setTool(k){ S.tool = k; save(); paintTools(); setStatus(TOOL_HELP[k]||''); }
  function paintTools(){
    Object.entries(toolBtns).forEach(([k,b])=>b.setAttribute('aria-pressed', String(S.tool===k)));
    if(geoBtn){ geoBtn.setAttribute('aria-pressed', String(!!S.geo.on)); rotL.disabled = rotR.disabled = !S.geo.on; }
    if(cmpBtn) cmpBtn.setAttribute('aria-pressed', String(!!S.cmp.on));
    svg.classList.toggle('t-eraser', S.tool==='eraser'); svg.classList.toggle('t-label', S.tool==='label');
    bUndo.disabled = !undoSt.length; bRedo.disabled = !redoSt.length;
    bZin.disabled = S.z>=4; bZout.disabled = S.z<=ZL[0];
    paintGeo(); paintCmp();
  }
  function setStatus(h){ status.innerHTML = h; }

  /* ---------- weergave / zoom ---------- */
  const ZL = [.5,.65,.8,1,1.5,2,3,4];
  function applyView(){
    const vw = W/S.z, vh = H/S.z;
    S.vx = clamp(S.vx, -W*.8, W*1.8-vw); S.vy = clamp(S.vy, -H*.8, H*1.8-vh);
    svg.setAttribute('viewBox', `${f2(S.vx)} ${f2(S.vy)} ${f2(vw)} ${f2(vh)}`);
  }
  function zoomBy(dir, at){
    const i = ZL.indexOf(S.z); const ni = clamp((i<0?0:i)+dir, 0, ZL.length-1); if(ZL[ni]===S.z) return;
    const vw = W/S.z, vh = H/S.z; const c = at || {x:S.vx+vw/2, y:S.vy+vh/2};
    const fx = (c.x-S.vx)/vw, fy = (c.y-S.vy)/vh;
    S.z = ZL[ni]; const nw = W/S.z, nh = H/S.z; S.vx = c.x - fx*nw; S.vy = c.y - fy*nh;
    applyView(); save(); paintTools();
  }
  function homeView(){
    const pts = [{x:0,y:0},{x:W,y:H}];
    if(S.geo.on) pts.push(...geoFrame());
    if(S.cmp.on) pts.push(...cmpFrame());
    const m = 4, xs = pts.map(q=>q.x), ys = pts.map(q=>q.y);
    const x0 = Math.min(...xs)-m, x1 = Math.max(...xs)+m, y0 = Math.min(...ys)-m, y1 = Math.max(...ys)+m;
    const needW = x1-x0, needH = y1-y0;
    let z = 1; if(needW > W+2*m || needH > H+2*m){ z = ZL.filter(v=>v<=1).reverse().find(v=> W/v >= needW && H/v >= needH) || ZL[0]; }
    panAnim++; S.z = z;
    const vw = W/z, vh = H/z;
    if(z===1){ S.vx = 0; S.vy = 0; } else { S.vx = (x0+x1)/2 - vw/2; S.vy = (y0+y1)/2 - vh/2; }
    applyView(); save(); paintTools();
    setStatus(z===1 ? 'Je ziet weer het hele blad.' : 'Je ziet het hele blad, met je geodriehoek en passer volledig in beeld.');
  }
  let panAnim = 0;
  function panTo(tx, ty, ms=380){
    const id = ++panAnim; const x0 = S.vx, y0 = S.vy; const t0 = performance.now();
    const step = now=>{ if(id!==panAnim) return; const t = Math.min(1,(now-t0)/ms); const e = t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
      S.vx = x0+(tx-x0)*e; S.vy = y0+(ty-y0)*e; applyView(); if(t<1) requestAnimationFrame(step); else { save(); paintCmp(); } };
    requestAnimationFrame(step);
  }
  /* zorg dat een kader (bv. de geodriehoek) volledig in beeld is: schuif het blad mee */
  function ensureVisible(pts, m=3){
    const xs = pts.map(p=>p.x), ys = pts.map(p=>p.y); const x0=Math.min(...xs), x1=Math.max(...xs), y0=Math.min(...ys), y1=Math.max(...ys);
    const vw = W/S.z, vh = H/S.z; let tx = S.vx, ty = S.vy;
    if(x1-x0 <= vw-2*m){ if(x0 < tx+m) tx = x0-m; else if(x1 > tx+vw-m) tx = x1-vw+m; }
    if(y1-y0 <= vh-2*m){ if(y0 < ty+m) ty = y0-m; else if(y1 > ty+vh-m) ty = y1-vh+m; }
    tx = clamp(tx, -W*.8, W*1.8-vw); ty = clamp(ty, -H*.8, H*1.8-vh);
    if(Math.abs(tx-S.vx)>.05 || Math.abs(ty-S.vy)>.05) panTo(tx, ty);
  }
  const geoFrame = () => [geoL2W(S.geo,-GEO_HALF,0), geoL2W(S.geo,GEO_HALF,0), geoL2W(S.geo,0,GEO_HALF)];
  const cmpFrame = () => { const c = P(S.cmp.cx,S.cmp.cy), p = P(S.cmp.px,S.cmp.py); const g = cmpGeom(c,p,S.cmp.side||1); return [c, p, g.H, polar(g.knob,4,0), polar(g.knob,4,180), polar(g.knob,4,90), polar(g.knob,4,270)]; };
  function keepToolsVisible(which){ if(which!=='cmp' && S.geo.on) ensureVisible(geoFrame()); if(which!=='geo' && S.cmp.on) setTimeout(()=>ensureVisible(cmpFrame()), which==='cmp'?0:420); }
  function pxmm(){ const w = svg.getBoundingClientRect().width || 800; return w / (W/S.z); }
  const mmOfPx = px => px / pxmm();
  function toW(e){ const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const m = svg.getScreenCTM(); if(!m) return {x:0,y:0}; const r = pt.matrixTransform(m.inverse()); return {x:r.x, y:r.y}; }
  function toScreen(p){ const pt = svg.createSVGPoint(); pt.x=p.x; pt.y=p.y; const m = svg.getScreenCTM(); const r = pt.matrixTransform(m); const wr = wrap.getBoundingClientRect(); return {x:r.x-wr.left, y:r.y-wr.top}; }
  function bringIntoView(which){
    const vw=W/S.z, vh=H/S.z, cx=S.vx+vw/2, cy=S.vy+vh/2;
    if(which==='geo'){ Object.assign(S.geo, bestGeoPose(W,H,given.concat(S.u))); if(S.z>1){ S.z=1; applyView(); } panTo(0,0); }
    if(which==='cmp'){ if(S.cmp.cx<S.vx||S.cmp.cx>S.vx+vw||S.cmp.cy<S.vy||S.cmp.cy>S.vy+vh){ S.cmp.cx=cx; S.cmp.cy=cy; S.cmp.px=cx+30; S.cmp.py=cy; } }
  }

  /* ---------- objecten ---------- */
  const userObjs = () => S.u;
  function strokesAll(){ const L=[]; given.forEach(o=>{ if(o.t==='seg' && !o.noSnap) L.push({a:P(o.x1,o.y1), b:P(o.x2,o.y2), g:true}); }); S.u.forEach(o=>{ if(o.t==='seg') L.push({a:P(o.x1,o.y1), b:P(o.x2,o.y2), g:false, o}); }); return L; }
  function arcsAll(){ const L=[]; given.concat(S.u).forEach(o=>{ if(o.t==='arc') L.push(o); }); return L; }
  function ptsAll(){ const L=[]; given.forEach(o=>{ if(o.t==='pt' && !o.hidden) L.push({x:o.x,y:o.y,name:o.name,g:true}); }); S.u.forEach(o=>{ if(o.t==='pt') L.push({x:o.x,y:o.y,name:o.name,g:false,o}); }); return L; }
  let snapCache = null;
  function snapPts(){
    if(snapCache) return snapCache;
    const L = ptsAll().map(p=>({x:p.x,y:p.y,k:'pt'}));
    const st = strokesAll(), ar = arcsAll();
    st.forEach(s=>{ L.push({x:s.a.x,y:s.a.y,k:'end'}, {x:s.b.x,y:s.b.y,k:'end'}); });
    for(let i=0;i<st.length;i++) for(let j=i+1;j<st.length;j++){ const X = lineInter(st[i].a,st[i].b,st[j].a,st[j].b); if(X && X.t>-.004 && X.t<1.004 && X.u>-.004 && X.u<1.004) L.push({x:X.x,y:X.y,k:'x'}); }
    st.forEach(s=>ar.forEach(a=>lineCircle(s.a,s.b,P(a.cx,a.cy),a.r).forEach(X=>{ if(X.t>-.004&&X.t<1.004 && inArc(a, dirAng(P(a.cx,a.cy),X))) L.push({x:X.x,y:X.y,k:'x'}); })));
    for(let i=0;i<ar.length;i++) for(let j=i+1;j<ar.length;j++) circleCircle(P(ar[i].cx,ar[i].cy),ar[i].r,P(ar[j].cx,ar[j].cy),ar[j].r).forEach(X=>{ if(inArc(ar[i],dirAng(P(ar[i].cx,ar[i].cy),X)) && inArc(ar[j],dirAng(P(ar[j].cx,ar[j].cy),X))) L.push({x:X.x,y:X.y,k:'x'}); });
    return snapCache = L;
  }
  function nearestSnap(p, rad, filter){ let best=null, bd=rad; snapPts().forEach(q=>{ if(filter && !filter(q)) return; const d=dist(p,q); if(d<=bd){ bd=d; best=q; } }); return best; }
  const snapR = () => clamp(mmOfPx(9), 1.0, 3);

  /* ---------- tekenen ---------- */
  function paintGiven(){ Lg.innerHTML = given.map(o=>objSVG(o)).join(''); }
  function paintUser(){ Lu.innerHTML = S.u.map(o=>objSVG(o,{user:true})).join(''); }
  function paintGeo(){
    Lgeo.style.display = (S.geo.on && !demoOn) ? '' : 'none';
    Lgeo.setAttribute('transform', geoTransform(S.geo));
  }
  function cmpSide(){
    if(drag && drag.mode==='cmpRot') return S.cmp.side||1;
    const c = P(S.cmp.cx,S.cmp.cy), p = P(S.cmp.px,S.cmp.py);
    const inV = q => q.x>=S.vx+3 && q.x<=S.vx+W/S.z-3 && q.y>=S.vy+3 && q.y<=S.vy+H/S.z-3;
    const cur = S.cmp.side||1;
    if(inV(cmpGeom(c,p,cur).knob)) return cur;
    if(inV(cmpGeom(c,p,-cur).knob)) return -cur;
    return cur;
  }
  function paintCmp(active){
    if(!S.cmp.on || demoOn){ Lc.innerHTML=''; return; }
    S.cmp.side = cmpSide();
    Lc.innerHTML = cmpMarkup(P(S.cmp.cx,S.cmp.cy), P(S.cmp.px,S.cmp.py), false, active, S.cmp.side);
  }
  function changed(){ snapCache = null; paintUser(); save(); paintTools(); if(cfg.onChange) cfg.onChange(); }
  function pushUndo(){ undoSt.push(JSON.stringify(S.u)); if(undoSt.length>60) undoSt.shift(); redoSt.length = 0; }
  function undo(){ if(!undoSt.length || locked) return; redoSt.push(JSON.stringify(S.u)); S.u = JSON.parse(undoSt.pop()); changed(); }
  function redo(){ if(!redoSt.length || locked) return; undoSt.push(JSON.stringify(S.u)); S.u = JSON.parse(redoSt.pop()); changed(); }
  function prev(html){ Lp.innerHTML = html||''; }
  const ring = (p, col='#f5a40f') => `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="${f2(clamp(mmOfPx(7),1.2,3))}" fill="none" stroke="${col}" stroke-width="${f2(clamp(mmOfPx(1.6),.2,.6))}"/>`;

  /* ---------- geodriehoek: hit-test en snappen ---------- */
  function geoHit(p){
    if(!S.geo.on) return null;
    const l = geoW2L(S.geo, p);
    const tol = clamp(mmOfPx(13), 3.2, 6);
    if(Math.hypot(l.u, l.v-GEO_ROT_V) <= Math.min(tol,5.5)) return {mode:'geoRot'};
    if(Math.hypot(l.u, l.v-GEO_MOVE_V) <= Math.min(Math.max(4.6, tol*.9),5.5)) return {mode:'geoMove'};
    return null;
  }
  function inGeo(p){ if(!S.geo.on) return false; const l = geoW2L(S.geo,p); return l.v >= -0.5 && l.v <= GEO_HALF - Math.abs(l.u) + 0.5; }
  function edgeHit(p){
    if(!S.geo.on) return null;
    const tol = clamp(mmOfPx(10), 1.6, 3.2);
    let best = null, bd = tol;
    geoEdges(S.geo).forEach(E=>{ const t = projT(p,E.a,E.b); if(t<-.01 || t>1.01) return; const d = lineDist(p,E.a,E.b); if(d<bd){ bd=d; best=E; } });
    return best;
  }
  function snapOnEdge(E, p, tap){
    const L = dist(E.a,E.b); let t = clamp(projT(p,E.a,E.b),0,1)*L;
    let best=null, bd = snapR();
    snapPts().forEach(q=>{ if(lineDist(q,E.a,E.b) > 1.0) return; const tq = projT(q,E.a,E.b)*L; if(tq<-.5||tq>L+.5) return; const d = Math.abs(tq-t); if(d<bd){ bd=d; best=tq; } });
    if(best!=null) t = best;
    else if(E.kind==='hyp'){ const u = t - GEO_HALF; const ru = Math.round(u); if(Math.abs(u-ru) <= .38) t = ru + GEO_HALF; }
    else if(tap && E.kind==='leg'){ const q = lerp(E.a,E.b,clamp(t,0,L)/L); const l = geoW2L(S.geo,q); const d = Math.round(Math.atan2(l.v,l.u)/D2R);
      const r = d<=90 ? GEO_HALF/(Math.cos(d*D2R)+Math.sin(d*D2R)) : GEO_HALF/(Math.sin(d*D2R)-Math.cos(d*D2R)); return geoL2W(S.geo, r*Math.cos(d*D2R), r*Math.sin(d*D2R)); }
    return lerp(E.a,E.b,clamp(t,0,L)/L);
  }
  /* draaipunt: een punt dat op de tekenzijde ligt (zoals je potlood erop houdt), anders het nulpunt */
  function geoPivot(){
    let best = null;
    ptsAll().forEach(q=>{ const l = geoW2L(S.geo, q); if(Math.abs(l.v) <= .7 && Math.abs(l.u) <= 78){ if(!best || Math.abs(l.u) < Math.abs(best.u)) best = {p:{x:q.x,y:q.y}, u:l.u, v:0, pt:true}; } });
    return best || {p:{x:S.geo.x, y:S.geo.y}, u:0, v:0, pt:false};
  }
  function geoRotSnap(rot, piv){
    const O = piv ? piv.p : {x:S.geo.x, y:S.geo.y}; const cand = [];
    strokesAll().forEach(s=>{ const d = dirAng(s.a,s.b); cand.push(d, d+90, d+180, d+270); });
    snapPts().forEach(q=>{ if(dist(O,q)<6) return; const th = dirAng(O,q); cand.push(th, th+180); if(!piv || !piv.pt) cand.push(th-90); });
    let best = rot, bd = piv && piv.pt ? 1.3 : .8;
    cand.forEach(c=>{ const d = adiff(c, rot); if(d<bd){ bd=d; best = norm360(c); } });
    return best;
  }
  function geoPosSnap(O){
    const q = nearestSnap(O, snapR());
    if(q) return {x:q.x, y:q.y, snapped:true};
    /* lichte magneet: ligt een punt bijna op de tekenzijde, dan klikt de tekenzijde erop */
    { const ax = geoAxes(S.geo); let bv = null, bd = clamp(mmOfPx(6),.7,1.4);
      ptsAll().forEach(pt=>{ const dx = pt.x-O.x, dy = pt.y-O.y; const u = dx*ax.eu.x+dy*ax.eu.y, v = dx*ax.ev.x+dy*ax.ev.y; if(Math.abs(u) > 78) return; if(Math.abs(v) < bd){ bd = Math.abs(v); bv = {v, pt}; } });
      if(bv) return {x:O.x+bv.v*ax.ev.x, y:O.y+bv.v*ax.ev.y, edgePt:bv.pt}; }
    let best=null, bd = clamp(mmOfPx(5),.6,1.2);
    strokesAll().forEach(s=>{ const t = projT(O,s.a,s.b); if(t<0||t>1) return; const d = lineDist(O,s.a,s.b); if(d<bd){ bd=d; best=projP(O,s.a,s.b); } });
    return best ? {...best, snapped:true} : O;
  }
  function rotateGeo(d){ if(locked||!S.geo.on) return; S.geo.rot = norm360(S.geo.rot + d); save(); paintGeo(); clearTimeout(rotateGeo.t); rotateGeo.t = setTimeout(()=>keepToolsVisible('geo'), 350); }

  /* ---------- passer ---------- */
  function cmpHit(p){
    if(!S.cmp.on) return null;
    const c = P(S.cmp.cx,S.cmp.cy), pe = P(S.cmp.px,S.cmp.py); const g = cmpGeom(c,pe,S.cmp.side||1);
    const tol = clamp(mmOfPx(12), 2.6, 5);
    const dk = dist(p,g.knob), dt = dist(p,g.turn), dh = dist(p,g.H);
    if(dt <= Math.max(2.4, tol*.7) && dt <= dk && dt <= dh) return {mode:'cmpRot', lift:true};
    if(dk <= tol && dk <= dh) return {mode:'cmpRot'};
    if(dh <= Math.max(3.6, tol*.85)) return {mode:'cmpMove'};
    const dPen = segDist(p, pe, g.H), dNeedle = segDist(p, c, g.H);
    if(dPen <= Math.max(1.8, tol*.6) && dPen <= dNeedle) return {mode:'cmpPen'};
    if(dNeedle <= Math.max(1.8, tol*.6)) return {mode:'cmpMove'};
    return null;
  }
  function cmpSnap(p){
    const q = nearestSnap(p, snapR());
    if(q) return {x:q.x,y:q.y,snapped:true};
    if(S.geo.on){ const l = geoW2L(S.geo,p); if(Math.abs(l.v) <= 1.3 && Math.abs(l.u) <= 78){ const ru = Math.round(l.u); if(Math.abs(l.u-ru)<=.45){ const w = geoL2W(S.geo, ru, 0); return {x:w.x,y:w.y,snapped:true}; } } }
    return p;
  }

  /* ---------- acties van de gereedschappen ---------- */
  function addPoint(p){
    const R = snapR();
    const ex = ptsAll().find(q=>dist(q,p) <= R*0.9);
    if(ex){ setStatus(ex.name ? `Hier staat al een punt ${ex.name}.` : 'Hier staat al een punt. Gebruik <b>Benoem</b> om het een naam te geven.'); return; }
    let q = nearestSnap(p, R, s=>s.k!=='pt');
    let np = q ? {x:q.x,y:q.y} : null;
    if(!np && S.geo.on){
      const l = geoW2L(S.geo,p); const rho = Math.hypot(l.u,l.v);
      const thr = Math.atan2(Math.max(l.v,0), l.u)/D2R, te = geoEdgeT(thr);
      if(l.v > -1 && ((rho >= PROT_R-3 && rho <= PROT_R+4) || (rho >= te-2.5 && rho <= te+4))){ const th = Math.round(thr); np = geoEdgePt(S.geo, th); }
      else if(Math.abs(l.v) <= 1.6 && Math.abs(l.u) <= 78){ const ru = Math.round(l.u); const u = Math.abs(l.u-ru)<=.38 ? ru : l.u; np = geoL2W(S.geo,u,0); }
    }
    if(!np){ let bd = clamp(mmOfPx(5),.6,1.2); strokesAll().forEach(s=>{ const t=projT(p,s.a,s.b); if(t<0||t>1) return; const d=lineDist(p,s.a,s.b); if(d<bd){ bd=d; np=projP(p,s.a,s.b); } });
      if(!np) arcsAll().forEach(a=>{ const c=P(a.cx,a.cy); const d=Math.abs(dist(p,c)-a.r); if(d<bd && inArc(a,dirAng(c,p))){ bd=d; np=polar(c,a.r,dirAng(c,p)); } }); }
    np = np || p;
    pushUndo(); const npt = {t:'pt', x:np.x, y:np.y, name:''}; S.u.push(npt); changed();
    if(canName) namePop(npt, '', {ph:'bv. A', what:'punt'}, v=>{ npt.name = v; });
    else setStatus('Punt gezet.');
  }
  function eraseAt(p){
    const R = clamp(mmOfPx(8), 1.4, 3.2); const before = S.u.length;
    S.u = S.u.filter(o=>{
      if(o.fixedGiven) return true;
      switch(o.t){
        case 'pt': return dist(p,o) > R;
        case 'seg': return segDist(p,P(o.x1,o.y1),P(o.x2,o.y2)) > R;
        case 'arc': { const c=P(o.cx,o.cy); return !(Math.abs(dist(p,c)-o.r)<=R && inArc(o, dirAng(c,p))); }
        case 'am': { const c=P(o.vx,o.vy); return !((Math.abs(dist(p,c)-o.r)<=R || dist(p,c)<=o.r) && inArc(o, dirAng(c,p))); }
        case 'tk': return dist(p,o) > R+1;
        case 'lb': return dist(p,o) > R+2;
      }
      return true;
    });
    return S.u.length !== before;
  }
  function angleSectorAt(p){
    const cands = snapPts().filter(q=>dist(q,p)<=32);
    const st = strokesAll();
    let best = null;
    cands.forEach(V=>{
      const dirs = [];
      st.forEach(s=>{ if(segDist(V,s.a,s.b) > .6) return; [s.a,s.b].forEach(e=>{ if(dist(V,e) >= 2.5){ const d = dirAng(V,e); if(!dirs.some(x=>adiff(x,d)<1)) dirs.push(d); } }); });
      if(!dirs.length) return;
      const score = dist(V,p) + (dirs.length>=2 ? 0 : 40);
      if(!best || score < best.score) best = {V, dirs, score};
    });
    if(!best) return null;
    const V = best.V, c = dirAng(V,p); const ds = best.dirs.slice().sort((a,b)=>a-b);
    if(ds.length===1) return {V, a0:ds[0], a1:ds[0]+360};
    let a0 = ds[ds.length-1], a1 = ds[0]+360;
    for(let i=0;i<ds.length-1;i++){ if(c>=ds[i] && c<ds[i+1]){ a0=ds[i]; a1=ds[i+1]; } }
    if(c < ds[0]){ a0 = ds[ds.length-1]-360; a1 = ds[0]; }
    if(a0<0){ a0+=360; a1+=360; }
    return {V, a0, a1};
  }
  function arcAt(p){
    const ex = S.u.find(o=>o.t==='am' && dist(p,P(o.vx,o.vy)) <= o.r+4 && inArc(o, dirAng(P(o.vx,o.vy),p)));
    if(ex){ pushUndo(); const recht = Math.abs((ex.a1-ex.a0)-90) <= 2;
      if(ex.style!=='right' && recht){ ex.style='right'; setStatus('Teken voor een rechte hoek (∟). Tik nog eens om het weg te halen.'); }
      else { S.u.splice(S.u.indexOf(ex),1); if(ex.style!=='right' && !recht) setStatus('Boogje weggehaald. (Het teken ∟ gebruik je enkel bij een rechte hoek.)'); }
      changed(); return; }
    const sec = angleSectorAt(p);
    if(!sec){ setStatus('Tik in een hoek, dicht bij het hoekpunt. Er moeten twee benen zijn.'); return; }
    const r = clamp(dist(p,sec.V), 4, 14);
    pushUndo(); const nam = {t:'am', vx:sec.V.x, vy:sec.V.y, a0:sec.a0, a1:sec.a1, r, style:'arc', n:0}; S.u.push(nam); changed();
    setStatus(Math.abs((sec.a1-sec.a0)-90)<=2 ? 'Boogje gezet. Is het een rechte hoek? Tik er nog eens op voor het teken ∟.' : 'Boogje gezet. Tik er nog eens op om het weg te halen.');
    if(canName){ const ma = (sec.a0+sec.a1)/2; const lp = polar(sec.V, r + ((sec.a1-sec.a0)<40 ? 6.5 : 4.5), ma); namePop(lp, '', {ph:'bv. α of 40°', what:'hoek', greek:true}, v=>{ S.u.push({t:'lb', x:lp.x, y:lp.y, s:v}); }); }
  }
  function tickAt(p){
    const am = S.u.find(o=>o.t==='am' && Math.abs(dist(p,P(o.vx,o.vy))-o.r) <= 2.2 && inArc(o, dirAng(P(o.vx,o.vy),p)));
    if(am){ pushUndo(); am.n = ((am.n||0)+1)%4; changed(); return; }
    const st = strokesAll(); let bs=null, bd = clamp(mmOfPx(8),1.2,2.5);
    st.forEach(s=>{ const d = segDist(p,s.a,s.b); if(d<bd){ bd=d; bs=s; } });
    if(!bs){ setStatus('Tik op een lijnstuk of op een boogje om een merkteken te zetten.'); return; }
    const L = dist(bs.a,bs.b); const ts = [0, L];
    ptsAll().forEach(q=>{ if(lineDist(q,bs.a,bs.b)<=.6){ const t=projT(q,bs.a,bs.b)*L; if(t>.5 && t<L-.5) ts.push(t); } });
    st.forEach(s2=>{ if(s2===bs) return; const X=lineInter(bs.a,bs.b,s2.a,s2.b); if(X && X.t>0.01 && X.t<.99 && X.u>-.01 && X.u<1.01) ts.push(X.t*L); });
    ts.sort((a,b)=>a-b); const tp = clamp(projT(p,bs.a,bs.b),0,1)*L;
    let lo=0, hi=L; for(let i=0;i<ts.length-1;i++) if(tp>=ts[i] && tp<=ts[i+1]){ lo=ts[i]; hi=ts[i+1]; }
    const m = lerp(bs.a,bs.b,(lo+hi)/2/L);
    const ex = S.u.find(o=>o.t==='tk' && dist(o,m) <= 1.5);
    pushUndo();
    if(ex){ ex.n = (ex.n+1)%4; if(!ex.n) S.u.splice(S.u.indexOf(ex),1); }
    else S.u.push({t:'tk', x:m.x, y:m.y, dir:dirAng(bs.a,bs.b), n:1});
    changed();
  }
  /* benoemen: klein invulvenster (verschijnt ook vanzelf na een punt, lijn of boogje) */
  const canName = tools.includes('label');
  let pop = null;
  function closePop(commit=true){ if(!pop) return; const pp = pop; pop = null; if(commit && pp._commit) pp._commit(); pp.remove(); }
  function namePop(anchor, init, o, onApply){
    closePop();
    if(locked || demoOn) return;
    const sp = toScreen(anchor);
    const box = el('div','lbl-pop'); pop = box;
    const lab = el('span','lbl-what', o.what ? `Naam ${o.what==='hoek'?'van de hoek':o.what==='lijn'?'van de lijn':'van het punt'}:` : 'Tekst:'); box.append(lab);
    const inp = el('input'); inp.type='text'; inp.maxLength = 8; inp.placeholder = o.ph||''; inp.value = init||''; inp.setAttribute('aria-label', lab.textContent);
    box.append(inp);
    if(o.greek) ['α','β','γ','δ','ε','°'].forEach(ch=>{ const b=el('button','',ch); b.type='button'; b.addEventListener('pointerdown',e=>e.preventDefault()); b.addEventListener('click',()=>{ inp.setRangeText(ch, inp.selectionStart, inp.selectionEnd, 'end'); inp.focus(); }); box.append(b); });
    const ok = el('button','okb','OK'); ok.type='button'; box.append(ok);
    box.append(el('span','lbl-hint','Enter = klaar · leeg laten = geen naam'));
    let done = false;
    box._commit = ()=>{ if(done) return; done = true; const v = inp.value.trim(); if(v === (init||'')) return; pushUndo(); onApply(v); changed(); };
    const finish = ()=>{ closePop(true); wrap.focus({preventScroll:true}); };
    ok.addEventListener('click', finish);
    inp.addEventListener('keydown', e=>{ e.stopPropagation(); if(e.key==='Enter'){ e.preventDefault(); finish(); } if(e.key==='Escape'){ closePop(false); wrap.focus({preventScroll:true}); } });
    wrap.append(box);
    const wr = wrap.getBoundingClientRect();
    box.style.left = clamp(sp.x + 12, 4, Math.max(4, wr.width - box.offsetWidth - 6)) + 'px';
    box.style.top = clamp(sp.y - 58, 46, Math.max(46, wr.height - box.offsetHeight - 40)) + 'px';
    setTimeout(()=>{ inp.focus({preventScroll:true}); inp.select(); }, 0);
  }
  function labelAt(p){
    closePop();
    const R = Math.max(2.2, snapR());
    const up = S.u.filter(o=>o.t==='pt').map(o=>({o, d:dist(o,p)})).filter(x=>x.d<=R).sort((a,b)=>a.d-b.d)[0];
    const gp = given.find(o=>o.t==='pt' && !o.hidden && dist(o,p)<=R);
    if(!up && gp && gp.name){ setStatus(`Dit punt heet al ${gp.name}.`); return; }
    const ul = S.u.filter(o=>o.t==='lb').map(o=>({o,d:dist(o,p)})).filter(x=>x.d<=3.5).sort((a,b)=>a.d-b.d)[0];
    if(up) return namePop(up.o, up.o.name||'', {ph:'bv. A', what:'punt'}, v=>{ up.o.name = v; });
    if(ul) return namePop(ul.o, ul.o.s, {greek:true}, v=>{ if(v) ul.o.s = v; else S.u.splice(S.u.indexOf(ul.o),1); });
    namePop(p, '', {greek:true, ph:'bv. b, α, 72°'}, v=>{ if(v) S.u.push({t:'lb', x:p.x, y:p.y, s:v}); });
  }

  /* ---------- aanwijzer ---------- */
  let drag = null;
  svg.addEventListener('pointerdown', e=>{
    if(locked || demoOn) return;
    if(e.pointerType==='mouse' && e.button!==0) return;
    closePop(true);
    e.preventDefault(); wrap.focus({preventScroll:true});
    try{ svg.setPointerCapture(e.pointerId); }catch(_){}
    const p = toW(e);
    const base = {p0:p, sx:e.clientX, sy:e.clientY, moved:false};
    let h = cmpHit(p) || geoHit(p);
    if(h){
      drag = Object.assign(base, h);
      if(h.mode==='cmpRot'){ const c=P(S.cmp.cx,S.cmp.cy); drag.c=c; drag.lift = !!h.lift || e.shiftKey; drag.r=dist(c,P(S.cmp.px,S.cmp.py)); drag.pa0 = dirAng(c,P(S.cmp.px,S.cmp.py)); drag.ma0 = dirAng(c,p); drag.cum = 0; drag.min=0; drag.max=0; drag.last = drag.ma0; paintCmp(true); }
      if(h.mode==='cmpMove'){ drag.c0 = P(S.cmp.cx,S.cmp.cy); drag.p0c = P(S.cmp.px,S.cmp.py); }
      if(h.mode==='cmpPen'){ drag.off = {x:S.cmp.px-p.x, y:S.cmp.py-p.y}; }
      if(h.mode==='geoRot'){ drag.piv = geoPivot(); drag.rot0 = S.geo.rot; drag.a0 = dirAng(drag.piv.p, p); if(drag.piv.pt) setStatus('Je draait rond het punt op de tekenzijde. Laat los als de tekenzijde door het tweede punt gaat.'); }
      if(h.mode==='geoMove'){ drag.g0 = {x:S.geo.x,y:S.geo.y}; svg.classList.add('grabbing'); }
      return;
    }
    const tool = S.tool;
    if(tool==='eraser'){ drag = Object.assign(base,{mode:'erase', snap:JSON.stringify(S.u), any:false}); if(eraseAt(p)){ drag.any=true; snapCache=null; paintUser(); } return; }
    if(tool==='pencil'){ const E = edgeHit(p); if(E){ drag = Object.assign(base,{mode:'stroke', E, a:snapOnEdge(E,p)}); drag.b = drag.a; prev(`<line x1="${f2(E.a.x)}" y1="${f2(E.a.y)}" x2="${f2(E.b.x)}" y2="${f2(E.b.y)}" stroke="#f5a40f" stroke-width=".25" opacity=".55"/>`); return; } }
    drag = Object.assign(base, {mode: inGeo(p) ? 'tapOrGeo' : 'tapOrPan'});
    if(drag.mode==='tapOrGeo'){ drag.g0 = {x:S.geo.x,y:S.geo.y}; }
    drag.v0 = {x:S.vx, y:S.vy};
  });
  svg.addEventListener('pointermove', e=>{
    const p = toW(e);
    if(!drag){ hover(p); return; }
    if(!drag.moved && Math.hypot(e.clientX-drag.sx, e.clientY-drag.sy) > 5) drag.moved = true;
    switch(drag.mode){
      case 'cmpRot': {
        const ma = dirAng(drag.c,p); drag.cum += sdiff(ma, drag.last); drag.last = ma;
        drag.min = Math.min(drag.min, drag.cum); drag.max = Math.max(drag.max, drag.cum);
        if(drag.max - drag.min > 360){ if(drag.cum===drag.max) drag.min = drag.max-360; else drag.max = drag.min+360; }
        const pa = drag.pa0 + drag.cum; const np = polar(drag.c, drag.r, pa); S.cmp.px = np.x; S.cmp.py = np.y;
        paintCmp(true);
        if(!drag.lift && drag.max-drag.min > .3) prev(`<path d="${arcPath(drag.c, drag.r, drag.pa0+drag.min, drag.pa0+drag.max)}" fill="none" stroke="${PENCIL}" stroke-width=".28"/>`);
        break; }
      case 'cmpMove': {
        let nc = {x:drag.c0.x + p.x-drag.p0.x, y:drag.c0.y + p.y-drag.p0.y}; const sn = cmpSnap(nc);
        const dx = sn.x-drag.c0.x, dy = sn.y-drag.c0.y;
        S.cmp.cx = sn.x; S.cmp.cy = sn.y; S.cmp.px = drag.p0c.x+dx; S.cmp.py = drag.p0c.y+dy; paintCmp(); prev(sn.snapped? ring(sn):''); break; }
      case 'cmpPen': {
        let np = cmpSnap({x:p.x+drag.off.x, y:p.y+drag.off.y}); const c=P(S.cmp.cx,S.cmp.cy); const maxR = CMP_LEG*1.9;
        if(dist(c,np) > maxR){ np = polar(c, maxR, dirAng(c,np)); }
        S.cmp.px = np.x; S.cmp.py = np.y; paintCmp(); prev(np.snapped? ring(np):''); break; }
      case 'geoRot': {
        if(dist(drag.piv.p,p) < 4) break;
        const rot = geoRotSnap(norm360(drag.rot0 + sdiff(dirAng(drag.piv.p,p), drag.a0)), drag.piv);
        const ax = geoAxes({rot}); S.geo.rot = rot; S.geo.x = drag.piv.p.x - drag.piv.u*ax.eu.x - drag.piv.v*ax.ev.x; S.geo.y = drag.piv.p.y - drag.piv.u*ax.eu.y - drag.piv.v*ax.ev.y;
        paintGeo(); prev(ring(drag.piv.p, '#1fa6ab')); break; }
      case 'geoMove': case 'tapOrGeo': {
        if(drag.mode==='tapOrGeo' && !drag.moved) break;
        drag.mode = 'geoMove'; svg.classList.add('grabbing');
        const O = {x:drag.g0.x + p.x-drag.p0.x, y:drag.g0.y + p.y-drag.p0.y}; const sn = geoPosSnap(O);
        S.geo.x = clamp(sn.x, -W*.7, W*1.7); S.geo.y = clamp(sn.y, -H*.7, H*1.7); paintGeo(); prev(sn.snapped? ring(sn) : sn.edgePt ? ring(sn.edgePt,'#1fa6ab') : ''); break; }
      case 'stroke': {
        drag.b = snapOnEdge(drag.E, p);
        prev(`<line x1="${f2(drag.E.a.x)}" y1="${f2(drag.E.a.y)}" x2="${f2(drag.E.b.x)}" y2="${f2(drag.E.b.y)}" stroke="#f5a40f" stroke-width=".25" opacity=".55"/><line x1="${f2(drag.a.x)}" y1="${f2(drag.a.y)}" x2="${f2(drag.b.x)}" y2="${f2(drag.b.y)}" stroke="${PENCIL}" stroke-width=".32" stroke-linecap="round"/>`);
        break; }
      case 'erase': { if(eraseAt(p)){ drag.any=true; snapCache=null; paintUser(); } prev(`<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="${f2(clamp(mmOfPx(8),1.4,3.2))}" fill="rgba(245,164,15,.15)" stroke="#f5a40f" stroke-width=".2"/>`); break; }
      case 'tapOrPan': case 'pan': {
        if(!drag.moved) break; drag.mode='pan';
        { panAnim++; const k = 1/pxmm(); S.vx = drag.v0.x - (e.clientX-drag.sx)*k; S.vy = drag.v0.y - (e.clientY-drag.sy)*k; applyView(); }
        break; }
    }
  });
  const endDrag = e=>{
    if(!drag) return;
    const d = drag; drag = null; svg.classList.remove('grabbing'); prev('');
    const p = e ? toW(e) : d.p0;
    switch(d.mode){
      case 'cmpRot': {
        paintCmp(false);
        if(!d.lift && d.max - d.min >= 1){ pushUndo(); let a0 = norm360(d.pa0 + d.min); let a1 = a0 + (d.max-d.min); S.u.push({t:'arc', cx:d.c.x, cy:d.c.y, r:d.r, a0, a1}); changed(); }
        else save();
        break; }
      case 'cmpMove': case 'cmpPen': save(); keepToolsVisible('cmp'); break;
      case 'geoRot': case 'geoMove': save(); keepToolsVisible('geo'); setStatus(d.piv && d.piv.pt ? 'Je draaide rond het punt op de tekenzijde.' : (TOOL_HELP[S.tool]||'')); break;
      case 'stroke': {
        if(!d.moved){ addPoint(snapOnEdge(d.E, d.p0, true)); break; }
        if(dist(d.a,d.b) >= 1){ pushUndo(); S.u.push({t:'seg', x1:d.a.x, y1:d.a.y, x2:d.b.x, y2:d.b.y}); changed(); setStatus('Lijn getrokken langs de '+(d.E.kind==='hyp'?'tekenzijde':'rand')+' van je geodriehoek.');
          if(canName && dist(d.a,d.b) >= 8){ const dr = dirAng(d.a,d.b); const far = lerp(d.a,d.b,.85); let lp = polar(far, 3.6, dr+90); if(!inGeo(polar(far,3.6,dr-90))) lp = polar(far, 3.6, dr-90); namePop(lp, '', {ph:'bv. a', what:'lijn'}, v=>{ S.u.push({t:'lb', x:lp.x, y:lp.y, s:v}); }); } }
        break; }
      case 'erase': { if(d.any){ undoSt.push(d.snap); redoSt.length=0; changed(); } break; }
      case 'tapOrGeo': case 'tapOrPan': {
        if(d.moved) break;
        const tool = S.tool;
        if(tool==='pencil') addPoint(d.p0);
        else if(tool==='label') labelAt(d.p0);
        else if(tool==='arc') arcAt(d.p0);
        else if(tool==='tick') tickAt(d.p0);
        break; }
      case 'pan': save(); break;
    }
  };
  svg.addEventListener('pointerup', endDrag);
  svg.addEventListener('pointercancel', ()=>{ if(drag && drag.mode==='cmpRot'){ endDrag(null); } else { drag=null; prev(''); paintCmp(); } });
  function hover(p){
    if(locked || demoOn) return;
    let h = '';
    if(S.tool==='pencil'){ const E = edgeHit(p); if(E && !cmpHit(p) && !geoHit(p)) h = `<line x1="${f2(E.a.x)}" y1="${f2(E.a.y)}" x2="${f2(E.b.x)}" y2="${f2(E.b.y)}" stroke="#f5a40f" stroke-width="${f2(clamp(mmOfPx(2.2),.3,.7))}" opacity=".6"/>`; }
    if(S.tool==='eraser') h = `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="${f2(clamp(mmOfPx(8),1.4,3.2))}" fill="none" stroke="#f5a40f" stroke-width=".2"/>`;
    prev(h);
    const g = geoHit(p), c = cmpHit(p);
    svg.classList.toggle('grab', !!(c || (g) || (inGeo(p) && S.tool!=='eraser' && !edgeHit(p))));
    const hm = c ? (c.lift ? 'cmpTurn' : c.mode) : g ? g.mode : null;
    if(hm !== hover.last){ hover.last = hm; setStatus(hm ? HANDLE_HELP[hm] : (TOOL_HELP[S.tool]||'')); }
  }
  svg.addEventListener('pointerleave', ()=>{ if(!drag) prev(''); });
  svg.addEventListener('wheel', e=>{
    if(e.ctrlKey){ e.preventDefault(); zoomBy(e.deltaY<0?1:-1, toW(e)); return; }
    if(S.z>1){ e.preventDefault(); const k = 1/pxmm(); S.vx += e.deltaX*k; S.vy += e.deltaY*k; applyView(); }
  }, {passive:false});
  wrap.addEventListener('keydown', e=>{
    if(locked || demoOn || e.target.tagName==='INPUT') return;
    const k = e.key;
    if((e.ctrlKey||e.metaKey) && (k==='z'||k==='Z')){ e.preventDefault(); undo(); return; }
    if((e.ctrlKey||e.metaKey) && (k==='y'||k==='Y')){ e.preventDefault(); redo(); return; }
    if(!S.geo.on) return;
    const step = e.shiftKey ? .1 : .5;
    const mv = {ArrowLeft:[-step,0], ArrowRight:[step,0], ArrowUp:[0,-step], ArrowDown:[0,step]}[k];
    if(mv){ e.preventDefault(); S.geo.x += mv[0]; S.geo.y += mv[1]; save(); paintGeo(); clearTimeout(rotateGeo.t); rotateGeo.t = setTimeout(()=>keepToolsVisible('geo'), 350); return; }
    if(k==='q'||k==='Q'){ e.preventDefault(); rotateGeo(e.shiftKey?.2:1); }
    if(k==='e'||k==='E'){ e.preventDefault(); rotateGeo(e.shiftKey?-.2:-1); }
  });

  /* ---------- geanimeerde werkwijze ---------- */
  const ease = t => t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2;
  async function runDemo(steps, tok){
    const anim = (ms, fn) => new Promise((res,rej)=>{ const t0 = performance.now(); const tick = now=>{ if(!demoOn || tok!==demoTok){ rej('stop'); return; } const t = Math.min(1,(now-t0)/ms); fn(ease(t), t); if(t<1) requestAnimationFrame(tick); else res(); }; requestAnimationFrame(tick); });
    const wait = ms => anim(ms, ()=>{});
    let gg = S.geo.on ? {x:S.geo.x, y:S.geo.y, rot:S.geo.rot} : {x:W/2, y:H+40, rot:0};
    let gc = S.cmp.on ? {c:P(S.cmp.cx,S.cmp.cy), p:P(S.cmp.px,S.cmp.py)} : {c:P(W+20,H/2), p:P(W+50,H/2)};
    let geoShown = !!S.geo.on, cmpShown = !!S.cmp.on;
    const drawn = [];
    /* kies de kant zodat de knoppen van de passer in beeld blijven (zoals bij de echte passer) */
    const sideOf = (c,p)=>{ const k = cmpGeom(c,p,1).knob; return (k.x>3 && k.x<W-3 && k.y>3 && k.y<H-3) ? 1 : -1; };
    const cmpG = (c,p)=>cmpGeom(c,p,sideOf(c,p));
    let cur = null, press = false;
    const curSVG = () => cur ? `<g transform="translate(${f2(cur.x)} ${f2(cur.y)})">${press?'<circle r="2.6" fill="rgba(245,164,15,.25)" stroke="#f5a40f" stroke-width=".35"/>':''}<path d="M0 0L0 7.4 1.9 5.7 3.2 8.7 4.5 8.1 3.2 5.3 5.6 5.3Z" fill="#fff" stroke="#15282d" stroke-width=".42" stroke-linejoin="round"/></g>` : '';
    const ggeo = ()=>{ Lggeo.setAttribute('transform', geoTransform(gg)); Lggeo.style.display = geoShown?'':'none'; gcmp(); };
    const gcmp = ()=>{ Lgc.innerHTML = (cmpShown ? cmpMarkup(gc.c, gc.p, true, false, sideOf(gc.c, gc.p)) : '') + curSVG(); };
    const moveCur = async (to, ms=450) => { if(!to) return; if(!cur){ cur = {...to}; gcmp(); return; } const a = {...cur}; press = false; await anim(ms, t=>{ cur = lerp(a,to,t); gcmp(); }); };
    const handleOf = g => geoL2W(g, 0, GEO_MOVE_V), knobOf = g => geoL2W(g, 0, GEO_ROT_V);
    const redraw = extra => { Ld.innerHTML = drawn.join('') + (extra||''); };
    /* passer draaien zonder te tekenen: met de kleine rode knop */
    const turnNoDraw = async (aTo, ms) => { const c = gc.c, r = dist(gc.c,gc.p), aFrom = dirAng(c,gc.p), da = sdiff(aTo, aFrom); if(Math.abs(da) < 1) { gc.p = polar(c,r,aTo); gcmp(); return; }
      const say = cap.innerHTML; cap.innerHTML = '<span style="color:#d4452b">⟳</span> Draai de passer met de <b style="color:#d4452b">kleine rode knop</b>: zo teken je niets.';
      await moveCur(cmpG(gc.c,gc.p).turn); press = true;
      await anim(ms || Math.max(600, Math.abs(da)*9), t=>{ gc.p = polar(c, r, aFrom + da*t); cur = cmpG(gc.c,gc.p).turn; gcmp(); });
      press = false; gc.p = polar(c,r,aTo); gcmp(); cap.innerHTML = say; };
    Lggeo.innerHTML = geoMarkup(geoMode, true); ggeo(); gcmp();
    for(const s of steps){
      if(s.say!=null) cap.innerHTML = s.say;
      if(s.geo){ const wasShown = geoShown; geoShown = true; const a = {...gg}, b = s.geo; let dr = sdiff(b.rot, a.rot);
        if(!wasShown || s.instant){ gg = {...b, rot:b.rot}; ggeo(); }
        else {
          const tr = dist(a,b) > .5, ro = Math.abs(dr) > .3;
          if(tr){ const mid1 = {x:b.x, y:b.y, rot:a.rot};
            await moveCur(handleOf(a)); press = true;
            await anim((s.dur||1100)*(ro?.55:1), t=>{ gg = {x:a.x+(b.x-a.x)*t, y:a.y+(b.y-a.y)*t, rot:a.rot}; cur = handleOf(gg); ggeo(); });
            press = false; if(!ro) gg = {...mid1}; }
          if(ro){ const c0 = {...gg};
            await moveCur(knobOf(c0)); press = true;
            await anim((s.dur||1100)*(tr?.55:1), t=>{ gg = {x:c0.x, y:c0.y, rot:c0.rot+dr*t}; cur = knobOf(gg); ggeo(); });
            press = false; }
          gg = {x:b.x, y:b.y, rot:b.rot}; ggeo();
        } }
      if(s.geoAbout){ /* draaien rond een punt op de tekenzijde */
        const pv = s.geoAbout.p; const l = geoW2L(gg, pv); const a = {...gg}; const dr = sdiff(s.geoAbout.rot, a.rot);
        await moveCur(knobOf(a)); press = true;
        await anim(s.dur||1200, t=>{ const rot = a.rot + dr*t; const ax = geoAxes({rot}); gg = {rot, x:pv.x - l.u*ax.eu.x, y:pv.y - l.u*ax.eu.y}; cur = knobOf(gg); ggeo();
          redraw(`<circle cx="${f2(pv.x)}" cy="${f2(pv.y)}" r="2.2" fill="none" stroke="#1fa6ab" stroke-width=".45"/>`); });
        press = false; redraw(); }
      if(s.geoOff){ geoShown = false; ggeo(); }
      if(s.cmp){ const was = cmpShown; cmpShown = true; const a = {c:{...gc.c}, p:{...gc.p}}, b = s.cmp;
        if(!was){ gc = {c:{...b.c}, p:{...b.p}}; gcmp(); }
        else {
          const movesC = dist(a.c,b.c) > .3;
          if(movesC){ const off = {x:b.p.x-b.c.x - (a.p.x-a.c.x), y:b.p.y-b.c.y - (a.p.y-a.c.y)};
            await moveCur(cmpG(a.c,a.p).H); press = true;
            await anim((s.dur||1000)*(Math.hypot(off.x,off.y)>.3?.6:1), t=>{ gc = {c:lerp(a.c,b.c,t), p:{x:a.p.x+(b.c.x-a.c.x)*t, y:a.p.y+(b.c.y-a.c.y)*t}}; cur = cmpG(gc.c,gc.p).H; gcmp(); }); press = false; }
          const a2 = {c:{...gc.c}, p:{...gc.p}};
          const r2 = dist(a2.c,a2.p), rb = dist(a2.c,b.p);
          if(dist(a2.p,b.p) > .3 && Math.abs(r2-rb) < .3){ await turnNoDraw(dirAng(a2.c,b.p)); }
          else if(dist(a2.p,b.p) > .3){ await moveCur(lerp(a2.p, cmpG(a2.c,a2.p).H, .3)); press = true;
            await anim((s.dur||1000)*(movesC?.6:1), t=>{ gc = {c:a2.c, p:lerp(a2.p,b.p,t)}; cur = lerp(gc.p, cmpG(gc.c,gc.p).H, .3); gcmp(); }); press = false; }
          gc = {c:{...b.c}, p:{...b.p}}; gcmp();
        } }
      if(s.swing){ const c = gc.c, r = dist(gc.c,gc.p); const [a0,a1] = s.swing;
        await turnNoDraw(a0); gc.p = polar(c,r,a0); await moveCur(cmpG(gc.c,gc.p).knob); press = true;
        await anim(s.dur||1000, t=>{ const a = a0+(a1-a0)*t; gc.p = polar(c,r,a); cur = cmpG(gc.c,gc.p).knob; gcmp(); redraw(`<path d="${arcPath(c,r,Math.min(a0,a),Math.max(a0,a)+.01)}" fill="none" stroke="${DEMO}" stroke-width=".3"/>`); });
        press = false; drawn.push(`<path d="${arcPath(c,r,Math.min(a0,a1),Math.max(a0,a1))}" fill="none" stroke="${DEMO}" stroke-width=".3"/>`); redraw(); }
      if(s.cmpOff){ cmpShown = false; gcmp(); }
      if(s.line){ const [a,b] = s.line; await moveCur(a, 350); press = true;
        await anim(s.dur||800, t=>{ const q = lerp(a,b,t); cur = q; gcmp(); redraw(`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(q.x)}" y2="${f2(q.y)}" stroke="${DEMO}" stroke-width=".4" stroke-linecap="round"/><circle cx="${f2(q.x)}" cy="${f2(q.y)}" r="1" fill="${DEMO}"/>`); });
        press = false; drawn.push(`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${DEMO}" stroke-width="${s.w||.4}" stroke-linecap="round"${s.dash?` stroke-dasharray="${s.dash}"`:''}/>`); redraw(); }
      if(s.pt){ await moveCur(s.pt, 350); press = true; gcmp(); setTimeout(()=>{ press=false; }, 200); drawn.push(objSVG({t:'pt', x:s.pt.x, y:s.pt.y, name:s.name||'', lx:s.lx, ly:s.ly},{color:DEMO})); redraw(); await wait(s.dur||350); }
      if(s.am){ await moveCur(polar(P(s.am.vx,s.am.vy), (s.am.r||7)*.7, (s.am.a0+s.am.a1)/2), 350); drawn.push(amSVG(Object.assign({r:7, style:'arc'}, s.am), DEMO)); redraw(); await wait(s.dur||400); }
      if(s.tk){ await moveCur(s.tk.p, 300); drawn.push(tickMarks(s.tk.p, s.tk.dir, s.tk.n||1, DEMO, .32)); redraw(); await wait(s.dur||300); }
      if(s.lb){ await moveCur(s.lb.p, 300); drawn.push(svgText(s.lb.p.x, s.lb.p.y, s.lb.s, {size:s.lb.size||4.2, color:DEMO})); redraw(); await wait(s.dur||300); }
      if(s.hl){ drawn.push(s.hl); redraw(); }
      if(s.rub){ const [a,b] = s.rub; await moveCur(a, 350); press = true; const n = 3;
        await anim(s.dur||1300, t=>{ const k = t*n; const ph = k%1; const q = (Math.floor(k)%2===0) ? lerp(a,b,ph) : lerp(b,a,ph); cur = q; gcmp();
          redraw(`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(lerp(a,b,Math.min(1,t*1.4)).x)}" y2="${f2(lerp(a,b,Math.min(1,t*1.4)).y)}" stroke="#fffefa" stroke-width="1.6" stroke-linecap="round"/>`); });
        press = false; drawn.push(`<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="#fffefa" stroke-width="1.6" stroke-linecap="round"/>`); redraw(); }
      if(s.cur){ await moveCur(s.cur, s.dur||450); }
      if(s.wait) await wait(s.wait);
    }
  }
  function playDemo(steps, done){
    if(!steps || !steps.length) return;
    stopDemo();
    demoOn = true; demoTok++; closePop(false); paintGeo(); paintCmp(); prev('');
    panAnim++; S.z=1; S.vx=0; S.vy=0; applyView();
    runDemo(steps, demoTok).then(()=>{ if(done) done(); }).catch(()=>{});
  }
  function stopDemo(){ demoOn = false; demoTok++; Ld.innerHTML=''; Lggeo.style.display='none'; Lgc.innerHTML=''; cap.innerHTML=''; paintGeo(); paintCmp(); }

  /* ---------- API voor controles ---------- */
  const B = {
    W, H, given,
    userObjs, strokesAll, arcsAll,
    pts: ()=>ptsAll(),
    pt: name => { const L = ptsAll().filter(p=>p.name===name); return L.find(p=>!p.g) || L[0] || null; },
    gpt: name => given.find(o=>o.t==='pt' && o.name===name) || null,
    userPts: ()=>S.u.filter(o=>o.t==='pt'),
    segs: ()=>mergeStrokes(S.u.filter(o=>o.t==='seg').map(o=>({a:P(o.x1,o.y1), b:P(o.x2,o.y2)}))),
    rawSegs: ()=>S.u.filter(o=>o.t==='seg').map(o=>({a:P(o.x1,o.y1), b:P(o.x2,o.y2)})),
    arcs: ()=>S.u.filter(o=>o.t==='arc'),
    ams: ()=>S.u.filter(o=>o.t==='am'),
    ticks: ()=>S.u.filter(o=>o.t==='tk'),
    labels: ()=>S.u.filter(o=>o.t==='lb'),
    geo: ()=>({...S.geo}), cmp: ()=>({...S.cmp}),
    playDemo, stopDemo, demoActive: ()=>demoOn,
    lock: ()=>{ locked = true; closePop(false); [...tb.querySelectorAll('button')].forEach(b=>b.disabled=true); wrap.style.opacity='.96'; },
    setStatus,
    redrawGiven: ()=>{ snapCache=null; paintGiven(); },
    el: wrap,
    _inject: objs => { S.u = objs.map(o=>({...o})); changed(); }
  };
  wrap._B = B;

  paintGiven(); paintUser(); applyView(); paintTools();
  setStatus(cfg.status || TOOL_HELP[S.tool] || '');
  return B;
}

/* ============================================================
   CONTROLES OP TEKENINGEN
   ============================================================ */
const mmTxt = mm => fmtN(mm/10, 1) + ' cm';
const cleanLbl = s => String(s).replace(/\s+/g,'').replace(/[’'`]/g,'′').replace(/º/g,'°');
const CK = {
  /* alle getekende (samengevoegde) lijnen die door A en Bp gaan, met hoe ver ze voorbij A en B lopen */
  through(B, A, Bp, tol=0.8){
    const AB = dist(A,Bp); if(AB<1e-6) return [];
    const u = {x:(Bp.x-A.x)/AB, y:(Bp.y-A.y)/AB};
    return B.segs().filter(s=>lineDist(A,s.a,s.b)<=tol && lineDist(Bp,s.a,s.b)<=tol).map(s=>{
      const e1 = (s.a.x-A.x)*u.x+(s.a.y-A.y)*u.y, e2 = (s.b.x-A.x)*u.x+(s.b.y-A.y)*u.y;
      const lo = Math.min(e1,e2), hi = Math.max(e1,e2);
      return {s, beforeA:-lo, afterB:hi-AB, covers: lo<=tol+.4 && hi>=AB-tol-.4};
    }).filter(x=>x.covers);
  },
  kind(x){ /* x uit through() */
    const near = v => Math.abs(v) <= 1.6, far = v => v >= 4;
    if(near(x.beforeA) && near(x.afterB)) return 'seg';
    if(near(x.beforeA) && far(x.afterB)) return 'rayA';
    if(far(x.beforeA) && near(x.afterB)) return 'rayB';
    if(far(x.beforeA) && far(x.afterB)) return 'line';
    return 'other';
  },
  kinds(B, A, Bp){ return CK.through(B,A,Bp).map(CK.kind); },
  hasSeg(B, A, Bp){ return CK.kinds(B,A,Bp).includes('seg'); },
  /* stralen die vertrekken in V (een rechte door V geeft twee richtingen) */
  rays(B, V, tol=0.9, minLen=6){
    const out = [];
    B.segs().forEach(s=>{ if(segDist(V,s.a,s.b) > tol) return; [s.a,s.b].forEach(e=>{ const L = dist(V,e); if(L>=minLen) out.push({dir:dirAng(V,e), len:L, end:e, s}); }); });
    return out;
  },
  /* passerbogen rond C met straal r */
  arcsAt(B, C, r, tolC=1, tolR=1.05){ return B.arcs().filter(a=>dist(P(a.cx,a.cy),C)<=tolC && (r==null || Math.abs(a.r-r)<=tolR)); },
  /* boogje in V dat de hoek met middenrichting midDir en grootte sweep aanduidt */
  amAt(B, V, midDir, sweep, tol=3){
    return B.ams().find(m=>dist(P(m.vx,m.vy),V)<=1.1 && inArc(m, midDir) && Math.abs((m.a1-m.a0)-sweep)<=tol) || null;
  },
  labelsNear(B, p, r){ return B.labels().filter(l=>dist(l,p)<=r).map(l=>({...l, c:cleanLbl(l.s)})); },
  hasLabel(B, p, r, test){ return CK.labelsNear(B,p,r).some(l=> typeof test==='function' ? test(l.c) : l.c===cleanLbl(test)); },
  /* merktekens op lijnstuk [AB] */
  ticksOn(B, A, Bp){ return B.ticks().filter(t=>lineDist(t,A,Bp)<=1.2 && projT(t,A,Bp)>0.03 && projT(t,A,Bp)<0.97).map(t=>t.n); },
  userPt(B, name){ return B.userPts().find(p=>p.name===name) || null; },
  /* naam van een punt controleren met nuttige feedback */
  needPt(B, name, msgs){
    const p = B.pt(name);
    if(p) return {p};
    const lower = B.userPts().find(q=>q.name && q.name.toLowerCase()===name.toLowerCase());
    if(lower) return {err:`Een punt noteer je met een hoofdletter: ${name}, niet ${lower.name}.`};
    const noName = B.userPts().filter(q=>!q.name).length;
    return {err: noName ? `Je zette een punt, maar gaf het nog geen naam. Kies <b>Benoem</b> en tik op het punt om het ${name} te noemen.` : (msgs||`Zet het punt ${name} en geef het die naam met <b>Benoem</b>.`)};
  },
  geoOn(B){ return B.geo().on; }
};
/* lengte van getekend lijnstuk vanuit A naar een punt met naam (of eindpunt) */
function lenCheck(B, A, endName, target, unitTxt){
  const r = CK.needPt(B, endName); if(r.err) return {ok:false, msg:r.err};
  const E = r.p; const L = dist(A, E);
  if(!CK.hasSeg(B, A, E)) return {ok:false, msg:`Punt ${endName} staat er, maar teken ook het lijnstuk [${A.name}${endName}] langs je geodriehoek.`};
  if(Math.abs(L-target) > 1.05) return {ok:false, msg:`Jouw lijnstuk [${A.name}${endName}] is ${mmTxt(L)} lang. Het moet ${unitTxt||mmTxt(target)} zijn${unitTxt?` (= ${mmTxt(target)})`:''}. Leg het nulpunt van je geodriehoek op ${A.name}.`};
  return {ok:true, L};
}

/* ============================================================
   GEANIMEERDE WERKWIJZEN (bouwstenen)
   ============================================================ */
const DM = {
  /* geodriehoek met nulpunt op A, tekenzijde richting dir; kant: +1 = lichaam links van de richting */
  geoAt(A, dir, say, dur){ return {say, geo:{x:A.x, y:A.y, rot:norm360(dir)}, dur}; },
  measure(A, Bp, nameA, nameB, valTxt){
    return [
      {say:`Leg het <b>nulpunt</b> van je geodriehoek op ${nameA} en de tekenzijde langs het lijnstuk.`, geo:{x:A.x, y:A.y, rot:dirAng(A,Bp)}},
      {say:`Lees af bij ${nameB}: <b>${valTxt}</b>.`, hl:`<circle cx="${f2(Bp.x)}" cy="${f2(Bp.y)}" r="2.2" fill="none" stroke="${DEMO}" stroke-width=".4"/>`, wait:1600}
    ];
  },
  drawSeg(A, dir, L, nameA, nameB, valTxt){
    const E = polar(A, L, dir);
    return [
      {say:`Leg het nulpunt van je geodriehoek op ${nameA}.`, geo:{x:A.x, y:A.y, rot:dir}},
      {say:`Trek langs de tekenzijde een lijn van 0 tot ${valTxt}.`, line:[A,E]},
      {say:`Zet een punt bij ${valTxt} en noem het ${nameB}.`, pt:E, name:nameB},
      {wait:900}
    ];
  },
  /* passer: opening |AB| nemen, verplaatsen naar C en een boogje rond richting dir */
  copyLen(A, Bp, C, dir, nameA, nameB, nameC, spread=14){
    const r = dist(A,Bp);
    return [
      {say:`Zet de <b>passerpunt</b> in ${nameA} en het <b>potloodbeen</b> in ${nameB}. Zo zit |${nameA}${nameB}| in je passer.`, cmp:{c:A, p:Bp}},
      {say:`Behoud de opening. Zet de passerpunt in ${nameC}.`, cmp:{c:C, p:polar(C,r,dir-spread)}},
      {say:`Draai aan de <b style="color:#7c5cd6">paarse knop</b>: teken een boogje.`, swing:[dir-spread, dir+spread]},
    ];
  }
};

/* ============================================================
   DYNAMISCHE FIGUREN: punten verslepen, alles rekent live mee
   cfg: {w,h, pts:{K:{x,y, drag:true, c:(p,P)=>p}}, draw:(P)=>svg, info:(P)=>html, ctl:[elements] }
   ============================================================ */
function dynFig(parent, cfg){
  const box = el('div','dyn');
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', `0 0 ${cfg.w} ${cfg.h}`); svg.setAttribute('role','img'); svg.setAttribute('aria-label', cfg.alt||'dynamische figuur');
  if(cfg.maxw) svg.style.maxWidth = cfg.maxw+'px';
  svg.style.margin = '0 auto';
  box.append(svg);
  const info = el('div','dyn-info'); if(cfg.info) box.append(info);
  if(cfg.ctl){ const c = el('div','dyn-ctl'); cfg.ctl.forEach(x=>c.append(x)); box.append(c); }
  parent.append(box);
  const Pt = {}; Object.entries(cfg.pts||{}).forEach(([k,v])=>Pt[k]={...v});
  function redraw(){
    let s = `<rect width="${cfg.w}" height="${cfg.h}" fill="#fffefa"/>` + cfg.draw(Pt);
    Object.entries(Pt).forEach(([k,p])=>{ if(p.drag) s += `<circle class="handle" data-k="${k}" cx="${f2(p.x)}" cy="${f2(p.y)}" r="${cfg.hr||3}" fill="rgba(245,164,15,.22)" stroke="#f5a40f" stroke-width=".45"/>`; });
    svg.innerHTML = s;
    if(cfg.info) info.innerHTML = cfg.info(Pt);
    if(cfg.onChange) cfg.onChange(Pt);
  }
  let dk = null;
  const toW = e => { const pt = svg.createSVGPoint(); pt.x=e.clientX; pt.y=e.clientY; const r = pt.matrixTransform(svg.getScreenCTM().inverse()); return {x:r.x, y:r.y}; };
  svg.addEventListener('pointerdown', e=>{
    const t = e.target.closest('.handle'); let k = t ? t.dataset.k : null;
    if(!k){ const p = toW(e); let bd = 6; Object.entries(Pt).forEach(([kk,q])=>{ if(q.drag && dist(p,q)<bd){ bd=dist(p,q); k=kk; } }); }
    if(!k) return; dk = k; e.preventDefault(); try{ svg.setPointerCapture(e.pointerId); }catch(_){}
  });
  svg.addEventListener('pointermove', e=>{ if(!dk) return; let p = toW(e); p.x = clamp(p.x, 2, cfg.w-2); p.y = clamp(p.y, 2, cfg.h-2); const c = Pt[dk].c; const np = c ? c(p, Pt) : p; Pt[dk].x = np.x; Pt[dk].y = np.y; redraw(); });
  const up = ()=>{ dk = null; };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  redraw();
  return {P:Pt, redraw, box, svg, info};
}
/* kleine hulp voor knoppen in dyn-ctl */
function ctlBtn(label, fn, ghost=true){ const b = el('button', 'btn'+(ghost?' ghost':''), label); b.type='button'; b.addEventListener('click', fn); return b; }
/* animatie-hulp voor dynamische figuren */
function tween(ms, fn, done){ const t0 = performance.now(); const tick = now=>{ const t = Math.min(1,(now-t0)/ms); fn(t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2); if(t<1) requestAnimationFrame(tick); else if(done) done(); }; requestAnimationFrame(tick); }

/* ============================================================
   INHOUD DEEL 1: tekengerei, lijnstukken meten, tekenen en construeren
   ============================================================ */
const SEC = {};
let dir0 = 0;
const VERBS = `<div class="howto">
  <div><span><b>Schetsen</b> = snel tekenen met je geodriehoek. Afstanden zijn niet zo belangrijk.</span></div>
  <div><span><b>Tekenen</b> = tekenen met je geodriehoek. Je mag meten.</span></div>
  <div><span><b>Construeren</b> = tekenen met geodriehoek en passer, <b>zonder te meten</b>. Je geodriehoek heeft dan geen getallen.</span></div></div>`;
/* naam van een eindpunt net voorbij het lijnstuk zetten */
function ptEnd(A, other, name, d=3.8){ const dr = dirAng(other, A); const o = polar(P(0,0), d, dr); return G.pt(A, name, {lx:o.x, ly:o.y}); }
function ptOff(A, ang, name, d=3.8){ const o = polar(P(0,0), d, ang); return G.pt(A, name, {lx:o.x, ly:o.y}); }
function segAround(c, L, dir){ return [polar(c, L/2, dir+180), polar(c, L/2, dir)]; }
const cmTxt = mm => fmtN(mm/10) + ' cm';
/* genereer tot alle punten binnen het blad liggen */
function pickIn(R, gen, W=200, H=115, m=9){ let r; for(let i=0;i<300;i++){ r = gen(); const pts = (Array.isArray(r) ? r : Object.values(r)).filter(p=>p && typeof p==="object" && "x" in p); if(pts.every(p=>p.x>=m && p.x<=W-m && p.y>=m && p.y<=H-m)) return r; } return r; }

/* ---------------- 1. TEKENGEREI ---------------- */
const HOWTO = `<div class="howto">
  <div>${tIcon('geo')}<span><b>Geodriehoek</b><br>Neem hem vast en sleep hem (of gebruik het blauwe handvat ✥). Het nulpunt en de tekenzijde klikken licht vast op punten. Draai aan de <b style="color:#d4452b">rode knop</b>: ligt er een punt op de tekenzijde, dan draait hij rond dat punt. Zo verbind je makkelijk twee punten. Fijn draaien: ⟲ ⟳ of <span class="kbd">Q</span> <span class="kbd">E</span>. Hoeken lees je af op de halve cirkel of langs de schuine zijden.</span></div>
  <div>${tIcon('pencil')}<span><b>Potlood</b><br>Tik om een punt te zetten. Sleep <b>langs de rand</b> van je geodriehoek om een rechte lijn te trekken. De rand licht op als je er dichtbij bent.</span></div>
  <div>${tIcon('compass')}<span><b>Passer</b><br><b style="color:var(--accent-dark)">✥ Blauw</b> (op de naald): de passer verplaatsen, de opening blijft. <b style="color:#c97a00">↔ Oranje</b> (op het potloodbeen): de opening kiezen. <b style="color:#d4452b">⟳ Kleine rode knop</b>: de passer draaien zonder te tekenen. <b style="color:#7c5cd6">✎ Paarse knop</b> bovenaan: draaien en een boog tekenen.</span></div>
  <div>${tIcon('eraser')}<span><b>Gom</b><br>Wrijf over een lijn, punt of boog om die uit te gommen. Fout gegomd? Klik op ↶.</span></div>
  <div>${tIcon('label')}<span><b>Benoemen</b><br>Na een punt, een lijn of een boogje verschijnt vanzelf een vakje: typ de naam en druk op Enter (leeg laten = geen naam). Iets later aanpassen? Kies <b>Benoem</b> en tik erop.</span></div>
  <div>${tIcon('arc')}<span><b>Boogje en merkteken</b><br>Tik in een hoek voor een boogje (nog eens tikken: ∟). Met <b>Merkteken</b> tik je op een lijnstuk of boogje.</span></div>
  <div>${tIcon('zin')}<span><b>Het blad</b><br>Het blad schuift vanzelf mee zodat je geodriehoek en passer in beeld blijven. Zelf verschuiven: sleep het blad. In- en uitzoomen met + en − (of <span class="kbd">Ctrl</span> + scrollen). ${tIcon('home')} toont weer het hele blad, met je geodriehoek en passer volledig in beeld.</span></div>
</div>`;

const HK = t => ({t, kop:true}), HU = t => ({t, uitleg:true});
/* figuren naast elkaar in een hint: [[svg, onderschrift], ...] */
const HF = (...figs) => HU(`<div class="hb-figs">${figs.map(([f,c])=>`<figure>${f}${c?`<figcaption>${c}</figcaption>`:''}</figure>`).join('')}</div>`);
const HZACHT = 'rgba(252,175,23,.22)', HTQ = 'rgba(59,193,197,.22)';

function measCheck(vals, i0, Lmm, name){
  const c = parseNum(vals[i0]), m = parseNum(vals[i0+1]); const f = [null,null];
  let msg = '';
  if(isNaN(c) || isNaN(m)) return {ok:false, f:[isNaN(c)?false:null, isNaN(m)?false:null], msg:`|${name}|: typ enkel een getal.`};
  const okC = Math.abs(c*10 - Lmm) <= 1.05, okM = Math.abs(m - Lmm) <= 1.05;
  f[0]=okC; f[1]=okM;
  if(!okC){ if(Math.abs(c - Lmm) <= 1.05) msg = `|${name}|: in het eerste vakje noteer je cm, niet mm.`; else if(Math.abs(c*10-Lmm)<=6) msg = `|${name}|: je zit er net naast. Leg het nulpunt precies op het eerste punt en zoom in.`; else msg = `|${name}| is niet juist gemeten.`; }
  else if(!okM){ msg = Math.abs(m*10 - Lmm) <= 1.05 ? `|${name}|: 1 cm = 10 mm, dus vermenigvuldig met 10.` : `|${name}|: herleid je cm naar mm (1 cm = 10 mm).`; }
  else if(Math.abs(m - c*10) > .01){ f[1]=false; return {ok:false, f, msg:`|${name}|: je cm en mm komen niet overeen.`}; }
  return {ok: okC && okM, f, msg};
}

/* ---- 05_basis.js ---- */

/* ============================================================
   MODULE 6 · ONDERLINGE LIGGING VAN RECHTEN
   Bouwstenen: symbolen, figuren met rechten, controles op getekende rechten,
   papieren opdrachten, rekenvak, definities
   ============================================================ */
(function(){ const st = document.createElement('style'); st.textContent = `
  .papier-melding{ display:flex; gap:.6rem; align-items:flex-start; margin:0 0 .7rem; padding:.55rem .8rem; border:2px solid var(--orange); border-radius:12px; background:var(--or-soft); line-height:1.45; }
  .papier-melding .pm-ic{ font-size:1.25rem; line-height:1; }
  .sym-in{ display:inline-block; min-width:2.2rem; text-align:center; border-bottom:2px solid var(--accent); margin:0 .3rem; font-weight:700; }
  .opt.sym{ min-width:3rem; font-size:1.15rem; font-weight:700; }
  .rel-grid{ display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); gap:.2rem 1.2rem; }
  .rel-grid .q{ margin:.15rem 0; padding:.35rem .2rem; display:flex; flex-wrap:wrap; align-items:center; gap:.25rem .6rem; }
  .rel-grid .q > .q-text{ margin:0; } .rel-grid .q > .choices{ display:flex; flex-wrap:nowrap; gap:.25rem; margin:0; }
  .rel-grid .q > .fb{ flex-basis:100%; } .rel-grid .opt.sym{ min-width:2.1rem; padding:.15rem .35rem; }
  @media (max-width:760px){ .rel-grid{ grid-template-columns:minmax(0,1fr); } }
  .pap{ border:2px dashed var(--orange); border-radius:14px; padding:.8rem 1rem; background:#fffdf6; }
  .pap ol{ margin:.3rem 0 .6rem 1.2rem; padding:0; } .pap li{ margin:.15rem 0; }
  .pap .pap-bar{ display:flex; flex-wrap:wrap; gap:.5rem; margin:.4rem 0 .6rem; }
  .pap .pap-fig{ max-width:420px; }
  .pap .pap-meet{ display:grid; grid-template-columns:repeat(auto-fit, minmax(14rem, 1fr)); gap:.4rem 1rem; margin:.4rem 0; }
  .pap .pap-meet label{ display:flex; align-items:center; gap:.4rem; }
  .pap .zelf{ margin-top:.6rem; padding:.5rem .7rem; border-left:4px solid var(--accent); background:var(--card); border-radius:8px; }
  .pap .zelf label{ display:flex; gap:.5rem; align-items:flex-start; padding:.15rem 0; cursor:pointer; }
  .pap .zelf input{ width:18px; height:18px; margin-top:.15rem; accent-color:var(--accent-dark); }
  .rv{ display:grid; grid-template-columns:minmax(0,1fr) auto; gap:.8rem; align-items:start; margin:.3rem 0; }
  @media (max-width:640px){ .rv{ grid-template-columns:minmax(0,1fr); } }
  .rv-lijnen{ display:grid; gap:.3rem; }
  .rv-r{ display:flex; align-items:center; gap:.35rem; }
  .rv-r .eq{ font-weight:700; width:1rem; text-align:center; }
  .rv-r input{ font:inherit; font-size:1.05rem; padding:.3rem .5rem; border:1.5px solid var(--border); border-radius:.45rem; min-width:0; width:min(100%, 17rem); background:var(--card); color:var(--ink); }
  .rv-r input:focus{ outline:none; border-color:var(--orange); box-shadow:0 0 0 2px var(--or-soft); }
  .rv-r .rv-x{ color:var(--bad); font-weight:800; border:none; background:none; cursor:pointer; padding:0 .2rem; }
  .rv-r .unit{ color:var(--muted); }
  .rv-k{ position:sticky; top:8px; display:grid; grid-template-columns:repeat(3, 2.4rem); gap:.3rem; padding:.45rem; border:1.5px solid var(--border); border-radius:.6rem; background:var(--accent-soft); }
  .rv-k button{ height:2.3rem; border:1.5px solid var(--border); border-radius:.45rem; background:var(--card); font:inherit; font-weight:700; cursor:pointer; color:var(--ink); }
  .rv-k button:hover, .rv-k button:focus-visible{ border-color:var(--orange); background:var(--or-soft); }
  .rv-k button:disabled{ opacity:.4; cursor:default; }
  .rv-uitleg{ font-size:.9rem; color:var(--muted); margin-top:.2rem; }
  .rv-cheat{ font-size:.9rem; } .rv-cheat td{ padding:.1rem .5rem; }
  .def-ta{ width:100%; min-height:4.5rem; font:inherit; padding:.5rem; border:1.5px solid var(--border); border-radius:.5rem; background:var(--card); color:var(--ink); box-sizing:border-box; }
  .wf{ display:grid; grid-template-columns:repeat(auto-fit, minmax(15rem, 1fr)); gap:.6rem 1rem; }
  .wf .q{ border:1.5px solid var(--border); border-radius:12px; padding:.5rem .7rem; margin:0; }
  .rich-fig svg{ max-width:100%; height:auto; }
`; document.head.append(st); })();

/* ---------- symbolen ---------- */
const EV = '⫽', SN = '∦', LR = '⊥', SV = '=';
const REL_OPTS = [['ev', EV], ['sn', SN], ['lr', LR], ['sv', SV]];
const REL_SYM = {ev:EV, sn:SN, lr:LR, sv:SV, kr:'kruist'};
const REL_WOORD = {ev:'evenwijdig', sn:'snijdend', lr:'loodrecht', sv:'samenvallend', kr:'kruisend', se:'strikt evenwijdig'};
const REL_UITLEG = {
  ev:'Ze liggen in hetzelfde vlak en snijden elkaar niet: ze zijn (strikt) evenwijdig.',
  sn:'Ze hebben precies één punt gemeenschappelijk, maar maken geen rechte hoek: ze snijden elkaar.',
  lr:'Ze snijden elkaar onder een hoek van 90°: ze staan loodrecht op elkaar. ⊥ zegt meer dan ∦, dus dat is het best passende symbool.',
  sv:'Het is twee keer dezelfde rechte: ze vallen samen. = zegt meer dan ⫽, dus dat is het best passende symbool.',
  kr:'Ze liggen niet in hetzelfde vlak en hebben geen punt gemeenschappelijk: ze kruisen elkaar.'
};
/* rechten met 2 punten: AB (zonder haken) ; lijnstuk: [AB] */
const rN = s => `<i>${s}</i>`;              /* naam van een rechte (kleine letter) in de tekst */

/* ---------- rechten in een figuur ---------- */
/* rechte door p met richting d (graden), geknipt op het blad */
function lineObj(p, d, o={}){ const [a,b] = clipLine(p, polar(p, 10, d), o.W||200, o.H||115, o.pad!=null?o.pad:3); return G.line(a, b, Object.assign({nt:o.nt!=null?o.nt:.93, no:o.no!=null?o.no:3.4}, o)); }
/* betekenis van twee richtingen */
function relOf(d1, d2, samen){ if(samen) return 'sv'; const a = ldiff(d1, d2); if(a < .5) return 'ev'; if(Math.abs(a-90) < .5) return 'lr'; return 'sn'; }

/* ---------- vraag "a … b": kies het best passende symbool ---------- */
function relQ(parent, st, save, id, o){
  const opts = o.opts || REL_OPTS;
  qChoice(parent, st, save, id, { nr:o.nr, sym:true, html:`${o.left} <span class="sym-in">…</span> ${o.right}`, opts, ans:o.ans,
    why: o.why || REL_UITLEG[o.ans], whyBad: o.whyBad || ('Kijk opnieuw. ' + (o.hintBad || 'Snijden ze? Onder 90°? Of vallen ze samen?')) });
}

/* ---------- controles op getekende rechten ---------- */
const CR = {
  /* alle getekende lijnen (samengevoegd) die door Q gaan */
  door(B, Q, tol=1){ return B.segs().filter(s=>segDist(Q, s.a, s.b) <= tol && dist(s.a,s.b) >= 12); },
  /* zoek een getekende rechte door Q met richting d (tolerantie in graden) */
  rechte(B, Q, d, tolA=1, minLen=30){
    const L = CR.door(B, Q);
    const goed = L.filter(s=>ldiff(dirAng(s.a,s.b), d) <= tolA + 1e-6);
    if(goed.length){ const s = goed.sort((x,y)=>dist(y.a,y.b)-dist(x.a,x.b))[0]; return {s, kort: dist(s.a,s.b) < minLen}; }
    if(L.length){ const s = L.sort((x,y)=>ldiff(dirAng(x.a,x.b),d)-ldiff(dirAng(y.a,y.b),d))[0]; return {fout:true, s, afw: ldiff(dirAng(s.a,s.b), d)}; }
    /* bijna door het punt? */
    const bijna = B.segs().filter(s=>dist(s.a,s.b)>=12 && ldiff(dirAng(s.a,s.b), d) <= tolA+1e-6).map(s=>({s, d:lineDist(Q,s.a,s.b)})).sort((x,y)=>x.d-y.d)[0];
    if(bijna && bijna.d < 6) return {naast:true, s:bijna.s, d:bijna.d};
    return null;
  },
  /* naam (letter) bij een getekende lijn */
  naamBij(B, s, letter){ return B.labels().some(l=>cleanLbl(l.s)===letter && segDist(l, s.a, s.b) <= 7); },
  naamOpBlad(B, letter){ return B.labels().some(l=>cleanLbl(l.s)===letter); },
  recht(B, V, tol=1.6){ return B.ams().some(m=>m.style==='right' && dist(P(m.vx,m.vy), V) <= tol); },
  /* merktekens op [A M] en [M B]: even veel en minstens één */
  merkGelijk(B, A, M, Bp){ const t1 = CK.ticksOn(B, A, M), t2 = CK.ticksOn(B, M, Bp); return t1.length>0 && t2.length>0 && t1[0]===t2[0]; },
  /* boogjes met merkteken in twee hoeken met hoekpunt V */
  boogMerk(B, V, mid1, mid2, sweep){ const a = CK.amAt(B, V, mid1, sweep, 4), b = CK.amAt(B, V, mid2, sweep, 4); return !!(a && b && a.n && b.n && a.n===b.n); }
};
/* standaardboodschap bij een rechte die niet klopt */
function crMsg(r, wat, Qn){
  if(!r) return `Teken een rechte door ${Qn}. Leg je geodriehoek zo dat de tekenzijde door ${Qn} gaat en trek een lijn langs de tekenzijde.`;
  if(r.naast) return `Je rechte gaat niet door ${Qn}: ze ligt er ${fmtN(r.d/10,1)} cm naast. Laat de tekenzijde precies door ${Qn} gaan (zoom in).`;
  if(r.fout) return `Je rechte gaat door ${Qn}, maar is niet ${wat}: ze wijkt ${Math.round(r.afw)}° af. ${wat==='evenwijdig' ? 'Leg de tekenzijde eerst op de gegeven rechte en verschuif dan langs een evenwijdige hulplijn.' : 'Leg de nullijn (de lijn door het nulpunt) op de gegeven rechte.'}`;
  if(r.kort) return `Teken een langere rechte (minstens 3 cm): een rechte loopt aan beide kanten door.`;
  return '';
}
/* oordeel met niveau: basis = herinnering, vanaf oefenen = bijna juist */
function bijna(lvl, msg, okMsg){ return lvl<=1 ? {ok:true, msg:(okMsg?okMsg+' ':'') + '<br>💡 <b>Let op:</b> ' + msg} : {ok:false, info:true, msg:'◐ <b>Bijna juist.</b> ' + msg}; }

/* ---------- melding: oefen ook op papier ---------- */
const PAP_TXT = 'Op de toets teken je met de hand. Doe deze oefening ook op papier met je eigen geodriehoek en een scherp potlood.';
function papierMelding(card){
  if(!card || card.querySelector('.papier-melding')) return;
  const d = el('div','papier-melding', `<span class="pm-ic">✏️</span><div><b>Oefen ook op papier.</b> ${PAP_TXT}</div>`);
  const body = card.querySelector(':scope > div:last-child') || card; body.prepend(d);
}
{ const _q = qBlock; qBlock = function(parent, st, save, id, q){ if(q && q.board && !QZ && !q.geenPapier){ try{ papierMelding(parent.closest('.card')); }catch(e){} } return _q(parent, st, save, id, q); }; }

/* ---------- papieren opdracht: afdrukken op ware grootte, metingen intypen ---------- */
/* spec.make(R) -> { w, h, given:[objs], sleutel:[objs], stappen:[html], meet:[{lab, mm|deg, eenheid:'cm'|'mm'|'°'}], zelf:[tekst] } */
function svgBlad(w, h, objs, opt={}){
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}mm" height="${h}mm" style="font-family:Calibri,Carlito,Arial,sans-serif">${opt.rand===false?'':`<rect x=".2" y=".2" width="${w-.4}" height="${h-.4}" fill="none" stroke="#9bb" stroke-width=".2" stroke-dasharray="1.5 1.5"/>`}${objs.map(o=>objSVG(o, {color:o.color||'#000'})).join('')}</svg>`;
}
function drukAf(titel, stappen, svg, extra){
  const w = window.open('', '_blank');
  if(!w){ alert('Je browser blokkeert het afdrukvenster. Laat pop-ups toe voor deze site.'); return; }
  const ctrl = `<svg xmlns="http://www.w3.org/2000/svg" width="50mm" height="6mm" viewBox="0 0 50 6"><line x1="0" y1="3" x2="50" y2="3" stroke="#000" stroke-width=".3"/><line x1=".15" y1="0" x2=".15" y2="6" stroke="#000" stroke-width=".3"/><line x1="49.85" y1="0" x2="49.85" y2="6" stroke="#000" stroke-width=".3"/></svg>`;
  w.document.write(`<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>${titel}</title><style>
    @page{ size:A4; margin:14mm; } body{ font-family:Calibri,Carlito,Arial,sans-serif; font-size:12pt; color:#000; margin:0; }
    h1{ font-size:15pt; margin:0 0 2mm; } .kop{ display:flex; justify-content:space-between; border-bottom:.3mm solid #000; padding-bottom:2mm; margin-bottom:4mm; font-size:10.5pt; }
    ol{ margin:0 0 4mm 5mm; padding-left:4mm; } li{ margin:1mm 0; } .noot{ font-size:9.5pt; color:#333; margin-top:5mm; display:flex; align-items:center; gap:3mm; }
    .extra{ margin-top:4mm; } .lijn{ border-bottom:.3mm dotted #000; height:8mm; }
    @media screen{ body{ margin:10mm; } .knop{ position:fixed; top:4mm; right:4mm; font-size:12pt; padding:2mm 4mm; } }
    @media print{ .knop{ display:none; } }
  </style></head><body><button class="knop" onclick="print()">Afdrukken</button>
  <div class="kop"><span>Wiskunde · Module 6 · onderlinge ligging van rechten</span><span>Naam: ................................ Klas: ......</span></div>
  <h1>${titel}</h1><ol>${stappen.map(s=>`<li>${s}</li>`).join('')}</ol>${svg}${extra||''}
  <div class="noot">${ctrl}<span>Controle: dit lijnstuk moet precies 5 cm zijn. Is het dat niet? Druk dan af op <b>werkelijke grootte (100 %)</b>, niet "Aanpassen aan pagina".</span></div>
  </body></html>`);
  w.document.close(); setTimeout(()=>{ try{ w.focus(); w.print(); }catch(e){} }, 400);
}
function papierKaart(title, lvl, make, o={}){ return { title, lvl, keep:false, build:(b, st, save, key)=>{
  const R = makeR(st); const T = make(R);
  const box = el('div','pap'); b.append(box);
  box.append(el('div','', `<b>✏️ Opdracht op papier.</b> ${o.intro || 'Druk het blad af, teken met je eigen geodriehoek en meet. Typ daarna je metingen hier in: de computer controleert ze.'}`));
  box.append(el('ol','', T.stappen.map(s=>`<li>${s}</li>`).join('')));
  const bar = el('div','pap-bar'); box.append(bar);
  const bBlad = el('button','btn','🖨 Druk je blad af'); bBlad.type='button'; bar.append(bBlad);
  const bSl = el('button','btn ghost','🖨 Druk de sleutel af'); bSl.type='button'; bSl.hidden = !st.gecontroleerd; bar.append(bSl);
  const bZie = el('button','btn ghost','Toon het blad hier'); bZie.type='button'; bar.append(bZie);
  const fg = el('div','pap-fig rich-fig', fig(T.w, T.h, T.given, {fit:false, full:true, alt:'het blad dat je afdrukt'})); fg.hidden = !st.zie; box.append(fg);
  bZie.addEventListener('click', ()=>{ st.zie = fg.hidden; fg.hidden = !fg.hidden; bZie.textContent = fg.hidden ? 'Toon het blad hier' : 'Verberg het blad'; save(); });
  if(st.zie) bZie.textContent = 'Verberg het blad';
  bBlad.addEventListener('click', ()=>drukAf(title, T.stappen, svgBlad(T.w, T.h, T.given), T.extraBlad));
  bSl.addEventListener('click', ()=>drukAf(title + ' (sleutel)', ['Leg dit blad tegen het raam onder of op je eigen blad. Komen je lijnen en punten overeen (tot op 1 mm)?'].concat(T.sleutelUitleg||[]), svgBlad(T.w, T.h, T.given.concat(T.sleutel.map(x=>Object.assign({color:'#d4452b'}, x))))));
  /* metingen */
  if(T.meet && T.meet.length){
    const html = T.meet.map((m,i)=>`<label>${m.lab} = [[${i}]] ${m.eenheid}</label>`).join('');
    qBlock(box, st, save, 'pm', { html:`<div class="pap-meet">${html}</div>`, block:true, size:'xs', mode:'decimal', geenPapier:true,
      check:v=>{ const f = T.meet.map((m,i)=>{ const x = parseNum(v[i]); if(isNaN(x)) return false;
          const tol = m.eenheid==='°' ? 1.01 : m.eenheid==='mm' ? 1.01 : m.eenheid==='m' ? (m.tolM||0.11) : 0.101;
          return Math.abs(x - m.waarde) <= tol; });
        st.gecontroleerd = true; bSl.hidden = false; save();
        const ok = f.every(Boolean);
        return {ok, fields:f, msg: ok ? 'Mooi nauwkeurig getekend en gemeten! Druk de sleutel af om je tekening te vergelijken.' : 'Een of meer metingen kloppen niet (rood). Kijk je tekening na: ' + (T.tip || 'nulpunt op het eerste punt? loodlijn met de nullijn?') + ' Druk eventueel de sleutel af om te vergelijken.'}; },
      sol: T.meet.map(m=>`${m.lab} = ${fmtN(m.waarde, m.eenheid==='cm'?1:m.eenheid==='m'?2:0)} ${m.eenheid}`).join(' · ') , toets:{v:T.meet.map(m=>fmtN(m.waarde, m.eenheid==='cm'?1:m.eenheid==='m'?2:0).replace('−','-'))} });
  }
  /* zelfcontrole */
  const zelf = T.zelf || ZELF_STD;
  const zb = el('div','zelf', '<b>Zelfcontrole.</b> Vink aan wat je deed:'); box.append(zb);
  st.z = st.z || [];
  zelf.forEach((t,i)=>{ const l = el('label'); const c = el('input'); c.type='checkbox'; c.checked = !!st.z[i]; c.addEventListener('change', ()=>{ st.z[i] = c.checked; save(); }); l.append(c, el('span','', t)); zb.append(l); });
}}; }
const ZELF_STD = ['Ik tekende met een scherp potlood, dunne lijnen.', 'Bij een loodlijn legde ik de nullijn van mijn geodriehoek op de rechte.', 'Bij een evenwijdige schoof ik mijn geodriehoek langs een hulplijn.', 'Ik zette het teken ∟ en benoemde mijn punten en rechten.', 'Ik mat vanaf het nulpunt en las af tot op 1 mm.'];

/* ---------- rekenvak met tussenstappen (elke regel begint met =) ---------- */
function rvEval(s){
  let t = String(s).replace(/\s+/g,'').replace(/[−–]/g,'-').replace(/[·×x*]/g,'*').replace(/[:÷/]/g,'/').replace(/,/g,'.');
  if(!t || /[^0-9.+\-*/()]/.test(t)) return NaN;
  let i = 0;
  const num = ()=>{ const m = /^\d+(\.\d+)?|^\.\d+/.exec(t.slice(i)); if(!m) throw 0; i += m[0].length; return parseFloat(m[0]); };
  const fac = ()=>{ if(t[i]==='-'){ i++; return -fac(); } if(t[i]==='('){ i++; const v = som(); if(t[i]!==')') throw 0; i++; return v; } return num(); };
  const prod = ()=>{ let v = fac(); while(t[i]==='*'||t[i]==='/'){ const o = t[i++]; const w = fac(); v = o==='*' ? v*w : v/w; } return v; };
  const som = ()=>{ let v = prod(); while(t[i]==='+'||t[i]==='-'){ const o = t[i++]; const w = prod(); v = o==='+' ? v+w : v-w; } return v; };
  try{ const v = som(); return i===t.length && isFinite(v) ? v : NaN; }catch(e){ return NaN; }
}
const rvGetal = s => /^\s*[−-]?\d+([.,]\d+)?\s*$/.test(String(s));
/* vakQ: een vraag met een rekenvak. o: {nr, html, doel, eenheid, tol, sol, hint, pts} */
function vakQ(parent, st, save, id, o){
  const row = el('div','q'); const qid = QID(id); if(!QZ) CLvraag(qid);
  row.append(el('div','q-text block', (o.nr?`<span class="q-num">${o.nr}</span>`:'') + o.html));
  const s = st[id] || (st[id] = {r:['']});
  const wrap = el('div','rv'); const lijst = el('div','rv-lijnen'); const kn = el('div','rv-k'); wrap.append(lijst, kn); row.append(wrap);
  row.append(el('div','rv-uitleg', 'Schrijf je berekening. Elke tussenstap op een nieuwe regel: klik op <b>=</b> of druk op <kbd>Enter</kbd>. De laatste regel is je antwoord' + (o.eenheid ? ` (in ${o.eenheid})` : '') + '.'));
  const act = el('div','q-act'); const btn = el('button','btn','Controleer'); btn.type='button'; const solBtn = el('button','linkbtn','Toon oplossing'); solBtn.type='button'; solBtn.hidden = true; act.append(btn, solBtn);
  const fb = el('div','fb'); const sol = el('div','sol', o.sol||''); sol.hidden = true; row.append(act, fb, sol); parent.append(row);
  const hist = [JSON.stringify(s.r)]; let act0 = null; let locked = false; const marks = [];
  const quiz = QZ; if(quiz) btn.hidden = true;
  function draw(focusLast){
    lijst.innerHTML = ''; marks.length = 0;
    s.r.forEach((v,i)=>{ const r = el('div','rv-r'); r.append(el('span','eq','=')); const inp = el('input'); inp.type='text'; inp.value = v; inp.inputMode = 'decimal'; inp.autocomplete='off'; inp.spellcheck=false; inp.setAttribute('aria-label', 'regel '+(i+1)); inp.readOnly = locked;
      inp.addEventListener('focus', ()=>{ act0 = inp; });
      inp.addEventListener('input', ()=>{ const p = inp.selectionStart; const t = inp.value.replace(/\*/g,'·').replace(/\//g,':'); if(t!==inp.value){ inp.value = t; inp.setSelectionRange(p,p); } s.r[i] = inp.value; push(); });
      inp.addEventListener('keydown', e=>{ if(e.key==='Enter'){ e.preventDefault(); if(i===s.r.length-1 && inp.value.trim()) nieuw(); else { const n = lijst.querySelectorAll('input')[i+1]; if(n) n.focus(); } }
        if(e.key==='Backspace' && !inp.value && s.r.length>1 && i===s.r.length-1){ e.preventDefault(); s.r.pop(); push(); draw(true); } });
      r.append(inp); if(o.eenheid && i===s.r.length-1) r.append(el('span','unit', o.eenheid));
      const x = el('button','rv-x','✕'); x.type='button'; x.hidden = true; x.title='uitleg bij deze regel'; r.append(x); marks.push(x);
      lijst.append(r); });
    if(focusLast){ const L = lijst.querySelectorAll('input'); const l = L[L.length-1]; if(l){ l.focus({preventScroll:true}); act0 = l; } }
    bDel.disabled = s.r.length<2 || locked;
  }
  const push = ()=>{ const t = JSON.stringify(s.r); if(t!==hist[hist.length-1]) hist.push(t); bUndo.disabled = hist.length<2; save(); fb.textContent=''; fb.className='fb'; marks.forEach(m=>m.hidden=true); };
  const nieuw = ()=>{ if(locked) return; s.r.push(''); push(); draw(true); };
  const tik = ch => { if(locked) return; const inp = act0 || lijst.querySelector('input:last-of-type'); if(!inp) return; const a = inp.selectionStart ?? inp.value.length, z = inp.selectionEnd ?? a; inp.setRangeText(ch, a, z, 'end'); inp.dispatchEvent(new Event('input')); inp.focus(); };
  const K = (t, title, fn)=>{ const b = el('button','',t); b.type='button'; b.title = title; b.setAttribute('aria-label', title); b.addEventListener('pointerdown', e=>e.preventDefault()); b.addEventListener('click', fn); kn.append(b); return b; };
  K('·','maal (toets *)', ()=>tik(' · ')); K(':','gedeeld door (toets /)', ()=>tik(' : ')); K('( )','haakjes', ()=>tik('('));
  const bUndo = K('↶','ongedaan maken', ()=>{ if(hist.length<2||locked) return; hist.pop(); s.r = JSON.parse(hist[hist.length-1]); save(); draw(true); bUndo.disabled = hist.length<2; });
  const bDel = K('✕','laatste regel weg', ()=>{ if(s.r.length<2||locked) return; s.r.pop(); push(); draw(true); });
  K('=','volgende tussenstap (Enter)', nieuw);
  const bHelp = K('?','spiekbriefje', ()=>{ ch.hidden = !ch.hidden; });
  const ch = el('div','rv-cheat', '<table><tr><td>·</td><td>maal (toets *)</td></tr><tr><td>:</td><td>gedeeld door (toets /)</td></tr><tr><td>( )</td><td>haakjes</td></tr><tr><td>↶</td><td>ongedaan maken</td></tr><tr><td>✕</td><td>laatste regel weg</td></tr><tr><td>=</td><td>volgende tussenstap (Enter)</td></tr></table>'); ch.hidden = true; ch.style.gridColumn = '1 / -1'; kn.append(ch);
  bUndo.disabled = true; draw(false);
  function oordeel(){
    while(s.r.length>1 && !String(s.r[s.r.length-1]).trim()) s.r.pop();
    const L = s.r.map(x=>String(x).trim()); const vals = L.map(rvEval);
    if(!L[L.length-1]) return {leeg:true};
    const tol = o.tol!=null ? o.tol : 1e-6;
    const fout = []; vals.forEach((v,i)=>{ if(isNaN(v)) fout.push([i, 'Deze regel kan ik niet lezen. Gebruik enkel getallen, · : + − en haakjes.']); else if(i>0 && !isNaN(vals[i-1]) && Math.abs(v - vals[i-1]) > Math.max(tol, 1e-6)) fout.push([i, 'Deze regel is niet gelijk aan de regel erboven. Reken die stap opnieuw.']); });
    const laatste = vals[vals.length-1];
    if(fout.length) return {ok:false, fout};
    if(Math.abs(laatste - o.doel) <= tol){ if(rvGetal(L[L.length-1])) return {ok:true}; return {ok:false, info:true, msg:'◐ <b>Bijna juist:</b> je berekening klopt. Reken nog verder uit tot je één getal hebt.'}; }
    if(vals.some(v=>Math.abs(v - o.doel) <= tol)) return {ok:false, msg:'Je had het juiste getal al, maar je laatste regel is iets anders.'};
    return {ok:false, msg: o.mis ? o.mis(laatste) : 'Je uitkomst klopt niet. Kijk na welke bewerking je nodig hebt.'};
  }
  function toon(r, stil){
    marks.forEach(m=>m.hidden=true);
    if(r.leeg){ fb.className='fb info'; fb.textContent='Schrijf eerst je berekening.'; return; }
    (r.fout||[]).forEach(([i,m])=>{ const x = marks[i]; if(!x) return; x.hidden = false; x.onclick = ()=>{ fb.className='fb bad'; fb.innerHTML = '❌ Regel ' + (i+1) + ': ' + m; }; });
    fb.className = 'fb ' + (r.ok ? 'ok' : r.info ? 'info' : 'bad');
    fb.innerHTML = r.ok ? '✅ Juist! ' + (o.why||'') : r.info ? r.msg : '❌ Nog niet juist. ' + (r.fout ? 'Klik op het rode kruisje bij de regel die niet klopt.' : (r.msg||''));
    if(!r.ok && o.sol) solBtn.hidden = false;
    if(!stil){ s.checked = true; save(); CLres(qid, !!r.ok, !!r.info); }
  }
  btn.addEventListener('click', ()=>{ const r = oordeel(); draw(false); toon(r); });
  solBtn.addEventListener('click', ()=>{ sol.hidden = !sol.hidden; solBtn.textContent = sol.hidden ? 'Toon oplossing' : 'Verberg oplossing'; });
  if(quiz) quiz.push({ pts:o.pts||1, grade:()=>{ const r = oordeel(); return !!r.ok; }, reveal:ok=>{ const r = oordeel(); draw(false); if(!ok){ toon(r, true); if(o.sol) solBtn.hidden=false; } else { fb.className='fb ok'; fb.textContent='✅'; } }, lock:()=>{ locked = true; draw(false); [...kn.querySelectorAll('button')].forEach(b=>b.disabled=true); } });
  else if(s.checked){ toon(oordeel(), true); }
}

/* ---------- definitie zelf schrijven: controle op kernwoorden ---------- */
/* groepen: [[regex, 'wat ontbreekt'], ...], verboden: [[regex, 'wat fout is'], ...] */
function defQ(parent, st, save, id, o){
  const row = el('div','q'); const qid = QID(id); if(!QZ) CLvraag(qid);
  row.append(el('div','q-text block', (o.nr?`<span class="q-num">${o.nr}</span>`:'') + o.html));
  const ta = el('textarea','def-ta'); ta.setAttribute('aria-label','jouw definitie'); ta.placeholder = o.begin || ''; ta.value = st[id] || ''; row.append(ta);
  const act = el('div','q-act'); const btn = el('button','btn','Controleer'); btn.type='button'; const solBtn = el('button','linkbtn','Toon de definitie'); solBtn.type='button'; solBtn.hidden = true; act.append(btn, solBtn);
  const fb = el('div','fb'); const sol = el('div','sol', o.def); sol.hidden = true; row.append(act, fb, sol); parent.append(row);
  ta.addEventListener('input', ()=>{ st[id] = ta.value; save(); fb.textContent=''; fb.className='fb'; });
  const quiz = QZ; if(quiz) btn.hidden = true;
  const norm = t => ' ' + String(t).toLowerCase().replace(/[.,;:!?()]/g,' ').replace(/\s+/g,' ') + ' ';
  function oordeel(){ const t = norm(ta.value); if(t.trim().length < 3) return {leeg:true};
    const mist = o.groepen.filter(([re])=>!re.test(t)).map(x=>x[1]); const fout = (o.verboden||[]).filter(([re])=>re.test(t)).map(x=>x[1]);
    return {ok: !mist.length && !fout.length, mist, fout}; }
  function toon(r, stil){ if(r.leeg){ fb.className='fb info'; fb.textContent='Schrijf eerst je definitie.'; return; }
    fb.className = 'fb ' + (r.ok?'ok':'bad');
    fb.innerHTML = r.ok ? '✅ Juist! Alle kernwoorden staan erin.' : '❌ Nog niet volledig. ' + r.fout.map(x=>x+' ').join('') + (r.mist.length ? 'Je vergeet nog: ' + r.mist.join('; ') + '.' : '');
    if(!r.ok) solBtn.hidden = false; if(!stil){ CLres(qid, r.ok); } }
  btn.addEventListener('click', ()=>toon(oordeel()));
  solBtn.addEventListener('click', ()=>{ sol.hidden = !sol.hidden; solBtn.textContent = sol.hidden ? 'Toon de definitie' : 'Verberg de definitie'; });
  if(quiz) quiz.push({ pts:o.pts||2, grade:()=>!!oordeel().ok, reveal:ok=>{ if(!ok){ const r = oordeel(); toon(r.leeg?{ok:false,mist:['alles'],fout:[]}:r, true); sol.hidden=false; } }, lock:()=>{ ta.readOnly = true; } });
}
/* kernwoorden per definitie */
const KW = {
  vlak:[/(zelfde|eenzelfde|één|een) vlak/, 'dat ze in hetzelfde vlak liggen'],
  nietVlak:[/niet (in )?(hetzelfde|eenzelfde|één|een) vlak|niet in (hetzelfde|eenzelfde) vlak/, 'dat ze niet in hetzelfde vlak liggen'],
  eenPunt:[/(precies|juist|exact) (één|1|een) (gemeenschappelijk )?punt/, 'dat ze precies één punt gemeenschappelijk hebben'],
  geenPunt:[/geen (enkel )?(gemeenschappelijk )?punt|geen (enkele )?punten/, 'dat ze geen enkel punt gemeenschappelijk hebben'],
  allePunten:[/alle punten/, 'dat ze alle punten gemeenschappelijk hebben'],
  gemeen:[/gemeenschappelijk|gemeen|samen/, 'het woord gemeenschappelijk'],
  hoek90:[/90|rechte hoek/, 'dat ze een hoek van 90° vormen'],
  snijden:[/snijd|snijden|snijdend/, 'dat het snijdende rechten zijn'],
  midden:[/midden/, 'dat ze door het midden van het lijnstuk gaat'],
  loodrecht:[/loodrecht|90|rechte hoek/, 'dat ze loodrecht op het lijnstuk staat'],
  rechte:[/rechte/, 'dat het een rechte is']
};

/* ---- 07_gereedschap.js ---- */
/* ============================================================
   GEREEDSCHAP VOOR MODULE 6: testhaak, draaibare ruimtefiguur, schetsblad,
   controles en werkwijzen voor evenwijdige en loodlijnen
   ============================================================ */
(function(){ const st = document.createElement('style'); st.textContent = `
  .r3d{ max-width:380px; } .r3d-svg{ width:100%; height:auto; border:1px solid var(--border); border-radius:10px; user-select:none; }
  .r3d-bar{ display:flex; align-items:center; gap:.6rem; margin-top:.3rem; font-size:.88rem; color:var(--muted); }
  .r3d-bar .btn{ padding:.2rem .6rem; font-size:.85rem; }
  .schets{ max-width:560px; } .schets-svg{ width:100%; height:auto; border:1px solid var(--border); border-radius:10px; user-select:none; }
  .schets-tip{ font-size:.86rem; color:var(--muted); margin:.2rem 0; }
  .r3d-lijst{ display:flex; flex-wrap:wrap; gap:.3rem; min-height:2rem; align-items:center; }
  .r3d-lijst .chip0{ padding:.1rem .5rem; border:1.5px solid var(--orange); border-radius:.4rem; background:var(--or-soft); font-weight:700; }
`; document.head.append(st); })();
/* testhaak: elke vraag met q.toets (canonieke oplossing) komt in window.__M6TEST */
{ const _mb = makeBoard; makeBoard = function(){ const B = _mb.apply(this, arguments); window.__M6LASTB = B; return B; }; }
{ const _q = qBlock; qBlock = function(parent, st, save, id, q){ window.__M6LASTB = null; const r = _q(parent, st, save, id, q);
    if(window.__M6TEST && q) window.__M6TEST.push({id, q, B:q.board ? window.__M6LASTB : null, kaart:(parent.closest && parent.closest('.card')?.querySelector('h3')?.textContent) || ''}); return r; }; }

const amR = (V, d1, d2, o={}) => amBetween(V, d1, d2, Object.assign({style:'right', n:0, r:5}, o));
const amA = (V, d1, d2, n=1, o={}) => amBetween(V, d1, d2, Object.assign({style:'arc', n, r:8}, o));
/* lijn (als getekend lijnstuk) door Q met richting d, binnen het blad */
function segDoor(Q, d, W=200, H=115, pad=6){ const [a, b] = clipLine(Q, polar(Q, 10, d), W, H, pad); return {t:'seg', x1:a.x, y1:a.y, x2:b.x, y2:b.y}; }
const uPt = (p, name) => ({t:'pt', x:p.x, y:p.y, name});
const uLb = (p, s) => ({t:'lb', x:p.x, y:p.y, s});
const uTk = (p, d, n=1) => ({t:'tk', x:p.x, y:p.y, dir:d, n});
const voetOp = (Q, L) => projP(Q, L.p, polar(L.p, 10, L.d));

/* ---------- controle: loodlijn uit Q op de rechte L = {p, d}, met voetpunt en ∟ ---------- */
function chkLood(B, o){
  const {Q, Qn, L, Ln, lvl} = o; const F = voetOp(Q, L);
  const r = CR.rechte(B, Q, L.d + 90, o.tolA || 1);
  if(!r || r.fout || r.naast || r.kort) return {ok:false, msg:crMsg(r, 'loodrecht', Qn)};
  if(segDist(F, r.s.a, r.s.b) > 1.2) return {ok:false, msg:`Je loodlijn staat goed, maar ze moet tot op ${Ln} lopen (tot aan het voetpunt).`};
  const tips = [];
  if(o.voetN){ const v = B.userPts().find(p=>p.name===o.voetN && dist(p, F) <= 1.3); if(!v) tips.push(`zet het voetpunt ${o.voetN} op het snijpunt met ${Ln}`); }
  if(!CR.recht(B, F)) tips.push(`zet het teken ∟ in de rechte hoek bij het voetpunt (tik twee keer in de hoek met het hoekgereedschap)`);
  if(o.naam && !CR.naamBij(B, r.s, o.naam)) tips.push(`geef de loodlijn de naam ${o.naam}`);
  if(tips.length) return bijna(lvl, tips.join(' en ') + '.', 'De loodlijn staat goed.');
  return {ok:true, msg: o.okMsg || `Juist: de loodlijn uit ${Qn} op ${Ln}${o.voetN ? ', met voetpunt '+o.voetN : ''} en het teken ∟.`};
}
/* ---------- controle: evenwijdige door Q met richting d ---------- */
function chkEv(B, o){
  const r = CR.rechte(B, o.Q, o.d, o.tolA || 1);
  if(!r || r.fout || r.naast || r.kort) return {ok:false, msg:crMsg(r, 'evenwijdig', o.Qn)};
  if(o.naam && !CR.naamBij(B, r.s, o.naam)) return bijna(o.lvl, `geef de rechte de naam ${o.naam}.`, 'De evenwijdige staat goed.');
  return {ok:true, msg: o.okMsg || `Juist: de rechte door ${o.Qn} is evenwijdig met ${o.Ln}.`};
}
/* ---------- werkwijzen (demo's) ---------- */
const DW = {
  lood(Q, L, Qn, Ln, voetN){ const F = voetOp(Q, L); const rot = dirAng(F, Q); const a0 = norm360(rot - 90);
    return [
      {say:`Leg de <b>nullijn</b> van je geodriehoek (de lijn door 0, loodrecht op de tekenzijde) op ${Ln}.`, geo:{x:F.x + (Q.x-F.x)*.0, y:F.y, rot}},
      {say:`Schuif je geodriehoek langs ${Ln} tot de tekenzijde door ${Qn} gaat. Trek een lijn langs de tekenzijde.`, line:[polar(F, -10, rot), polar(Q, 14, rot)]},
      {geoOff:true, say: voetN ? `Het snijpunt met ${Ln} is het <b>voetpunt</b> ${voetN}.` : 'Het snijpunt is het voetpunt.', pt:F, name:voetN||'', lx:polar(P(0,0), 3.6, rot+135).x, ly:polar(P(0,0), 3.6, rot+135).y},
      {say:'Zet het teken ∟ in de rechte hoek.', am:{vx:F.x, vy:F.y, a0, a1:a0+90, r:5, style:'right'}, wait:1200}
    ]; },
  ev(Q, L, Qn, Ln){ const F = voetOp(Q, L); const d = L.d; const s0 = polar(F, -20, d);
    return [
      {say:`Leg de <b>tekenzijde</b> van je geodriehoek op ${Ln}.`, geo:{x:s0.x, y:s0.y, rot:d}},
      {say:`Schuif je geodriehoek zo dat ${Ln} op een <b>hulplijn</b> blijft liggen, tot de tekenzijde door ${Qn} gaat.`, geo:{x:s0.x + (Q.x-F.x), y:s0.y + (Q.y-F.y), rot:d}, dur:1500},
      {say:'Trek een lijn langs de tekenzijde.', line:[polar(Q, -28, d), polar(Q, 30, d)]},
      {geoOff:true, wait:1000}
    ]; }
};

/* ============================================================
   DRAAIBARE RUIMTEFIGUUR (kubus, balk, huis)
   ============================================================ */
const R3 = {
  sub:(a,b)=>[a[0]-b[0], a[1]-b[1], a[2]-b[2]], dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross:(a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]], len:a=>Math.hypot(a[0],a[1],a[2])
};
/* vorm: hoekpunten (x breedte, y diepte, z hoogte), ribben, zijvlakken (tegenwijzerzin van buitenaf) */
function vorm3D(soort, dims){
  const [a, b, c] = dims || (soort==='kubus' ? [4,4,4] : soort==='huis' ? [5,4,3] : [6,3,3]);
  const V = [[0,0,0],[a,0,0],[a,b,0],[0,b,0],[0,0,c],[a,0,c],[a,b,c],[0,b,c]];
  let E = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
  let F = [[0,3,2,1],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]];
  if(soort==='huis'){ const h = c + 1.8; V.push([0, b/2, h], [a, b/2, h]);
    E = E.filter(e=>!(e[0]===5&&e[1]===6) && !(e[0]===7&&e[1]===4)).concat([[4,8],[7,8],[5,9],[6,9],[8,9]]);
    E = [[0,1],[1,2],[2,3],[3,0],[4,5],[6,7],[0,4],[1,5],[2,6],[3,7],[4,8],[7,8],[5,9],[6,9],[8,9]];
    F = [[0,3,2,1],[0,1,5,4],[1,2,6,9,5],[2,3,7,6],[3,0,4,8,7],[4,5,9,8],[7,8,9,6]]; }
  const cx = a/2, cy = b/2, cz = (soort==='huis' ? (c+1.8) : c)/2;
  return {V:V.map(p=>[p[0]-cx, p[1]-cy, p[2]-cz]), E, F};
}
function ruimteRel(V, p, q){ /* p, q = [i, j] indexen van hoekpunten */
  const A = V[p[0]], u = R3.sub(V[p[1]], A), Cq = V[q[0]], v = R3.sub(V[q[1]], Cq);
  const n = R3.cross(u, v);
  if(R3.len(n) < 1e-6 * R3.len(u) * R3.len(v)){ const w = R3.sub(Cq, A); return R3.len(R3.cross(w, u)) < 1e-6 ? 'sv' : 'ev'; }
  if(Math.abs(R3.dot(R3.sub(Cq, A), n)) > 1e-6) return 'kr';
  return Math.abs(R3.dot(u, v)) < 1e-6 ? 'lr' : 'sn';
}
/* cfg: {soort, namen:[..], dims, yaw, pitch, w, h, klik:(ribbe)=>{}, labels:true} */
function ruimteFig(parent, cfg){
  const M = vorm3D(cfg.soort, cfg.dims); const N = cfg.namen;
  const W = cfg.w || 150, H = cfg.h || 120;
  const box = el('div','r3d'); parent.append(box);
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class','fig r3d-svg'); svg.setAttribute('role','img');
  svg.setAttribute('aria-label', `${cfg.soort} met hoekpunten ${N.join(', ')}`);
  box.append(svg);
  const bar = el('div','r3d-bar'); box.append(bar);
  if(!cfg.vast){ bar.append(el('span','r3d-tip','↻ Sleep om te draaien'));
    const bR = el('button','btn ghost r3d-reset','Beginstand'); bR.type='button'; bar.append(bR); bR.addEventListener('click', ()=>{ yaw = cfg.yaw ?? -32; pitch = cfg.pitch ?? 22; draw(); }); }
  let yaw = cfg.yaw ?? -32, pitch = cfg.pitch ?? 22; let hl = []; let sel = new Set(); let kleur = {};
  const sc = cfg.schaal || Math.min(W, H) / 8.2;
  function proj(p){ const t = yaw*D2R, f = pitch*D2R;
    const x1 = p[0]*Math.cos(t) - p[1]*Math.sin(t), y1 = p[0]*Math.sin(t) + p[1]*Math.cos(t), z1 = p[2];
    const y2 = y1*Math.cos(f) + z1*Math.sin(f), z2 = -y1*Math.sin(f) + z1*Math.cos(f);
    return {x: W/2 + x1*sc, y: H/2 - z2*sc, d: y2}; }
  function zicht(fi){ const f = M.F[fi]; const a = M.V[f[0]], b = M.V[f[1]], c = M.V[f[2]];
    const n = R3.cross(R3.sub(b, a), R3.sub(c, a)); /* buitennormaal: tegenwijzerzin van buitenaf */
    const t = yaw*D2R, ph = pitch*D2R; const y1 = n[0]*Math.sin(t) + n[1]*Math.cos(t); const y2 = y1*Math.cos(ph) + n[2]*Math.sin(ph);
    return y2 < 0; }
  function draw(){
    const Pp = M.V.map(proj); const zv = M.F.map((f,i)=>zicht(i));
    const zichtbaar = e => M.F.some((f,i)=>zv[i] && f.some((x,k)=>{ const y = f[(k+1)%f.length]; return (x===e[0]&&y===e[1]) || (x===e[1]&&y===e[0]); }));
    let s = `<rect width="${W}" height="${H}" fill="#fffefa"/>`;
    M.F.forEach((f,i)=>{ if(zv[i]) s += `<polygon points="${f.map(k=>f2(Pp[k].x)+','+f2(Pp[k].y)).join(' ')}" fill="rgba(59,193,197,.07)" stroke="none"/>`; });
    M.E.forEach((e, i)=>{ const a = Pp[e[0]], b = Pp[e[1]]; const z = zichtbaar(e); const k = kleur[e.join('-')] || (sel.has(i) ? '#f5a40f' : null);
      s += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${k || '#1d2327'}" stroke-width="${k ? 1.3 : .55}" ${z ? '' : 'stroke-dasharray="1.6 1.4"'} stroke-linecap="round"/>`;
      if(cfg.klik) s += `<line class="r3d-hit" data-i="${i}" x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="transparent" stroke-width="5" style="cursor:pointer"/>`; });
    hl.forEach(([p, q], k)=>{ const kl = ['#f5a40f','#1fa6ab'][k]; const a = proj(M.V[p]), b = proj(M.V[q]);
      const u = {x:b.x-a.x, y:b.y-a.y}; const L = Math.hypot(u.x, u.y) || 1; const ex = 14;
      const a2 = {x:a.x - u.x/L*ex, y:a.y - u.y/L*ex}, b2 = {x:b.x + u.x/L*ex, y:b.y + u.y/L*ex};
      s += `<line x1="${f2(a2.x)}" y1="${f2(a2.y)}" x2="${f2(b2.x)}" y2="${f2(b2.y)}" stroke="${kl}" stroke-width=".5" stroke-dasharray="2 1.2" opacity=".9"/>`;
      s += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${kl}" stroke-width="1.5" stroke-linecap="round"/>`; });
    const cx = Pp.reduce((s,p)=>s+p.x,0)/Pp.length, cy = Pp.reduce((s,p)=>s+p.y,0)/Pp.length;
    Pp.forEach((p, i)=>{ const dx = p.x - cx, dy = p.y - cy, L = Math.hypot(dx, dy) || 1;
      s += `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r=".9" fill="#1d2327"/>` + svgText(p.x + dx/L*4.4, p.y + dy/L*4.4, N[i], {size:4.4}); });
    svg.innerHTML = s;
  }
  /* draaien */
  if(!cfg.vast){ let drag = null;
    svg.addEventListener('pointerdown', e=>{ if(e.target.classList.contains('r3d-hit')) return; drag = {x:e.clientX, y:e.clientY, yaw, pitch}; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
    svg.addEventListener('pointermove', e=>{ if(!drag) return; yaw = drag.yaw - (e.clientX - drag.x)*.5; pitch = clamp(drag.pitch + (e.clientY - drag.y)*.4, -10, 70); draw(); });
    const stop = ()=>{ drag = null; }; svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
    svg.style.touchAction = 'none'; svg.style.cursor = 'grab'; }
  if(cfg.klik) svg.addEventListener('click', e=>{ const t = e.target.closest('.r3d-hit'); if(!t) return; const i = +t.dataset.i; if(sel.has(i)) sel.delete(i); else sel.add(i); draw(); cfg.klik(i, sel); });
  draw();
  const api = { M, N, el:box, draw,
    hl(paren){ hl = paren || []; draw(); },
    sel:()=>sel, setSel(s){ sel = new Set(s); draw(); }, kleur(k){ kleur = k || {}; draw(); },
    idx: nm => N.indexOf(nm), ribbe: i => '[' + N[M.E[i][0]] + N[M.E[i][1]] + ']',
    rel: (p, q) => ruimteRel(M.V, p, q) };
  return api;
}
const REL3_OPTS = [['ev', EV], ['sn', SN], ['lr', LR], ['kr', 'kruisend']];
/* vraag over twee rechten in de ruimtefiguur; markeert ze in de figuur bij aanraken */
function ruimteQ(parent, st, save, id, F, p, q, o={}){
  const nm = i => F.N[i]; const ans = F.rel(p, q);
  const row0 = parent.childElementCount;
  relQ(parent, st, save, id, {nr:o.nr, left:nm(p[0])+nm(p[1]), right:nm(q[0])+nm(q[1]), ans, opts:o.opts || REL3_OPTS,
    why: ans==='kr' ? 'Er is geen vlak dat de twee rechten bevat, en ze snijden elkaar niet: ze kruisen elkaar.' : ans==='ev' ? 'Ze liggen in hetzelfde vlak en snijden elkaar niet: ze zijn evenwijdig.' : REL_UITLEG[ans],
    whyBad: 'Kijk opnieuw: draai de figuur. Liggen ze in één vlak? Snijden ze elkaar als je ze verlengt?'});
  const row = parent.children[row0];
  if(row){ const on = ()=>F.hl([p, q]); row.addEventListener('pointerenter', on); row.addEventListener('focusin', on); row.addEventListener('click', on); }
  return ans;
}

/* ============================================================
   SCHETSBLAD: rechten met twee sleepbare handvatten
   o: {nr, html, namen:['a','b','c'], voorw:[['a','lr','b'], ...], lvl, pts}
   ============================================================ */
function schetsQ(parent, st, save, id, o){
  const W = 200, H = 110; const s = st[id] || (st[id] = {});
  const qid = QID(id); if(!QZ) CLvraag(qid);
  const R = makeR(s, 'sd');
  if(!s.L){ s.L = o.namen.map((n, i)=>{ const c = P(40 + i*120/Math.max(1, o.namen.length-1) + R.int(-8, 8), R.int(35, 75)); const d = R.int(0, 179);
    return [polar(c, -22, d), polar(c, 22, d)].map(p=>({x:f2(p.x), y:f2(p.y)})); }); }
  const row = el('div','q schets-q'); parent.append(row);
  row.append(el('div','q-text block', (o.nr?`<span class="q-num">${o.nr}</span>`:'') + o.html));
  const box = el('div','schets'); row.append(box);
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('class','fig schets-svg');
  svg.style.touchAction = 'none'; box.append(svg);
  box.append(el('div','schets-tip', 'Sleep de bolletjes om een rechte te draaien of te verschuiven. Een schets hoeft niet precies te zijn, maar loodrecht moet er loodrecht uitzien.'));
  const kl = ['#1d2327', '#1fa6ab', '#d9822b', '#7c5cd6', '#2e8b57'];
  const ri = n => o.namen.indexOf(n);
  const richt = i => dirAng(s.L[i][0], s.L[i][1]);
  let toonM = false;
  function draw(){
    let h = `<rect width="${W}" height="${H}" fill="#fffefa"/>`;
    s.L.forEach((L, i)=>{ const [a, b] = clipLine(L[0], L[1], W, H, 2); h += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${kl[i%5]}" stroke-width=".6"/>`;
      const e = dist(a, L[1]) > dist(b, L[1]) ? a : b; const far = lerp(L[1], e, .25); const t = lerp(L[1], e, 0); const lp = polar(lerp(e, L[1], .08), 4, richt(i)+90);
      h += svgText(clamp(lp.x, 4, W-4), clamp(lp.y, 4, H-4), o.namen[i], {size:5, color:kl[i%5]}); });
    if(toonM){ o.voorw.filter(v=>v[1]==='lr').forEach(([x, , y])=>{ const i = ri(x), j = ri(y); const X = lineInter(s.L[i][0], s.L[i][1], s.L[j][0], s.L[j][1]); if(!X) return;
      h += objSVG(amBetween(X, richt(i), richt(j), {style:'right', r:5}), {color:'#1d2327'}); }); }
    s.L.forEach((L, i)=>L.forEach((p, k)=>{ h += `<circle class="sh" data-i="${i}" data-k="${k}" cx="${f2(p.x)}" cy="${f2(p.y)}" r="2.6" fill="${kl[i%5]}" fill-opacity=".25" stroke="${kl[i%5]}" stroke-width=".5" style="cursor:grab"/>`; }));
    svg.innerHTML = h;
  }
  const toMM = e => { const r = svg.getBoundingClientRect(); return P((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); };
  let drag = null;
  svg.addEventListener('pointerdown', e=>{ const t = e.target.closest('.sh'); if(!t || locked) return; drag = {i:+t.dataset.i, k:+t.dataset.k}; svg.setPointerCapture(e.pointerId); e.preventDefault(); });
  svg.addEventListener('pointermove', e=>{ if(!drag) return; const p = toMM(e); const L = s.L[drag.i]; const other = L[1-drag.k];
    let q = P(clamp(p.x, 3, W-3), clamp(p.y, 3, H-3)); if(dist(q, other) < 10) return; L[drag.k] = {x:f2(q.x), y:f2(q.y)}; toonM = false; draw(); });
  const stop = ()=>{ if(drag){ drag = null; save(); } }; svg.addEventListener('pointerup', stop); svg.addEventListener('pointercancel', stop);
  const act = el('div','q-act'); const btn = el('button','btn','Controleer mijn schets'); btn.type='button'; act.append(btn); row.append(act);
  const fb = el('div','fb'); row.append(fb); let locked = false;
  function oordeel(){
    const tolA = o.tol || 6; const fout = [];
    o.voorw.forEach(([x, r, y])=>{ const i = ri(x), j = ri(y); const a = ldiff(richt(i), richt(j));
      const ok = r==='lr' ? Math.abs(a - 90) <= tolA : r==='ev' ? a <= tolA && lineDist(mid(s.L[j][0], s.L[j][1]), s.L[i][0], s.L[i][1]) > 5 : r==='sn' ? a > 12 && Math.abs(a-90) > 12 : true;
      if(!ok) fout.push(`${rN(x)} ${REL_SYM[r]} ${rN(y)}`); });
    /* niet vermelde paren mogen niet per ongeluk samenvallen */
    for(let i=0;i<s.L.length;i++) for(let j=i+1;j<s.L.length;j++){ if(ldiff(richt(i), richt(j)) <= 3 && lineDist(mid(s.L[j][0], s.L[j][1]), s.L[i][0], s.L[i][1]) <= 4) fout.push(`${rN(o.namen[i])} en ${rN(o.namen[j])} vallen (bijna) samen`); }
    return fout;
  }
  btn.addEventListener('click', ()=>{ const f = oordeel(); const ok = !f.length;
    if(QZ_local){ return; }
    toonM = ok; draw();
    fb.className = 'fb ' + (ok ? 'ok' : 'bad');
    fb.innerHTML = ok ? '✅ Juist! Je schets klopt. In een schets zet je bij loodrechte rechten ook het teken ∟.' + (o.okMsg ? ' ' + o.okMsg : '') : '❌ Nog niet: ' + f.join(', ') + '. Draai die rechten bij.';
    s.ok = ok; save(); CLres(qid, ok); });
  const QZ_local = QZ;
  if(QZ_local){ btn.hidden = true; QZ_local.push({pts:o.pts||1, grade:()=>!oordeel().length, reveal:(ok)=>{ toonM = ok; draw(); fb.className = 'fb ' + (ok?'ok':'bad'); fb.innerHTML = ok ? '✅ Je schets klopt.' : '❌ Je schets voldoet niet aan: ' + oordeel().join(', ') + '.'; }, lock:()=>{ locked = true; }}); }
  draw();
  row._schets = { oordeel, zetJuist(){ /* testhaak: maak een schets die klopt */
    const ang = {}; const c = {}; const ord = o.namen.slice(); ang[ord[0]] = 10; c[ord[0]] = P(100, 55);
    for(let k=0; k<6; k++) o.voorw.forEach(([x, r, y])=>{ const [a, b] = ang[x]!=null ? [x, y] : [y, x]; if(ang[a]==null || ang[b]!=null) return; ang[b] = ang[a] + (r==='lr' ? 90 : r==='ev' ? 0 : 40); });
    ord.forEach((n, i)=>{ if(ang[n]==null) ang[n] = 10 + 37*i; });
    s.L = ord.map((n, i)=>{ const cc = P(40 + i*35, 30 + (i%2)*45); return [polar(cc, -20, ang[n]), polar(cc, 20, ang[n])]; }); draw(); } };
}

/* canonieke oplossingen (voor de testhaak en de sleutels) */
function solLood(Q, L, voetN, naam){ const F = voetOp(Q, L); const rot = dirAng(F, Q);
  const o = [{t:'seg', ...(s=>({x1:s[0].x, y1:s[0].y, x2:s[1].x, y2:s[1].y}))([polar(F, -8, rot), polar(Q, 12, rot)])}, amR(F, L.d, rot)];
  if(voetN) o.push(uPt(F, voetN)); if(naam) o.push(uLb(polar(polar(Q, 8, rot), 3.5, rot+90), naam)); return o; }
function solEv(Q, d, naam, W, H){ const s = segDoor(Q, d, W, H); const o = [s]; if(naam) o.push(uLb(polar(polar(Q, 14, d), 3.5, d+90), naam)); return o; }

/* ---- 10_vlak.js ---- */

/* ============================================================
   1. RECHTEN IN HET VLAK
   ============================================================ */
Object.assign(ICONS, {
  vlak:'<path d="M3 8h18M3 15h18"/><path d="M8 3l8 18"/>',
  def:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 10h8M8 13.5h8M8 17h5"/>',
  kubus:'<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
  teken:'<path d="M3 19h18"/><path d="M6 19L18 5"/><path d="M14 19v-3.5h3.5"/>',
  eig:'<path d="M5 4v16M11 4v16"/><path d="M2 12h19"/><path d="M5 9.5h2.5V12M11 9.5h2.5V12"/>',
  afstand:'<path d="M3 19h18"/><circle cx="12" cy="6" r="1.6" fill="currentColor"/><path d="M12 8v11" stroke-dasharray="2 1.6"/><path d="M12 16h2.5v3"/>',
  evafst:'<path d="M3 6h18M3 18h18"/><path d="M12 6v12" stroke-dasharray="2 1.6"/><path d="M9.5 9l2.5-3 2.5 3M9.5 15l2.5 3 2.5-3"/>',
  mll:'<path d="M3 15h18"/><path d="M12 3v18"/><path d="M6.5 13.5v3M17.5 13.5v3"/><circle cx="3" cy="15" r="1.2" fill="currentColor"/><circle cx="21" cy="15" r="1.2" fill="currentColor"/>',
  schat:'<path d="M4 18c3-1 4 1 7 0s4-3 9-1"/><path d="M14 6l3 3M17 6l-3 3"/><path d="M5 5c2 2 4 6 9 2" stroke-dasharray="1.8 1.6"/>'
});
const LETL = ['a','b','c','d','e','f','g','h','k','m','n','p','r','s','t'];
const lowN = (R, n) => R.shuffle(LETL).slice(0, n);

/* ---------- twee rechten in een tegeltje ---------- */
function paarFig(R, soort){
  const W = 90, H = 60, c = P(45,30); const d = R.int(-70, 70); const [a, b] = lowN(R, 2);
  let L1, L2, objs = [];
  if(soort==='ev'){ const off = R.int(12, 20); const n = polar(P(0,0), off/2, d+90);
    L1 = lineObj(P(c.x+n.x, c.y+n.y), d, {W, H, name:a}); L2 = lineObj(P(c.x-n.x, c.y-n.y), d, {W, H, name:b, nt:.08}); }
  else if(soort==='sv'){ L1 = lineObj(c, d, {W, H, name:a}); L2 = Object.assign({}, L1, {name:b, nt:.08}); }
  else { const hoek = soort==='lr' ? 90 : R.pick([R.int(28, 62), R.int(118, 152)]); const sh = polar(c, R.int(-8, 8), d);
    L1 = lineObj(sh, d, {W, H, name:a}); L2 = lineObj(sh, d+hoek, {W, H, name:b}); }
  objs = [L1, L2];
  return {svg: fig(W, H, objs, {fit:false, full:true, alt:'twee rechten '+a+' en '+b}), a, b};
}
const LIG_OPTS = [['ev','evenwijdig'], ['sn','snijdend'], ['lr','loodrecht'], ['sv','samenvallend']];
const LIG_WHY = {
  ev:'Ze snijden elkaar nergens: ze zijn strikt evenwijdig.',
  sn:'Ze hebben één snijpunt, maar de hoek is geen 90°.',
  lr:'Ze snijden elkaar onder 90°. Ze zijn ook snijdend, maar loodrecht zegt meer.',
  sv:'Het is twee keer dezelfde rechte: ze vallen samen (en zijn dus ook evenwijdig).'
};

/* ---------- contexten uit het dagelijks leven ---------- */
const CTX_KLR = ['#f5a40f', '#1fa6ab'];
const ctxLijn = (a, b, k, w=1.6) => `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(b.x)}" y2="${f2(b.y)}" stroke="${CTX_KLR[k]}" stroke-width="${w}" stroke-linecap="round"/>`;
const CTX = [
  { naam:'de twee rails van een spoorweg', ans:'ev', svg:()=>{ let s = ''; for(let x=8; x<88; x+=9) s += `<rect x="${x}" y="17" width="3.2" height="26" fill="#b89a74"/>`; return s + ctxLijn(P(2,22),P(88,22),0) + ctxLijn(P(2,38),P(88,38),1); } },
  { naam:'een rail en een dwarsligger', ans:'lr', svg:()=>{ let s = ''; for(let x=8; x<88; x+=9) s += `<rect x="${x}" y="17" width="3.2" height="26" fill="#d9c7ad"/>`; return s + `<line x1="2" y1="38" x2="88" y2="38" stroke="#888" stroke-width="1.2"/>` + ctxLijn(P(2,22),P(88,22),0) + ctxLijn(P(45.6,14),P(45.6,46),1); } },
  { naam:'de twee benen van een schaar', ans:'sn', svg:()=>`<ellipse cx="18" cy="20" rx="7" ry="5" fill="none" stroke="#777" stroke-width="1.2"/><ellipse cx="18" cy="40" rx="7" ry="5" fill="none" stroke="#777" stroke-width="1.2"/>` + ctxLijn(P(24,23),P(84,43),0) + ctxLijn(P(24,37),P(84,17),1) + `<circle cx="45" cy="30" r="1.3" fill="#333"/>` },
  { naam:'twee strepen van een zebrapad', ans:'ev', svg:()=>`<rect x="0" y="6" width="90" height="48" fill="#8b8f93"/>` + [14,30,46,62].map((x,i)=>`<rect x="${x}" y="10" width="7" height="40" fill="${i===1?CTX_KLR[0]:i===2?CTX_KLR[1]:'#fff'}"/>`).join('') },
  { naam:'twee straten op een kruispunt', ans:'lr', svg:()=>`<rect x="0" y="22" width="90" height="16" fill="#b7bbbf"/><rect x="37" y="0" width="16" height="60" fill="#b7bbbf"/>` + ctxLijn(P(2,30),P(88,30),0,1.2) + ctxLijn(P(45,2),P(45,58),1,1.2) },
  { naam:'de twee zijkanten van een ladder', ans:'ev', svg:()=>{ let s=''; for(let y=10; y<56; y+=8) s += `<line x1="33" y1="${y}" x2="57" y2="${y}" stroke="#a07a4f" stroke-width="1.6"/>`; return s + ctxLijn(P(33,3),P(33,57),0) + ctxLijn(P(57,3),P(57,57),1); } },
  { naam:'een zijkant en een sport van een ladder', ans:'lr', svg:()=>{ let s=''; for(let y=10; y<56; y+=8) s += `<line x1="33" y1="${y}" x2="57" y2="${y}" stroke="#d1b48d" stroke-width="1.6"/>`; return s + `<line x1="57" y1="3" x2="57" y2="57" stroke="#a07a4f" stroke-width="1.6"/>` + ctxLijn(P(33,3),P(33,57),0) + ctxLijn(P(30,34),P(60,34),1); } },
  { naam:'de twee schuine kanten van een dak', ans:'sn', svg:()=>`<rect x="18" y="32" width="54" height="24" fill="#e9dcc6" stroke="#9a8" stroke-width=".6"/>` + ctxLijn(P(8,36),P(45,8),0) + ctxLijn(P(45,8),P(82,36),1) },
  { naam:'de wijzers van de klok om drie uur', ans:'lr', svg:()=>`<circle cx="45" cy="30" r="25" fill="#fff" stroke="#555" stroke-width="1"/>` + ctxLijn(P(45,30),P(45,9),0) + ctxLijn(P(45,30),P(62,30),1) },
  { naam:'de wijzers van de klok om vijf uur', ans:'sn', svg:()=>`<circle cx="45" cy="30" r="25" fill="#fff" stroke="#555" stroke-width="1"/>` + ctxLijn(P(45,30),P(45,9),0) + ctxLijn(P(45,30),polar(P(45,30),15,-60),1) },
  { naam:'twee snaren van een gitaar', ans:'ev', svg:()=>`<rect x="5" y="16" width="80" height="28" rx="3" fill="#c79a62"/>` + [20,26,32,38].map((y,i)=>i===1?ctxLijn(P(5,y),P(85,y),0,1):i===2?ctxLijn(P(5,y),P(85,y),1,1):`<line x1="5" y1="${y}" x2="85" y2="${y}" stroke="#eee" stroke-width=".6"/>`).join('') }
];

/* ---------- figuur met rechten en punten: welk symbool past? ---------- */
function ligFig(R, W=170, H=112){
  let res = null;
  for(let poging=0; poging<200 && !res; poging++){
    const d0 = R.int(-14, 14), off = R.int(30, 40);
    const c = P(R.int(70, 95), R.int(50, 62));
    const nG = polar(P(0,0), off/2, d0+90);
    const pg = P(c.x+nG.x, c.y+nG.y), ph = P(c.x-nG.x, c.y-nG.y);   /* g boven? (y naar beneden) */
    const xf = R.int(-48, -22), xe = R.int(14, 40) ;
    const pf = polar(c, xf, d0);
    const ae = d0 + R.pick([R.int(48, 66), R.int(114, 132)]);
    const pe = polar(c, xe, d0);
    const L = { g:{p:pg, d:d0}, h:{p:ph, d:d0}, f:{p:pf, d:d0+90}, e:{p:pe, d:ae} };
    const X = (a, b) => lineInter(L[a].p, polar(L[a].p, 10, L[a].d), L[b].p, polar(L[b].p, 10, L[b].d));
    const A = X('g','f'), Bq = X('h','f'), D = X('g','e'), E = X('h','e');
    const pts = [A, Bq, D, E];
    if(!pts.every(p=>p && p.x>16 && p.x<W-16 && p.y>14 && p.y<H-14)) continue;
    if(dist(A,D) < 22 || dist(Bq,E) < 22) continue;
    res = {L, pts};
  }
  const [gN, hN, fN, eN] = lowN(R, 4); const [nA, nB, nD, nE] = R.letters(4);
  const {L, pts:[A, Bq, D, E]} = res;
  const objs = [
    lineObj(L.g.p, L.g.d, {W, H, name:gN}), lineObj(L.h.p, L.h.d, {W, H, name:hN}),
    lineObj(L.f.p, L.f.d, {W, H, name:fN, nt:.06}), lineObj(L.e.p, L.e.d, {W, H, name:eN, nt:.06}),
    ptOff(A, L.g.d+135, nA, 4), ptOff(Bq, L.g.d-45, nB, 4), ptOff(D, L.g.d+60, nD, 4), ptOff(E, L.g.d-120, nE, 4)
  ];
  /* entiteiten: naam, lijn-id, richting */
  const ent = [
    {t:rN(gN), id:'g'}, {t:rN(hN), id:'h'}, {t:rN(fN), id:'f'}, {t:rN(eN), id:'e'},
    {t:nA+nD, id:'g'}, {t:nB+nE, id:'h'}, {t:nA+nB, id:'f'}, {t:nD+nE, id:'e'}, {t:nB+nA, id:'f'}, {t:nE+nD, id:'e'}
  ].map(x=>Object.assign(x, {d:L[x.id].d}));
  const paren = [];
  for(let i=0;i<ent.length;i++) for(let j=i+1;j<ent.length;j++){ const a = ent[i], b = ent[j];
    if(a.t.replace(/<\/?i>/g,'')===b.t.split('').reverse().join('')) continue;
    if(a.id===b.id && (a.t.includes('<i>') && b.t.includes('<i>'))) continue;
    if(a.id===b.id && !a.t.includes('<i>') && !b.t.includes('<i>')) continue;
    paren.push({a, b, rel: a.id===b.id ? 'sv' : relOf(a.d, b.d)}); }
  const kies = []; ['sv','ev','lr','sn'].forEach(k=>{ R.shuffle(paren.filter(p=>p.rel===k)).slice(0, 2).forEach(p=>kies.push(p)); });
  return {svg: fig(W, H, objs, {fit:false, full:true, alt:'figuur met rechten en punten'}), paren: R.shuffle(kies)};
}

/* ---------- vierhoek: lijnstukken en hun dragers ---------- */
function vierhoekFig(R){
  const soort = R.pick(['rechthoek','vierkant','parallellogram','trapezium']);
  const d0 = R.int(-12, 12), A = P(R.int(22, 32), R.int(70, 78));
  let Bq, Cq, D;
  if(soort==='rechthoek'){ const a = R.int(58, 72), b = R.int(30, 40); Bq = polar(A, a, d0); Cq = polar(Bq, b, d0+90); D = polar(A, b, d0+90); }
  else if(soort==='vierkant'){ const a = R.int(42, 52); Bq = polar(A, a, d0); Cq = polar(Bq, a, d0+90); D = polar(A, a, d0+90); }
  else if(soort==='parallellogram'){ const a = R.int(58, 70), b = R.int(32, 40), h = R.int(58, 70); Bq = polar(A, a, d0); D = polar(A, b, d0+h); Cq = polar(Bq, b, d0+h); }
  else { const a = R.int(62, 74), b = R.int(30, 38), t = R.int(28, 42); Bq = polar(A, a, d0); D = polar(A, b, d0+90); Cq = polar(D, t, d0); }
  const [nA, nB, nD, nE] = R.letters(4);
  const N = {[nA]:A, [nB]:Bq, [nD]:Cq, [nE]:D};
  const objs = [G.seg(A,Bq), G.seg(Bq,Cq), G.seg(Cq,D), G.seg(D,A), G.seg(A,Cq,{dash:'1.4 1.2', w:.3}), G.seg(Bq,D,{dash:'1.4 1.2', w:.3}),
    ptOff(A, d0+225, nA, 4), ptOff(Bq, d0-45, nB, 4), ptOff(Cq, d0+45, nD, 4), ptOff(D, d0+135, nE, 4)];
  const segs = [[nA,nB],[nB,nD],[nD,nE],[nE,nA],[nA,nD],[nB,nE]];
  const paren = []; for(let i=0;i<segs.length;i++) for(let j=i+1;j<segs.length;j++){ const s1 = segs[i], s2 = segs[j];
    const rel = relOf(dirAng(N[s1[0]],N[s1[1]]), dirAng(N[s2[0]],N[s2[1]]));
    const snijdtNiet = (()=>{ const X = lineInter(N[s1[0]],N[s1[1]],N[s2[0]],N[s2[1]]); return X && (X.t<-.01||X.t>1.01||X.u<-.01||X.u>1.01); })();
    paren.push({s1, s2, rel, snijdtNiet}); }
  const kies = []; ['ev','lr','sn'].forEach(k=>R.shuffle(paren.filter(p=>p.rel===k)).slice(0, k==='sn'?3:2).forEach(p=>kies.push(p)));
  const fig0 = fig(130, 100, objs, {fit:true, margin:6, scale:2.6, alt:soort});
  return {soort, svg:fig0, paren:R.shuffle(kies).slice(0, 6)};
}

SEC.vlak = { id:'vlak', ic:'vlak', nav:'Rechten in het vlak', title:'Onderlinge ligging van twee rechten in het vlak',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>snijdend</b> m ${SN} n</td><td>in hetzelfde vlak, precies één punt gemeenschappelijk (het snijpunt)</td></tr>
    <tr><td><b>loodrecht</b> m ${LR} n</td><td>snijdend met een hoek van 90°; op de tekening het teken ∟</td></tr>
    <tr><td><b>strikt evenwijdig</b></td><td>in hetzelfde vlak, geen enkel punt gemeenschappelijk</td></tr>
    <tr><td><b>samenvallend</b> m = n</td><td>alle punten gemeenschappelijk</td></tr>
    <tr><td><b>evenwijdig</b> m ${EV} n</td><td>strikt evenwijdig of samenvallend</td></tr>
    <tr><td>lijnstukken</td><td>[AB] ${EV} [DE] als hun dragers AB en DE evenwijdig zijn; zo ook ⊥</td></tr></table>`,
  tip:`Kies altijd het <b>best passende</b> symbool: ${LR} zegt meer dan ${SN}, en = zegt meer dan ${EV}.`,
  cards:[
  { title:'Welke ligging zie je?', lvl:1, instr:'Kies telkens het best passende woord.', build:(b, st, save)=>{
      const R = makeR(st); const soorten = R.shuffle(['ev','sn','lr','sv','ev','sn','lr','sn']).slice(0, 6);
      const row = el('div','fig-row'); b.append(row);
      soorten.forEach((s, i)=>{ const F = paarFig(R, s); const c = el('div','fig-card', F.svg); row.append(c);
        qChoice(c, st, save, 'p'+i, {html:`${rN(F.a)} en ${rN(F.b)} zijn …`, opts:LIG_OPTS, ans:s, why:LIG_WHY[s], whyBad:'Kijk opnieuw: snijden ze? Onder 90°? Of liggen ze precies op elkaar?'}); });
    }},
  { title:'In het dagelijks leven', lvl:1, instr:'Welke ligging hebben de twee gekleurde lijnen (oranje en blauw)?', build:(b, st, save)=>{
      const R = makeR(st); const row = el('div','fig-row'); b.append(row);
      R.shuffle(CTX).slice(0, 6).forEach((c0, i)=>{ const c = el('div','fig-card', `<svg class="fig" viewBox="0 0 90 60" style="width:100%" role="img" aria-label="${c0.naam}"><rect width="90" height="60" fill="#fffefa"/>${c0.svg()}</svg>`); row.append(c);
        qChoice(c, st, save, 'c'+i, {html:`${c0.naam[0].toUpperCase()+c0.naam.slice(1)}: …`, opts:LIG_OPTS.slice(0,3), ans:c0.ans, why:LIG_WHY[c0.ans]}); });
    }},
  { title:'Vul in met het best passende symbool', lvl:2, instr:`Kies uit ${EV}, ${SN}, ${LR} of =. Een rechte kan ook een naam hebben met twee punten, bv. AB.`, build:(b, st, save)=>{
      const R = makeR(st); const F = ligFig(R); const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', F.svg));
      const g = el('div','rel-grid'); Rt.append(g);
      F.paren.forEach((p, i)=>relQ(g, st, save, 'r'+i, {nr:(i+1)+'.', left:p.a.t, right:p.b.t, ans:p.rel,
        why: p.rel==='sv' ? `Dat is twee keer dezelfde rechte: ze vallen samen.` : REL_UITLEG[p.rel]}));
    }},
  { title:'Lijnstukken en hun dragers', lvl:2, instr:`Lijnstukken zijn evenwijdig (of loodrecht) als hun <b>dragers</b> dat zijn. De drager is de rechte waarop het lijnstuk ligt. Kies uit ${EV}, ${SN} of ${LR}.`, build:(b, st, save)=>{
      const R = makeR(st); const F = vierhoekFig(R); const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', F.svg + `<p class="instructions">Een ${F.soort} met zijn diagonalen (stippellijn).</p>`));
      const g = el('div','rel-grid'); Rt.append(g);
      F.paren.forEach((p, i)=>relQ(g, st, save, 's'+i, {nr:(i+1)+'.', left:`[${p.s1.join('')}]`, right:`[${p.s2.join('')}]`, ans:p.rel, opts:REL_OPTS.slice(0,3),
        why: p.rel==='sn' && p.snijdtNiet ? 'De lijnstukken raken elkaar niet, maar hun dragers snijden elkaar wel als je ze verlengt.' : REL_UITLEG[p.rel]}));
    }},
  { title:'Lees en schrijf de notatie', lvl:2, build:(b, st, save, key)=>{
      const R = makeR(st); const [m, n] = lowN(R, 2); const [nA, nB] = R.letters(2);
      b.append(el('p','instructions', 'a. Sleep de juiste zin naar elke notatie.'));
      const lines = R.shuffle([
        {expr:`${m} ${LR} ${n}`, ans:`${m} staat loodrecht op ${n}`},
        {expr:`${m} ${EV} ${n}`, ans:`${m} is evenwijdig met ${n}`},
        {expr:`${m} ${SN} ${n}`, ans:`${m} snijdt ${n}`},
        {expr:`${m} = ${n}`, ans:`${m} valt samen met ${n}`}]);
      bankEx(b, st.bank || (st.bank = {}), save, key+'bank', lines.map(l=>({expr:'<b>'+l.expr+'</b>&nbsp;', ans:l.ans})), R.shuffle(lines.map(l=>l.ans).concat([`${m} ligt op ${n}`])));
      b.append(el('p','instructions', 'b. Hoe schrijf je dit in symbolen?'));
      const g = el('div','tf-grid'); b.append(g);
      const items = [
        [`De rechte ${nA}${nB} valt samen met de rechte ${m}.`, [[`1`,`${nA}${nB} = ${m}`],[`2`,`[${nA}${nB}] = ${m}`],[`3`,`${nA}${nB} ${EV} ${m}`]], '1', `Een rechte door twee punten noteer je zonder haken: ${nA}${nB}. "Valt samen" is =.`],
        [`Het lijnstuk [${nA}${nB}] staat loodrecht op de rechte ${n}.`, [[`1`,`${nA}${nB} ${LR} ${n}`],[`2`,`[${nA}${nB}] ${LR} ${n}`],[`3`,`[${nA}${nB}] ${EV} ${n}`]], '2', 'Een lijnstuk noteer je met vierkante haken.'],
        [`De rechte ${m} snijdt de rechte ${n}, maar niet loodrecht.`, [[`1`,`${m} ${LR} ${n}`],[`2`,`${m} ${SN} ${n}`],[`3`,`${m} = ${n}`]], '2', `${SN} betekent "snijdt" (niet evenwijdig).`],
        [`De rechte ${n} is evenwijdig met de rechte ${nA}${nB}.`, [[`1`,`${n} ${EV} ${nA}${nB}`],[`2`,`${n} ${SN} ${nA}${nB}`],[`3`,`${n} ${EV} [${nA}${nB}]`]], '1', `Een rechte door ${nA} en ${nB} noteer je ${nA}${nB}.`]];
      items.forEach(([h, o, a, w], i)=>qChoice(g, st, save, 'n'+i, {nr:(i+1)+'.', html:h, opts:R.shuffle(o), ans:a, why:w}));
    }},
  { title:'Loodlijn en voetpunt', lvl:2, instr:'Door het punt gaan drie rechten. Maar één ervan staat loodrecht op de rechte onderaan.', build:(b, st, save)=>{
      const R = makeR(st); const W = 170, H = 100; const d0 = R.int(-10, 10); const base = P(85, 82);
      const Q = polar(polar(base, R.int(-25, 25), d0), 58, d0+90);
      const [mN, x1, x2, x3] = lowN(R, 4); const [nQ, n1, n2, n3] = R.letters(4);
      const hoeken = R.shuffle([90, R.int(50, 68), R.int(112, 130)]);
      const lijnen = hoeken.map((h, i)=>({naam:[x1,x2,x3][i], h, F: lineInter(Q, polar(Q, 10, d0+h), base, polar(base, 10, d0)), pn:[n1,n2,n3][i]}));
      const objs = [lineObj(base, d0, {W, H, name:mN}), ...lijnen.map(l=>lineObj(Q, d0+l.h, {W, H, name:l.naam, nt:.05})), ...lijnen.map(l=>ptOff(l.F, d0-60, l.pn, 4)), ptOff(Q, d0+90, nQ, 4)];
      const loodr = lijnen.find(l=>l.h===90);
      const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', fig(W, H, objs, {fit:false, full:true})));
      qChoice(Rt, st, save, 'l', {nr:'a.', html:`Welke rechte is de loodlijn uit ${nQ} op ${rN(mN)}?`, opts:lijnen.map(l=>[l.naam, rN(l.naam)]), ans:loodr.naam, why:`${rN(loodr.naam)} ${LR} ${rN(mN)}: de hoek is 90°. Twijfel je? Leg de nullijn van je geodriehoek op ${rN(mN)}.`});
      qChoice(Rt, st, save, 'v', {nr:'b.', html:`Hoe heet het voetpunt van die loodlijn?`, opts:lijnen.map(l=>[l.pn, l.pn]).concat([[nQ, nQ]]), ans:loodr.pn, why:`Het voetpunt is het snijpunt van de loodlijn met ${rN(mN)}: ${loodr.pn}.`, whyBad:`Het voetpunt ligt op ${rN(mN)}: het is het snijpunt van de loodlijn met ${rN(mN)}.`});
      relQ(Rt, st, save, 's', {nr:'c.', left:nQ+loodr.pn, right:rN(mN), ans:'lr'});
    }},
  { title:'In een assenstelsel', lvl:2, instr:'De x-as is horizontaal, de y-as verticaal.', build:(b, st, save)=>{
      const R = makeR(st); const [nA, nB, nD, nE] = R.letters(4);
      const x1 = R.int(-4, -1), x2 = R.int(2, 4), y1 = R.int(-4, -1), y2 = R.int(1, 4), xs = R.int(x1+1, x2+1);
      /* vierhoek met een horizontale zijde [AB], een verticale zijde [BD] en een schuine zijde */
      const V = [[x1, y1], [x2, y1], [x2, y2], [Math.min(xs, x2-1), y2+0]].map(([x, y])=>({x, y}));
      if(V[3].x===V[2].x) V[3].x = V[2].x - 2;
      const sc = 9, O = P(60, 52), T = p => P(O.x + p.x*sc, O.y - p.y*sc);
      let g = ''; for(let i=-5;i<=5;i++){ g += `<line x1="${f2(O.x+i*sc)}" y1="${f2(O.y-5.4*sc)}" x2="${f2(O.x+i*sc)}" y2="${f2(O.y+5.4*sc)}" stroke="#dbe5e6" stroke-width=".25"/><line x1="${f2(O.x-5.4*sc)}" y1="${f2(O.y-i*sc)}" x2="${f2(O.x+5.4*sc)}" y2="${f2(O.y-i*sc)}" stroke="#dbe5e6" stroke-width=".25"/>`; }
      const ax = `<line x1="${O.x-5.6*sc}" y1="${O.y}" x2="${O.x+5.6*sc}" y2="${O.y}" stroke="#333" stroke-width=".45"/><line x1="${O.x}" y1="${O.y+5.6*sc}" x2="${O.x}" y2="${O.y-5.6*sc}" stroke="#333" stroke-width=".45"/>` + svgText(O.x+5.6*sc+3, O.y, 'x', {size:4.2}) + svgText(O.x+3, O.y-5.6*sc, 'y', {size:4.2}) + svgText(O.x-2.4, O.y+3, '0', {size:3.4});
      const N = [nA, nB, nD, nE]; const Pt = V.map(T);
      let poly = `<polygon points="${Pt.map(p=>f2(p.x)+','+f2(p.y)).join(' ')}" fill="rgba(59,193,197,.12)" stroke="#1d2327" stroke-width=".5"/>` + Pt.map((p,i)=>objSVG(ptOff(p, [225,315,45,135][i], N[i], 4))).join('');
      const svg = `<svg class="fig" viewBox="0 0 120 104" style="width:100%;max-width:360px" role="img" aria-label="vierhoek in een assenstelsel"><rect width="120" height="104" fill="#fffefa"/>${g}${ax}${poly}</svg>`;
      const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', svg));
      const zijden = [[nA+nB, 'h'], [nB+nD, 'v'], [nD+nE, 'h'], [nE+nA, 's']].map(([z, k])=>[z, '['+z+']', k]);
      const opts = zijden.map(z=>[z[0], z[1]]);
      const hor = zijden.filter(z=>z[2]==='h').map(z=>z[0]), ver = zijden.find(z=>z[2]==='v')[0];
      qChoice(Rt, st, save, 'y', {nr:'a.', html:'Welke zijde is evenwijdig met de y-as?', opts, ans:ver, why:`[${ver}] is verticaal, net als de y-as.`});
      qChoice(Rt, st, save, 'x', {nr:'b.', html:`Welke zijde is evenwijdig met de x-as én bevat het punt ${nA}?`, opts, ans:hor[0], why:`[${hor[0]}] is horizontaal, net als de x-as.`});
      relQ(Rt, st, save, 'r1', {nr:'c.', left:`[${hor[1]}]`, right:'de y-as', ans:'lr', opts:REL_OPTS.slice(0,3)});
      relQ(Rt, st, save, 'r2', {nr:'d.', left:`[${nE}${nA}]`, right:'de x-as', ans:'sn', opts:REL_OPTS.slice(0,3), why:`De drager van [${nE}${nA}] is schuin: ze snijdt de x-as, maar niet onder 90°.`});
    }},
  { title:'Het stratenplan', lvl:2, instr:'Een stuk van het stratenplan van het dorp Bergeveld. Elke straat stellen we voor als een rechte.', build:(b, st, save)=>{
      const R = makeR(st); const W = 170, H = 110; const d0 = R.int(-8, 8);
      const namen = R.shuffle(['Kerkstraat','Schoolstraat','Molenweg','Beekstraat','Dorpsplein','Stationsstraat','Lindelaan']).slice(0, 5);
      const c = P(85, 55);
      const S0 = [
        {n:namen[0], p:polar(c, 24, d0+90), d:d0}, {n:namen[1], p:polar(c, 24, d0-90), d:d0},
        {n:namen[2], p:polar(c, R.int(-50, -35), d0), d:d0+90}, {n:namen[3], p:polar(c, R.int(20, 40), d0), d:d0+R.pick([55, 125])},
        {n:namen[4], p:polar(c, R.int(-62, -55), d0), d:d0+90}];
      let s = `<rect width="${W}" height="${H}" fill="#eef4e6"/>`;
      S0.forEach(x=>{ const [a, q] = clipLine(x.p, polar(x.p, 10, x.d), W, H, -2); s += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(q.x)}" y2="${f2(q.y)}" stroke="#c5c9cc" stroke-width="7" stroke-linecap="butt"/>`; });
      S0.forEach(x=>{ const [a, q] = clipLine(x.p, polar(x.p, 10, x.d), W, H, -2); s += `<line x1="${f2(a.x)}" y1="${f2(a.y)}" x2="${f2(q.x)}" y2="${f2(q.y)}" stroke="#fff" stroke-width=".5" stroke-dasharray="3 3"/>`; });
      S0.forEach(x=>{ const [a, q] = clipLine(x.p, polar(x.p, 10, x.d), W, H, 8); const m = lerp(a, q, x.n===namen[3] ? .72 : .5); let rot = -x.d; if(rot>90) rot -= 180; if(rot<-90) rot += 180;
        s += `<text x="${f2(m.x)}" y="${f2(m.y)}" font-size="3.6" font-weight="700" fill="#2c3e40" text-anchor="middle" dominant-baseline="middle" transform="rotate(${f2(rot)} ${f2(m.x)} ${f2(m.y)})" paint-order="stroke" stroke="#c5c9cc" stroke-width="1.2">${x.n}</text>`; });
      const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', `<svg class="fig" viewBox="0 0 ${W} ${H}" style="width:100%" role="img" aria-label="stratenplan">${s}</svg>`));
      const g = el('div','rel-grid'); Rt.append(g);
      const pr = [[0,1],[0,2],[2,4],[3,0],[1,2],[3,4]];
      pr.forEach(([i, j], k)=>relQ(g, st, save, 's'+k, {nr:(k+1)+'.', left:S0[i].n, right:S0[j].n, ans:relOf(S0[i].d, S0[j].d), opts:REL_OPTS.slice(0,3)}));
      qChoice(Rt, st, save, 'w', {nr:'7.', html:`Lisa fietst door de ${S0[2].n}. Welke straten kruist ze <b>niet</b>?`, opts:[['a', `de ${S0[4].n}`], ['b', `de ${S0[0].n}`], ['c', `de ${S0[3].n}`]], ans:'a', why:`De ${S0[4].n} is evenwijdig met de ${S0[2].n}: die twee snijden elkaar nooit.`});
    }},
  { title:'Hoeveel snijpunten?', lvl:3, instr:'Maak eerst een schets op papier. Geen drie rechten gaan door hetzelfde punt.', build:(b, st, save)=>{
      const R = makeR(st); const [a, bb, c, d, e] = lowN(R, 5);
      const items = [
        {t:`In een vlak liggen drie rechten: ${a} ${EV} ${bb} en ${c} ${SN} ${a}.`, n:2},
        {t:`In een vlak liggen vier rechten: ${a} ${EV} ${bb}, ${c} ${LR} ${a} en ${d} ${EV} ${c}.`, n:4},
        {t:`In een vlak liggen vier rechten: ${a} ${LR} ${bb}, ${c} ${LR} ${bb} en ${d} snijdt ze alle drie.`, n:5},
        {t:`In een vlak liggen vijf rechten: ${a} ${EV} ${bb} ${EV} ${c}, ${d} ${LR} ${a} en ${e} ${EV} ${d}.`, n:6},
        {t:`In een vlak liggen vier rechten die elk twee aan twee snijden.`, n:6}];
      const g = el('div','tf-grid'); b.append(g);
      R.shuffle(items).slice(0, 4).forEach((it, i)=>qBlock(g, st, save, 'h'+i, {nr:(i+1)+'.', block:true, html:`${it.t}<br>Aantal snijpunten: [[0]]`, size:'xs', mode:'numeric',
        check:v=>{ const x = parseNum(v[0]); return {ok: x===it.n, msg: x===it.n ? '' : 'Tel per paar rechten: evenwijdige rechten hebben geen snijpunt, elk ander paar één.'}; }, sol:`${it.n} snijpunten.`, toets:{v:[String(it.n)]}}));
    }},
  papierKaart('Op papier: rechten herkennen en benoemen', 2, R=>{
      const W = 180, H = 120; const d0 = R.int(-10, 10); const c = P(90, 62);
      const [g, h, f] = lowN(R, 3); const [nA, nB] = R.letters(2);
      const pg = polar(c, 20, d0+90), ph = polar(c, 20, d0-90);
      const A = polar(c, R.int(-55, -35), d0), Bq = polar(polar(c, R.int(25, 45), d0), R.int(18, 32), d0-90);
      const given = [lineObj(pg, d0, {W, H, name:g}), lineObj(ph, d0, {W, H, name:h}), G.pt(A, nA, {lx:-3, ly:-3}), G.pt(Bq, nB, {lx:3, ly:3})];
      const voet = projP(A, ph, polar(ph, 10, d0)); const voet2 = projP(Bq, pg, polar(pg, 10, d0));
      return { w:W, h:H, given,
        stappen:[`Teken de rechte ${f} door ${nA} en ${nB}.`, `Teken de loodlijn uit ${nA} op ${rN(h)}. Noem het voetpunt E en zet het teken ∟.`, `Teken de loodlijn uit ${nB} op ${rN(g)}. Noem het voetpunt F en zet het teken ∟.`, `Noteer onder je tekening: de ligging van ${rN(g)} en ${rN(h)}, van ${rN(f)} en ${rN(g)}, en van ${nA}E en ${rN(g)} (met ${EV}, ${SN}, ${LR} of =).`, `Meet |${nA}E| en |${nB}F|.`],
        sleutel:[lineObj(A, dirAng(A,Bq), {W, H, name:f}), G.seg(A, voet), G.pt(voet, 'E', {lx:3, ly:4}), G.am(voet, d0, d0+90, {style:'right'}), G.seg(Bq, voet2), G.pt(voet2, 'F', {lx:3, ly:-3}), G.am(voet2, d0+180, d0+270, {style:'right'})],
        sleutelUitleg:[`${rN(g)} ${EV} ${rN(h)} · ${rN(f)} ${SN} ${rN(g)} · ${nA}E ${LR} ${rN(g)}`],
        meet:[{lab:`|${nA}E|`, waarde:dist(A, voet)/10, eenheid:'cm'}, {lab:`|${nB}F|`, waarde:dist(Bq, voet2)/10, eenheid:'cm'}] };
    })
  ]
};

/* ---- 15_def.js ---- */
/* ============================================================
   2. DEFINITIES
   ============================================================ */
const DEFS = {
  sn:{naam:'snijdende rechten', def:'Snijdende rechten zijn rechten die in eenzelfde vlak liggen en precies één punt gemeenschappelijk hebben.',
    groepen:[KW.eenPunt], kort:'precies één punt gemeenschappelijk'},
  se:{naam:'strikt evenwijdige rechten', def:'Strikt evenwijdige rechten zijn rechten die in eenzelfde vlak liggen en geen enkel punt gemeenschappelijk hebben.',
    groepen:[KW.vlak, KW.geenPunt], verboden:[[/niet (in )?(hetzelfde|eenzelfde|één) vlak/, 'Let op: evenwijdige rechten liggen wél in eenzelfde vlak.']], kort:'in eenzelfde vlak en geen enkel punt gemeenschappelijk'},
  sv:{naam:'samenvallende rechten', def:'Samenvallende rechten zijn rechten die alle punten gemeenschappelijk hebben.', groepen:[KW.allePunten], kort:'alle punten gemeenschappelijk'},
  ev:{naam:'evenwijdige rechten', def:'Evenwijdige rechten zijn rechten die strikt evenwijdig zijn of samenvallen.',
    groepen:[[/strikt/, 'dat ze strikt evenwijdig kunnen zijn'], [/samenval|samen ?vallen|samenvallend|vallen samen/, 'dat ze ook kunnen samenvallen']], kort:'strikt evenwijdig of samenvallend'},
  lr:{naam:'loodrechte rechten', def:'Loodrechte rechten zijn snijdende rechten die een rechte hoek vormen.', groepen:[KW.snijden, KW.hoek90], kort:'snijdend en een rechte hoek'},
  kr:{naam:'kruisende rechten', def:'Kruisende rechten zijn rechten die niet in eenzelfde vlak liggen.', groepen:[KW.nietVlak],
    verboden:[[/(precies|juist) (één|1|een) punt/, 'Kruisende rechten hebben geen enkel punt gemeenschappelijk.']], kort:'niet in eenzelfde vlak'}
};
const DEF_BEGIN = k => DEFS[k].naam[0].toUpperCase() + DEFS[k].naam.slice(1) + ' zijn rechten die …';

SEC.def = { id:'def', ic:'def', nav:'Definities', title:'Definities: hoe liggen twee rechten?',
  cheat:`<h3>Spiekbriefje</h3><table>${['sn','lr','se','sv','ev','kr'].map(k=>`<tr><td><b>${DEFS[k].naam}</b></td><td>${DEFS[k].def}</td></tr>`).join('')}</table>`,
  tip:'Een definitie zegt precies wat iets is, met alle voorwaarden en niet meer. Leer de kernwoorden: <b>eenzelfde vlak</b>, <b>precies één</b>, <b>geen enkel</b>, <b>alle</b> punten gemeenschappelijk.',
  cards:[
  { title:'Sleep de kernwoorden op hun plaats', lvl:1, instr:'Sleep (of tik) het juiste stukje naar elk vakje.', build:(b, st, save, key)=>{
      const R = makeR(st);
      const lines = R.shuffle([
        {pre:'Snijdende rechten liggen in eenzelfde vlak en hebben', ans:'precies één punt gemeenschappelijk'},
        {pre:'Strikt evenwijdige rechten liggen in eenzelfde vlak en hebben', ans:'geen enkel punt gemeenschappelijk'},
        {pre:'Samenvallende rechten hebben', ans:'alle punten gemeenschappelijk'},
        {pre:'Loodrechte rechten zijn snijdende rechten die', ans:'een rechte hoek vormen'},
        {pre:'Kruisende rechten zijn rechten die', ans:'niet in eenzelfde vlak liggen'}]);
      bankEx(b, st.bank || (st.bank = {}), save, key+'bank', lines.map(l=>({pre:l.pre+'&nbsp;', ans:l.ans})), R.shuffle(lines.map(l=>l.ans).concat(['in twee vlakken liggen'])));
    }},
  { title:'Welke rechten zijn het?', lvl:1, instr:'Lees de beschrijving. Welke soort rechten is het?', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const opts = ['sn','lr','se','sv','ev','kr'].map(k=>[k, DEFS[k].naam.replace(' rechten','')]);
      const items = [
        ['sn', 'Twee rechten in hetzelfde vlak met één snijpunt, maar zonder rechte hoek.'],
        ['se', 'Twee rechten in hetzelfde vlak die elkaar nergens raken, hoe ver je ze ook verlengt.'],
        ['sv', 'Twee rechten die precies op elkaar liggen.'],
        ['kr', 'Twee rechten die niet in één vlak liggen. Ze raken elkaar nooit.'],
        ['lr', 'Twee rechten die elkaar snijden onder een hoek van 90°.']];
      R.shuffle(items).slice(0, 4).forEach(([k, t], i)=>qChoice(g, st, save, 'w'+i, {nr:(i+1)+'.', html:t, opts:opts.filter(o=>o[0]!=='ev'), ans:k, why:DEFS[k].def}));
    }},
  { title:'Waar of niet waar?', lvl:2, instr:'Denk na over de definities. Twijfel je? Maak een kleine schets op papier.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const items = [
        ['Twee loodrechte rechten zijn altijd snijdend.', true, 'Loodrechte rechten zijn snijdende rechten met een rechte hoek.'],
        ['Twee snijdende rechten zijn altijd loodrecht.', false, 'Snijdende rechten kunnen elke hoek vormen; alleen bij 90° zijn ze loodrecht.'],
        ['Samenvallende rechten zijn evenwijdig.', true, 'Evenwijdig = strikt evenwijdig óf samenvallend.'],
        ['Als a ⫽ b, dan hebben a en b geen enkel punt gemeenschappelijk.', false, 'a en b kunnen ook samenvallen: dan hebben ze alle punten gemeenschappelijk.'],
        ['Twee rechten zonder gemeenschappelijk punt zijn altijd evenwijdig.', false, 'In de ruimte kunnen ze ook kruisend zijn: dan liggen ze niet in eenzelfde vlak.'],
        ['Kruisende rechten liggen in eenzelfde vlak.', false, 'Kruisende rechten liggen juist níet in eenzelfde vlak.'],
        ['Twee rechten in eenzelfde vlak zijn snijdend of evenwijdig.', true, 'In een vlak zijn er maar twee mogelijkheden: ze snijden elkaar of niet (evenwijdig).'],
        ['Als a ∦ b, dan hebben a en b precies één punt gemeenschappelijk.', true, '∦ betekent snijdend: precies één snijpunt.'],
        ['Strikt evenwijdige rechten kunnen in verschillende vlakken liggen.', false, 'Strikt evenwijdige rechten liggen altijd in eenzelfde vlak. Anders zijn ze kruisend.']];
      R.shuffle(items).slice(0, 6).forEach(([t, w, u], i)=>qChoice(g, st, save, 't'+i, {nr:(i+1)+'.', html:t, opts:[['w','waar'], ['n','niet waar']], ans:w ? 'w' : 'n', why:u}));
    }},
  { title:'Schrijf de definitie zelf', lvl:2, instr:'Schrijf in je eigen woorden, maar met de juiste kernwoorden. De computer zoekt die kernwoorden.', build:(b, st, save)=>{
      const R = makeR(st); const ks = R.shuffle(['sn','se','lr','kr','sv','ev']).slice(0, 2);
      ks.forEach((k, i)=>defQ(b, st, save, 'd'+i, {nr:(i+1)+'.', html:`Wat zijn <b>${DEFS[k].naam}</b>?`, def:DEFS[k].def, groepen:DEFS[k].groepen, verboden:DEFS[k].verboden, begin:DEF_BEGIN(k)}));
    }},
  { title:'Wat ontbreekt er in de definitie?', lvl:3, instr:'Elke definitie hieronder is niet volledig of niet juist. Kies wat er mis is.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const items = [
        ['Strikt evenwijdige rechten zijn rechten die geen enkel punt gemeenschappelijk hebben.', [['a','"in eenzelfde vlak" ontbreekt'], ['b','"precies één punt" ontbreekt'], ['c','er is niets mis']], 'a', 'Zonder "in eenzelfde vlak" zouden ook kruisende rechten strikt evenwijdig zijn.'],
        ['Loodrechte rechten zijn rechten die een rechte hoek vormen.', [['a','"snijdende" ontbreekt'], ['b','"in eenzelfde vlak" ontbreekt'], ['c','er is niets mis']], 'a', 'Het zijn snijdende rechten die een rechte hoek vormen. Kruisende rechten in een kubus kunnen ook "haaks" lopen, maar ze snijden niet.'],
        ['Evenwijdige rechten zijn rechten die nooit snijden.', [['a','samenvallende rechten horen er ook bij'], ['b','"loodrecht" ontbreekt'], ['c','er is niets mis']], 'a', 'Evenwijdig = strikt evenwijdig of samenvallend. En "nooit snijden" geldt ook voor kruisende rechten.'],
        ['Kruisende rechten zijn rechten die elkaar kruisen in één punt.', [['a','kruisende rechten hebben geen punt gemeenschappelijk'], ['b','"loodrecht" ontbreekt'], ['c','er is niets mis']], 'a', 'In het dagelijks leven zeggen we "kruisen" voor snijden, maar in de wiskunde liggen kruisende rechten niet in eenzelfde vlak en hebben ze geen punt gemeenschappelijk.']];
      R.shuffle(items).slice(0, 3).forEach(([t, o, a, w], i)=>qChoice(g, st, save, 'f'+i, {nr:(i+1)+'.', html:`<i>${t}</i>`, opts:o, ans:a, why:w}));
    }}
  ]
};

/* ---- 20_ruimte.js ---- */
/* ============================================================
   3. RECHTEN IN DE RUIMTE (kubus, balk, huis)
   ============================================================ */
/* kies paren van rechten door hoekpunten met een mooie mix van liggingen */
function ruimteParen(F, R, n, o={}){
  const E = F.M.E.map(e=>e.slice()); const V = F.M.V.length;
  let kand = [];
  const lijnen = o.diag ? (()=>{ const L = []; for(let i=0;i<V;i++) for(let j=i+1;j<V;j++) L.push([i,j]); return L; })() : E;
  for(let i=0;i<lijnen.length;i++) for(let j=i+1;j<lijnen.length;j++){ const p = lijnen[i], q = lijnen[j];
    if(p.some(x=>q.includes(x)) && R.f() < .5) continue; kand.push({p, q, rel:F.rel(p, q)}); }
  kand = kand.filter(k=>k.rel!=='sv');
  const soorten = o.soorten || ['ev','lr','kr','sn']; const uit = [];
  for(let k=0; uit.length < n && k < 40; k++){ const s = soorten[k % soorten.length]; const c = R.shuffle(kand.filter(x=>x.rel===s && !uit.includes(x)))[0]; if(c) uit.push(c); }
  return R.shuffle(uit);
}
const ribNaam = (F, p) => F.N[p[0]] + F.N[p[1]];

SEC.ruimte = { id:'ruimte', ic:'kubus', nav:'Rechten in de ruimte', title:'Rechten in de ruimte: kruisende rechten',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>in eenzelfde vlak</b></td><td>snijdend (${SN}), loodrecht (${LR}) of evenwijdig (${EV})</td></tr>
    <tr><td><b>niet in eenzelfde vlak</b></td><td>kruisend: geen enkel punt gemeenschappelijk en niet evenwijdig</td></tr>
    <tr><td>tip</td><td>Zoek een zijvlak (of een ander vlak) dat beide rechten bevat. Vind je er geen, dan kruisen ze.</td></tr></table>
    <p>Onzichtbare ribben teken je in stippellijn.</p>`,
  tip:'Draai de figuur met je muis of vinger. Raak een vraag aan: de twee rechten worden oranje en blauw gekleurd.',
  cards:[
  { title:'Ontdek de kubus', lvl:1, instr:`Kies ${EV} (evenwijdig), ${LR} (loodrecht) of kruisend. Raak een vraag aan om de rechten te kleuren.`, build:(b, st, save)=>{
      const R = makeR(st); const N = R.letters(8);
      const [L, Rt] = naast2(b, true); const F = ruimteFig(L, {soort:'kubus', namen:N});
      const g = el('div','rel-grid'); Rt.append(g);
      ruimteParen(F, R, 6, {soorten:['ev','lr','kr']}).forEach((x, i)=>ruimteQ(g, st, save, 'k'+i, F, x.p, x.q, {nr:(i+1)+'.', opts:REL3_OPTS.filter(o=>o[0]!=='sn')}));
    }},
  { title:'Klik de ribben aan', lvl:2, instr:'Klik op de ribben in de figuur. Klik nog eens om een ribbe weer weg te halen.', build:(b, st, save)=>{
      const R = makeR(st); const N = R.letters(8); const soort = R.pick(['kubus','balk']);
      const row = el('div','fig-row'); b.append(row);
      [['kr','kruisend met'], ['ev','evenwijdig met']].forEach(([rel, woord], k)=>{
        const c = el('div','fig-card'); row.append(c); const s = st['r'+k] || (st['r'+k] = {sel:[]});
        const ei = R.int(0, 11);
        const tgt = () => F.M.E[ei];
        c.append(el('div','q-text block', `<span class="q-num">${'ab'[k]}.</span>Klik alle ribben die <b>${woord}</b> [${ribNaam({N}, vorm3D(soort).E[ei])}] zijn.`));
        const F = ruimteFig(c, {soort, namen:N, klik:(i, sel)=>{ s.sel = [...sel]; save(); fb.className='fb'; fb.textContent=''; lijst(); }});
        F.kleur({[F.M.E[ei].join('-')]:'#1fa6ab'});
        const ls = el('div','r3d-lijst'); c.append(ls);
        const lijst = ()=>{ ls.innerHTML = '<span>Gekozen:</span>' + ([...F.sel()].map(i=>`<span class="chip0">${F.ribbe(i)}</span>`).join('') || ' <i>nog niets</i>'); };
        F.setSel(s.sel); lijst();
        const act = el('div','q-act'); const btn = el('button','btn','Controleer'); btn.type='button'; act.append(btn); c.append(act); const fb = el('div','fb'); c.append(fb);
        const qid = QID('r'+k); CLvraag(qid);
        const juist = F.M.E.map((e, i)=>i).filter(i=>i!==ei && F.rel(F.M.E[i], tgt())===rel);
        btn.addEventListener('click', ()=>{ const sel = [...F.sel()]; const mis = juist.filter(i=>!sel.includes(i)), teveel = sel.filter(i=>!juist.includes(i));
          const ok = !mis.length && !teveel.length; fb.className = 'fb ' + (ok ? 'ok' : 'bad');
          fb.innerHTML = ok ? `✅ Juist! Er zijn ${juist.length} ribben ${woord} [${ribNaam(F, tgt())}].` : `❌ ${teveel.length ? `Niet juist: ${teveel.map(F.ribbe).join(', ')}. ` : ''}${mis.length ? `Je mist er nog ${mis.length}.` : ''} ${rel==='kr' ? 'Kruisend = niet in eenzelfde zijvlak (of ander vlak) en niet evenwijdig.' : 'Evenwijdige ribben lopen in dezelfde richting.'}`;
          CLres(qid, ok); });
        c._toets = { juist, zet:()=>{ F.setSel(juist); s.sel = juist.slice(); } , btn };
      });
    }},
  { title:'Rechten door hoekpunten', lvl:2, instr:`Nu ook rechten door twee hoekpunten die geen ribbe zijn (zoals diagonalen). Kies het best passende: ${EV}, ${SN}, ${LR} of kruisend.`, build:(b, st, save)=>{
      const R = makeR(st); const N = R.letters(8);
      const [L, Rt] = naast2(b, true); const F = ruimteFig(L, {soort:R.pick(['kubus','balk']), namen:N});
      const g = el('div','rel-grid'); Rt.append(g);
      ruimteParen(F, R, 6, {diag:true}).forEach((x, i)=>ruimteQ(g, st, save, 'd'+i, F, x.p, x.q, {nr:(i+1)+'.'}));
    }},
  { title:'Een huis met een zadeldak', lvl:2, instr:'Een huis als ruimtefiguur. De nok is de bovenste ribbe van het dak.', build:(b, st, save)=>{
      const R = makeR(st); const N = R.letters(10);
      const [L, Rt] = naast2(b, true); const F = ruimteFig(L, {soort:'huis', namen:N});
      const g = el('div','rel-grid'); Rt.append(g);
      ruimteParen(F, R, 6).forEach((x, i)=>ruimteQ(g, st, save, 'h'+i, F, x.p, x.q, {nr:(i+1)+'.'}));
      const nok = F.M.E.findIndex(e=>e[0]===8 && e[1]===9);
      const nk = F.M.E[nok]; const tel = rel => F.M.E.filter((e, i)=>i!==nok && F.rel(e, nk)===rel).length;
      qBlock(Rt, st, save, 'n', {nr:'7.', html:`Hoeveel ribben zijn <b>kruisend</b> met de nok ${N[8]}${N[9]}? [[0]]`, size:'xs', mode:'numeric',
        check:v=>({ok:parseNum(v[0])===tel('kr'), msg:'Overloop alle ribben: welke liggen niet samen met de nok in een vlak?'}), sol:`${tel('kr')} ribben.`, toets:{v:[String(tel('kr'))]}});
    }},
  { title:'In en rond de klas', lvl:2, instr:'Denk aan je klaslokaal als een balk. Stel elke rand voor als een rechte.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const items = [
        ['de rand tussen de vloer en het bord, en de rand tussen het plafond en het bord', 'ev', 'Ze liggen allebei in het vlak van de bordmuur en snijden niet.'],
        ['de rand tussen de vloer en het bord, en een verticale hoekrand van de bordmuur', 'lr', 'Ze snijden elkaar in een hoek van de vloer onder 90°.'],
        ['de rand tussen de vloer en het bord, en de rand tussen het plafond en de achtermuur', 'ev', 'Ze liggen allebei in een vlak schuin door de klas en lopen in dezelfde richting.'],
        ['de rand tussen de vloer en het bord, en een verticale hoekrand van de achtermuur', 'kr', 'Er is geen vlak dat beide randen bevat: ze kruisen.'],
        ['een spoorweg en een brug die er dwars over gaat', 'kr', 'De brug ligt hoger: ze liggen niet in eenzelfde vlak en raken elkaar niet.'],
        ['de kabel van een kabelbaan en een weg in het dal eronder, dwars op de kabel', 'kr', 'Ze liggen op een andere hoogte en raken elkaar niet: kruisend.'],
        ['twee sporen van vliegtuigen op dezelfde hoogte die elkaar raken', 'sn', 'Op dezelfde hoogte liggen ze in één vlak en ze hebben een punt gemeenschappelijk.'],
        ['de twee rails van een spoorweg', 'ev', 'Ze liggen in hetzelfde vlak en raken elkaar nooit.']];
      R.shuffle(items).slice(0, 6).forEach(([t, a, w], i)=>qChoice(g, st, save, 'c'+i, {nr:(i+1)+'.', html:t[0].toUpperCase()+t.slice(1)+': …', opts:REL3_OPTS, sym:true, ans:a, why:w}));
    }},
  { title:'Tel de ribben', lvl:3, instr:'Kies een ribbe en tel: hoeveel ribben zijn evenwijdig, snijdend (of loodrecht) en kruisend ermee?', build:(b, st, save)=>{
      const R = makeR(st); const soort = R.pick(['balk','huis']); const N = R.letters(soort==='huis' ? 10 : 8);
      const [L, Rt] = naast2(b, true); const F = ruimteFig(L, {soort, namen:N});
      const ei = R.int(0, F.M.E.length-1); const e0 = F.M.E[ei]; F.kleur({[e0.join('-')]:'#1fa6ab'});
      const t = {ev:0, sn:0, kr:0}; F.M.E.forEach((e, i)=>{ if(i===ei) return; const r = F.rel(e, e0); t[r==='lr' ? 'sn' : r]++; });
      qBlock(Rt, st, save, 't', {html:`De ribbe [${ribNaam(F, e0)}] is blauw.<br>Evenwijdig: [[0]] ribben<br>Snijdend (ook loodrecht): [[1]] ribben<br>Kruisend: [[2]] ribben`, block:true, size:'xs', mode:'numeric',
        check:v=>{ const f = [t.ev, t.sn, t.kr].map((x, i)=>parseNum(v[i])===x); const s = [0,1,2].reduce((a,i)=>a+(parseNum(v[i])||0),0);
          return {ok:f.every(Boolean), fields:f, msg: s!==F.M.E.length-1 ? `Samen moeten het er ${F.M.E.length-1} zijn (alle ribben behalve de blauwe zelf).` : 'Draai de figuur en controleer per ribbe.'}; },
        sol:`${t.ev} evenwijdig, ${t.sn} snijdend en ${t.kr} kruisend: samen ${F.M.E.length-1}.`, toets:{v:[t.ev, t.sn, t.kr].map(String)}});
      qChoice(Rt, st, save, 'w', {html:'Waarom moeten de drie aantallen samen altijd het aantal andere ribben geven?', opts:[['a','Elke andere ribbe is evenwijdig, snijdend of kruisend met de blauwe.'], ['b','Omdat er evenveel van elke soort zijn.'], ['c','Omdat kruisende ribben ook snijdend zijn.']], ans:'a', why:'Twee rechten in de ruimte zijn altijd evenwijdig, snijdend of kruisend: er is geen vierde mogelijkheid.'});
    }}
  ]
};

/* ---- 30_tekenen.js ---- */
/* ============================================================
   4. EVENWIJDIGE EN LOODLIJNEN TEKENEN
   ============================================================ */
const TOOLS_T = ['pencil','eraser','label','arc','geo'];
/* rechte g en een punt Q op afstand a (mm) ervan, netjes binnen het blad */
function lijnEnPunt(R, W=200, H=115, o={}){
  for(let k=0; k<200; k++){
    const d = o.d!=null ? o.d : R.pick([R.int(-30, -5), R.int(5, 30), R.int(60, 80), R.int(100, 120)]);
    const p = P(R.int(80, 120), R.int(50, 70)); const a = o.a || R.int(25, 42); const kant = R.pick([1, -1]);
    const F = polar(p, R.int(-35, 35), d); const Q = polar(F, a, d + 90*kant);
    if(Q.x < 20 || Q.x > W-20 || Q.y < 14 || Q.y > H-14) continue;
    return {L:{p, d}, Q, F, a};
  }
  return {L:{p:P(100,70), d:0}, Q:P(100,35), F:P(100,70), a:35};
}
const lijnGiven = (L, naam, W=200, H=115) => lineObj(L.p, L.d, {W, H, name:naam, nt:.05});

SEC.tekenen = { id:'tekenen', ic:'teken', nav:'Evenwijdigen en loodlijnen tekenen', title:'Evenwijdige rechten en loodlijnen tekenen',
  cheat:`<h3>Spiekbriefje: werken met de geodriehoek</h3><table>
    <tr><td><b>evenwijdige door Q</b></td><td>Leg de tekenzijde op de rechte. Schuif langs een hulplijn tot de tekenzijde door Q gaat. Trek de lijn.</td></tr>
    <tr><td><b>loodlijn uit Q</b></td><td>Leg de nullijn (de lijn door 0) op de rechte. Schuif tot de tekenzijde door Q gaat. Trek de lijn tot op de rechte.</td></tr>
    <tr><td><b>voetpunt</b></td><td>het snijpunt van de loodlijn met de rechte: zet er een punt en een naam</td></tr>
    <tr><td><b>∟</b></td><td>zet altijd het teken voor een rechte hoek bij een loodlijn</td></tr></table>`,
  tip:'Op het tekenblad: sleep de geodriehoek in het midden, draai aan de knop. Met het potlood trek je een lijn langs een rand. Met het hoekgereedschap tik je twee keer in een rechte hoek voor ∟.',
  cards:[
  { title:'Teken de evenwijdige', lvl:1, build:(b, st, save)=>{
      const R = makeR(st); const T = lijnEnPunt(R); const [g] = lowN(R, 1); const [nQ] = R.letters(1);
      qBlock(b, st, save, 'e', {block:true, demoFirst:true, html:`Teken door ${nQ} de rechte evenwijdig met ${rN(g)}.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[lijnGiven(T.L, g), ptOff(T.Q, T.L.d+90, nQ)]},
        check:(v, c, B)=>chkEv(B, {Q:T.Q, Qn:nQ, d:T.L.d, Ln:rN(g), lvl:1}),
        demo:()=>DW.ev(T.Q, T.L, nQ, rN(g)), sol:`De rechte door ${nQ} loopt in dezelfde richting als ${rN(g)}.`, toets:{u:solEv(T.Q, T.L.d)}});
    }},
  { title:'Teken de loodlijn', lvl:1, build:(b, st, save)=>{
      const R = makeR(st); const T = lijnEnPunt(R); const [g] = lowN(R, 1); const [nQ, nF] = R.letters(2);
      qBlock(b, st, save, 'l', {block:true, demoFirst:true, html:`Teken de loodlijn uit ${nQ} op ${rN(g)}. Noem het voetpunt ${nF} en zet het teken ∟.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[lijnGiven(T.L, g), ptOff(T.Q, dirAng(T.F, T.Q), nQ)]},
        check:(v, c, B)=>chkLood(B, {Q:T.Q, Qn:nQ, L:T.L, Ln:rN(g), voetN:nF, lvl:1}),
        demo:()=>DW.lood(T.Q, T.L, nQ, rN(g), nF), sol:`De loodlijn staat onder 90° op ${rN(g)}; ${nF} is het snijpunt.`, toets:{u:solLood(T.Q, T.L, nF)}});
    }},
  { title:'Vier rechten bij één rechte', lvl:2, instr:'Lees de opdracht in woorden én in symbolen. Geef elke rechte haar naam (met het labelgereedschap) en zet ∟ bij elke loodrechte stand.', build:(b, st, save)=>{
      const R = makeR(st); const W = 200, H = 120; const d = R.int(-12, 12); const p = P(100, 62);
      const L = {p, d}; const [g, a, bb, c] = lowN(R, 4); const [nA, nB, nD] = R.letters(3);
      const A = polar(polar(p, R.int(-80, -55), d), R.int(28, 40), d+90), Bq = polar(polar(p, R.int(-15, 15), d), R.int(-40, -26), d+90), D = polar(polar(p, R.int(45, 70), d), R.int(28, 40), d+90);
      const Lb = {p:Bq, d:d+90};
      qBlock(b, st, save, 'v', {block:true, html:`Teken:<br>• de rechte ${rN(a)} door ${nA} met ${rN(a)} ${EV} ${rN(g)};<br>• de rechte ${rN(bb)} door ${nB} met ${rN(bb)} ${LR} ${rN(g)};<br>• de rechte ${rN(c)} door ${nD} met ${rN(c)} ${LR} ${rN(bb)}.`,
        board:{w:W, h:H, tools:TOOLS_T, given:[lineObj(p, d, {W, H, name:g, nt:.05}), ptOff(A, d+135, nA), ptOff(Bq, d-45, nB), ptOff(D, d+45, nD)]},
        check:(v, cc, B)=>{
          let r = chkEv(B, {Q:A, Qn:nA, d, Ln:rN(g), naam:a, lvl:2}); if(!r.ok) return Object.assign(r, {msg:`Rechte ${rN(a)}: ` + r.msg});
          const rb = CR.rechte(B, Bq, d+90, 1); if(!rb || rb.fout || rb.naast || rb.kort) return {ok:false, msg:`Rechte ${rN(bb)}: ` + crMsg(rb, 'loodrecht', nB)};
          const X = voetOp(Bq, L); const tips = [];
          if(!CR.naamBij(B, rb.s, bb)) tips.push(`geef de rechte door ${nB} de naam ${bb}`);
          if(!CR.recht(B, X)) tips.push(`zet ∟ waar ${rN(bb)} en ${rN(g)} elkaar snijden`);
          const rc = CR.rechte(B, D, d, 1); if(!rc || rc.fout || rc.naast || rc.kort) return {ok:false, msg:`Rechte ${rN(c)}: ` + crMsg(rc, 'loodrecht', nD).replace('de gegeven rechte', rN(bb))};
          if(!CR.naamBij(B, rc.s, c)) tips.push(`geef de rechte door ${nD} de naam ${c}`);
          const Y = voetOp(D, Lb); if(segDist(Y, rc.s.a, rc.s.b) > 1.2) tips.push(`laat ${rN(c)} doorlopen tot ze ${rN(bb)} snijdt`); else if(!CR.recht(B, Y)) tips.push(`zet ∟ waar ${rN(c)} en ${rN(bb)} elkaar snijden`);
          if(tips.length) return bijna(2, tips.join(', ') + '.');
          return {ok:true, msg:`Juist! Zie je het? ${rN(c)} ${LR} ${rN(bb)} en ${rN(g)} ${LR} ${rN(bb)}, dus ${rN(c)} ${EV} ${rN(g)}: en ook ${rN(c)} ${EV} ${rN(a)}.`}; },
        demo:()=>[...DW.ev(A, L, nA, rN(g)), ...DW.lood(Bq, L, nB, rN(g)), ...DW.lood(D, Lb, nD, rN(bb))],
        sol:`${rN(a)} en ${rN(c)} lopen evenwijdig met ${rN(g)}; ${rN(bb)} staat er loodrecht op.`,
        toets:{u:[...solEv(A, d, a, W, H), segDoor(Bq, d+90, W, H), amR(voetOp(Bq, L), d, d+90), uLb(polar(polar(Bq, 10, d+90), 3.5, d+180), bb), ...solEv(D, d, c, W, H), amR(voetOp(D, Lb), d, d+90)]}});
    }},
  { title:'Een loodlijn in een driehoek', lvl:2, instr:'De loodlijn uit een hoekpunt op de overstaande zijde (of het verlengde ervan) heet ook de hoogtelijn.', build:(b, st, save)=>{
      const R = makeR(st); const [nA, nB, nD, nE] = R.letters(4); const d0 = R.int(-10, 10);
      const B0 = P(R.int(30, 45), R.int(85, 95)), D0 = polar(B0, R.int(110, 130), d0); const stomp = R.f() < .35;
      const A0 = polar(polar(B0, stomp ? R.int(-25, -10) : R.int(35, 80), d0), R.int(55, 68), d0+90);
      const L = {p:B0, d:d0}; const F = voetOp(A0, L);
      const given = [G.seg(B0, D0), G.seg(B0, A0), G.seg(A0, D0), ptOff(A0, 90+d0, nA), ptEnd(B0, D0, nB), ptEnd(D0, B0, nD)];
      qBlock(b, st, save, 'h', {block:true, html:`Teken de loodlijn uit ${nA} op ${nB}${nD}. Noem het voetpunt ${nE} en zet het teken ∟.${stomp ? ' <i>Tip: verleng eerst de zijde.</i>' : ''}`,
        board:{w:200, h:115, tools:TOOLS_T, given},
        check:(v, c, B)=>chkLood(B, {Q:A0, Qn:nA, L, Ln:nB+nD, voetN:nE, lvl:2, okMsg:`Juist! [${nA}${nE}] is de hoogtelijn uit ${nA}.`}),
        demo:()=>DW.lood(A0, L, nA, nB+nD, nE), sol:`Het voetpunt ${nE} ligt ${stomp ? 'op het verlengde van' : 'op'} [${nB}${nD}].`, toets:{u:[...solLood(A0, L, nE), ...(stomp ? [{t:'seg', x1:B0.x, y1:B0.y, x2:polar(B0, -30, d0).x, y2:polar(B0, -30, d0).y}] : [])]}});
    }},
  { title:'Parkeervakken tekenen', lvl:2, instr:'De gemeente schildert nieuwe parkeervakken. Schaal: 1 cm op het blad is 1 m in het echt.', build:(b, st, save)=>{
      const R = makeR(st); const W = 200, H = 115; const d = R.int(-8, 8); const p = P(100, 92); const L = {p, d};
      const [nQ, nR] = R.letters(2); const xq = R.int(-70, -50), br = R.pick([25, 27, 30]);
      const Q = polar(p, xq, d); const Rq = polar(p, xq + br, d);
      const given = [lineObj(p, d, {W, H, name:''}), G.txt(polar(polar(p, 70, d), 5, d-90), 'stoeprand'), ptOff(Q, d-90, nQ), ptOff(Rq, d-90, nR)];
      qBlock(b, st, save, 'p', {block:true, html:`De lijnen van een parkeervak staan loodrecht op de stoeprand. Teken de lijn door ${nQ} en de lijn door ${nR} (allebei ${LR} stoeprand). Hoe breed is het parkeervak in het echt? [[0]] m`, size:'xs', mode:'decimal',
        board:{w:W, h:H, tools:TOOLS_T, given},
        check:(v, c, B)=>{ const r1 = CR.rechte(B, Q, d+90, 1), r2 = CR.rechte(B, Rq, d+90, 1);
          if(!r1 || r1.fout || r1.naast || r1.kort) return {ok:false, msg:crMsg(r1, 'loodrecht', nQ)};
          if(!r2 || r2.fout || r2.naast || r2.kort) return {ok:false, msg:crMsg(r2, 'loodrecht', nR)};
          const x = parseNum(v[0]); if(Math.abs(x - br/10) > .051) return {ok:false, fields:[false], msg:`Meet de afstand tussen de twee lijnen: van ${nQ} tot ${nR}. 1 cm op het blad = 1 m.`};
          if(!CR.recht(B, Q) || !CR.recht(B, Rq)) return bijna(2, 'zet ∟ bij de stoeprand.');
          return {ok:true, fields:[true], msg:`Juist: de lijnen zijn evenwijdig (allebei ${LR} stoeprand) en het vak is ${fmtN(br/10)} m breed.`}; },
        demo:()=>[...DW.lood(polar(Q, 40, d+90), L, nQ, 'de stoeprand'), ...DW.lood(polar(Rq, 40, d+90), L, nR, 'de stoeprand')],
        sol:`Twee loodlijnen op de stoeprand. Breedte: ${fmtN(br/10)} cm op het blad = ${fmtN(br/10)} m.`,
        toets:{v:[fmtN(br/10)], u:[segDoor(Q, d+90, W, H), amR(Q, d, d+90), segDoor(Rq, d+90, W, H), amR(Rq, d, d+90)]}});
      qChoice(b, st, save, 'w', {html:'Waarom zijn de twee lijnen van het parkeervak evenwijdig?', opts:[['a','Ze staan allebei loodrecht op de stoeprand.'], ['b','Ze zijn even lang.'], ['c','Ze snijden de stoeprand.']], ans:'a', why:'Twee rechten die loodrecht staan op dezelfde rechte, zijn evenwijdig.'});
    }},
  { title:'Teken een rechthoek', lvl:3, instr:'Een rechthoek heeft vier rechte hoeken. Gebruik loodlijnen en meet.', build:(b, st, save)=>{
      const R = makeR(st); const [nA, nB, nD, nE] = R.letters(4); const d = R.int(-15, 15); const Lab = R.int(60, 80), h = 10*R.int(3, 4);
      const A = P(R.int(45, 60), R.int(85, 95)); const Bq = polar(A, Lab, d);
      const D = polar(Bq, h, d+90), E = polar(A, h, d+90);
      qBlock(b, st, save, 'r', {block:true, html:`Teken de rechthoek ${nA}${nB}${nD}${nE} met |${nB}${nD}| = ${fmtN(h/10)} cm. Zet ${nD} en ${nE} boven [${nA}${nB}] en zet het teken ∟ in de vier hoeken.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[G.seg(A, Bq), ptEnd(A, Bq, nA), ptEnd(Bq, A, nB)]},
        check:(v, c, B)=>{ for(const [n, X] of [[nD, D], [nE, E]]){ const r = CK.needPt(B, n); if(r.err) return {ok:false, msg:r.err};
            if(dist(r.p, X) > 1.6) return {ok:false, msg:`${n} staat niet goed. ${n===nD ? `Teken in ${nB} de loodlijn op [${nA}${nB}] en meet ${fmtN(h/10)} cm vanaf ${nB}.` : `Teken in ${nA} de loodlijn op [${nA}${nB}] en meet ${fmtN(h/10)} cm vanaf ${nA}.`}`}; }
          const pD = B.pt(nD), pE = B.pt(nE);
          if(!CK.hasSeg(B, Bq, pD) || !CK.hasSeg(B, pD, pE) || !CK.hasSeg(B, pE, A)) return {ok:false, msg:'De punten staan goed. Teken nu ook de zijden van de rechthoek.'};
          const n = [A, Bq, pD, pE].filter(V=>CR.recht(B, V)).length; if(n < 4) return bijna(3, `zet het teken ∟ in alle vier de hoeken (je hebt er ${n}).`);
          return {ok:true, msg:`Juist! ${nA}${nB} ${EV} ${nE}${nD} en ${nA}${nE} ${EV} ${nB}${nD}.`}; },
        demo:()=>[...DW.lood(D, {p:A, d}, nD, `${nA}${nB}`), {say:`Meet ${fmtN(h/10)} cm vanaf ${nB} en zet ${nD}.`, pt:D, name:nD, lx:3, ly:-3}, ...DW.lood(E, {p:A, d}, nE, `${nA}${nB}`), {pt:E, name:nE, lx:-3, ly:-3}, {line:[D, E]}, {wait:900}],
        sol:`${nD} en ${nE} liggen ${fmtN(h/10)} cm boven ${nB} en ${nA}.`,
        toets:{u:[{t:'seg', x1:Bq.x, y1:Bq.y, x2:D.x, y2:D.y}, {t:'seg', x1:D.x, y1:D.y, x2:E.x, y2:E.y}, {t:'seg', x1:E.x, y1:E.y, x2:A.x, y2:A.y}, uPt(D, nD), uPt(E, nE), amR(A, d, d+90), amR(Bq, d+90, d+180), amR(D, d+180, d+270), amR(E, d+270, d+360)]}});
    }},
  papierKaart('Op papier: evenwijdigen en loodlijnen', 2, R=>{
      const W = 180, H = 120; const d = R.int(-12, 12); const p = P(90, 85); const [g, a] = lowN(R, 2); const [nA, nB] = R.letters(2);
      const A = polar(polar(p, R.int(-60, -35), d), R.int(35, 55), d+90), Bq = polar(polar(p, R.int(25, 55), d), R.int(30, 60), d+90);
      const L = {p, d}; const F = voetOp(A, L), F2 = voetOp(Bq, L);
      const X = lineInter(Bq, polar(Bq, 10, d+90), A, polar(A, 10, d));
      return { w:W, h:H, given:[lineObj(p, d, {W, H, name:g}), ptOff(A, d+135, nA), ptOff(Bq, d+45, nB)],
        stappen:[`Teken door ${nA} de rechte ${a} evenwijdig met ${g}.`, `Teken de loodlijn uit ${nB} op ${g}. Noem het voetpunt E. Zet het teken ∟.`, `Noem het snijpunt van de loodlijn met ${a} het punt F. Zet ook daar ∟: waarom mag dat?`, `Meet |${nB}E| en |FE|.`],
        sleutel:[lineObj(A, d, {W, H, name:a}), G.seg(polar(F2, -6, dirAng(F2, Bq)), polar(Bq, 6, dirAng(F2, Bq))), G.pt(F2, 'E', {lx:3, ly:4}), G.am(F2, d, d+90, {style:'right', r:5}), G.pt(X, 'F', {lx:3, ly:-3}), G.am(X, d, d+90, {style:'right', r:5})],
        sleutelUitleg:[`F: ${a} ${EV} ${g} en de loodlijn staat loodrecht op ${g}, dus ook op ${a}.`],
        meet:[{lab:`|${nB}E|`, waarde:dist(Bq, F2)/10, eenheid:'cm'}, {lab:'|FE|', waarde:dist(X, F2)/10, eenheid:'cm'}] };
    })
  ]
};

/* ---- 40_eig.js ---- */
/* ============================================================
   5. EIGENSCHAPPEN VAN EVENWIJDIGE EN LOODRECHTE RECHTEN
   ============================================================ */
const EIG = {
  1:{kort:'Twee rechten loodrecht op eenzelfde rechte zijn evenwijdig.', sym:(a,b,c)=>`${rN(a)} ${LR} ${rN(c)} en ${rN(b)} ${LR} ${rN(c)} ⇒ ${rN(a)} ${EV} ${rN(b)}`},
  2:{kort:'Een rechte loodrecht op een van twee evenwijdige rechten, staat ook loodrecht op de andere.', sym:(a,b,c)=>`${rN(a)} ${EV} ${rN(b)} en ${rN(c)} ${LR} ${rN(a)} ⇒ ${rN(c)} ${LR} ${rN(b)}`},
  3:{kort:'Twee rechten evenwijdig met eenzelfde rechte zijn evenwijdig.', sym:(a,b,c)=>`${rN(a)} ${EV} ${rN(c)} en ${rN(b)} ${EV} ${rN(c)} ⇒ ${rN(a)} ${EV} ${rN(b)}`}
};
const EIG_OPTS = [['1','eigenschap 1'], ['2','eigenschap 2'], ['3','eigenschap 3']];
/* een ketting van rechten: elke rechte krijgt een richting 0 of 90; opeenvolgende rechten krijgen ⫽ of ⊥ */
function ketting(R, n, namen){
  const ri = [0]; for(let i=1;i<n;i++) ri.push(R.pick([0, 90]));
  const vw = []; for(let i=1;i<n;i++){ const j = R.int(0, i-1); vw.push([namen[j], ri[i]===ri[j] ? 'ev' : 'lr', namen[i]]); }
  return {ri, vw};
}
const vwTxt = vw => vw.map(([x, r, y])=>`${rN(x)} ${REL_SYM[r]} ${rN(y)}`).join(', ');

SEC.eig = { id:'eig', ic:'eig', nav:'Eigenschappen', title:'Eigenschappen van evenwijdige en loodrechte rechten',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>eigenschap 1</b></td><td>${EIG[1].kort}<br>${EIG[1].sym('a','b','c')}</td></tr>
    <tr><td><b>eigenschap 2</b></td><td>${EIG[2].kort}<br>${EIG[2].sym('a','b','c')}</td></tr>
    <tr><td><b>eigenschap 3</b></td><td>${EIG[3].kort}<br>${EIG[3].sym('a','b','c')}</td></tr>
    <tr><td><b>één evenwijdige</b></td><td>Door een punt gaat juist één rechte evenwijdig met een gegeven rechte.</td></tr>
    <tr><td><b>één loodlijn</b></td><td>Door een punt gaat juist één rechte loodrecht op een gegeven rechte.</td></tr></table>`,
  tip:'Twijfel je? Maak een snelle schets op papier. Zet het teken ∟ bij elke loodrechte stand: dan zie je het besluit.',
  cards:[
  { title:'Schets en besluit', lvl:1, instr:'Sleep de bolletjes tot je schets klopt. Kies dan het besluit.', build:(b, st, save)=>{
      const R = makeR(st); const [a, bb, c] = lowN(R, 3); const e = R.pick(['1','2','3']);
      const vw = e==='1' ? [[a,'lr',c],[bb,'lr',c]] : e==='2' ? [[a,'ev',bb],[c,'lr',a]] : [[a,'ev',c],[bb,'ev',c]];
      const vraag = e==='2' ? [c, bb, 'lr'] : [a, bb, 'ev'];
      const [L, Rt] = naast2(b);
      schetsQ(L, st, save, 's', {html:`Schets drie rechten met ${vwTxt(vw)}.`, namen:[a, bb, c], voorw:vw});
      relQ(Rt, st, save, 'b', {nr:'Besluit:', left:rN(vraag[0]), right:rN(vraag[1]), ans:vraag[2], opts:REL_OPTS.slice(0, 3), why:`Dat is eigenschap ${e}: ${EIG[e].kort}`});
      qChoice(Rt, st, save, 'e', {html:'Welke eigenschap gebruik je?', opts:EIG_OPTS.map(([k, t])=>[k, t + ': ' + EIG[k].kort]), ans:e, why:EIG[e].sym(...(e==='2' ? [a, bb, c] : [a, bb, c]))});
    }},
  { title:'Welke eigenschap?', lvl:1, instr:'Sleep de juiste eigenschap naar elke redenering.', build:(b, st, save, key)=>{
      const R = makeR(st); const n = lowN(R, 9);
      const lines = R.shuffle(['1','2','3']).map((e, i)=>({expr:EIG[e].sym(n[3*i], n[3*i+1], n[3*i+2]) + '&nbsp;&nbsp;', ans:'eigenschap ' + e}));
      bankEx(b, st.bank || (st.bank = {}), save, key+'bank', lines, ['eigenschap 1','eigenschap 2','eigenschap 3']);
      b.append(el('div','sub', ['1','2','3'].map(e=>`<b>eigenschap ${e}</b>: ${EIG[e].kort}`).join('<br>')));
    }},
  { title:'Wat weet je over …?', lvl:2, instr:'Lees de gegevens. Maak eerst een schets op papier en kies dan het best passende symbool.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      for(let i=0;i<4;i++){ const n = 3 + (i>1 ? 1 : 0); const nm = lowN(R, n); const K = ketting(R, n, nm);
        let x, y; do { x = R.int(0, n-1); y = R.int(0, n-1); } while(x===y || K.vw.some(v=>(v[0]===nm[x]&&v[2]===nm[y]) || (v[0]===nm[y]&&v[2]===nm[x])));
        relQ(g, st, save, 'k'+i, {nr:(i+1)+'.', left:`Gegeven: ${vwTxt(K.vw)}.<br>Dan is ${rN(nm[x])}`, right:rN(nm[y]), ans:K.ri[x]===K.ri[y] ? 'ev' : 'lr', opts:REL_OPTS.slice(0, 3),
          why:K.ri[x]===K.ri[y] ? `In je schets lopen ${rN(nm[x])} en ${rN(nm[y])} in dezelfde richting.` : `In je schets staan ${rN(nm[x])} en ${rN(nm[y])} loodrecht op elkaar.`}); }
    }},
  { title:'Eerst schetsen, dan besluiten', lvl:2, instr:'Zoals op de toets: maak een schets die aan alle gegevens voldoet en schrijf dan je besluit.', build:(b, st, save)=>{
      const R = makeR(st); const nm = lowN(R, 4); let K, x, y;
      for(let k=0;k<50;k++){ K = ketting(R, 4, nm); x = R.int(0, 3); y = R.int(0, 3);
        if(x!==y && !K.vw.some(v=>(v[0]===nm[x]&&v[2]===nm[y]) || (v[0]===nm[y]&&v[2]===nm[x]))) break; }
      const [L, Rt] = naast2(b);
      schetsQ(L, st, save, 's', {html:`Gegeven: ${vwTxt(K.vw)}. Maak een schets.`, namen:nm, voorw:K.vw});
      relQ(Rt, st, save, 'b', {nr:'Besluit:', left:rN(nm[x]), right:rN(nm[y]), ans:K.ri[x]===K.ri[y] ? 'ev' : 'lr', opts:REL_OPTS.slice(0, 3), why:'Kijk naar je schets: lopen ze in dezelfde richting of staan ze loodrecht?'});
      Rt.append(el('p','instructions', '✏️ Op de toets schets je met de hand: rechten met een lat of geodriehoek, het teken ∟ bij elke loodrechte stand en een naam bij elke rechte.'));
    }},
  { title:'Waar of niet waar?', lvl:2, instr:'Twijfel je? Maak een schets. Eén tegenvoorbeeld volstaat om te tonen dat iets niet waar is.', build:(b, st, save)=>{
      const R = makeR(st); const [a, bb, c] = lowN(R, 3); const g = el('div','tf-grid'); b.append(g);
      const items = [
        [`Als ${rN(a)} ${LR} ${rN(bb)} en ${rN(bb)} ${LR} ${rN(c)}, dan ${rN(a)} ${LR} ${rN(c)}.`, false, `Schets het: ${rN(a)} en ${rN(c)} staan allebei loodrecht op ${rN(bb)}, dus ze zijn evenwijdig (eigenschap 1).`],
        [`Als ${rN(a)} ${EV} ${rN(bb)} en ${rN(bb)} ${EV} ${rN(c)}, dan ${rN(a)} ${EV} ${rN(c)}.`, true, 'Eigenschap 3.'],
        [`Als ${rN(a)} ${EV} ${rN(bb)} en ${rN(c)} ${LR} ${rN(a)}, dan ${rN(c)} ${LR} ${rN(bb)}.`, true, 'Eigenschap 2.'],
        [`Als ${rN(a)} ${SN} ${rN(bb)} en ${rN(bb)} ${SN} ${rN(c)}, dan ${rN(a)} ${SN} ${rN(c)}.`, false, `Tegenvoorbeeld: ${rN(a)} en ${rN(c)} kunnen evenwijdig zijn en allebei ${rN(bb)} snijden.`],
        ['Door een punt buiten een rechte gaat juist één rechte evenwijdig met die rechte.', true, 'Dat is een eigenschap (een axioma) die we altijd gebruiken bij het tekenen.'],
        ['Door een punt kan je twee verschillende loodlijnen op dezelfde rechte tekenen.', false, 'Door een punt gaat juist één loodlijn op een rechte.'],
        [`Als ${rN(a)} ${LR} ${rN(bb)} en ${rN(a)} ${EV} ${rN(c)}, dan ${rN(bb)} ${EV} ${rN(c)}.`, false, `${rN(bb)} staat loodrecht op ${rN(a)}, dus ook op ${rN(c)} (eigenschap 2): ${rN(bb)} ${LR} ${rN(c)}.`]];
      R.shuffle(items).slice(0, 5).forEach(([t, w, u], i)=>qChoice(g, st, save, 'w'+i, {nr:(i+1)+'.', html:t, opts:[['w','waar'], ['n','niet waar']], ans:w ? 'w' : 'n', why:u}));
    }},
  { title:'Eigenschappen in het dagelijks leven', lvl:2, instr:'Welke eigenschap zit erachter?', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const items = [
        ['De planken van een boekenkast zijn evenwijdig met de vloer. De zijwand staat loodrecht op de vloer. Dan staat de zijwand ook loodrecht op elke plank.', '2'],
        ['De Molenweg en de Beekstraat staan allebei loodrecht op de Kerkstraat. Dan zijn de Molenweg en de Beekstraat evenwijdig.', '1'],
        ['De lijnen van twee zwembaden zijn allebei evenwijdig met de rand van het bad. Dan zijn ze ook evenwijdig met elkaar.', '3'],
        ['De sporten van een ladder staan loodrecht op de linkerzijkant. Dan zijn de sporten onderling evenwijdig.', '1'],
        ['De lijnen op een schrift zijn evenwijdig. De kantlijn staat loodrecht op de bovenste lijn. Dan staat de kantlijn loodrecht op alle lijnen.', '2']];
      R.shuffle(items).slice(0, 4).forEach(([t, e], i)=>qChoice(g, st, save, 'c'+i, {nr:(i+1)+'.', html:t, opts:EIG_OPTS, ans:e, why:`Eigenschap ${e}: ${EIG[e].kort}`}));
    }},
  { title:'Redeneer in twee stappen', lvl:3, instr:'Soms heb je twee eigenschappen na elkaar nodig.', build:(b, st, save)=>{
      const R = makeR(st); const [a, bb, c, d] = lowN(R, 4);
      b.append(el('p','', `Gegeven: ${rN(a)} ${EV} ${rN(bb)}, ${rN(c)} ${LR} ${rN(a)} en ${rN(d)} ${LR} ${rN(bb)}. Toon aan dat ${rN(c)} ${EV} ${rN(d)}.`));
      const g = el('div','tf-grid'); b.append(g);
      relQ(g, st, save, 's1', {nr:'Stap 1.', left:`${rN(c)} ${LR} ${rN(a)} en ${rN(a)} ${EV} ${rN(bb)}, dus ${rN(c)}`, right:rN(bb), ans:'lr', opts:REL_OPTS.slice(0, 3), why:'Eigenschap 2.'});
      qChoice(g, st, save, 'e1', {nr:'', html:'Welke eigenschap gebruik je in stap 1?', opts:EIG_OPTS, ans:'2', why:EIG[2].kort});
      relQ(g, st, save, 's2', {nr:'Stap 2.', left:`${rN(c)} ${LR} ${rN(bb)} en ${rN(d)} ${LR} ${rN(bb)}, dus ${rN(c)}`, right:rN(d), ans:'ev', opts:REL_OPTS.slice(0, 3), why:'Eigenschap 1.'});
      qChoice(g, st, save, 'e2', {nr:'', html:'Welke eigenschap gebruik je in stap 2?', opts:EIG_OPTS, ans:'1', why:EIG[1].kort});
    }},
  { title:'Lange kettingen', lvl:3, instr:'Vijf rechten. Zonder schets lukt dit niet: teken ze op papier.', build:(b, st, save)=>{
      const R = makeR(st); const nm = lowN(R, 5); const K = ketting(R, 5, nm);
      b.append(el('p','', `Gegeven: ${vwTxt(K.vw)}.`));
      const g = el('div','rel-grid'); b.append(g); const pr = [];
      for(let i=0;i<5;i++) for(let j=i+1;j<5;j++) if(!K.vw.some(v=>(v[0]===nm[i]&&v[2]===nm[j]) || (v[0]===nm[j]&&v[2]===nm[i]))) pr.push([i, j]);
      R.shuffle(pr).slice(0, 4).forEach(([i, j], k)=>relQ(g, st, save, 'l'+k, {nr:(k+1)+'.', left:rN(nm[i]), right:rN(nm[j]), ans:K.ri[i]===K.ri[j] ? 'ev' : 'lr', opts:REL_OPTS.slice(0, 3)}));
    }}
  ]
};

/* ---- 50_afstand.js ---- */
/* ============================================================
   6. AFSTAND VAN EEN PUNT TOT EEN RECHTE
   7. AFSTAND TUSSEN TWEE EVENWIJDIGE RECHTEN
   ============================================================ */
/* georiënteerde afstand van X tot de rechte L = {p, d} (positief aan de ene kant, negatief aan de andere) */
const zijde = (X, L) => { const u = polar(P(0,0), 1, L.d); return u.x*(X.y-L.p.y) - u.y*(X.x-L.p.x); };
/* getekende lijnen evenwijdig met L op afstand a (mm), per kant */
function evOpAfst(B, L, a, tolMm=1, minLen=40){
  const goed = {pos:null, neg:null}; const fout = [];
  B.segs().filter(s=>dist(s.a, s.b) >= minLen && ldiff(dirAng(s.a, s.b), L.d) <= 1.01).forEach(s=>{ const z = zijde(mid(s.a, s.b), L);
    if(Math.abs(Math.abs(z) - a) <= tolMm) goed[z > 0 ? 'pos' : 'neg'] = s; else if(Math.abs(z) > 2) fout.push(Math.abs(z)); });
  return {goed, fout};
}
/* loodrecht lijnstuk tussen twee evenwijdige rechten L1, L2 getekend? */
function heeftLoodTussen(B, L1, L2){
  return B.segs().some(s=>{ if(ldiff(dirAng(s.a, s.b), L1.d + 90) > 1.01) return false;
    const X1 = lineInter(s.a, s.b, L1.p, polar(L1.p, 10, L1.d)), X2 = lineInter(s.a, s.b, L2.p, polar(L2.p, 10, L2.d));
    return X1 && X2 && X1.t > -0.03 && X1.t < 1.03 && X2.t > -0.03 && X2.t < 1.03; });
}
const cmTxt6 = mm => fmtN(mm/10, 1) + ' cm';

SEC.afstand = { id:'afstand', ic:'afstand', nav:'Afstand punt tot rechte', title:'Afstand van een punt tot een rechte',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>afstand van Q tot g</b></td><td>de lengte van het lijnstuk [QF], met F het voetpunt van de loodlijn uit Q op g</td></tr>
    <tr><td>notatie</td><td>d(Q, g) = |QF|</td></tr>
    <tr><td>werkwijze</td><td>1. teken de loodlijn uit Q op g · 2. duid het voetpunt F aan en zet ∟ · 3. meet |QF|</td></tr>
    <tr><td>waarom loodrecht?</td><td>[QF] is het kortste lijnstuk van Q naar een punt van g</td></tr></table>`,
  tip:'De afstand van een punt tot een rechte meet je altijd <b>loodrecht</b> op de rechte. Schuin meten geeft een te grote waarde.',
  cards:[
  { title:'Wat is de kortste weg?', lvl:1, instr:'Sleep het oranje punt X over de rechte. Waar is de afstand van het punt tot X het kleinst?', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-10, 10); const p = P(110, 78); const L = {p, d}; const Q = polar(polar(p, R.int(-40, 20), d), 48, d+90); const F = voetOp(Q, L);
      const [g] = lowN(R, 1); const [nQ] = R.letters(1);
      const D = dynFig(b, {w:220, h:100, maxw:700, pts:{X:{...polar(F, 55, d), drag:true, c:p0=>projP(p0, p, polar(p, 10, d))}},
        draw:Pt=>{ const X = Pt.X; let s = objSVG(lineObj(p, d, {W:220, H:100, name:g, nt:.05})) + objSVG(ptOff(Q, d+90, nQ));
          s += `<line x1="${f2(Q.x)}" y1="${f2(Q.y)}" x2="${f2(X.x)}" y2="${f2(X.y)}" stroke="#f5a40f" stroke-width=".6"/>`;
          if(Math.abs(dist(X, F)) < 1.2) s += objSVG(amBetween(F, d, d+90, {style:'right', r:5}));
          return s + svgText(X.x, X.y + 6, 'X', {size:4.2}); },
        info:Pt=>`|${nQ}X| = <b>${cmTxt6(dist(Q, Pt.X))}</b>` + (dist(Pt.X, F) < 1.2 ? ' · dit is de <b>kortste</b> afstand: [' + nQ + 'X] staat loodrecht op ' + rN(g) + '.' : '')});
      qChoice(b, st, save, 'w', {html:`Wanneer is |${nQ}X| het kleinst?`, opts:[['a',`als ${nQ}X loodrecht staat op ${rN(g)}`], ['b','als X helemaal links ligt'], ['c',`als ${nQ}X evenwijdig is met ${rN(g)}`]], ans:'a', why:'Het loodrechte lijnstuk is het kortste. Daarom meet je de afstand van een punt tot een rechte altijd loodrecht.'});
      qBlock(b, st, save, 'a', {html:`Dus d(${nQ}, ${rN(g)}) = [[0]] cm`, size:'xs', mode:'decimal', check:v=>{ const x = parseNum(v[0]); return {ok:Math.abs(x - dist(Q, F)/10) <= .051, msg:'Sleep X tot de afstand het kleinst is en lees af.'}; }, sol:`d(${nQ}, ${rN(g)}) = ${cmTxt6(dist(Q, F))}`, toets:{v:[fmtN(dist(Q, F)/10, 1)]}});
    }},
  { title:'Welk lijnstuk is de afstand?', lvl:1, instr:'Er zijn veel lijnstukken van het punt naar de rechte. Maar één ervan is de afstand.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','fig-row'); b.append(g);
      for(let k=0;k<3;k++){ const W = 100, H = 70, d = R.int(-15, 15), p = P(50, 58); const Q = polar(polar(p, R.int(-15, 15), d), 36, d+90); const F = voetOp(Q, {p, d});
        const nm = R.letters(4); const [nQ, ...rest] = nm; const xs = R.shuffle([0, R.int(18, 28), -R.int(18, 30)]);
        const pts = xs.map((x, i)=>({x, n:rest[i], p:polar(F, x, d)}));
        const objs = [lineObj(p, d, {W, H}), ptOff(Q, d+90, nQ), ...pts.map(q=>G.seg(Q, q.p, {w:.4})), ...pts.map(q=>ptOff(q.p, d-90, q.n)), ...(k===2 ? [] : [G.am(F, d, d+90, {style:'right', r:4})])];
        const c = el('div','fig-card', fig(W, H, objs, {fit:false, full:true})); g.append(c);
        const juist = pts.find(q=>q.x===0).n;
        qChoice(c, st, save, 'k'+k, {html:k===2 ? 'Geen teken ∟. Leg je geodriehoek op het scherm of denk na: welk lijnstuk is loodrecht?' : 'Welk lijnstuk is de afstand?', opts:pts.map(q=>[q.n, `[${nQ}${q.n}]`]), ans:juist, why:`[${nQ}${juist}] staat loodrecht op de rechte.`}); }
    }},
  { title:'Teken en meet de afstand', lvl:2, build:(b, st, save)=>{
      const R = makeR(st); const T = lijnEnPunt(R, 200, 115, {a:R.int(22, 48)}); const [g] = lowN(R, 1); const [nQ, nF] = R.letters(2);
      qBlock(b, st, save, 'm', {block:true, html:`Bepaal d(${nQ}, ${rN(g)}). Teken de loodlijn, noem het voetpunt ${nF}, zet ∟ en meet.<br>d(${nQ}, ${rN(g)}) = |${nQ}${nF}| = [[0]] cm`, size:'xs', mode:'decimal',
        board:{w:200, h:115, tools:TOOLS_T, given:[lijnGiven(T.L, g), ptOff(T.Q, dirAng(T.F, T.Q), nQ)]},
        check:(v, c, B)=>{ const r = chkLood(B, {Q:T.Q, Qn:nQ, L:T.L, Ln:rN(g), voetN:nF, lvl:2}); const x = parseNum(v[0]); const okW = Math.abs(x - T.a/10) <= .101;
          if(!r.ok && !r.info) return Object.assign(r, {fields:[okW]});
          if(!okW) return {ok:false, fields:[false], msg:isNaN(x) ? 'Vul de afstand in (in cm).' : `De loodlijn staat goed, maar je meting klopt niet. Leg het nulpunt op ${nQ} en lees af bij ${nF}.`};
          return Object.assign(r, {fields:[true]}); },
        demo:()=>[...DW.lood(T.Q, T.L, nQ, rN(g), nF), ...DM.measure(T.Q, T.F, nQ, nF, cmTxt6(T.a))], sol:`d(${nQ}, ${rN(g)}) = ${cmTxt6(T.a)}`, toets:{v:[fmtN(T.a/10, 1)], u:solLood(T.Q, T.L, nF)}});
    }},
  { title:'Zwemmen naar de oever', lvl:2, instr:'Een kaart van een meer. Schaal: 1 cm op de kaart = 50 m in het echt.', build:(b, st, save)=>{
      const R = makeR(st); const W = 200, H = 115; const d = R.int(-12, 12); const p = P(100, 95); const L = {p, d}; const a = R.int(28, 50);
      const Q = polar(polar(p, R.int(-40, 40), d), a, d+90); const F = voetOp(Q, L); const [nQ, nF] = R.letters(2);
      const water = (()=>{ const [x, y] = clipLine(p, polar(p, 10, d), W, H, 0); return `M${f2(x.x)},${f2(x.y)} L${f2(y.x)},${f2(y.y)} L${W},0 L0,0 Z`; })();
      qBlock(b, st, save, 'z', {block:true, html:`Bram (punt ${nQ}) zwemt naar de oever ${rN('o')}. Teken de kortste weg, noem het eindpunt ${nF} en zet ∟. Meet: |${nQ}${nF}| = [[0]] cm.`, size:'xs', mode:'decimal',
        board:{w:W, h:H, tools:TOOLS_T, given:[{t:'txt', x:20, y:12, s:'🌊 meer'}, lineObj(p, d, {W, H, name:'o', nt:.05}), ptOff(Q, d+90, nQ)]},
        check:(v, c, B)=>{ const r = chkLood(B, {Q, Qn:nQ, L, Ln:'de oever', voetN:nF, lvl:2}); const x = parseNum(v[0]); const okW = Math.abs(x - a/10) <= .101;
          if(!r.ok && !r.info) return Object.assign(r, {fields:[okW]}); if(!okW) return {ok:false, fields:[false], msg:'Meet |'+nQ+nF+'| nog eens nauwkeurig.'}; return Object.assign(r, {fields:[true]}); },
        demo:()=>DW.lood(Q, L, nQ, 'de oever', nF), sol:`|${nQ}${nF}| = ${cmTxt6(a)}`, toets:{v:[fmtN(a/10, 1)], u:solLood(Q, L, nF)}});
      vakQ(b, st, save, 'v', {html:`Hoeveel meter moet Bram minstens zwemmen? Reken met je meting: ${cmTxt6(a)} op de kaart.`, doel:a/10*50, eenheid:'m', sol:`${fmtN(a/10, 1)} · 50 = ${fmtN(a*5)} m`, why:'1 cm op de kaart = 50 m: vermenigvuldig met 50.', toets:{r:[`${fmtN(a/10, 1)}·50`, fmtN(a*5)]}});
    }},
  { title:'Afstanden in een driehoek', lvl:3, instr:'Het punt M ligt in de driehoek. Bepaal de afstand van M tot de drie zijden.', build:(b, st, save)=>{
      const R = makeR(st); const [nA, nB, nD] = R.letters(3); const A = P(R.int(25, 40), R.int(95, 105)), Bq = P(R.int(160, 180), R.int(92, 105)), D = P(R.int(80, 120), R.int(10, 20));
      const M = P((A.x + Bq.x + D.x)/3 + R.int(-8, 8), (A.y + Bq.y + D.y)/3 + R.int(-6, 6));
      const zij = [[A, Bq, nA+nB], [Bq, D, nB+nD], [D, A, nD+nA]].map(([x, y, n])=>({n, L:{p:x, d:dirAng(x, y)}, a:lineDist(M, x, y)}));
      qBlock(b, st, save, 't', {block:true, html:zij.map((z, i)=>`d(M, ${z.n}) = [[${i}]] cm`).join(' &nbsp; ') + `<br>Tot welke zijde ligt M het dichtst? [[3]]`, size:'xs', mode:'decimal',
        board:{w:200, h:115, tools:TOOLS_T, given:[G.seg(A, Bq), G.seg(Bq, D), G.seg(D, A), ptOff(A, 225, nA), ptOff(Bq, 315, nB), ptOff(D, 90, nD), ptOff(M, 90, 'M')]},
        check:(v, c, B)=>{ for(const z of zij){ const r = CR.rechte(B, M, z.L.d + 90, 1); if(!r || r.fout || r.naast) return {ok:false, msg:`Teken eerst de loodlijn uit M op ${z.n}.`}; }
          const f = zij.map((z, i)=>Math.abs(parseNum(v[i]) - z.a/10) <= .101); const kl = zij.slice().sort((x, y)=>x.a-y.a)[0].n;
          f.push(nrm(v[3]).toUpperCase().replace(/[\[\]\s]/g,'') === kl || nrm(v[3]).toUpperCase().replace(/[\[\]\s]/g,'') === kl.split('').reverse().join(''));
          return {ok:f.every(Boolean), fields:f, msg:'Meet loodrecht en lees af tot op 1 mm.'}; },
        sol:zij.map(z=>`d(M, ${z.n}) = ${cmTxt6(z.a)}`).join(' · '),
        toets:{v:[...zij.map(z=>fmtN(z.a/10, 1)), zij.slice().sort((x, y)=>x.a-y.a)[0].n], u:zij.flatMap(z=>solLood(M, z.L))}});
    }},
  papierKaart('Op papier: afstanden meten', 2, R=>{
      const W = 180, H = 120; const [g, h] = lowN(R, 2); const [nA, nB] = R.letters(2);
      const d1 = R.int(-15, 15), d2 = d1 + R.pick([R.int(35, 60), -R.int(35, 60)]); const p1 = P(90, 100), p2 = P(R.int(40, 60), 60);
      const L1 = {p:p1, d:d1}, L2 = {p:p2, d:d2};
      let A = P(R.int(110, 150), R.int(25, 45)), Bq = P(R.int(30, 70), R.int(15, 30));
      const F1 = voetOp(A, L1), F2 = voetOp(A, L2), F3 = voetOp(Bq, L1);
      return { w:W, h:H, given:[lineObj(p1, d1, {W, H, name:g, nt:.05}), lineObj(p2, d2, {W, H, name:h, nt:.05}), ptOff(A, 90, nA), ptOff(Bq, 90, nB)],
        stappen:[`Bepaal d(${nA}, ${g}) en d(${nA}, ${h}): teken de loodlijnen, duid de voetpunten aan, zet ∟ en meet.`, `Bepaal ook d(${nB}, ${g}).`, 'Schrijf je metingen in de vorm d(…, …) = … cm.'],
        sleutel:[G.seg(A, F1), G.am(F1, d1, d1+90, {style:'right', r:4}), G.seg(A, F2), G.am(F2, d2, d2+90, {style:'right', r:4}), G.seg(Bq, F3), G.am(F3, d1, d1+90, {style:'right', r:4})],
        meet:[{lab:`d(${nA}, ${g})`, waarde:dist(A, F1)/10, eenheid:'cm'}, {lab:`d(${nA}, ${h})`, waarde:dist(A, F2)/10, eenheid:'cm'}, {lab:`d(${nB}, ${g})`, waarde:dist(Bq, F3)/10, eenheid:'cm'}],
        tip:'meet je loodrecht? het nulpunt op het punt?' };
    })
  ]
};

SEC.evafst = { id:'evafst', ic:'evafst', nav:'Afstand tussen evenwijdigen', title:'Afstand tussen twee evenwijdige rechten',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>afstand tussen a en b</b> (a ${EV} b)</td><td>de afstand van een willekeurig punt van a tot b. Die is overal even groot.</td></tr>
    <tr><td>notatie</td><td>d(a, b)</td></tr>
    <tr><td><b>alle punten op 2 cm van g</b></td><td>twee rechten evenwijdig met g, aan elke kant één, op 2 cm</td></tr>
    <tr><td>werkwijze</td><td>teken een loodlijn op g, duid aan beide kanten 2 cm aan, teken door die punten de evenwijdigen met g</td></tr></table>`,
  tip:'Evenwijdige rechten liggen overal even ver van elkaar. Daarom kan je de afstand op eender welke plaats meten, als je maar loodrecht meet.',
  cards:[
  { title:'Meet de afstand tussen evenwijdigen', lvl:1, build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-20, 20); const a = R.int(20, 45); const p1 = P(100, 82), p2 = polar(p1, a, d+90); const L1 = {p:p1, d}, L2 = {p:p2, d}; const [n1, n2] = lowN(R, 2);
      qBlock(b, st, save, 'e', {block:true, demoFirst:true, html:`${rN(n1)} ${EV} ${rN(n2)}. Teken ergens een loodlijn tussen de twee rechten en meet.<br>d(${rN(n1)}, ${rN(n2)}) = [[0]] cm`, size:'xs', mode:'decimal',
        board:{w:200, h:115, tools:TOOLS_T, given:[lineObj(p1, d, {name:n1, nt:.05}), lineObj(p2, d, {name:n2, nt:.05})]},
        check:(v, c, B)=>{ if(!heeftLoodTussen(B, L1, L2)) return {ok:false, msg:`Teken eerst een lijnstuk loodrecht op ${rN(n1)} dat tot op ${rN(n2)} loopt.`};
          const x = parseNum(v[0]); const ok = Math.abs(x - a/10) <= .101; return {ok, fields:[ok], msg:ok ? `Juist: d(${rN(n1)}, ${rN(n2)}) = ${cmTxt6(a)}, waar je ook meet.` : 'Meet nauwkeurig: nulpunt op de ene rechte, aflezen op de andere.'}; },
        demo:()=>{ const F = polar(p1, 20, d); return [...DW.lood(polar(F, a, d+90), L1, '', rN(n1)), ...DM.measure(F, polar(F, a, d+90), rN(n1), rN(n2), cmTxt6(a))]; },
        sol:`d(${rN(n1)}, ${rN(n2)}) = ${cmTxt6(a)}`, toets:{v:[fmtN(a/10, 1)], u:(()=>{ const s1 = polar(p1, -4, d+90), s2 = polar(p2, 4, d+90); return [{t:'seg', x1:s1.x, y1:s1.y, x2:s2.x, y2:s2.y}]; })()}});
    }},
  { title:'Een punt op een gegeven afstand', lvl:2, instr:'Er zijn veel mogelijke punten. Kies er zelf één.', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-25, 25); const p = P(100, 58); const L = {p, d}; const a = 5*R.int(3, 7); const [g] = lowN(R, 1); const [nX] = R.letters(1);
      qBlock(b, st, save, 'x', {block:true, html:`Teken een punt ${nX} zodat d(${nX}, ${rN(g)}) = ${cmTxt6(a)}. Toon met een loodlijn en ∟ hoe je het vond.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[lineObj(p, d, {name:g, nt:.05})]},
        check:(v, c, B)=>{ const r = CK.needPt(B, nX); if(r.err) return {ok:false, msg:r.err}; const z = lineDist(r.p, p, polar(p, 10, d));
          if(Math.abs(z - a) > 1.05) return {ok:false, msg:`${nX} ligt op ${cmTxt6(z)} van ${rN(g)}. Teken een loodlijn op ${rN(g)} en meet daarop ${cmTxt6(a)}.`};
          const F = voetOp(r.p, L); const rl = CR.rechte(B, r.p, d+90, 1.5);
          if(!rl || rl.fout || rl.naast || segDist(F, rl.s.a, rl.s.b) > 1.5) return bijna(2, `${nX} ligt goed, maar toon je werkwijze: teken de loodlijn uit ${nX} op ${rN(g)}.`);
          if(!CR.recht(B, F)) return bijna(2, 'zet het teken ∟.');
          return {ok:true, msg:`Juist: d(${nX}, ${rN(g)}) = ${cmTxt6(a)}. Wist je dat er oneindig veel zulke punten zijn? Ze liggen op twee rechten evenwijdig met ${rN(g)}.`}; },
        sol:`Bijvoorbeeld: teken een loodlijn op ${rN(g)}, meet ${cmTxt6(a)} vanaf het voetpunt en zet ${nX}.`,
        toets:{u:(()=>{ const F = polar(p, 15, d), X = polar(F, a, d+90); return [uPt(X, nX), ...solLood(X, L)]; })()}});
    }},
  { title:'Alle punten op een gegeven afstand', lvl:2, instr:'Niet één punt, maar álle punten. Denk eerst na: waar liggen ze?', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-15, 15); const p = P(100, 58); const L = {p, d}; const a = 5*R.int(4, 7); const [g] = lowN(R, 1);
      qBlock(b, st, save, 'a', {block:true, html:`Teken alle punten die op ${cmTxt6(a)} van ${rN(g)} liggen.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[lineObj(p, d, {name:g, nt:.05})]},
        check:(v, c, B)=>{ const r = evOpAfst(B, L, a);
          if(!r.goed.pos && !r.goed.neg) return {ok:false, msg: r.fout.length ? `Je evenwijdige ligt op ${cmTxt6(r.fout[0])} van ${rN(g)}, niet op ${cmTxt6(a)}.` : `De punten liggen op een rechte evenwijdig met ${rN(g)}, op ${cmTxt6(a)} ervan. Duid met een loodlijn ${cmTxt6(a)} aan en teken door dat punt de evenwijdige.`};
          if(!r.goed.pos || !r.goed.neg) return {ok:false, info:true, msg:'◐ <b>Bijna.</b> Eén rechte staat goed. Er zijn nog meer punten: denk aan de andere kant van ' + rN(g) + '!'};
          return {ok:true, msg:`Juist: alle punten op ${cmTxt6(a)} van ${rN(g)} liggen op twee rechten evenwijdig met ${rN(g)}, aan elke kant één.`}; },
        demo:()=>{ const F = polar(p, 30, d); const X1 = polar(F, a, d+90), X2 = polar(F, a, d-90);
          return [{say:`Teken een loodlijn op ${rN(g)} en meet aan beide kanten ${cmTxt6(a)}.`, geo:{x:X2.x, y:X2.y, rot:d+90}}, {line:[polar(X2, -5, d+90), polar(X1, 5, d+90)]}, {pt:X1}, {pt:X2}, ...DW.ev(X1, L, '', rN(g)), ...DW.ev(X2, L, '', rN(g))]; },
        sol:`Twee rechten evenwijdig met ${rN(g)}, op ${cmTxt6(a)} aan elke kant.`, toets:{u:[segDoor(polar(p, a, d+90), d), segDoor(polar(p, a, d-90), d)]}});
    }},
  { title:'Het fietspad', lvl:2, instr:'Schaal: 1 cm op het plan = 1 m in het echt.', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-6, 6); const p = P(100, 40); const L = {p, d}; const a = 5*R.int(3, 5);
      qBlock(b, st, save, 'f', {block:true, html:`Langs de rand van de weg komt een fietspad. De lijn van het fietspad ligt ${fmtN(a/10)} m van de rand van de weg, aan de kant van de huizen. Teken die lijn.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[{t:'txt', x:30, y:22, s:'🚗 weg'}, lineObj(p, d, {name:'', nt:.05}), {t:'txt', x:150, y:106, s:'🏠 huizen'}]},
        check:(v, c, B)=>{ const r = evOpAfst(B, L, a); const kant = zijde(P(150, 106), L) > 0 ? 'pos' : 'neg'; const fout = kant==='pos' ? 'neg' : 'pos';
          if(r.goed[kant]) return {ok:true, msg:`Juist: de lijn van het fietspad is evenwijdig met de rand, op ${cmTxt6(a)} = ${fmtN(a/10)} m.`};
          if(r.goed[fout]) return {ok:false, msg:'Je lijn ligt aan de kant van de weg: het fietspad komt aan de kant van de huizen.'};
          return {ok:false, msg: r.fout.length ? `Je lijn ligt op ${cmTxt6(r.fout[0])}, niet op ${cmTxt6(a)}.` : `Teken een rechte evenwijdig met de rand, op ${cmTxt6(a)}.`}; },
        sol:`Een evenwijdige met de rand op ${cmTxt6(a)}, aan de kant van de huizen.`, toets:{u:[segDoor(polar(p, a, zijde(P(150, 106), L) > 0 ? d-90 : d+90), d)]}});
    }},
  { title:'Even ver van twee evenwijdigen', lvl:3, instr:'Zoek alle punten die even ver van a als van b liggen.', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-20, 20); const a = 2*R.int(15, 25); const p1 = P(100, 85), p2 = polar(p1, a, d+90); const L1 = {p:p1, d};
      qBlock(b, st, save, 'm', {block:true, html:`a ${EV} b. Teken alle punten die even ver van a als van b liggen.`,
        board:{w:200, h:115, tools:TOOLS_T, given:[lineObj(p1, d, {name:'a', nt:.05}), lineObj(p2, d, {name:'b', nt:.05})]},
        check:(v, c, B)=>{ const r = evOpAfst(B, L1, a/2); const kant = zijde(p2, L1) > 0 ? 'pos' : 'neg';
          if(r.goed[kant]) return {ok:true, msg:`Juist: de rechte evenwijdig met a en b, precies in het midden (op ${cmTxt6(a/2)} van elk).`};
          return {ok:false, msg:`Meet eerst d(a, b) = ${'…'} en neem de helft. Teken daar de evenwijdige.`}; },
        sol:`d(a, b) = ${cmTxt6(a)}: de middenparallel ligt op ${cmTxt6(a/2)} van a en van b.`, toets:{u:[segDoor(polar(p1, a/2, d+90), d)]}});
    }},
  { title:'Op een rechte én rond een punt', lvl:3, instr:'Combineer: punten op een gegeven afstand van een rechte én van een punt. Gebruik je passer.', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(-10, 10); const p = P(100, 85); const L = {p, d}; const a = 10*R.int(2, 3); const [nQ, nX, nY] = R.letters(3);
      const Q = polar(polar(p, R.int(-20, 20), d), a + R.int(-8, 8), d+90); const r = 10*R.int(2, 3) + 5;
      /* snijpunten van de evenwijdige op afstand a (kant van Q) met de cirkel (Q, r) */
      const E = polar(p, a, d+90); const H0 = projP(Q, E, polar(E, 10, d)); const h = dist(Q, H0); const k = Math.sqrt(Math.max(0, r*r - h*h));
      const S = [polar(H0, k, d), polar(H0, -k, d)];
      qBlock(b, st, save, 'c', {block:true, html:`Duid de punten ${nX} en ${nY} aan die op ${cmTxt6(a)} van ${rN('g')} liggen én op ${cmTxt6(r)} van ${nQ}, aan dezelfde kant van ${rN('g')} als ${nQ}.`,
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','geo','compass'], compass:{on:false, pose:{cx:170, cy:20, px:190, py:20}}, given:[lineObj(p, d, {name:'g', nt:.05}), ptOff(Q, d+90, nQ)]},
        check:(v, c, B)=>{ const pts = [nX, nY].map(n=>B.pt(n)); if(pts.some(x=>!x || x.g)) return {ok:false, msg:`Duid de twee punten aan en noem ze ${nX} en ${nY}.`};
          const ok = pts.every(x=>S.some(s=>dist(s, x) <= 1.6)) && dist(pts[0], pts[1]) > 3;
          return {ok, msg: ok ? `Juist: de evenwijdige op ${cmTxt6(a)} snijdt de cirkel met middelpunt ${nQ} en straal ${cmTxt6(r)} in twee punten.` : `Teken de evenwijdige met ${rN('g')} op ${cmTxt6(a)} en een cirkel(boog) met middelpunt ${nQ} en straal ${cmTxt6(r)}. Waar ze snijden, liggen ${nX} en ${nY}.`}; },
        sol:`Evenwijdige op ${cmTxt6(a)} en cirkel (${nQ}, ${cmTxt6(r)}): twee snijpunten.`, toets:{u:[segDoor(E, d), uPt(S[0], nX), uPt(S[1], nY)]}});
    }},
  papierKaart('Op papier: alle punten op een gegeven afstand', 2, R=>{
      const W = 180, H = 120; const d = R.int(-15, 15); const p = P(90, 60); const a = 5*R.int(4, 6); const [g] = lowN(R, 1); const [nA] = R.letters(1);
      const A = polar(polar(p, R.int(40, 60), d), R.int(10, 18), d+90);
      return { w:W, h:H, given:[lineObj(p, d, {W, H, name:g, nt:.05}), ptOff(A, d+90, nA)],
        stappen:[`Teken alle punten die op ${cmTxt6(a)} van ${g} liggen.`, `Meet d(${nA}, ${g}).`, `Ligt ${nA} dichter bij ${g} dan ${cmTxt6(a)}? Schrijf je antwoord onder de tekening.`],
        sleutel:[lineObj(polar(p, a, d+90), d, {W, H}), lineObj(polar(p, a, d-90), d, {W, H})],
        sleutelUitleg:[`Twee evenwijdigen met ${g}, op ${cmTxt6(a)} aan elke kant.`],
        meet:[{lab:`d(${nA}, ${g})`, waarde:lineDist(A, p, polar(p, 10, d))/10, eenheid:'cm'}] };
    })
  ]
};

/* ---- 60_mll.js ---- */
/* ============================================================
   8. DE MIDDELLOODLIJN VAN EEN LIJNSTUK
   ============================================================ */
const MLL_DEF = 'De middelloodlijn van een lijnstuk is de rechte die loodrecht staat op het lijnstuk en door het midden van het lijnstuk gaat.';
/* lijnstuk [AB] met een even aantal mm, zodat het midden op een hele mm valt */
function lijnstukAB(R, o={}){ const L = 2*R.int(o.min || 22, o.max || 38); const d = R.int(-25, 25); const c = P(o.cx || R.int(85, 115), o.cy || R.int(55, 75));
  const A = polar(c, -L/2, d), Bq = polar(c, L/2, d); return {A, B:Bq, M:c, L, d}; }
/* controle: middelloodlijn van [AB] getekend, met ∟ en merktekens */
function chkMll(B, o){
  const {A, Bq, nA, nB, lvl} = o; const M = mid(A, Bq); const d = dirAng(A, Bq);
  const r = CR.rechte(B, M, d + 90, 1);
  if(!r){ const rr = CR.door(B, M).length ? null : B.segs().filter(s=>ldiff(dirAng(s.a, s.b), d+90) <= 1.01 && dist(s.a, s.b) > 12).map(s=>lineDist(M, s.a, s.b)).sort((x, y)=>x-y)[0];
    return {ok:false, msg: rr!=null && rr < 12 ? `Je rechte staat loodrecht, maar gaat niet door het midden: ze ligt ${fmtN(rr/10, 1)} cm ernaast. Meet [${nA}${nB}] en neem de helft.` : `Duid eerst het midden van [${nA}${nB}] aan (meet en neem de helft). Teken dan door het midden de loodlijn op [${nA}${nB}].`}; }
  if(r.naast) return {ok:false, msg:`Je rechte gaat niet door het midden: ze ligt ${fmtN(r.d/10, 1)} cm ernaast. |${nA}${nB}| = ${fmtN(dist(A, Bq)/10, 1)} cm, dus het midden ligt op ${fmtN(dist(A, Bq)/20, 2)} cm.`};
  if(r.fout) return {ok:false, msg:`Je rechte gaat door het midden, maar staat niet loodrecht op [${nA}${nB}]: ze wijkt ${Math.round(r.afw)}° af. Leg de nullijn van je geodriehoek op [${nA}${nB}].`};
  if(r.kort) return {ok:false, msg:'Teken een langere rechte: de middelloodlijn loopt aan beide kanten van het lijnstuk door.'};
  const tips = [];
  if(!CR.recht(B, M)) tips.push('zet het teken ∟ in het midden');
  if(!CR.merkGelijk(B, A, M, Bq)) tips.push(`zet hetzelfde merkteken op [${nA}M] en op [M${nB}] (met het merktekengereedschap): zo toon je dat het midden in het midden ligt`);
  if(o.naam && !CR.naamBij(B, r.s, o.naam)) tips.push(`geef de middelloodlijn de naam ${o.naam}`);
  if(tips.length) return Object.assign(bijna(lvl, tips.join(' en ') + '.', 'De middelloodlijn staat goed.'), {s:r.s});
  return {ok:true, s:r.s, msg: o.okMsg || 'Juist: loodrecht op het lijnstuk, door het midden, met ∟ en merktekens.'};
}
function solMll(A, Bq, naam, W=200, H=115){ const M = mid(A, Bq), d = dirAng(A, Bq);
  const o = [segDoor(M, d+90, W, H), amR(M, d, d+90), uTk(mid(A, M), d), uTk(mid(M, Bq), d)]; if(naam) o.push(uLb(polar(polar(M, 30, d+90), 3.5, d), naam)); return o; }
const DM_MLL = (A, Bq, nA, nB) => { const M = mid(A, Bq), d = dirAng(A, Bq), L = dist(A, Bq);
  return [...DM.measure(A, Bq, nA, nB, cmTxt6(L)), {say:`De helft van ${cmTxt6(L)} is ${fmtN(L/20, 2)} cm. Zet daar het midden.`, pt:M, name:'', wait:600},
    {say:'Leg de <b>nullijn</b> van je geodriehoek op het lijnstuk, met het <b>nulpunt</b> in het midden.', geo:{x:M.x, y:M.y, rot:d+90}},
    {say:'Trek langs de tekenzijde een lange rechte door het midden.', line:[polar(M, -38, d+90), polar(M, 38, d+90)]},
    {geoOff:true, say:'Zet het teken ∟.', am:{vx:M.x, vy:M.y, a0:norm360(d), a1:norm360(d)+90, r:5, style:'right'}},
    {say:'Zet hetzelfde merkteken op de twee helften.', tk:{p:mid(A, M), dir:d, n:1}}, {tk:{p:mid(M, Bq), dir:d, n:1}, wait:1200}]; };

SEC.mll = { id:'mll', ic:'mll', nav:'Middelloodlijn', title:'De middelloodlijn van een lijnstuk',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>definitie</b></td><td>${MLL_DEF}</td></tr>
    <tr><td><b>eigenschap</b></td><td>Elk punt van de middelloodlijn van [AB] ligt even ver van A als van B: X ∈ m ⇒ |XA| = |XB|.</td></tr>
    <tr><td><b>tekenen</b></td><td>1. meet het lijnstuk en duid het midden aan · 2. teken door het midden de loodlijn · 3. zet ∟ en hetzelfde merkteken op de twee helften</td></tr></table>`,
  tip:'Vergeet de <b>merktekens</b> niet: twee helften die even lang zijn, krijgen hetzelfde merkteken. En de middelloodlijn is een rechte: ze loopt aan beide kanten door.',
  cards:[
  { title:'Ontdek de middelloodlijn', lvl:1, instr:'Sleep het punt X. Kijk naar |XA| en |XB|.', build:(b, st, save)=>{
      const R = makeR(st); const W = 220, H = 110; const d = R.int(-15, 15); const c = P(110, 62); const L = 2*R.int(30, 40); const A = polar(c, -L/2, d), Bq = polar(c, L/2, d);
      const opM = {on:true};
      const tg = ctlBtn('X vastzetten op de middelloodlijn: aan', ()=>{ opM.on = !opM.on; tg.textContent = 'X vastzetten op de middelloodlijn: ' + (opM.on ? 'aan' : 'uit'); D.redraw(); });
      const D = dynFig(b, {w:W, h:H, maxw:720, ctl:[tg], pts:{X:{...polar(c, 30, d+90), drag:true, c:p0=>opM.on ? projP(p0, c, polar(c, 10, d+90)) : p0}},
        draw:Pt=>{ const X = Pt.X; let s = objSVG(lineObj(c, d+90, {W, H, name:'m', nt:.06, dash:'2 1.5'}), {color:'#1fa6ab'}) + objSVG(G.seg(A, Bq)) + objSVG(ptEnd(A, Bq, 'A')) + objSVG(ptEnd(Bq, A, 'B'));
          s += objSVG(amBetween(c, d, d+90, {style:'right', r:4})) + tickMarks(mid(A, c), d, 1, '#1d2327', .3) + tickMarks(mid(c, Bq), d, 1, '#1d2327', .3);
          s += `<line x1="${f2(X.x)}" y1="${f2(X.y)}" x2="${f2(A.x)}" y2="${f2(A.y)}" stroke="#f5a40f" stroke-width=".5"/><line x1="${f2(X.x)}" y1="${f2(X.y)}" x2="${f2(Bq.x)}" y2="${f2(Bq.y)}" stroke="#7c5cd6" stroke-width=".5"/>`;
          return s + svgText(X.x + 4, X.y - 3, 'X', {size:4.2}); },
        info:Pt=>{ const a = dist(Pt.X, A), bb = dist(Pt.X, Bq); return `<span style="color:#d9822b">|XA| = <b>${cmTxt6(a)}</b></span> &nbsp; <span style="color:#7c5cd6">|XB| = <b>${cmTxt6(bb)}</b></span> &nbsp; ${Math.abs(a-bb) < .5 ? '→ even ver!' : ''}`; }});
      qChoice(b, st, save, 'e', {html:'Wat stel je vast als X op de middelloodlijn m ligt?', opts:[['a','|XA| = |XB|: X ligt even ver van A als van B.'], ['b','|XA| = |AB|'], ['c','X ligt altijd in het midden van [AB].']], ans:'a', why:'Elk punt van de middelloodlijn ligt even ver van de grenspunten van het lijnstuk.'});
      qChoice(b, st, save, 'f', {html:'Zet de knop op "uit" en sleep X weg van m. Wat gebeurt er?', opts:[['a','|XA| en |XB| zijn niet meer gelijk.'], ['b','|XA| en |XB| blijven gelijk.']], ans:'a', why:'Alleen de punten óp de middelloodlijn liggen even ver van A als van B.'});
    }},
  { title:'Is het de middelloodlijn?', lvl:1, instr:'De middelloodlijn moet aan twee voorwaarden voldoen. Kijk naar de merktekens en het teken ∟.', build:(b, st, save, key)=>{
      const R = makeR(st); const row = el('div','fig-row'); b.append(row);
      R.shuffle(['ok','nl','nm']).forEach((soort, k)=>{ const W = 100, H = 70, d = R.int(-15, 15), c = P(50, 38), L = R.int(56, 70);
        const A = polar(c, -L/2, d), Bq = polar(c, L/2, d); const X = soort==='nm' ? polar(c, R.pick([-9, 9]), d) : c; const hoek = soort==='nl' ? d + R.pick([68, 112]) : d + 90;
        const objs = [G.seg(A, Bq), ptEnd(A, Bq, 'A'), ptEnd(Bq, A, 'B'), lineObj(X, hoek, {W, H, name:'m', nt:.08}), ...(soort==='nm' ? [] : [G.tk(A, c, 1), G.tk(c, Bq, 1)]), ...(soort==='nl' ? [] : [G.am(X, d, d+90, {style:'right', r:4})])];
        const kc = el('div','fig-card', fig(W, H, objs, {fit:false, full:true})); row.append(kc);
        qChoice(kc, st, save, 'm'+k, {html:'Is m de middelloodlijn van [AB]?', opts:[['ok','ja'], ['nl','nee: niet loodrecht'], ['nm','nee: niet door het midden']], ans:soort,
          why:soort==='ok' ? 'm staat loodrecht op [AB] (∟) en gaat door het midden (merktekens).' : soort==='nl' ? 'm gaat door het midden, maar staat niet loodrecht op [AB].' : 'm staat loodrecht op [AB], maar de twee stukken zijn niet even lang.'}); });
      b.append(el('p','instructions', 'Sleep de juiste woorden in de definitie.'));
      bankEx(b, st.bank || (st.bank = {}), save, key+'bank', [{pre:'De middelloodlijn van een lijnstuk is de rechte die&nbsp;', ans:'loodrecht staat op'}, {pre:'het lijnstuk en die gaat door&nbsp;', ans:'het midden'}], R.shuffle(['loodrecht staat op', 'het midden', 'evenwijdig is met', 'een grenspunt']));
    }},
  { title:'Teken de middelloodlijn', lvl:1, build:(b, st, save)=>{
      const R = makeR(st); const T = lijnstukAB(R); const [nA, nB] = R.letters(2);
      qBlock(b, st, save, 'm', {block:true, demoFirst:true, html:`Teken de middelloodlijn van [${nA}${nB}]. Zet het teken ∟ en hetzelfde merkteken op de twee helften.`,
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[G.seg(T.A, T.B), ptEnd(T.A, T.B, nA), ptEnd(T.B, T.A, nB)]},
        check:(v, c, B)=>chkMll(B, {A:T.A, Bq:T.B, nA, nB, lvl:1}), demo:()=>DM_MLL(T.A, T.B, nA, nB),
        sol:`|${nA}${nB}| = ${cmTxt6(T.L)}: het midden ligt op ${fmtN(T.L/20, 2)} cm.`, toets:{u:solMll(T.A, T.B)}});
    }},
  { title:'Definitie in je eigen woorden', lvl:2, build:(b, st, save)=>{
      defQ(b, st, save, 'd', {html:'Wat is de <b>middelloodlijn</b> van een lijnstuk?', def:MLL_DEF, groepen:[KW.loodrecht, KW.midden], begin:'De middelloodlijn van een lijnstuk is de rechte die …'});
    }},
  { title:'Een punt op de middelloodlijn', lvl:2, instr:'Zoals op de toets: tekenen, meten en een vaststelling schrijven.', build:(b, st, save)=>{
      const R = makeR(st); const T = lijnstukAB(R, {cy:70}); const [nA, nB, nX] = R.letters(3);
      qBlock(b, st, save, 'x', {block:true, html:`1. Teken de middelloodlijn m van [${nA}${nB}] (met ∟ en merktekens).<br>2. Kies een punt ${nX} op m, niet op [${nA}${nB}].<br>3. Meet: |${nX}${nA}| = [[0]] cm en |${nX}${nB}| = [[1]] cm.`, size:'xs', mode:'decimal',
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[G.seg(T.A, T.B), ptEnd(T.A, T.B, nA), ptEnd(T.B, T.A, nB)]},
        check:(v, c, B)=>{ const r = chkMll(B, {A:T.A, Bq:T.B, nA, nB, lvl:2, naam:'m'}); if(!r.ok && !r.info) return r;
          const rx = CK.needPt(B, nX); if(rx.err) return {ok:false, msg:rx.err}; const X = rx.p;
          if(lineDist(X, T.M, polar(T.M, 10, T.d+90)) > 1.2) return {ok:false, msg:`${nX} moet óp de middelloodlijn m liggen.`};
          if(dist(X, T.M) < 6) return {ok:false, msg:`Kies ${nX} verder van [${nA}${nB}], zodat je goed kan meten.`};
          const w = dist(X, T.A)/10; const f = [0, 1].map(i=>Math.abs(parseNum(v[i]) - w) <= .101);
          if(!f.every(Boolean)) return {ok:false, fields:f, msg:'Meet nauwkeurig: het nulpunt op ' + nX + '.'};
          return r.info ? Object.assign(r, {fields:f}) : {ok:true, fields:f, msg:`Juist! |${nX}${nA}| = |${nX}${nB}|: elk punt van de middelloodlijn ligt even ver van ${nA} als van ${nB}.`}; },
        sol:'Je twee metingen moeten gelijk zijn.', toets:(()=>{ const X = polar(T.M, 30, T.d+90); return {v:[fmtN(dist(X, T.A)/10, 1), fmtN(dist(X, T.A)/10, 1)], u:[...solMll(T.A, T.B, 'm'), uPt(X, nX)]}; })()});
      qChoice(b, st, save, 'v', {html:'Welke vaststelling schrijf je?', opts:[['a',`${nX} ∈ m ⇒ |${nX}${nA}| = |${nX}${nB}|`], ['b',`${nX} ∈ m ⇒ |${nX}${nA}| = |${nA}${nB}|`], ['c',`${nX} ∈ m ⇒ ${nX} is het midden van [${nA}${nB}]`]], ans:'a', why:'Een punt op de middelloodlijn ligt even ver van de grenspunten.'});
    }},
  { title:'Omgekeerd: zoek het lijnstuk', lvl:2, instr:'Nu is de middelloodlijn gegeven en zoek je het lijnstuk.', build:(b, st, save)=>{
      const R = makeR(st); const d = R.int(50, 130); const c = P(R.int(90, 110), 58); const [nD, nE] = R.letters(2); const a = R.int(25, 40);
      const F = polar(c, R.int(-20, 20), d); const D = polar(F, a, d+90), E = polar(F, a, d-90);
      qBlock(b, st, save, 'o', {block:true, html:`Teken het lijnstuk [${nD}${nE}] zodat m de middelloodlijn is van [${nD}${nE}]. Zet ∟ en merktekens.`,
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[lineObj(c, d, {name:'m', nt:.06}), ptOff(D, d+90, nD)]},
        check:(v, cc, B)=>{ const r = CK.needPt(B, nE); if(r.err) return {ok:false, msg:r.err};
          if(dist(r.p, E) > 1.4){ const off = lineDist(r.p, D, polar(D, 10, d+90)); return {ok:false, msg: off > 1.2 ? `${nE} ligt niet op de loodlijn uit ${nD} op m. Teken eerst die loodlijn.` : `${nE} ligt op de goede lijn, maar niet even ver van m als ${nD}. Meet d(${nD}, m) en zet ${nE} even ver aan de andere kant.`}; }
          if(!CK.hasSeg(B, D, r.p)) return {ok:false, msg:`${nE} staat goed. Teken nu ook het lijnstuk [${nD}${nE}].`};
          const tips = []; if(!CR.recht(B, F)) tips.push('zet ∟ waar [' + nD + nE + '] en m snijden'); if(!CR.merkGelijk(B, D, F, r.p)) tips.push('zet hetzelfde merkteken op de twee helften');
          if(tips.length) return bijna(2, tips.join(' en ') + '.');
          return {ok:true, msg:`Juist: ${nE} ligt even ver van m als ${nD}, aan de andere kant, op de loodlijn.`}; },
        demo:()=>[...DW.lood(D, {p:c, d}, nD, 'm'), {say:`Meet ${cmTxt6(a)} verder aan de andere kant en zet ${nE}.`, pt:E, name:nE, lx:3, ly:3}, {tk:{p:mid(D, F), dir:d+90, n:1}}, {tk:{p:mid(F, E), dir:d+90, n:1}, wait:1000}],
        sol:`d(${nD}, m) = ${cmTxt6(a)}, dus ${nE} ligt op ${cmTxt6(a)} aan de andere kant.`, toets:{u:[{t:'seg', x1:D.x, y1:D.y, x2:E.x, y2:E.y}, uPt(E, nE), amR(F, d, d+90), uTk(mid(D, F), d+90), uTk(mid(F, E), d+90)]}});
    }},
  { title:'De zendmast', lvl:2, instr:'Een telecombedrijf zoekt een plaats voor een zendmast.', build:(b, st, save)=>{
      const R = makeR(st); const W = 200, H = 115; const [nA, nB, nZ] = R.letters(3);
      const A = P(R.int(25, 50), R.int(18, 40)), Bq = P(R.int(130, 170), R.int(20, 45)); const rd = R.int(-12, 12); const rp = P(100, R.int(88, 98)); const L = {p:rp, d:rd};
      const M = mid(A, Bq), dm = dirAng(A, Bq) + 90; const Z = lineInter(M, polar(M, 10, dm), rp, polar(rp, 10, rd));
      qBlock(b, st, save, 'z', {block:true, html:`De mast moet even ver van dorp ${nA} als van dorp ${nB} staan, en langs de weg ${rN('w')}. Teken de middelloodlijn van [${nA}${nB}] (met ∟ en merktekens) en duid de plaats ${nZ} van de mast aan.`,
        board:{w:W, h:H, tools:[...TOOLS_T, 'tick'], given:[{t:'txt', x:A.x, y:A.y - 6, s:'🏘'}, {t:'txt', x:Bq.x, y:Bq.y - 6, s:'🏘'}, ptOff(A, 225, nA), ptOff(Bq, 315, nB), lineObj(rp, rd, {W, H, name:'w', nt:.05})]},
        check:(v, c, B)=>{ if(!CK.hasSeg(B, A, Bq)) return {ok:false, msg:`Teken eerst het lijnstuk [${nA}${nB}].`};
          const r = chkMll(B, {A, Bq, nA, nB, lvl:2}); if(!r.ok && !r.info) return r;
          const rz = CK.needPt(B, nZ); if(rz.err) return {ok:false, msg:rz.err};
          if(dist(rz.p, Z) > 1.6) return {ok:false, msg:`${nZ} moet op de middelloodlijn én op de weg liggen: het snijpunt.`};
          return r.info ? r : {ok:true, msg:`Juist: ${nZ} ligt op de middelloodlijn, dus |${nZ}${nA}| = |${nZ}${nB}| = ${cmTxt6(dist(Z, A))}.`}; },
        sol:`De mast staat op het snijpunt van de middelloodlijn van [${nA}${nB}] met de weg.`, toets:{u:[{t:'seg', x1:A.x, y1:A.y, x2:Bq.x, y2:Bq.y}, ...solMll(A, Bq, null, W, H), uPt(Z, nZ)]}});
    }},
  { title:'Het ijskraam', lvl:3, instr:'Drie huizen aan een plein. Het ijskraam moet even ver van alle drie de huizen staan.', build:(b, st, save)=>{
      const R = makeR(st); let A, Bq, D, O;
      for(let k=0;k<100;k++){ A = P(R.int(20, 60), R.int(80, 100)); Bq = P(R.int(140, 180), R.int(80, 100)); D = P(R.int(70, 130), R.int(12, 30));
        const M1 = mid(A, Bq), M2 = mid(Bq, D); O = lineInter(M1, polar(M1, 10, dirAng(A, Bq)+90), M2, polar(M2, 10, dirAng(Bq, D)+90)); if(O && O.x>15 && O.x<185 && O.y>10 && O.y<105) break; }
      const [nA, nB, nD, nI] = R.letters(4);
      qBlock(b, st, save, 'ij', {block:true, html:`Zoek de plaats ${nI} van het ijskraam: even ver van ${nA}, ${nB} en ${nD}. Tip: welke punten liggen even ver van ${nA} als van ${nB}? En van ${nB} als van ${nD}?`,
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[ptOff(A, 225, nA), ptOff(Bq, 315, nB), ptOff(D, 90, nD)]},
        check:(v, c, B)=>{ const r = CK.needPt(B, nI); if(r.err) return {ok:false, msg:r.err};
          const ok = dist(r.p, O) <= 2; return {ok, msg: ok ? `Juist: ${nI} ligt op de middelloodlijnen van [${nA}${nB}] en [${nB}${nD}], dus even ver van de drie huizen (${cmTxt6(dist(O, A))}).` : 'Teken de middelloodlijn van twee lijnstukken tussen de huizen. Hun snijpunt is de plaats van het ijskraam.'}; },
        sol:`Het snijpunt van twee middelloodlijnen: |${nI}${nA}| = |${nI}${nB}| = |${nI}${nD}| = ${cmTxt6(dist(O, A))}.`, toets:{u:[uPt(O, nI)]}});
    }},
  { title:'Construeer met de passer', lvl:3, instr:'Construeren = zonder meten. Je geodriehoek heeft hier geen getallen.', build:(b, st, save)=>{
      const R = makeR(st); const T = lijnstukAB(R, {min:25, max:32}); const [nA, nB] = R.letters(2);
      qBlock(b, st, save, 'p', {block:true, html:`Construeer de middelloodlijn van [${nA}${nB}]: neem een passeropening groter dan de helft van [${nA}${nB}], teken een boog rond ${nA} en een boog rond ${nB} (zelfde opening) en verbind de twee snijpunten.`,
        board:{w:200, h:115, tools:['pencil','eraser','label','tick','arc','geo','compass'], geo:{mode:'constructie', on:false}, compass:{on:true, pose:{cx:165, cy:25, px:188, py:25}}, given:[G.seg(T.A, T.B), ptEnd(T.A, T.B, nA), ptEnd(T.B, T.A, nB)]},
        check:(v, c, B)=>{ const ra = CK.arcsAt(B, T.A, null), rb = CK.arcsAt(B, T.B, null);
          if(!ra.length || !rb.length) return {ok:false, msg:`Teken met de passer een boog met middelpunt ${nA} en een boog met middelpunt ${nB}.`};
          if(!ra.some(x=>rb.some(y=>Math.abs(x.r - y.r) <= 1.05 && x.r > T.L/2 + 1))) return {ok:false, msg:`Gebruik twee keer dezelfde passeropening, groter dan de helft van [${nA}${nB}].`};
          const r = chkMll(B, {A:T.A, Bq:T.B, nA, nB, lvl:3}); return r; },
        sol:'Twee bogen met dezelfde straal snijden in twee punten van de middelloodlijn.',
        toets:(()=>{ const rr = T.L*.7; return {u:[{t:'arc', cx:T.A.x, cy:T.A.y, r:rr, a0:T.d+20, a1:T.d+100}, {t:'arc', cx:T.A.x, cy:T.A.y, r:rr, a0:T.d+260, a1:T.d+340}, {t:'arc', cx:T.B.x, cy:T.B.y, r:rr, a0:T.d+80, a1:T.d+160}, {t:'arc', cx:T.B.x, cy:T.B.y, r:rr, a0:T.d+200, a1:T.d+280}, ...solMll(T.A, T.B)]}; })()});
    }},
  papierKaart('Op papier: de middelloodlijn', 2, R=>{
      const W = 180, H = 120; const L = 2*R.int(28, 40); const d = R.int(-20, 20); const c = P(R.int(80, 100), 75); const A = polar(c, -L/2, d), Bq = polar(c, L/2, d);
      const [nA, nB] = R.letters(2); const gp = P(90, 22), gd = R.int(-10, 10); const S = lineInter(c, polar(c, 10, d+90), gp, polar(gp, 10, gd));
      return { w:W, h:H, given:[G.seg(A, Bq), ptEnd(A, Bq, nA), ptEnd(Bq, A, nB), lineObj(gp, gd, {W, H, name:'g', nt:.05})],
        stappen:[`Teken de middelloodlijn m van [${nA}${nB}]. Zet ∟ en merktekens.`, `m snijdt g in het punt S. Duid S aan.`, `Meet |S${nA}| en |S${nB}|. Wat stel je vast?`],
        sleutel:[lineObj(c, d+90, {W, H, name:'m'}), G.am(c, d, d+90, {style:'right', r:4}), G.tk(A, c, 1), G.tk(c, Bq, 1), G.pt(S, 'S', {lx:3, ly:-3})],
        sleutelUitleg:[`|S${nA}| = |S${nB}|: S ligt op de middelloodlijn.`],
        meet:[{lab:`|S${nA}|`, waarde:dist(S, A)/10, eenheid:'cm'}, {lab:`|S${nB}|`, waarde:dist(S, Bq)/10, eenheid:'cm'}],
        zelf:['Ik mat het lijnstuk en zette het midden op de helft.', 'Ik legde de nullijn van mijn geodriehoek op het lijnstuk, met het nulpunt in het midden.', 'Ik zette ∟ en hetzelfde merkteken op de twee helften.', 'Ik tekende m lang genoeg, tot voorbij g.', 'Ik mat vanaf het nulpunt en las af tot op 1 mm.'] };
    })
  ]
};

/* ---- 70_bis.js ---- */
/* ============================================================
   9. DE BISSECTRICE VAN EEN HOEK
   ============================================================ */
const BIS_DEF = 'De bissectrice van een hoek is de halfrechte die de hoek in twee gelijke hoeken verdeelt.';
/* hoek met hoekpunt V en benen in richting d1 en d2 (d2 = d1 + grootte) */
function hoekMaak(R, o={}){ const g = o.g || 2*R.int(20, 65); const d1 = o.d1 != null ? o.d1 : R.int(-20, 30); const V = o.V || P(R.int(40, 70), R.int(85, 100));
  return {V, d1, d2:d1 + g, g, dm:d1 + g/2}; }
const hoekGiven = (H, nV, nA, nB, len=95) => { const A = polar(H.V, len, H.d1), Bq = polar(H.V, len*.85, H.d2);
  return [G.ray(H.V, A), G.ray(H.V, Bq), ptOff(H.V, H.dm + 180, nV), ptOff(polar(H.V, len*.8, H.d1), H.d1 - 90, nA), ptOff(polar(H.V, len*.7, H.d2), H.d2 + 90, nB)]; };
/* controle: bissectrice uit V, met gelijke boogjes en merktekens */
function chkBis(B, o){
  const {H, lvl, nV} = o; const r = CR.rechte(B, H.V, H.dm, o.tolA || 1, 25);
  if(!r) return {ok:false, msg:`Teken een halfrechte vanuit ${nV} die de hoek in twee gelijke hoeken verdeelt.`};
  if(r.naast) return {ok:false, msg:`Je halfrechte moet in het hoekpunt ${nV} beginnen.`};
  if(r.fout) return {ok:false, msg:`Je halfrechte verdeelt de hoek niet in twee gelijke delen: ze wijkt ${Math.round(r.afw)}° af. De helft van ${fmtN(H.g)}° is ${fmtN(H.g/2)}°.`};
  if(r.kort) return {ok:false, msg:'Teken een langere halfrechte.'};
  const verst = dist(r.s.a, H.V) > dist(r.s.b, H.V) ? r.s.a : r.s.b; if(adiff(dirAng(H.V, verst), H.dm) > 90) return {ok:false, msg:'Je halfrechte ligt buiten de hoek. Teken ze tussen de twee benen.'};
  const tips = [];
  if(!CR.boogMerk(B, H.V, H.d1 + H.g/4, H.dm + H.g/4, H.g/2)) tips.push('zet in elk van de twee gelijke hoeken een boogje met hetzelfde merkteken (boogje, dan merkteken op het boogje)');
  if(o.naam && !CR.naamBij(B, r.s, o.naam)) tips.push(`geef de bissectrice de naam ${o.naam}`);
  if(tips.length) return bijna(lvl, tips.join(' en ') + '.', 'De bissectrice staat goed.');
  return {ok:true, msg: o.okMsg || `Juist: twee gelijke hoeken van ${fmtN(H.g/2)}°, met hetzelfde merkteken.`};
}
function solBis(H, naam){ const E = polar(H.V, 80, H.dm); const o = [{t:'seg', x1:H.V.x, y1:H.V.y, x2:E.x, y2:E.y}, amA(H.V, H.d1, H.dm, 1), amA(H.V, H.dm, H.d2, 1)];
  if(naam) o.push(uLb(polar(polar(H.V, 70, H.dm), 3.5, H.dm + 90), naam)); return o; }
const DM_BIS = (H, nV) => [
  {say:`Leg het middelpunt van de gradenboog op ${nV} en de nullijn op het eerste been. Lees af: <b>${fmtN(H.g)}°</b>.`, geo:{x:H.V.x, y:H.V.y, rot:H.d1}, wait:1500},
  {say:`De helft van ${fmtN(H.g)}° is <b>${fmtN(H.g/2)}°</b>. Zet een stip bij ${fmtN(H.g/2)}°.`, pt:polar(H.V, 32, H.dm)},
  {say:`Leg de tekenzijde door ${nV} en de stip. Trek de halfrechte.`, geo:{x:H.V.x, y:H.V.y, rot:H.dm}},
  {line:[H.V, polar(H.V, 80, H.dm)]},
  {geoOff:true, say:'Zet in de twee gelijke hoeken een boogje met hetzelfde merkteken.', am:{vx:H.V.x, vy:H.V.y, a0:H.d1, a1:H.dm, r:9, n:1}}, {am:{vx:H.V.x, vy:H.V.y, a0:H.dm, a1:H.d2, r:9, n:1}, wait:1300}];

SEC.bis = { id:'bis', ic:'hoek', nav:'Bissectrice', title:'De bissectrice van een hoek',
  cheat:`<h3>Spiekbriefje</h3><table>
    <tr><td><b>definitie</b></td><td>${BIS_DEF}</td></tr>
    <tr><td><b>tekenen</b></td><td>1. meet de hoek met je gradenboog · 2. neem de helft en zet een stip · 3. teken de halfrechte vanuit het hoekpunt door de stip · 4. zet in de twee gelijke hoeken een boogje met hetzelfde merkteken</td></tr>
    <tr><td><b>eigenschap</b></td><td>Elk punt van de bissectrice ligt even ver van de twee benen: X ∈ b ⇒ d(X, eerste been) = d(X, tweede been).</td></tr></table>`,
  tip:'Gelijke hoeken krijgen een boogje met hetzelfde merkteken, zoals gelijke lijnstukken hetzelfde merkteken krijgen.',
  cards:[
  { title:'Herhaling: meet en halveer', lvl:1, build:(b, st, save)=>{
      const R = makeR(st); const H = hoekMaak(R); const [nV, nA, nB] = R.letters(3);
      qBlock(b, st, save, 'h', {block:true, demoFirst:true, html:`Meet ∠${nA}${nV}${nB} = [[0]]°. De helft is [[1]]°. Teken de bissectrice en zet in de twee gelijke hoeken een boogje met hetzelfde merkteken.`, size:'xs', mode:'numeric',
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','tick','geo'], given:hoekGiven(H, nV, nA, nB)},
        check:(v, c, B)=>{ const f = [Math.abs(parseNum(v[0]) - H.g) <= 1.01, Math.abs(parseNum(v[1]) - parseNum(v[0])/2) <= .51];
          if(!f[0]) return {ok:false, fields:f, msg:'Meet de hoek opnieuw: middelpunt van de gradenboog op het hoekpunt, nullijn op een been. Welke schaal begint bij 0?'};
          if(!f[1]) return {ok:false, fields:f, msg:'Deel je meting door 2.'};
          return Object.assign(chkBis(B, {H, nV, lvl:1}), {fields:f}); },
        demo:()=>DM_BIS(H, nV), sol:`∠${nA}${nV}${nB} = ${fmtN(H.g)}°, de helft is ${fmtN(H.g/2)}°.`, toets:{v:[String(H.g), String(H.g/2)], u:solBis(H)}});
    }},
  { title:'Is het de bissectrice?', lvl:1, instr:'Kijk naar de boogjes en de merktekens.', build:(b, st, save, key)=>{
      const R = makeR(st); const row = el('div','fig-row'); b.append(row);
      R.shuffle(['ok','nee','geen']).forEach((soort, k)=>{ const W = 100, H0 = 70; const g = 2*R.int(25, 55); const d1 = R.int(-10, 20); const V = P(18, 60);
        const dm = d1 + (soort==='nee' ? g*R.pick([.35, .65]) : g/2); const n2 = soort==='nee' ? 2 : 1;
        const objs = [G.ray(V, polar(V, 78, d1)), G.ray(V, polar(V, 70, d1+g)), G.ray(V, polar(V, 72, dm), {w:.5}), ...(soort==='geen' ? [G.am(V, d1, dm, {r:10}), G.am(V, dm, d1+g, {r:10})] : [G.am(V, d1, dm, {r:10, n:1}), G.am(V, dm, d1+g, {r:10, n:n2})])];
        const kc = el('div','fig-card', fig(W, H0, objs, {fit:false, full:true})); row.append(kc);
        qChoice(kc, st, save, 'b'+k, {html:'Is de dikke halfrechte de bissectrice?', opts:[['ok','ja'], ['nee','nee'], ['geen','dat kan ik niet weten']], ans:soort,
          why:soort==='ok' ? 'De twee hoeken hebben hetzelfde merkteken: ze zijn gelijk.' : soort==='nee' ? 'De merktekens zijn verschillend: de hoeken zijn niet gelijk.' : 'Er staan geen merktekens: je kan niet zien of de hoeken gelijk zijn. Daarom zet je altijd merktekens!'}); });
      b.append(el('p','instructions', 'Sleep de juiste woorden in de definitie.'));
      bankEx(b, st.bank || (st.bank = {}), save, key+'bank', [{pre:'De bissectrice van een hoek is de&nbsp;', ans:'halfrechte'}, {pre:'die de hoek verdeelt in&nbsp;', ans:'twee gelijke hoeken'}], R.shuffle(['halfrechte', 'twee gelijke hoeken', 'lijnstuk', 'twee rechte hoeken']));
    }},
  { title:'Teken de bissectrice', lvl:2, build:(b, st, save)=>{
      const R = makeR(st); const H = hoekMaak(R, {g:2*R.int(35, 75)}); const [nV, nA, nB] = R.letters(3); const [bn] = lowN(R, 1);
      qBlock(b, st, save, 'b', {block:true, html:`Teken de bissectrice ${bn} van ∠${nA}${nV}${nB}. Zet de boogjes met merktekens en geef de bissectrice haar naam.`,
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','tick','geo'], given:hoekGiven(H, nV, nA, nB)},
        check:(v, c, B)=>chkBis(B, {H, nV, lvl:2, naam:bn}), demo:()=>DM_BIS(H, nV), sol:`∠${nA}${nV}${nB} = ${fmtN(H.g)}°: twee hoeken van ${fmtN(H.g/2)}°.`, toets:{u:solBis(H, bn)}});
    }},
  { title:'Eigenschap: even ver van de benen', lvl:2, instr:'Het punt X ligt op de bissectrice. Ontdek de eigenschap.', build:(b, st, save)=>{
      const R = makeR(st); const H = hoekMaak(R, {g:2*R.int(25, 50)}); const [nV, nA, nB] = R.letters(3); const X = polar(H.V, R.int(55, 75), H.dm);
      const L1 = {p:H.V, d:H.d1}, L2 = {p:H.V, d:H.d2}; const a = dist(X, voetOp(X, L1));
      qBlock(b, st, save, 'e', {block:true, html:`Teken de loodlijnen uit X op de twee benen (met ∟). Meet: d(X, ${nV}${nA}) = [[0]] cm en d(X, ${nV}${nB}) = [[1]] cm.`, size:'xs', mode:'decimal',
        board:{w:200, h:115, tools:TOOLS_T, given:[...hoekGiven(H, nV, nA, nB), G.ray(H.V, polar(H.V, 95, H.dm), {dash:'2 1.5'}), G.am(H.V, H.d1, H.dm, {r:9, n:1}), G.am(H.V, H.dm, H.d2, {r:9, n:1}), ptOff(X, H.dm + 90, 'X')]},
        check:(v, c, B)=>{ for(const [L, n] of [[L1, nV+nA], [L2, nV+nB]]){ const r = chkLood(B, {Q:X, Qn:'X', L, Ln:n, lvl:2}); if(!r.ok) return r; }
          const f = [0, 1].map(i=>Math.abs(parseNum(v[i]) - a/10) <= .101); return {ok:f.every(Boolean), fields:f, msg:f.every(Boolean) ? 'Juist: X ligt even ver van de twee benen.' : 'Meet nauwkeurig, vanaf X tot het voetpunt.'}; },
        sol:`Allebei ${cmTxt6(a)}.`, toets:{v:[fmtN(a/10, 1), fmtN(a/10, 1)], u:[...solLood(X, L1), ...solLood(X, L2)]}});
      qChoice(b, st, save, 'v', {html:'Welke eigenschap ontdek je?', opts:[['a','Elk punt van de bissectrice ligt even ver van de twee benen.'], ['b','Elk punt van de bissectrice ligt even ver van het hoekpunt.'], ['c','De bissectrice staat loodrecht op de benen.']], ans:'a', why:'X ∈ bissectrice ⇒ de afstanden tot de twee benen zijn gelijk.'});
    }},
  { title:'De straatlamp', lvl:2, instr:'Plan van een kruispunt. Schaal: 1 cm op het plan = 2 m in het echt.', build:(b, st, save)=>{
      const R = makeR(st); const H = hoekMaak(R, {g:2*R.int(30, 50), V:P(30, 95), d1:R.int(0, 12)}); const [nV, nL] = R.letters(2); const afst = 5*R.int(10, 14);
      const Lp = polar(H.V, afst, H.dm);
      qBlock(b, st, save, 's', {block:true, html:`De lamp ${nL} moet even ver van de twee straten staan en ${fmtN(afst/10*2)} m van de hoek ${nV}. Teken de bissectrice (met boogjes en merktekens) en duid ${nL} aan.`,
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','tick','geo'], given:[G.ray(H.V, polar(H.V, 160, H.d1), {w:.9}), G.ray(H.V, polar(H.V, 120, H.d2), {w:.9}), ptOff(H.V, H.dm+180, nV), {t:'txt', ...polar(H.V, 120, H.d1 - 5), s:'Stationsstraat'}, {t:'txt', ...polar(H.V, 95, H.d2 + 8), s:'Kerkstraat'}]},
        check:(v, c, B)=>{ const r = chkBis(B, {H, nV, lvl:2}); if(!r.ok && !r.info) return r; const rl = CK.needPt(B, nL); if(rl.err) return {ok:false, msg:rl.err};
          if(dist(rl.p, Lp) > 1.3) return {ok:false, msg:`${nL} moet op de bissectrice liggen, op ${fmtN(afst/10*2)} m : 2 = ${cmTxt6(afst)} van ${nV} op het plan.`};
          return r.info ? r : {ok:true, msg:`Juist: ${nL} ligt op de bissectrice, dus even ver van de twee straten.`}; },
        sol:`${fmtN(afst/10*2)} m in het echt = ${cmTxt6(afst)} op het plan, op de bissectrice.`, toets:{u:[...solBis(H), uPt(Lp, nL)]}});
    }},
  { title:'Vier gelijke hoeken', lvl:3, instr:'Verdeel de hoek in vier gelijke hoeken. Tip: halveer twee keer.', build:(b, st, save)=>{
      const R = makeR(st); const H = hoekMaak(R, {g:4*R.int(18, 30)}); const [nV, nA, nB] = R.letters(3);
      qBlock(b, st, save, 'v', {block:true, html:`Verdeel ∠${nA}${nV}${nB} in vier gelijke hoeken. Zet in elke hoek een boogje met hetzelfde merkteken.`,
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','tick','geo'], given:hoekGiven(H, nV, nA, nB)},
        check:(v, c, B)=>{ for(const t of [.25, .5, .75]){ const r = CR.rechte(B, H.V, H.d1 + H.g*t, 1, 25); if(!r || r.fout || r.naast) return {ok:false, msg:`Er ontbreekt een halfrechte of ze staat niet goed. Je hebt halfrechten nodig op ${[.25, .5, .75].map(x=>fmtN(H.g*x)).join('°, ')}° van het eerste been.`}; }
          const am = [0, 1, 2, 3].map(i=>CK.amAt(B, H.V, H.d1 + H.g*(i + .5)/4, H.g/4, 3)); if(am.some(x=>!x || !x.n) || new Set(am.map(x=>x.n)).size > 1) return bijna(3, 'zet in de vier hoeken een boogje met hetzelfde merkteken.');
          return {ok:true, msg:`Juist: vier hoeken van ${fmtN(H.g/4)}°.`}; },
        sol:`${fmtN(H.g)}° : 4 = ${fmtN(H.g/4)}°.`, toets:{u:[.25, .5, .75].flatMap(t=>{ const E = polar(H.V, 80, H.d1 + H.g*t); return [{t:'seg', x1:H.V.x, y1:H.V.y, x2:E.x, y2:E.y}]; }).concat([0, 1, 2, 3].map(i=>amA(H.V, H.d1 + H.g*i/4, H.d1 + H.g*(i+1)/4, 1)))}});
    }},
  { title:'Even ver van twee snijdende rechten', lvl:3, instr:'Twee rechten snijden elkaar in S. Zoek alle punten die even ver van a als van b liggen.', build:(b, st, save)=>{
      const R = makeR(st); const S = P(100, 58); const d1 = R.int(-15, 15), g = R.int(50, 75); const d2 = d1 + g;
      qBlock(b, st, save, 's', {block:true, html:'Teken alle punten die even ver van a als van b liggen. Tip: er zijn vier hoeken rond S.',
        board:{w:200, h:115, tools:['pencil','eraser','label','arc','tick','geo'], given:[lineObj(S, d1, {name:'a', nt:.05}), lineObj(S, d2, {name:'b', nt:.05}), ptOff(S, d1 + g/2 + 180, 'S')]},
        check:(v, c, B)=>{ const r1 = CR.rechte(B, S, d1 + g/2, 1, 40), r2 = CR.rechte(B, S, d1 + g/2 + 90, 1, 40);
          const ok1 = r1 && !r1.fout && !r1.naast && !r1.kort, ok2 = r2 && !r2.fout && !r2.naast && !r2.kort;
          if(ok1 && ok2) return {ok:true, msg:'Juist: de bissectrices van de vier hoeken vormen samen twee rechten, en die staan loodrecht op elkaar!'};
          if(ok1 || ok2) return {ok:false, info:true, msg:'◐ <b>Bijna.</b> Eén rechte staat goed. Denk aan de andere hoeken rond S.'};
          return {ok:false, msg:'Teken de bissectrices van de hoeken rond S, en laat ze doorlopen.'}; },
        sol:'Twee rechten door S: de bissectrices. Ze staan loodrecht op elkaar.', toets:{u:[segDoor(S, d1 + g/2), segDoor(S, d1 + g/2 + 90)]}});
    }},
  papierKaart('Op papier: bissectrice en afstanden', 2, R=>{
      const W = 180, H0 = 120; const H = hoekMaak(R, {g:2*R.int(28, 50), V:P(25, 105), d1:R.int(0, 15)}); const [nV, nA, nB] = R.letters(3); const x = 10*R.int(6, 9);
      const X = polar(H.V, x, H.dm); const F1 = voetOp(X, {p:H.V, d:H.d1}), F2 = voetOp(X, {p:H.V, d:H.d2});
      return { w:W, h:H0, given:[G.ray(H.V, polar(H.V, 150, H.d1)), G.ray(H.V, polar(H.V, 115, H.d2)), ptOff(H.V, H.dm+180, nV), ptOff(polar(H.V, 120, H.d1), H.d1-90, nA), ptOff(polar(H.V, 100, H.d2), H.d2+90, nB)],
        stappen:[`Meet ∠${nA}${nV}${nB}.`, `Teken de bissectrice b met boogjes en merktekens.`, `Duid op b het punt X aan met |${nV}X| = ${cmTxt6(x)}.`, `Meet d(X, ${nV}${nA}) en d(X, ${nV}${nB}).`],
        sleutel:[G.ray(H.V, polar(H.V, 110, H.dm)), G.am(H.V, H.d1, H.dm, {r:9, n:1}), G.am(H.V, H.dm, H.d2, {r:9, n:1}), G.pt(X, 'X', {lx:2, ly:-3}), G.seg(X, F1), G.seg(X, F2), G.am(F1, H.d1, H.d1+90, {style:'right', r:4}), G.am(F2, H.d2-90, H.d2, {style:'right', r:4})],
        meet:[{lab:`∠${nA}${nV}${nB}`, waarde:H.g, eenheid:'°'}, {lab:`d(X, ${nV}${nA})`, waarde:dist(X, F1)/10, eenheid:'cm'}, {lab:`d(X, ${nV}${nB})`, waarde:dist(X, F2)/10, eenheid:'cm'}],
        zelf:['Ik legde het middelpunt van de gradenboog op het hoekpunt en de nullijn op een been.', 'Ik zette een stip bij de helft en tekende de bissectrice vanuit het hoekpunt.', 'Ik zette in de twee gelijke hoeken een boogje met hetzelfde merkteken.', 'Ik tekende de loodlijnen met ∟ en mat tot op 1 mm.'] };
    })
  ]
};

/* ---- 80_vraag.js ---- */
/* ============================================================
   10. VRAAGSTUKKEN EN PROBLEMEN
   ============================================================ */
function schatKaart(R){
  const W = 200, H = 115, cw = 25, ch = 23;
  for(let k=0; k<300; k++){
    const rd = R.int(-10, 10); const rp = P(100, R.int(96, 104)); const L = {p:rp, d:rd};
    const E = P(R.int(20, 70), R.int(15, 45)), Pu = P(R.int(130, 180), R.int(15, 50));
    const a = 10*R.int(3, 4); const par = {p:polar(rp, a, rd + (zijde(E, L) > 0 ? -90 : 90)), d:rd};
    if(Math.sign(zijde(par.p, L)) !== Math.sign(zijde(E, L))) par.p = polar(rp, a, rd - (zijde(E, L) > 0 ? -90 : 90));
    const M = mid(E, Pu); const T = lineInter(M, polar(M, 10, dirAng(E, Pu) + 90), par.p, polar(par.p, 10, rd)); if(!T) continue;
    const cx = T.x / cw, cy = T.y / ch; if(T.x < 4 || T.x > W-4 || T.y < 4 || T.y > H-4) continue;
    if(Math.abs(cx - Math.round(cx)) * cw < 3 || Math.abs(cy - Math.round(cy)) * ch < 3) continue;
    if(dist(T, E) < 15 || dist(T, Pu) < 15) continue;
    const code = 'ABCDEFGH'[Math.floor(cx)] + (Math.floor(cy) + 1);
    let grid = []; for(let x=cw; x<W; x+=cw) grid.push(G.seg(P(x, 0), P(x, H), {w:.12, dash:'1 1.2'}));
    for(let y=ch; y<H; y+=ch) grid.push(G.seg(P(0, y), P(W, y), {w:.12, dash:'1 1.2'}));
    for(let i=0;i<8;i++) grid.push(G.txt(P(i*cw + 3, 4), 'ABCDEFGH'[i], {size:3.2}));
    for(let j=0;j<5;j++) grid.push(G.txt(P(2.5, j*ch + 11), String(j+1), {size:3.2}));
    return {W, H, L, E, Pu, a, T, code, grid, par};
  }
}

SEC.vraag = { id:'vraag', ic:'schat', nav:'Vraagstukken en problemen', title:'Vraagstukken en problemen',
  tip:'Lees de opdracht in stukjes. Bij elk stukje: welke figuur hoort erbij? Alle punten op een afstand van een rechte = twee evenwijdigen. Even ver van twee punten = middelloodlijn. Even ver van twee benen = bissectrice.',
  cards:[
  { title:'De schattenjacht', lvl:2, instr:'Een piratenkaart. Volg de aanwijzingen en zoek in welk vakje de schat ligt. Schaal: 1 cm op de kaart = 10 m.', build:(b, st, save)=>{
      const R = makeR(st); const K = schatKaart(R);
      qBlock(b, st, save, 's', {block:true, html:`De schat ligt <b>even ver van de eik als van de put</b>, en <b>${fmtN(K.a)} m van de rivier</b>, aan de kant van de eik.<br>In welk vakje ligt de schat? [[0]] (bv. B3)`, size:'xs', mode:'text',
        board:{w:K.W, h:K.H, tools:[...TOOLS_T, 'tick'], geo:{on:false}, given:[...K.grid, lineObj(K.L.p, K.L.d, {W:K.W, H:K.H, name:'rivier', nt:.75, w:.9}), G.pt(K.E, 'eik', {lx:0, ly:-4}), G.pt(K.Pu, 'put', {lx:0, ly:-4})]},
        check:(v, c, B)=>{ const x = String(v[0]||'').toUpperCase().replace(/\s/g, ''); const ok = x===K.code;
          if(ok) return {ok:true, fields:[true], msg:`Gevonden! De schat ligt in ${K.code}: op de middelloodlijn van [eik put] én op de evenwijdige op ${fmtN(K.a/10)} cm van de rivier.`};
          const rm = B.segs().some(s=>ldiff(dirAng(s.a, s.b), dirAng(K.E, K.Pu) + 90) <= 1.5 && lineDist(mid(K.E, K.Pu), s.a, s.b) <= 1.5);
          return {ok:false, fields:[false], msg: rm ? `Je middelloodlijn staat goed. Teken nu alle punten op ${fmtN(K.a/10)} cm van de rivier (een evenwijdige) en kijk waar ze snijden.` : 'Begin met: even ver van de eik als van de put. Welke rechte is dat? Teken eerst [eik put].'}; },
        sol:`De schat ligt in vakje ${K.code}.`, toets:{v:[K.code]}});
    }},
  { title:'Een brug over het kanaal', lvl:2, instr:'Een kanaal heeft twee evenwijdige oevers. Schaal: 1 cm op de kaart = 25 m.', build:(b, st, save)=>{
      const R = makeR(st); const a = R.int(18, 34); const d = R.int(-15, 15); const p1 = P(100, 80), p2 = polar(p1, a, d+90);
      const W = 200, H = 100; const objs = [lineObj(p1, d, {W, H, name:'oever 1', nt:.12}), lineObj(p2, d, {W, H, name:'oever 2', nt:.12})];
      const [L, Rt] = naast2(b, true); L.append(el('div','rich-fig', fig(W, H, objs, {fit:false, full:true})));
      qChoice(Rt, st, save, 'k', {nr:'a.', html:'Hoe leg je de kortste brug?', opts:[['a','loodrecht op de oevers'], ['b','schuin over het water'], ['c','evenwijdig met de oevers']], ans:'a', why:'Het loodrechte lijnstuk tussen twee evenwijdigen is het kortst: dat is de afstand.'});
      Rt.append(el('p','', `<b>b.</b> Op de kaart liggen de oevers ${fmtN(a/10, 1)} cm uit elkaar. Hoe lang is de kortste brug in het echt?`));
      vakQ(Rt, st, save, 'v', {html:'Lengte van de brug:', doel:a/10*25, eenheid:'m', sol:`${fmtN(a/10, 1)} · 25 = ${fmtN(a*2.5)} m`, why:'1 cm op de kaart is 25 m in het echt: vermenigvuldig met 25.'});
      qChoice(Rt, st, save, 'w', {nr:'c.', html:'Een tweede brug ligt verderop, ook loodrecht op de oevers. Is ze even lang?', opts:[['a','ja'], ['b','nee, langer'], ['c','dat hangt af van waar ze ligt']], ans:'a', why:'Evenwijdige rechten liggen overal even ver van elkaar.'});
    }},
  { title:'Hoeveel oplossingen?', lvl:3, instr:'Maak bij elke vraag een kleine schets op papier. Zoek waar de figuren elkaar snijden.', build:(b, st, save)=>{
      const R = makeR(st); const g = el('div','tf-grid'); b.append(g);
      const opts = [['0','0'], ['1','1'], ['2','2'], ['4','4'], ['oo','oneindig veel']];
      const items = [
        ['Hoeveel punten liggen op 2 cm van g én op 2 cm van h? (g snijdt h)', '4', 'Twee evenwijdigen bij g en twee bij h: die snijden elkaar in 4 punten.'],
        ['g ⫽ h en d(g, h) = 4 cm. Hoeveel punten liggen op 2 cm van g én op 2 cm van h?', 'oo', 'Alle punten van de rechte precies in het midden tussen g en h.'],
        ['g ⫽ h en d(g, h) = 3 cm. Hoeveel punten liggen op 2 cm van g én op 2 cm van h?', '0', 'De evenwijdigen op 2 cm van g en die op 2 cm van h vallen nergens samen.'],
        ['Hoeveel punten liggen op de middelloodlijn van [AB] én op [AB]?', '1', 'Alleen het midden van [AB].'],
        ['d(Q, g) = 3 cm. Hoeveel punten liggen op 1 cm van g én op 2 cm van Q?', '1', 'De evenwijdige op 1 cm (aan de kant van Q) ligt op 2 cm van Q: de cirkel raakt ze in één punt.'],
        ['A, B en D liggen niet op één rechte. Hoeveel punten liggen even ver van A, van B en van D?', '1', 'Het snijpunt van de middelloodlijnen van [AB] en [BD].'],
        ['Hoeveel punten liggen even ver van A als van B én op 1 cm van [AB]? (|AB| = 4 cm)', '2', 'De middelloodlijn snijdt de twee evenwijdigen op 1 cm van AB.']];
      R.shuffle(items).slice(0, 5).forEach(([t, a, w], i)=>qChoice(g, st, save, 'h'+i, {nr:(i+1)+'.', html:t, opts, ans:a, why:w}));
    }},
  { title:'Waar staat de fontein?', lvl:3, instr:'Een park met twee evenwijdige wandelpaden a en b en twee bomen.', build:(b, st, save)=>{
      const R = makeR(st); let A, Bq, d, a, p1, F;
      for(let k=0;k<200;k++){ d = R.int(-10, 10); a = 2*R.int(25, 35); p1 = P(100, 100); A = P(R.int(30, 70), R.int(15, 50)); Bq = P(R.int(130, 175), R.int(15, 70));
        const mp = polar(p1, a/2, d+90); const M = mid(A, Bq); F = lineInter(M, polar(M, 10, dirAng(A, Bq)+90), mp, polar(mp, 10, d)); if(F && F.x > 15 && F.x < 185 && F.y > 10 && F.y < 105 && dist(F, A) > 12) break; }
      const p2 = polar(p1, a, d+90); const [nA, nB, nF] = R.letters(3);
      qBlock(b, st, save, 'f', {block:true, html:`De fontein ${nF} staat even ver van de twee paden én even ver van boom ${nA} als van boom ${nB}. Duid ${nF} aan.`,
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[lineObj(p1, d, {name:'a', nt:.05}), lineObj(p2, d, {name:'b', nt:.05}), ptOff(A, 90, nA), ptOff(Bq, 90, nB)]},
        check:(v, c, B)=>{ const r = CK.needPt(B, nF); if(r.err) return {ok:false, msg:r.err}; const ok = dist(r.p, F) <= 2;
          return {ok, msg: ok ? `Juist: ${nF} ligt op de rechte in het midden tussen a en b, én op de middelloodlijn van [${nA}${nB}].` : `Twee voorwaarden, twee figuren: de rechte midden tussen a en b, en de middelloodlijn van [${nA}${nB}]. ${nF} is hun snijpunt.`}; },
        sol:`${nF} = snijpunt van de middenparallel en de middelloodlijn van [${nA}${nB}].`, toets:{u:[uPt(F, nF)]}});
    }},
  papierKaart('Op papier: de schattenjacht', 2, R=>{
      const W = 180, H = 120; const rd = R.int(-8, 8); const rp = P(90, 108); const E = P(R.int(25, 60), R.int(18, 45)), Pu = P(R.int(120, 160), R.int(20, 50)); const a = 10*R.int(3, 4);
      const par = {p:polar(rp, a, rd - 90), d:rd}; if(Math.sign(zijde(par.p, {p:rp, d:rd})) !== Math.sign(zijde(E, {p:rp, d:rd}))) par.p = polar(rp, a, rd + 90);
      const M = mid(E, Pu); const T = lineInter(M, polar(M, 10, dirAng(E, Pu) + 90), par.p, polar(par.p, 10, rd));
      return { w:W, h:H, given:[lineObj(rp, rd, {W, H, name:'rivier', nt:.7}), G.pt(E, 'E', {lx:0, ly:-4}), G.pt(Pu, 'P', {lx:0, ly:-4}), G.txt(polar(E, 7, 200), 'eik', {size:3}), G.txt(polar(Pu, 7, -20), 'put', {size:3})],
        stappen:['De schat S ligt even ver van de eik E als van de put P.', `S ligt ook op ${cmTxt6(a)} van de rivier, aan de kant van de eik.`, 'Teken wat je nodig hebt (met ∟ en merktekens) en duid S aan.', 'Meet |SE| en |SP|.'],
        sleutel:[lineObj(M, dirAng(E, Pu) + 90, {W, H}), lineObj(par.p, rd, {W, H}), G.pt(T, 'S', {lx:3, ly:-3}), G.tk(E, M, 1), G.tk(M, Pu, 1)],
        meet:[{lab:'|SE|', waarde:dist(T, E)/10, eenheid:'cm'}, {lab:'|SP|', waarde:dist(T, Pu)/10, eenheid:'cm'}], tip:'middelloodlijn door het midden van [EP]? evenwijdige op de juiste afstand?' };
    })
  ]
};

/* ---- 85_fout.js ---- */
/* ============================================================
   11. ZOEK DE FOUT
   ============================================================ */
const isEV = s => /⫽|\/\/|∥|evenwijdig/i.test(String(s));
SEC.fout = { id:'fout', ic:'fout', nav:'Zoek de fout', title:'Zoek de fout',
  tip:'In elke oplossing zit precies één fout. Klik op de eerste stap die fout is. Daarna verbeter je die stap.',
  cards:[
  { title:'Foute redeneringen', build:(b, st, save)=>{
      const R = makeR(st); const [a, bb, c] = lowN(R, 3); const [nA, nB, nQ] = R.letters(3); const L = 2*R.int(28, 40); const x = R.int(26, 48);
      const E = [
        {task:`Gegeven: ${a} ${LR} ${bb} en ${c} ${LR} ${bb}. Wat weet je over ${a} en ${c}?`, lines:[`${a} ${LR} ${bb} en ${c} ${LR} ${bb}`, `Twee rechten loodrecht op eenzelfde rechte …`, `… dus ${a} ${LR} ${c}`], wrong:2,
          why:'Twee rechten loodrecht op eenzelfde rechte zijn evenwijdig (eigenschap 1). Maak een schets!', fix:`${a} [[0:xs]] ${c}`, mode:'text', fixCheck:v=>({ok:isEV(v[0]), msg:'Welk symbool betekent evenwijdig?'}), fixSol:`${a} ${EV} ${c}`},
        {task:`Bepaal d(${nQ}, g).`, lines:[`Ik teken een lijnstuk van ${nQ} naar een punt ${nA} van g.`, `Ik meet |${nQ}${nA}| = ${fmtN(x/10 + .6, 1)} cm.`, `d(${nQ}, g) = ${fmtN(x/10 + .6, 1)} cm`], wrong:0, cons:[1, 2],
          why:'De afstand meet je langs de loodlijn: het lijnstuk naar het voetpunt.', fix:`Ik teken de [[0:md]] uit ${nQ} op g.`, mode:'text', fixCheck:v=>({ok:/loodlijn|loodrecht/i.test(v[0])}), fixSol:`Ik teken de loodlijn uit ${nQ} op g en meet tot het voetpunt.`},
        {task:`Teken de middelloodlijn van [${nA}${nB}] met |${nA}${nB}| = ${fmtN(L/10, 1)} cm.`, lines:[`|${nA}${nB}| = ${fmtN(L/10, 1)} cm`, `Het midden ligt op ${fmtN(L/10, 1)} : 2 = ${fmtN((L+4)/20, 2)} cm van ${nA}.`, 'Door het midden teken ik de loodlijn op [' + nA + nB + '] met ∟ en merktekens.'], wrong:1, cons:[2],
          why:'De deling is fout. Controleer: het dubbel van je antwoord moet de hele lengte geven.', fix:`${fmtN(L/10, 1)} : 2 = [[0:xs]]`, mode:'decimal', fixCheck:v=>({ok:Math.abs(parseNum(v[0]) - L/20) < 1e-9}), fixSol:`${fmtN(L/10, 1)} : 2 = ${fmtN(L/20, 2)} cm`},
        {task:'Wat zijn strikt evenwijdige rechten?', lines:['Het zijn twee rechten,', 'die geen enkel punt gemeenschappelijk hebben.', 'Meer moet je niet zeggen.'], wrong:2, cons:[],
          why:'Je vergeet "in eenzelfde vlak": kruisende rechten hebben ook geen gemeenschappelijk punt.', fix:'Er ontbreekt: "die in [[0:md]] vlak liggen"', mode:'text', fixCheck:v=>({ok:/eenzelfde|hetzelfde|één|een/i.test(v[0])}), fixSol:'… die in eenzelfde vlak liggen en geen enkel punt gemeenschappelijk hebben.'},
        {task:`In een kubus: liggen de ribben [${nA}${nB}] en [${nQ}D] (in het bovenvlak, niet evenwijdig met [${nA}${nB}]) kruisend?`, lines:[`[${nA}${nB}] ligt in het grondvlak en [${nQ}D] in het bovenvlak.`, 'Ze snijden elkaar niet.', 'Dus zijn ze evenwijdig.'], wrong:2, cons:[],
          why:'Niet snijden betekent niet altijd evenwijdig: in de ruimte kunnen ze ook kruisend zijn.', fix:'Ze zijn [[0:md]].', mode:'text', fixCheck:v=>({ok:/kruis/i.test(v[0])}), fixSol:'Ze zijn kruisend: geen gemeenschappelijk punt en niet evenwijdig.'}];
      R.shuffle(E).slice(0, 3).forEach((e, i)=>errBlock(b, st, save, 'e'+i, Object.assign({nr:(i+1)+'.'}, e)));
    }},
  { title:'Wat is er fout aan de tekening?', instr:'Een leerling maakte deze tekeningen. Wat moet beter?', build:(b, st, save)=>{
      const R = makeR(st); const row = el('div','fig-row'); b.append(row); const W = 100, H = 70;
      const T = [
        ()=>{ const d = R.int(-10, 10), c = P(50, 40), A = polar(c, -30, d), Bq = polar(c, 30, d);
          return {objs:[G.seg(A, Bq), ptEnd(A, Bq, 'A'), ptEnd(Bq, A, 'B'), lineObj(c, d+90, {W, H, name:'m', nt:.08}), G.am(c, d, d+90, {style:'right', r:4})], vraag:'De middelloodlijn m van [AB]:', ans:'mk', why:'De merktekens op de twee helften ontbreken: zo zie je niet dat m door het midden gaat.'}; },
        ()=>{ const d = R.int(-10, 10), p = P(50, 58), Q = polar(polar(p, 5, d), 38, d+90), F = voetOp(Q, {p, d});
          return {objs:[lineObj(p, d, {W, H, name:'g', nt:.06}), ptOff(Q, d+90, 'Q'), G.seg(Q, F), G.pt(F, 'F', {lx:3, ly:4})], vraag:'De loodlijn uit Q op g, met voetpunt F:', ans:'lr', why:'Het teken ∟ ontbreekt.'}; },
        ()=>{ const g = 2*R.int(30, 45), V = P(15, 60), d1 = R.int(0, 10);
          return {objs:[G.ray(V, polar(V, 80, d1)), G.ray(V, polar(V, 72, d1+g)), G.ray(V, polar(V, 75, d1+g/2)), G.am(V, d1, d1+g/2, {r:10, n:1}), G.am(V, d1+g/2, d1+g, {r:10, n:2})], vraag:'De bissectrice van de hoek:', ans:'mv', why:'Gelijke hoeken krijgen hetzelfde merkteken, niet één en twee streepjes.'}; },
        ()=>{ const d = R.int(-10, 10), p = P(50, 58), Q = polar(polar(p, 5, d), 36, d+90), X = polar(p, 22, d);
          return {objs:[lineObj(p, d, {W, H, name:'g', nt:.06}), ptOff(Q, d+90, 'Q'), G.seg(Q, X), G.txt(mid(Q, X), '  3,9 cm', {size:3.2})], vraag:'d(Q, g) = 3,9 cm:', ans:'sch', why:'De afstand meet je loodrecht. Dit lijnstuk staat schuin: het is te lang.'}; }];
      const opts = [['mk','merktekens ontbreken'], ['lr','het teken ∟ ontbreekt'], ['mv','verkeerde merktekens'], ['sch','schuin gemeten']];
      R.shuffle(T).slice(0, 3).forEach((f, k)=>{ const F = f(); const kc = el('div','fig-card', fig(W, H, F.objs, {fit:false, full:true})); row.append(kc);
        qChoice(kc, st, save, 't'+k, {html:F.vraag + ' wat is er fout?', opts, ans:F.ans, why:F.why}); });
    }}
  ]
};

/* ---- 90_toets.js ---- */
/* ============================================================
   PROEFTOETSEN (/30): zelfde doelen als de toets, andere vragen
   ============================================================ */
const DEF_T = [['se','kr'], ['sn','mll'], ['lr','kr']];
const TQ6 = v => [
  { sec:'Definities (4 punten)', build:(b, st, save, key)=>{ const R = makeR(st);
      DEF_T[v].forEach((k, i)=>{ if(k==='mll') defQ(b, st, save, 'd'+i, {nr:(i+1)+'.', html:'Wat is de <b>middelloodlijn</b> van een lijnstuk?', def:MLL_DEF, groepen:[KW.loodrecht, KW.midden], begin:'De middelloodlijn van een lijnstuk is …', pts:2});
        else defQ(b, st, save, 'd'+i, {nr:(i+1)+'.', html:`Wat zijn <b>${DEFS[k].naam}</b>?`, def:DEFS[k].def, groepen:DEFS[k].groepen, verboden:DEFS[k].verboden, begin:DEF_BEGIN(k), pts:2}); }); },
    show:()=>'Kijk naar de definities in het spiekbriefje van de onderdelen Definities en Middelloodlijn.' },
  { sec:'Symbolen in een figuur (5 punten)', build:(b, st, save)=>{ const R = makeR(st);
      const [L, Rt] = naast2(b, true); const g = el('div','rel-grid'); Rt.append(g);
      if(v===1){ const F = vierhoekFig(R); L.append(el('div','rich-fig', F.svg)); F.paren.slice(0, 5).forEach((p, i)=>relQ(g, st, save, 's'+i, {nr:(i+1)+'.', left:`[${p.s1.join('')}]`, right:`[${p.s2.join('')}]`, ans:p.rel, opts:REL_OPTS.slice(0, 3)})); }
      else { const F = ligFig(R); L.append(el('div','rich-fig', F.svg)); F.paren.slice(0, 5).forEach((p, i)=>relQ(g, st, save, 's'+i, {nr:(i+1)+'.', left:p.a.t, right:p.b.t, ans:p.rel})); } } },
  { sec:'Rechten in de ruimte (5 punten)', build:(b, st, save)=>{ const R = makeR(st);
      const soort = ['balk','huis','kubus'][v]; const N = R.letters(soort==='huis' ? 10 : 8); const [L, Rt] = naast2(b, true); const F = ruimteFig(L, {soort, namen:N});
      const g = el('div','rel-grid'); Rt.append(g); ruimteParen(F, R, 5, {diag:v===2}).forEach((x, i)=>ruimteQ(g, st, save, 'r'+i, F, x.p, x.q, {nr:(i+1)+'.'})); } },
  { sec:'Schets en besluit (3 punten)', build:(b, st, save)=>{ const R = makeR(st); const nm = lowN(R, 4); let K, x, y;
      for(let k=0;k<50;k++){ K = ketting(R, 4, nm); x = R.int(0, 3); y = R.int(0, 3); if(x!==y && !K.vw.some(w=>(w[0]===nm[x]&&w[2]===nm[y]) || (w[0]===nm[y]&&w[2]===nm[x]))) break; }
      const [L, Rt] = naast2(b);
      schetsQ(L, st, save, 's', {html:`Gegeven: ${vwTxt(K.vw)}. Maak een schets.`, namen:nm, voorw:K.vw, pts:2});
      relQ(Rt, st, save, 'b', {nr:'Besluit:', left:rN(nm[x]), right:rN(nm[y]), ans:K.ri[x]===K.ri[y] ? 'ev' : 'lr', opts:REL_OPTS.slice(0, 3)}); } },
  { sec:'Waar of niet waar? (3 punten)', build:(b, st, save)=>{ const R = makeR(st); const [a, bb, c] = lowN(R, 3); const g = el('div','tf-grid'); b.append(g);
      const items = [
        [`Als ${rN(a)} ${LR} ${rN(bb)} en ${rN(c)} ${EV} ${rN(a)}, dan ${rN(c)} ${LR} ${rN(bb)}.`, true],
        [`Als ${rN(a)} ${SN} ${rN(bb)}, dan hebben ${rN(a)} en ${rN(bb)} geen enkel punt gemeenschappelijk.`, false],
        ['Kruisende rechten hebben precies één punt gemeenschappelijk.', false],
        ['Elk punt van de middelloodlijn van [AB] ligt even ver van A als van B.', true],
        [`Als ${rN(a)} ${LR} ${rN(c)} en ${rN(bb)} ${LR} ${rN(c)}, dan ${rN(a)} ${LR} ${rN(bb)}.`, false],
        ['De afstand van een punt tot een rechte meet je langs de loodlijn.', true],
        ['Samenvallende rechten zijn niet evenwijdig.', false]];
      R.shuffle(items).slice(0, 3).forEach(([t, w], i)=>qChoice(g, st, save, 'w'+i, {nr:(i+1)+'.', html:t, opts:[['w','waar'], ['n','niet waar']], ans:w ? 'w' : 'n'})); } },
  { sec:'Tekenen op het scherm (4 punten)', build:(b, st, save)=>{ const R = makeR(st); const W = 200, H = 115;
      const T = lijnEnPunt(R, W, H, {a:R.int(26, 44)}); const [g] = lowN(R, 1); const [nQ, nF, nA] = R.letters(3);
      let A; for(let k=0;k<50;k++){ A = P(R.int(20, 180), R.int(15, 100)); if(dist(A, T.Q) > 35 && lineDist(A, T.L.p, polar(T.L.p, 10, T.L.d)) > 18) break; }
      const given = [lijnGiven(T.L, g), ptOff(T.Q, dirAng(T.F, T.Q), nQ), ptOff(A, 90, nA)];
      qBlock(b, st, save, 'e', {nr:'a.', block:true, html:`Teken door ${nA} de evenwijdige met ${rN(g)}. Teken de loodlijn uit ${nQ} op ${rN(g)}, noem het voetpunt ${nF} en zet ∟.`, pts:3,
        board:{w:W, h:H, tools:TOOLS_T, given},
        check:(vv, c, B)=>{ const r1 = chkEv(B, {Q:A, Qn:nA, d:T.L.d, Ln:rN(g), lvl:2}); if(!r1.ok) return r1; return chkLood(B, {Q:T.Q, Qn:nQ, L:T.L, Ln:rN(g), voetN:nF, lvl:2}); },
        demo:()=>[...DW.ev(A, T.L, nA, rN(g)), ...DW.lood(T.Q, T.L, nQ, rN(g), nF)], sol:'Evenwijdige door ' + nA + ', loodlijn met voetpunt en ∟.', toets:{u:[...solEv(A, T.L.d), ...solLood(T.Q, T.L, nF)]}});
      qBlock(b, st, save, 'a', {nr:'b.', html:`d(${nQ}, ${rN(g)}) = [[0]] cm`, size:'xs', mode:'decimal', check:vv=>({ok:Math.abs(parseNum(vv[0]) - T.a/10) <= .101}), sol:`d(${nQ}, ${rN(g)}) = ${cmTxt6(T.a)}`, toets:{v:[fmtN(T.a/10, 1)]}}); } },
  { sec:'De middelloodlijn (3 punten)', build:(b, st, save)=>{ const R = makeR(st); const T = lijnstukAB(R); const [nA, nB, nX] = R.letters(3);
      qBlock(b, st, save, 'm', {nr:'a.', block:true, html:`Teken de middelloodlijn m van [${nA}${nB}] met ∟ en merktekens.`, pts:2,
        board:{w:200, h:115, tools:[...TOOLS_T, 'tick'], given:[G.seg(T.A, T.B), ptEnd(T.A, T.B, nA), ptEnd(T.B, T.A, nB)]},
        check:(vv, c, B)=>chkMll(B, {A:T.A, Bq:T.B, nA, nB, lvl:2}), demo:()=>DM_MLL(T.A, T.B, nA, nB), sol:'Loodrecht door het midden, met ∟ en merktekens.', toets:{u:solMll(T.A, T.B)}});
      qChoice(b, st, save, 'v', {nr:'b.', html:`${nX} ligt op m. Welke vaststelling is juist?`, opts:R.shuffle([['a',`|${nX}${nA}| = |${nX}${nB}|`], ['b',`|${nX}${nA}| = |${nA}${nB}|`], ['c',`${nX} is het midden van [${nA}${nB}]`]]), ans:'a'}); } },
  { sec:'Op papier (3 punten)', build:(b, st, save, key)=>{ const R = makeR(st); const W = 180, H0 = 120;
      const L = 2*R.int(28, 40); const d = R.int(-20, 20); const c = P(R.int(80, 100), 78); const A = polar(c, -L/2, d), Bq = polar(c, L/2, d); const [nA, nB, nQ] = R.letters(3);
      const gp = P(90, 24), gd = R.int(-10, 10); const S = lineInter(c, polar(c, 10, d+90), gp, polar(gp, 10, gd)); const Q = P(R.int(20, 40), R.int(70, 100)); const FQ = voetOp(Q, {p:gp, d:gd});
      const given = [G.seg(A, Bq), ptEnd(A, Bq, nA), ptEnd(Bq, A, nB), lineObj(gp, gd, {W, H:H0, name:'g', nt:.95}), ptOff(Q, 225, nQ)];
      const stappen = [`Teken de middelloodlijn m van [${nA}${nB}] (∟ en merktekens).`, 'm snijdt g in S. Duid S aan.', `Meet |S${nA}| en |S${nB}|.`, `Bepaal d(${nQ}, g).`];
      b.append(el('div','pap', `<b>✏️ Druk dit blad af en teken op papier.</b><ol>${stappen.map(s=>`<li>${s}</li>`).join('')}</ol>`));
      const bt = el('button','btn','🖨 Druk het blad af'); bt.type='button'; b.querySelector('.pap').append(bt); bt.addEventListener('click', ()=>drukAf('Proeftoets: op papier', stappen, svgBlad(W, H0, given)));
      [[`|S${nA}|`, dist(S, A)], [`|S${nB}|`, dist(S, Bq)], [`d(${nQ}, g)`, dist(Q, FQ)]].forEach(([lab, mm], i)=>qBlock(b, st, save, 'p'+i, {html:`${lab} = [[0]] cm`, size:'xs', mode:'decimal', geenPapier:true,
        check:vv=>({ok:Math.abs(parseNum(vv[0]) - mm/10) <= .101}), sol:`${lab} = ${cmTxt6(mm)}`, toets:{v:[fmtN(mm/10, 1)]}})); },
    show:'Vergelijk met de sleutel: de middelloodlijn gaat loodrecht door het midden; meet tot op 1 mm.' }
];
const TOETS_TIP6 = 'Een proeftoets over de hele module, op 30 punten. Je krijgt pas feedback als je op “Verbeter mijn proeftoets” klikt. Werk zonder spiekbriefje en houd je geodriehoek, potlood en papier klaar voor het papieren deel.';
[0,1,2].forEach(i=>{ SEC['toets'+(i+1)] = { id:'toets'+(i+1), ic:'toets', nav:'Proeftoets '+(i+1), title:'Proeftoets '+(i+1), tip:TOETS_TIP6,
  cards:[ { title:'Proeftoets '+(i+1), noReset:true, build:(b, st, save, key)=>proeftoets(b, st, save, key, TQ6(i)) } ] }; });

/* ---- 99_opbouw.js ---- */
/* volgorde van de onderdelen */
const ORDER = ['vlak','def','ruimte','tekenen','eig','afstand','evafst','mll','bis','vraag','fout','toets1','toets2','toets3'];
const SECTIONS = ORDER.map(id=>SEC[id]).filter(Boolean);

/* ============================================================
   OPBOUW VAN DE SITE
   ============================================================ */
/* onderdelen die de leerkracht uitzette, verbergen */
if(window.CL_VERBORGEN){ for(let i = SECTIONS.length - 1; i >= 0; i--) if(window.CL_VERBORGEN.has(SECTIONS[i].id)) SECTIONS.splice(i, 1); }
const app = document.getElementById('app');
const nav = document.getElementById('nav');
const pager = document.getElementById('pager');
const renderers = {};
const secEls = {}, navLinks = {}, secBuilt = {};
const LET = 'abcdefghijklmnop';

function buildSection(sec, num){
  const s = secEls[sec.id];
  const head = el('div','sec-head', `<span class="sec-ic">${icon(sec.ic)}</span><h2><span class="num">${num}.</span>${sec.title}</h2>`);
  s.append(head);
  if(sec.cheat){
    const cb = el('button','cheat-btn', icon('cheat')); cb.type='button'; cb.dataset.tip='spiekbriefje'; cb.setAttribute('aria-label','spiekbriefje'); cb.setAttribute('aria-expanded','false');
    const panel = el('div','cheat', sec.cheat); panel.hidden = true;
    cb.addEventListener('click', ()=>{ panel.hidden = !panel.hidden; cb.setAttribute('aria-expanded', String(!panel.hidden)); });
    head.append(cb); s.append(panel);
  }
  if(sec.tip) s.append(el('div','tip', icon('bulb') + `<div>${sec.tip}</div>`));
  if(sec.intro) s.append(el('div','', sec.intro));
  /* tabbladen: basis en oefenen / verdieping */
  const hasCh = sec.cards.some(c=>c.lvl===3) && sec.cards.some(c=>c.lvl!==3);
  let panes = {b:s, c:s};
  if(hasCh){
    const bar = el('div','tabs'); bar.setAttribute('role','tablist');
    const tb1 = el('button','tab', 'Basis en oefenen'), tb2 = el('button','tab', 'Verdieping');
    [tb1,tb2].forEach(b=>{ b.type='button'; b.setAttribute('role','tab'); bar.append(b); });
    const p1 = el('div','tabpane'), p2 = el('div','tabpane');
    s.append(bar, p1, p2); panes = {b:p1, c:p2};
    const setTab = k => { p1.hidden = k!=='b'; p2.hidden = k!=='c'; tb1.setAttribute('aria-selected', String(k==='b')); tb2.setAttribute('aria-selected', String(k==='c')); try{ localStorage.setItem(PREFIX+'stab_'+sec.id, k); }catch(e){} };
    tb1.addEventListener('click', ()=>setTab('b')); tb2.addEventListener('click', ()=>setTab('c'));
    let k0 = 'b'; try{ k0 = localStorage.getItem(PREFIX+'stab_'+sec.id) || 'b'; }catch(e){}
    setTab(k0);
    p2.append(el('div','tip', icon('bulb') + '<div>Verdieping is moeilijker. Probeer deze oefeningen als je <b>Basis en oefenen</b> goed kan.</div>'));
  }
  sec.cards.forEach((card,ci)=>{
    const key = sec.id + '_' + ci;
    const c = el('div','card');
    const ch = el('div','card-head', `<h3>${card.title}${card.lvl?LVL[card.lvl]:''}</h3>`);
    const rb = el('button','refresh-btn', card.keep ? '↺ Opnieuw beginnen' : '↺ Nieuwe opgave'); rb.type='button';
    if(!card.noReset) ch.append(rb); c.append(ch);
    if(card.instr) c.append(el('p','instructions', card.instr));
    const body = el('div'); c.append(body); (card.lvl===3 ? panes.c : panes.b).append(c);
    renderers[key] = ()=>{ body.innerHTML = ''; clearSel(); const st = load(key); const save = ()=>store(key, st); CURKEY = key;
      try{ card.build(body, st, save, key); }catch(err){ console.error(err); body.append(el('p','fb bad','Er liep iets mis bij het maken van deze oefening. Klik op “Nieuwe opgave”.')); }
      save(); };
    rb.addEventListener('click', ()=>{ wipe(key); renderers[key](); });
    renderers[key]();
  });
}

SECTIONS.forEach((sec, si)=>{
  const num = si+1;
  if(sec.sepBefore || sec.id==='toets1'){ nav.append(el('li','sep')); }
  const li = el('li');
  const a = el('button','', `${icon(sec.ic)}<span class="n">${num}</span><span class="lbl">${sec.nav}</span>`);
  a.type = 'button'; a.addEventListener('click', ()=>show(sec.id, true));
  li.append(a); nav.append(li); navLinks[sec.id] = a;
  const s = el('section','group'); s.id = sec.id; s.hidden = true;
  app.append(s); secEls[sec.id] = s;
});

function show(id, scroll){
  const idx = SECTIONS.findIndex(s=>s.id===id); if(idx<0) return;
  clearSel();
  if(!secBuilt[id]){ secBuilt[id] = true; buildSection(SECTIONS[idx], idx+1); }
  SECTIONS.forEach(s=>{ secEls[s.id].hidden = s.id!==id; navLinks[s.id].removeAttribute('aria-current'); });
  navLinks[id].setAttribute('aria-current','page');
  try{ const ol = nav; const a = navLinks[id]; if(ol.scrollWidth > ol.clientWidth) ol.scrollLeft = a.offsetLeft - 16; }catch(e){}
  pager.innerHTML = '';
  if(idx>0){ const p=SECTIONS[idx-1]; const b=el('button','prev',`<small>← Vorige</small>${idx}. ${p.nav}`); b.type='button'; b.addEventListener('click',()=>show(p.id,true)); pager.append(b); }
  if(idx<SECTIONS.length-1){ const n=SECTIONS[idx+1]; const b=el('button','next',`<small>Volgende →</small>${idx+2}. ${n.nav}`); b.type='button'; b.addEventListener('click',()=>show(n.id,true)); pager.append(b); }
  try{ localStorage.setItem(PREFIX+'tab', id); }catch(e){}
  if(scroll) window.scrollTo({top:0, behavior:'smooth'});
}
let startId = SECTIONS[0].id;
try{ const h = location.hash.slice(1); const t = localStorage.getItem(PREFIX+'tab'); if(secEls[h]) startId=h; else if(t && secEls[t]) startId=t; }catch(e){}
show(startId, false);
try{ window.scrollTo(0,0); requestAnimationFrame(()=>window.scrollTo(0,0)); }catch(e){}
