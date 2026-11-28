/* Tafeltrainer (site tafels, prefix tafels_v1_) voor de hele eerste graad. Altijd open (data-altijd="1" in index.html),
   de voortgang wordt wel bewaard bij het schoolaccount. Keuzes van Tom Van Daele (aanvinkbare pagina, 28 november 2026):
   - maaltafels en deeltafels door elkaar (niet enkel maal), tafels van 1 tot 10;
   - oefenvormen: oefenen, deeltafels, sprint van 1 minuut, rooster, tafel van de dag; daarnaast Mijn badges;
   - badges per tafel: brons = 10 juist, zilver = 20 na elkaar juist, goud = 20 na elkaar juist en elk binnen 4 seconden;
   - elke gouden tafel geeft een stuk van een superheldenpak; alle tafels goud = badge Tafelheld;
   - een vlammetje telt de dagen op rij (een dag telt vanaf 20 juiste antwoorden); geen klassement.
   Opslag in localStorage (aanmelden.js spiegelt alles met de prefix naar Firestore, het dashboard leest data.staat):
     <prefix>staat = { t:{ "7":{ j, f, r, g, b, br } }, m:{ "7x8":[fout, juist] }, dag:{ d, n, reeks, tel, beste },
                       sprint:{ b, l, n }, rooster:{ b, n }, tvd:{ d, t, i, j, klaar }, keuze:{ t:[…], s } }
     t[n]: j juist in totaal, f fout, r juist na elkaar, g juist na elkaar binnen 4 s, b badge (0 geen, 1 brons, 2 zilver, 3 goud), br beste reeks
     m: per som (k x n, n = de tafel) hoe vaak fout en juist; "7x8" is k = 7 in de tafel van 8 (zowel 7 x 8, 8 x 7 als 56 : 8)
   Sectie-id's en sleutels nooit wijzigen: ze zitten in de bewaarde voortgang. */
(function(){
const PREFIX = document.body.dataset.prefix || 'tafels_v1_';
const SLEUTEL = PREFIX + 'staat';
const TAFELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const SNEL = 4000, BRONS = 10, REEKS = 20, DAGDOEL = 20, SPRINT = 60, ROOSTERGATEN = 15, TVDN = 20;
const PAK = ['masker', 'handschoenen', 'laarzen', 'riem', 'cape', 'armbanden', 'schouderstukken', 'embleem', 'pak', 'stralenkrans'];
const PAKNAAM = { masker:'het masker', handschoenen:'de handschoenen', laarzen:'de laarzen', riem:'de riem', cape:'de cape', armbanden:'de armbanden', schouderstukken:'de schouderstukken', embleem:'het embleem', pak:'het pak', stralenkrans:'de stralenkrans' };
const BADGE = ['', 'brons', 'zilver', 'goud'];
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c=>({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const kies = a => a[Math.floor(Math.random() * a.length)];
const schud = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const nu = () => (window.performance && performance.now) ? performance.now() : Date.now();
const datum = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const gisteren = () => { const d = new Date(); d.setDate(d.getDate() - 1); return datum(d); };

/* ---------- staat ---------- */
function leeg(){ const t = {}; TAFELS.forEach(n=>t[n] = { j:0, f:0, r:0, g:0, b:0, br:0 }); return { t, m:{}, dag:{ d:'', n:0, reeks:0, tel:'', beste:0 }, sprint:{ b:0, l:null, n:0 }, rooster:{ b:null, n:0 }, tvd:null, keuze:{ t:[2, 3, 4, 5], s:'mix' } }; }
function lees(){
  const s = leeg();
  try{ const o = JSON.parse(localStorage.getItem(SLEUTEL) || '{}') || {};
    TAFELS.forEach(n=>{ if(o.t && o.t[n]) Object.assign(s.t[n], o.t[n]); });
    ['m', 'dag', 'sprint', 'rooster', 'keuze'].forEach(k=>{ if(o[k] && typeof o[k] === 'object') s[k] = Object.assign(s[k], o[k]); });
    if(o.tvd) s.tvd = o.tvd;
  }catch(e){}
  return s;
}
let S = lees();
function bewaar(){ try{ localStorage.setItem(SLEUTEL, JSON.stringify(S)); }catch(e){} }
const goud = () => TAFELS.filter(n=>S.t[n].b >= 3).length;
const held = () => goud() === TAFELS.length;
/* vlammetje: dagen op rij met minstens DAGDOEL juiste antwoorden; een reeks die gisteren of vandaag nog telde, loopt nog */
function vlam(){ const d = S.dag; return d.tel === datum() || d.tel === gisteren() ? d.reeks : 0; }
function telDag(){
  const vandaag = datum();
  if(S.dag.d !== vandaag){ S.dag.d = vandaag; S.dag.n = 0; }
  S.dag.n++;
  if(S.dag.n === DAGDOEL && S.dag.tel !== vandaag){
    S.dag.reeks = S.dag.tel === gisteren() ? S.dag.reeks + 1 : 1; S.dag.tel = vandaag; S.dag.beste = Math.max(S.dag.beste || 0, S.dag.reeks);
    melding(`${VLAM}<div><b>${S.dag.reeks === 1 ? 'Je vlammetje brandt!' : S.dag.reeks + ' dagen op rij!'}</b><br>Je maakte vandaag ${DAGDOEL} oefeningen juist. Kom morgen terug om je vlammetje te laten groeien.</div>`);
  }
}

/* ---------- een antwoord verwerken: badges en moeilijke sommen ----------
   snel = null: het tempo telt niet mee (rooster); dan blijft de reeks binnen 4 s zoals ze is */
function verwerk(v, ok, ms){
  const t = S.t[v.n], k = `${v.k}x${v.n}`, m = S.m[k] = S.m[k] || [0, 0];
  const voor = t.b;
  if(ok){
    t.j++; t.r++; m[1]++; t.br = Math.max(t.br || 0, t.r);
    if(ms != null){ if(ms <= SNEL) t.g++; else t.g = 0; }
    telDag();
  } else { t.f++; t.r = 0; t.g = 0; m[0]++; }
  if(t.b < 1 && t.j >= BRONS) t.b = 1;
  if(t.b < 2 && t.r >= REEKS) t.b = 2;
  if(t.b < 3 && t.g >= REEKS) t.b = 3;
  bewaar();
  if(t.b > voor) nieuweBadge(v.n, t.b);
}
function nieuweBadge(n, b){
  if(b === 3){
    const stuk = PAK[n - 1];
    melding(`${medaille(n, 3, 64)}<div><b>Goud voor de tafel van ${n}!</b><br>Je krijgt een nieuw stuk van je superheldenpak: <b>${PAKNAAM[stuk]}</b>.${held() ? '<br><b>Alle tafels goud: je bent een echte Tafelheld!</b>' : ''}</div>`, true);
  } else melding(`${medaille(n, b, 64)}<div><b>${b === 1 ? 'Brons' : 'Zilver'} voor de tafel van ${n}!</b><br>${b === 1 ? `Volgende stap: ${REEKS} na elkaar juist voor zilver.` : `Volgende stap: ${REEKS} na elkaar juist, elk binnen 4 seconden, voor goud.`}</div>`);
}
/* uitleg wat er nog nodig is voor de volgende badge */
function volgende(n){
  const t = S.t[n];
  if(t.b >= 3) return { tekst:'goud behaald', p:1 };
  if(t.b === 2) return { tekst:`goud: ${t.g} van ${REEKS} snel na elkaar`, p:t.g / REEKS };
  if(t.b === 1) return { tekst:`zilver: ${t.r} van ${REEKS} na elkaar`, p:t.r / REEKS };
  return { tekst:`brons: ${t.j} van ${BRONS} juist`, p:t.j / BRONS };
}

/* ---------- opgaven ----------
   soort: m = maal, d = deel, o = omgekeerd (8 x ? = 56); een vraag hoort altijd bij één tafel n en één factor k */
function maak(n, soort, k){
  k = k || ri(1, 10);
  const p = k * n;
  if(soort === 'm') return Math.random() < .5 ? { n, k, html:`${k} <i>×</i> ${n} =`, a:p } : { n, k, html:`${n} <i>×</i> ${k} =`, a:p };
  if(soort === 'o') return Math.random() < .5 ? { n, k, html:`<span class="vak">?</span> <i>×</i> ${n} = ${p}`, a:k, gat:true } : { n, k, html:`${n} <i>×</i> <span class="vak">?</span> = ${p}`, a:k, gat:true };
  return { n, k, html:`${p} <i>:</i> ${n} =`, a:k };
}
/* volgende vraag uit de gekozen tafels: sommen die vaak fout gingen, komen vaker terug; nooit twee keer dezelfde na elkaar */
function trek(tafels, soorten, vorige){
  const kand = [];
  tafels.forEach(n=>{ for(let k = 1; k <= 10; k++){ const m = S.m[`${k}x${n}`] || [0, 0]; kand.push({ n, k, w:1 + Math.min(4, m[0] * 2 - m[1] * .5 > 0 ? m[0] * 2 - m[1] * .5 : 0) }); } });
  let tot = 0; kand.forEach(x=>tot += x.w);
  for(let poging = 0; poging < 20; poging++){
    let r = Math.random() * tot, x = kand[0];
    for(const y of kand){ r -= y.w; if(r <= 0){ x = y; break; } }
    if(!vorige || x.n !== vorige.n || x.k !== vorige.k || kand.length === 1) return maak(x.n, kies(soorten), x.k);
  }
  return maak(kies(tafels), kies(soorten));
}
const SOORTEN = { mix:['m', 'd'], m:['m'], d:['d'] };

/* ---------- tekeningen ---------- */
const VLAM = '<svg class="vlam" viewBox="0 0 40 48" aria-hidden="true"><path d="M20 2c3 9 14 14 14 27a14 14 0 0 1-28 0c0-7 4-11 7-14 0 5 2 8 5 9-2-8 0-15 2-22z" fill="#fcaf17"/><path d="M20 22c2 5 7 8 7 14a7 7 0 0 1-14 0c0-4 3-6 4-8 1 3 2 4 3 4-1-4-1-7 0-10z" fill="#f26d3d"/></svg>';
function medaille(n, b, w = 56){
  const kl = { 0:['#e7eeee', '#c4d2d3', '#8aa3a5'], 1:['#e6a46b', '#b8743d', '#7a4a20'], 2:['#eef1f4', '#b9c2cc', '#6d7884'], 3:['#ffd75e', '#f0a800', '#9a6a00'] }[b];
  return `<svg class="medaille b${b}" width="${w}" height="${w * 1.25}" viewBox="0 0 80 100" role="img" aria-label="tafel van ${n}: ${b ? BADGE[b] : 'nog geen badge'}">
    <path d="M24 2h14l-6 32H18zM42 2h14l6 32H48z" fill="${b ? '#3bc1c5' : '#d5e2e3'}"/><path d="M38 2h4l-2 32z" fill="${b ? '#127a7f' : '#b8c8c9'}"/>
    <circle cx="40" cy="62" r="34" fill="${kl[2]}"/><circle cx="40" cy="62" r="30" fill="${kl[1]}"/><circle cx="40" cy="62" r="24" fill="${kl[0]}"/>
    <text x="40" y="${n === 10 ? 72 : 73}" text-anchor="middle" font-size="${n === 10 ? 26 : 30}" font-weight="800" fill="${b ? kl[2] : '#8aa3a5'}" font-family="Carlito, sans-serif">${n === 10 ? '10' : '×' + n}</text></svg>`;
}
/* eigen superheld (geen bestaand personage): grijze omtrek, elk stuk kleurt mee zodra die tafel goud is */
function superheld(w = 220){
  const h = s => S.t[PAK.indexOf(s) + 1].b >= 3;
  const tq = '#3bc1c5', dk = '#127a7f', or = '#fcaf17', or2 = '#e08e00', huid = '#f1c7a1', grijs = 'var(--tt-sil, #e3ecec)', lijn = 'var(--tt-lijn, #b9cfd0)';
  const romp = 'M74 86 Q100 78 126 86 L132 168 L68 168 Z', armL = 'M74 88 L56 96 L48 160 L60 162 L68 110 Z', armR = 'M126 88 L144 96 L152 160 L140 162 L132 110 Z', benL = 'M70 166 L98 166 L96 262 L76 262 Z', benR = 'M102 166 L130 166 L124 262 L104 262 Z';
  let s = `<svg class="held${held() ? ' klaar' : ''}" width="${w}" height="${w * 1.4}" viewBox="0 0 200 280" role="img" aria-label="superheldenpak: ${goud()} van ${TAFELS.length} stukken">`;
  if(h('stralenkrans')) s += `<ellipse cx="100" cy="150" rx="92" ry="128" fill="${or}" opacity=".18"/><g stroke="${or}" stroke-width="4" stroke-linecap="round"><path d="M14 120h20M8 150h24M14 180h20M166 120h20M168 150h24M166 180h20"/></g>`;
  if(h('cape')) s += `<path d="M76 88 Q100 82 124 88 L158 250 Q100 268 42 250 Z" fill="${or}"/><path d="M76 88 Q100 82 124 88 L150 238 Q100 252 50 238 Z" fill="${or2}" opacity=".35"/>`;
  /* silhouet */
  const vul = h('pak') ? tq : grijs;
  s += `<g fill="${vul}" stroke="${lijn}" stroke-width="2" stroke-linejoin="round"><path d="${armL}"/><path d="${armR}"/><path d="${benL}"/><path d="${benR}"/><path d="${romp}"/></g>`;
  s += `<circle cx="100" cy="52" r="26" fill="${huid}" stroke="${lijn}" stroke-width="2"/><path d="M76 44 Q78 22 100 22 Q122 22 124 44 Q112 34 100 36 Q88 34 76 44Z" fill="#5a3c2a"/>`;
  s += `<circle cx="91" cy="52" r="2.6" fill="#2b2b2b"/><circle cx="109" cy="52" r="2.6" fill="#2b2b2b"/><path d="M92 64 Q100 70 108 64" fill="none" stroke="#2b2b2b" stroke-width="2.2" stroke-linecap="round"/>`;
  if(h('masker')) s += `<path d="M74 47 Q86 40 100 47 Q114 40 126 47 L124 58 Q112 63 100 56 Q88 63 76 58 Z" fill="${dk}"/><ellipse cx="91" cy="52" rx="5" ry="3.6" fill="#fff"/><ellipse cx="109" cy="52" rx="5" ry="3.6" fill="#fff"/><circle cx="91" cy="52" r="2.2" fill="#2b2b2b"/><circle cx="109" cy="52" r="2.2" fill="#2b2b2b"/>`;
  if(h('schouderstukken')) s += `<path d="M66 90 Q74 80 88 84 L84 98 Q72 98 66 90Z M134 90 Q126 80 112 84 L116 98 Q128 98 134 90Z" fill="${or}"/>`;
  if(h('armbanden')) s += `<path d="M50 138 L64 140 L62 150 L49 148Z M150 138 L136 140 L138 150 L151 148Z" fill="${or}"/>`;
  if(h('handschoenen')) s += `<rect x="44" y="156" width="20" height="18" rx="7" fill="${dk}"/><rect x="136" y="156" width="20" height="18" rx="7" fill="${dk}"/>`;
  if(h('riem')) s += `<rect x="68" y="156" width="64" height="12" rx="3" fill="${or2}"/><rect x="92" y="154" width="16" height="16" rx="3" fill="${or}" stroke="${dk}" stroke-width="2"/>`;
  if(h('laarzen')) s += `<path d="M74 228 L97 228 L96 262 L70 266 Q66 262 72 258Z M103 228 L126 228 L130 258 Q134 262 130 266 L104 262Z" fill="${dk}"/>`;
  if(h('embleem')) s += `<circle cx="100" cy="118" r="17" fill="${or}" stroke="#fff" stroke-width="3"/><path d="M93 111 L107 125 M107 111 L93 125" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`;
  return s + '</svg>';
}
const HELDBADGE = '<svg class="heldbadge" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 4 62 34 95 36 69 56 78 90 50 71 22 90 31 56 5 36 38 34Z" fill="#fcaf17" stroke="#e08e00" stroke-width="3"/><circle cx="50" cy="52" r="16" fill="#3bc1c5"/><path d="M43 45 57 59M57 45 43 59" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>';

/* ---------- melding (nieuwe badge, vlammetje) ---------- */
let mbox = null, mT = 0;
function melding(html, feest){
  if(!mbox){ mbox = document.createElement('div'); mbox.className = 'tt-melding'; mbox.setAttribute('role', 'status'); document.body.append(mbox); mbox.onclick = ()=>{ mbox.hidden = true; }; }
  mbox.innerHTML = html + '<button type="button" class="tt-x" aria-label="Sluiten">×</button>'; mbox.hidden = false;
  mbox.classList.toggle('feest', !!feest); mbox.classList.remove('in'); void mbox.offsetWidth; mbox.classList.add('in');
  clearTimeout(mT); mT = setTimeout(()=>{ mbox.hidden = true; }, feest ? 7000 : 5000);
}

/* ---------- invoer: cijferblok op het scherm (touchscreen) en toetsenbord ---------- */
function blok(opOk){
  const w = document.createElement('div'); w.className = 'tt-blok';
  w.innerHTML = [7, 8, 9, 4, 5, 6, 1, 2, 3].map(c=>`<button type="button" data-c="${c}">${c}</button>`).join('') + '<button type="button" data-c="w" class="w" aria-label="Wissen">⌫</button><button type="button" data-c="0">0</button><button type="button" data-c="ok" class="ok">OK</button>';
  /* één tik = één cijfer. Een tik geeft pointerdown én daarna click (op sommige touchscreens met detail 0): enkel pointerdown telt,
     een click kort na een tik wordt genegeerd. Een click zonder tik ervoor (Enter of spatie op een knop) telt wel.
     Twee pointerdowns op dezelfde knop binnen 60 ms (dubbel gemeld door het scherm) tellen als één. Melding Tom Van Daele, 28 november 2026. */
  let laatsteTik = -1e9, laatsteKnop = null;
  w.addEventListener('pointerdown', e=>{ const b = e.target.closest('button'); if(!b) return; e.preventDefault();
    const t = e.timeStamp || nu(), dubbel = b === laatsteKnop && t - laatsteTik < 60; laatsteTik = t; laatsteKnop = b; if(!dubbel) opOk(b.dataset.c); });
  w.addEventListener('click', e=>{ const b = e.target.closest('button'); if(!b) return; const t = e.timeStamp || nu();
    if(t - laatsteTik < 800) return; opOk(b.dataset.c); });
  return w;
}
let toets = null;
document.addEventListener('keydown', e=>{
  if(!toets || e.altKey || e.ctrlKey || e.metaKey) return;
  if(/^[0-9]$/.test(e.key)){ toets(e.key); e.preventDefault(); }
  else if(e.key === 'Backspace'){ toets('w'); e.preventDefault(); }
  else if(e.key === 'Enter' && !(e.target && e.target.closest && e.target.closest('button'))){ toets('ok'); e.preventDefault(); }
});

/* ---------- oefenpaneel (oefenen, deeltafels, tafel van de dag) ----------
   o = { tafels, soorten, n: aantal vragen (of 0 = onbeperkt), opEinde, titel, tip } */
function oefenpaneel(doel, o){
  let v = null, inv = '', t0 = 0, bezig = true, vorige = null, gedaan = 0, juist = 0, wacht = [];
  const p = document.createElement('div'); p.className = 'tt-oefen';
  p.innerHTML = `<div class="tt-links"><div class="tt-kop"><span class="tt-tel"></span><span class="tt-reeks"></span><button type="button" class="btn ghost klein tt-stop">Stoppen</button></div>
    <div class="tt-vraag" aria-live="polite"><span class="tt-q"></span> <span class="tt-in" aria-label="jouw antwoord"></span></div><div class="tt-fb" aria-live="polite"></div>
    ${o.tip ? `<p class="mini tt-tip">${o.tip}</p>` : ''}</div><div class="tt-rechts"></div><div class="tt-badges"></div>`;
  const q = p.querySelector('.tt-q'), ui = p.querySelector('.tt-in'), fb = p.querySelector('.tt-fb'), tel = p.querySelector('.tt-tel'), rk = p.querySelector('.tt-reeks'), bd = p.querySelector('.tt-badges');
  const stop = ()=>{ bezig = false; toets = null; o.opEinde && o.opEinde({ gedaan, juist, gestopt:true }); };
  p.querySelector('.tt-stop').onclick = stop;
  const toonBadges = ()=>{ bd.innerHTML = o.tafels.map(n=>{ const x = volgende(n); return `<div class="tt-bd" title="tafel van ${n}: ${x.tekst}">${medaille(n, S.t[n].b, 30)}<span class="balk"><i style="width:${Math.round(x.p * 100)}%"></i></span><small>${esc(x.tekst)}</small></div>`; }).join(''); };
  const nieuw = ()=>{
    if(o.n && gedaan >= o.n){ bezig = false; toets = null; o.opEinde && o.opEinde({ gedaan, juist }); return; }
    /* een fout beantwoorde som komt 3 vragen later terug */
    const terug = wacht.findIndex(x=>x.na <= gedaan);
    v = terug >= 0 ? Object.assign(maak(wacht[terug].n, kies(o.soorten), wacht[terug].k), { herhaal:true }) : trek(o.tafels, o.soorten, vorige);
    if(terug >= 0) wacht.splice(terug, 1);
    vorige = v; inv = ''; q.innerHTML = v.html; ui.textContent = ''; ui.className = 'tt-in'; fb.innerHTML = ''; t0 = nu();
    tel.textContent = o.n ? `vraag ${gedaan + 1} van ${o.n}` : `${juist} juist`;
    const r = S.t[v.n].r; rk.innerHTML = r >= 3 ? `${r} na elkaar juist` : '';
    toonBadges();
  };
  const controleer = ()=>{
    if(!inv) return;
    const ms = nu() - t0, ok = Number(inv) === v.a; gedaan++;
    verwerk(v, ok, ms);
    if(ok){ juist++; ui.classList.add('ok'); fb.innerHTML = ms <= SNEL ? '<b class="goed">Juist en snel!</b>' : '<b class="goed">Juist!</b>'; toets = null; setTimeout(()=>{ if(bezig){ toets = invoer; nieuw(); } }, 550); }
    else { ui.classList.add('fout'); const vol = v.gat ? v.html.replace('<span class="vak">?</span>', `<b>${v.a}</b>`) : `${v.html} <b>${v.a}</b>`;
      fb.innerHTML = `<span class="fout">Niet juist. Zo is het:</span> <span class="tt-juist">${vol}</span>`; wacht.push({ n:v.n, k:v.k, na:gedaan + 3 });
      toets = null; setTimeout(()=>{ if(bezig){ toets = invoer; nieuw(); } }, 2200); }
  };
  const invoer = c=>{ if(!bezig) return; if(c === 'ok') return controleer(); if(c === 'w') inv = inv.slice(0, -1); else if(inv.length < 3) inv += c; ui.textContent = inv; };
  p.querySelector('.tt-rechts').append(blok(c=>toets && toets(c)));
  document.body.classList.add('tt-kort'); doel.replaceChildren(p); toets = invoer; nieuw();
  return { stop:()=>{ bezig = false; toets = null; } };
}

/* ---------- keuze van de tafels ---------- */
function tafelKeuze(gekozen, opWijzig){
  const w = document.createElement('div'); w.className = 'tt-kies';
  const teken = ()=>{ w.innerHTML = TAFELS.map(n=>`<button type="button" class="tt-chip${gekozen.includes(n) ? ' aan' : ''}" data-n="${n}" aria-pressed="${gekozen.includes(n)}">${medaille(n, S.t[n].b, 22)}<span>${n}</span></button>`).join('')
    + `<button type="button" class="tt-chip alle" data-n="alle">alle</button>`;
    w.querySelectorAll('button').forEach(b=>b.onclick = ()=>{ if(b.dataset.n === 'alle') gekozen = gekozen.length === TAFELS.length ? [] : TAFELS.slice();
      else { const n = +b.dataset.n; gekozen = gekozen.includes(n) ? gekozen.filter(x=>x !== n) : gekozen.concat(n).sort((a, c)=>a - c); }
      teken(); opWijzig(gekozen); }); };
  teken(); return w;
}
const kop = (titel, sub) => `<div class="sec-head"><h2>${titel}</h2></div>${sub ? `<p class="tt-sub">${sub}</p>` : ''}`;
const statusBalk = () => `<div class="tt-status"><span title="dagen op rij">${VLAM}<b>${vlam()}</b> ${vlam() === 1 ? 'dag' : 'dagen'} op rij</span><span>vandaag <b>${S.dag.d === datum() ? S.dag.n : 0}</b> juist${(S.dag.d === datum() ? S.dag.n : 0) < DAGDOEL ? ` <small>(${DAGDOEL} voor je vlammetje)</small>` : ' ✓'}</span><span><b>${goud()}</b> van ${TAFELS.length} tafels goud</span></div>`;

/* ---------- secties ---------- */
const SECS = [
  { id:'oefenen', nav:'Oefenen' },
  { id:'deel', nav:'Deeltafels' },
  { id:'sprint', nav:'Sprint van 1 minuut' },
  { id:'rooster', nav:'Rooster' },
  { id:'dag', nav:'Tafel van de dag' },
  { id:'badges', nav:'Mijn badges' }
];
const ICO = {
  oefenen:'<path d="M5 5l14 14M19 5L5 19"/>',
  deel:'<path d="M5 12h14"/><circle cx="12" cy="6.5" r="1.4"/><circle cx="12" cy="17.5" r="1.4"/>',
  sprint:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  rooster:'<rect x="4" y="4" width="16" height="16" rx="1"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
  dag:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
  badges:'<circle cx="12" cy="14" r="6"/><path d="M8 3h3l-1.5 6M16 3h-3l1.5 6"/>'
};
let actief = null, lopend = null;
const app = document.getElementById('app');
function tekenNav(){
  const nav = document.getElementById('nav'); if(!nav) return;
  nav.innerHTML = SECS.map((x, i)=>(i === 5 ? '<li class="sep" aria-hidden="true"></li>' : '') + `<li><button type="button" data-h="${x.id}"${x.id === actief ? ' aria-current="page"' : ''}><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICO[x.id]}</svg><span class="n">${i < 5 ? i + 1 : ''}</span><span class="lbl">${esc(x.nav)}</span></button></li>`).join('');
  nav.querySelectorAll('button[data-h]').forEach(b=>b.onclick = ()=>ga(b.dataset.h));
}
function sectie(id){
  const s = document.createElement('section'); s.className = 'group tt'; s.id = id; app.replaceChildren(s); return s;
}
function ga(id){
  if(!SECS.some(x=>x.id === id)) id = 'oefenen';
  if(lopend){ lopend.stop(); lopend = null; } toets = null;
  actief = id; tekenNav();
  /* de uitleg bovenaan enkel bij de keuze van Oefenen: zo past elke oefenvorm op één scherm */
  document.body.classList.toggle('tt-kort', id !== 'oefenen');
  if(location.hash.slice(1) !== id) history.replaceState(null, '', '#' + id);
  S = lees();
  ({ oefenen:toonOefenen, deel:toonDeel, sprint:toonSprint, rooster:toonRooster, dag:toonDag, badges:toonBadges })[id](sectie(id));
  window.scrollTo(0, 0);
}

/* 1 · oefenen: kies tafels, maal en deel door elkaar (standaard), of enkel maal of enkel deel */
function toonOefenen(s){
  let gek = (S.keuze.t || []).filter(n=>TAFELS.includes(n)); if(!gek.length) gek = [2, 3, 4, 5];
  let soort = SOORTEN[S.keuze.s] ? S.keuze.s : 'mix';
  s.innerHTML = kop('Oefenen', 'Kies je tafels. Elke juiste oefening brengt je dichter bij een badge.') + statusBalk();
  const k = document.createElement('div'); k.className = 'tt-keuze';
  k.innerHTML = '<h3>Welke tafels?</h3>';
  k.append(tafelKeuze(gek, g=>{ gek = g; start.disabled = !gek.length; }));
  const sw = document.createElement('div'); sw.className = 'tt-soort'; sw.innerHTML = '<h3>Maal of deel?</h3>' + [['mix', 'Door elkaar'], ['m', 'Enkel maal'], ['d', 'Enkel deel']].map(([id, t])=>`<label><input type="radio" name="tt-s" value="${id}"${id === soort ? ' checked' : ''}> ${t}</label>`).join('');
  sw.querySelectorAll('input').forEach(i=>i.onchange = ()=>{ soort = i.value; });
  const start = document.createElement('button'); start.type = 'button'; start.className = 'btn tt-start'; start.textContent = 'Start'; start.disabled = !gek.length;
  k.append(sw, start); s.append(k);
  start.onclick = ()=>{ S.keuze = { t:gek, s:soort }; bewaar();
    const vak = document.createElement('div'); k.replaceWith(vak);
    lopend = oefenpaneel(vak, { tafels:gek, soorten:SOORTEN[soort], n:0, opEinde:({ gedaan, juist })=>{ lopend = null; vak.innerHTML = `<div class="tt-einde"><p><b>Goed geoefend!</b> Je maakte ${juist} van ${gedaan} oefeningen juist.</p></div>`; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Opnieuw kiezen'; b.onclick = ()=>ga('oefenen'); vak.firstChild.append(b); s.querySelector('.tt-status').outerHTML = statusBalk(); } });
  };
}
/* 2 · deeltafels: delen en de ontbrekende factor (8 x ? = 56) door elkaar */
function toonDeel(s){
  let gek = (S.keuze.t || []).filter(n=>TAFELS.includes(n)); if(!gek.length) gek = [2, 3, 4, 5];
  s.innerHTML = kop('Deeltafels', 'Delen is de maaltafel omgekeerd: 56 : 8 = 7, want 7 × 8 = 56. Je krijgt delingen en maaltafels met een gat door elkaar.') + statusBalk();
  const k = document.createElement('div'); k.className = 'tt-keuze'; k.innerHTML = '<h3>Welke deeltafels?</h3>';
  k.append(tafelKeuze(gek, g=>{ gek = g; start.disabled = !gek.length; }));
  const start = document.createElement('button'); start.type = 'button'; start.className = 'btn tt-start'; start.textContent = 'Start'; start.disabled = !gek.length; k.append(start); s.append(k);
  start.onclick = ()=>{ S.keuze.t = gek; bewaar(); const vak = document.createElement('div'); k.replaceWith(vak);
    lopend = oefenpaneel(vak, { tafels:gek, soorten:['d', 'o'], n:0, tip:'Tip: zoek welk getal je met de tafel vermenigvuldigt. 56 : 8? Welk getal maal 8 is 56?', opEinde:({ gedaan, juist })=>{ lopend = null; vak.innerHTML = `<div class="tt-einde"><p><b>Goed gedeeld!</b> Je maakte ${juist} van ${gedaan} oefeningen juist.</p></div>`; const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Opnieuw kiezen'; b.onclick = ()=>ga('deel'); vak.firstChild.append(b); } });
  };
}
/* 3 · sprint: zoveel mogelijk juist in 1 minuut, maal en deel door elkaar */
function toonSprint(s){
  let gek = TAFELS.slice();
  s.innerHTML = kop('Sprint van 1 minuut', 'Hoeveel oefeningen maak je juist in 1 minuut? Maal en deel door elkaar. Probeer je record te verbeteren!')
    + `<div class="tt-status"><span>Je record: <b>${S.sprint.b || 0}</b> juist</span>${S.sprint.l != null ? `<span>vorige keer: <b>${S.sprint.l}</b></span>` : ''}<span>${S.sprint.n || 0} keer gesprint</span></div>`;
  const k = document.createElement('div'); k.className = 'tt-keuze'; k.innerHTML = '<h3>Welke tafels?</h3>';
  k.append(tafelKeuze(gek, g=>{ gek = g; start.disabled = !gek.length; }));
  const start = document.createElement('button'); start.type = 'button'; start.className = 'btn tt-start'; start.textContent = 'Start de sprint'; start.disabled = !gek.length; k.append(start); s.append(k);
  start.onclick = ()=>{
    const vak = document.createElement('div'); k.replaceWith(vak);
    let over = SPRINT, juist = 0, fout = 0, v = null, inv = '', t0 = 0, klaar = false, vorige = null;
    vak.innerHTML = `<div class="tt-oefen sprint"><div class="tt-links"><div class="tt-kop"><span class="tt-klok"><b>${SPRINT}</b> s</span><span class="tt-tel">0 juist</span></div><div class="tt-tijdbalk"><i></i></div>
      <div class="tt-vraag"><span class="tt-q"></span> <span class="tt-in"></span></div><div class="tt-fb"></div></div><div class="tt-rechts"></div></div>`;
    const q = vak.querySelector('.tt-q'), ui = vak.querySelector('.tt-in'), fb = vak.querySelector('.tt-fb'), klok = vak.querySelector('.tt-klok b'), tb = vak.querySelector('.tt-tijdbalk i'), tel = vak.querySelector('.tt-tel');
    const nieuw = ()=>{ v = trek(gek, ['m', 'd'], vorige); vorige = v; inv = ''; q.innerHTML = v.html; ui.textContent = ''; ui.className = 'tt-in'; t0 = nu(); };
    const einde = ()=>{ klaar = true; toets = null; clearInterval(iv); const rec = juist > (S.sprint.b || 0);
      S.sprint = { b:Math.max(S.sprint.b || 0, juist), l:juist, n:(S.sprint.n || 0) + 1 }; bewaar();
      vak.innerHTML = `<div class="tt-einde"><p class="groot">${juist} juist${fout ? ` <small>(${fout} fout)</small>` : ''}</p><p>${rec ? '<b>Nieuw record!</b> ' : ''}Je record is ${S.sprint.b}.</p></div>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Nog een sprint'; b.onclick = ()=>ga('sprint'); vak.firstChild.append(b); };
    const invoer = c=>{ if(klaar) return; if(c === 'w'){ inv = inv.slice(0, -1); ui.textContent = inv; return; }
      if(c !== 'ok'){ if(inv.length < 3) inv += c; ui.textContent = inv; return; }
      if(!inv) return; const ms = nu() - t0, ok = Number(inv) === v.a; verwerk(v, ok, ms);
      if(ok){ juist++; fb.innerHTML = ''; } else { fout++; fb.innerHTML = `<span class="fout">${v.html} <b>${v.a}</b></span>`; }
      tel.textContent = `${juist} juist`; nieuw(); };
    vak.querySelector('.tt-rechts').append(blok(c=>toets && toets(c)));
    const eind = Date.now() + SPRINT * 1000;
    const iv = setInterval(()=>{ over = Math.max(0, Math.ceil((eind - Date.now()) / 1000)); klok.textContent = over; tb.style.width = (over / SPRINT * 100) + '%'; if(over <= 0) einde(); }, 200);
    lopend = { stop:()=>{ klaar = true; clearInterval(iv); toets = null; } };
    toets = invoer; nieuw();
  };
}
/* 4 · rooster: vul de gaten in het maaltafelrooster; tik een vakje aan of vul ze in volgorde */
function toonRooster(s){
  s.innerHTML = kop('Rooster', `Vul de ${ROOSTERGATEN} lege vakjes van het maaltafelrooster in: tik een vakje aan en typ het getal (rij maal kolom). Je snelste tijd: <b>${S.rooster.b ? S.rooster.b + ' s' : 'nog geen'}</b>.`);
  const vak = document.createElement('div'); vak.className = 'tt-oefen rooster'; s.append(vak);
  const alle = []; TAFELS.forEach(r=>TAFELS.forEach(c=>alle.push([r, c])));
  /* moeilijke sommen eerst in de gaten, de rest willekeurig; geen gaten in de rij en kolom van 1 en 10 nodig, maar toegestaan */
  const gewicht = ([r, c]) => { const m = S.m[`${r}x${c}`] || [0, 0]; return Math.random() + m[0] * .4 + (r > 1 && c > 1 ? .3 : 0); };
  const gaten = alle.map(x=>[x, gewicht(x)]).sort((a, b)=>b[1] - a[1]).slice(0, ROOSTERGATEN).map(x=>x[0].join('x'));
  const open = new Set(gaten); let sel = null, inv = '', t0 = Date.now(), fout = 0, klaar = false, tStap = nu();
  const tab = document.createElement('table'); tab.className = 'tt-rooster';
  tab.innerHTML = `<thead><tr><th class="hoek">×</th>${TAFELS.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${TAFELS.map(r=>`<tr><th>${r}</th>${TAFELS.map(c=>{ const k = `${r}x${c}`; return open.has(k) ? `<td><button type="button" class="gat" data-k="${k}" aria-label="${r} maal ${c}"></button></td>` : `<td>${r * c}</td>`; }).join('')}</tr>`).join('')}</tbody>`;
  const links = document.createElement('div'); links.className = 'tt-links'; links.append(tab);
  const info = document.createElement('div'); info.className = 'tt-fb'; links.append(info);
  const rechts = document.createElement('div'); rechts.className = 'tt-rechts'; rechts.innerHTML = `<div class="tt-kop"><span class="tt-tel">${ROOSTERGATEN} vakjes te gaan</span><span class="tt-klok"><b>0</b> s</span></div>`;
  rechts.append(blok(c=>toets && toets(c))); vak.append(links, rechts);
  const tel = rechts.querySelector('.tt-tel'), klok = rechts.querySelector('.tt-klok b');
  const kiesGat = k=>{ tab.querySelectorAll('.gat.sel').forEach(b=>b.classList.remove('sel')); sel = k; inv = ''; tStap = nu(); if(!k) return; const b = tab.querySelector(`.gat[data-k="${k}"]`); b.classList.add('sel'); b.textContent = ''; info.innerHTML = `<span class="mini">${k.replace('x', ' × ')} = ?</span>`; };
  const volgendGat = ()=>{ const v = [...tab.querySelectorAll('.gat')].find(b=>open.has(b.dataset.k)); kiesGat(v ? v.dataset.k : null); };
  tab.querySelectorAll('.gat').forEach(b=>b.onclick = ()=>{ if(open.has(b.dataset.k)) kiesGat(b.dataset.k); });
  const iv = setInterval(()=>{ klok.textContent = Math.round((Date.now() - t0) / 1000); }, 500);
  lopend = { stop:()=>{ klaar = true; clearInterval(iv); toets = null; } };
  toets = c=>{ if(klaar || !sel) return; const b = tab.querySelector(`.gat[data-k="${sel}"]`);
    if(c === 'w'){ inv = inv.slice(0, -1); b.textContent = inv; return; }
    if(c !== 'ok'){ if(inv.length < 3) inv += c; b.textContent = inv; return; }
    if(!inv) return; const [r, k] = sel.split('x').map(Number), ok = Number(inv) === r * k;
    /* rij r, kolom k: de som hoort bij de tafel van de kolom (k = rij, n = kolom); het tempo telt hier niet mee */
    verwerk({ n:k, k:r }, ok, null);
    if(ok){ open.delete(sel); b.replaceWith(Object.assign(document.createElement('span'), { className:'gevuld', textContent:r * k })); tel.textContent = open.size ? `${open.size} ${open.size === 1 ? 'vakje' : 'vakjes'} te gaan` : 'klaar!';
      if(!open.size){ klaar = true; toets = null; clearInterval(iv); const sec = Math.round((Date.now() - t0) / 1000), rec = !S.rooster.b || sec < S.rooster.b;
        S.rooster = { b:S.rooster.b ? Math.min(S.rooster.b, sec) : sec, n:(S.rooster.n || 0) + 1 }; bewaar();
        info.innerHTML = `<div class="tt-einde"><p><b>Rooster vol in ${sec} seconden!</b>${fout ? ` (${fout} keer fout)` : ''} ${rec ? '<b>Nieuw record!</b>' : `Je snelste tijd is ${S.rooster.b} s.`}</p></div>`;
        const bt = document.createElement('button'); bt.type = 'button'; bt.className = 'btn'; bt.textContent = 'Nieuw rooster'; bt.onclick = ()=>ga('rooster'); info.firstChild.append(bt); return; }
      volgendGat(); }
    else { fout++; b.classList.add('fout'); info.innerHTML = `<span class="fout">${r} × ${k} is niet ${inv}. Probeer opnieuw.</span>`; inv = ''; setTimeout(()=>{ b.classList.remove('fout'); if(sel === `${r}x${k}`) b.textContent = ''; }, 700); }
  };
  volgendGat();
}
/* 5 · tafel van de dag: elke dag één tafel (een tafel die nog geen goud heeft, de moeilijkste eerst), 20 oefeningen door elkaar */
function tafelVanDeDag(){
  const vandaag = datum();
  if(S.tvd && S.tvd.d === vandaag) return S.tvd;
  const nog = TAFELS.filter(n=>n > 1 && S.t[n].b < 3);
  const lijst = nog.length ? nog : TAFELS.filter(n=>n > 1);
  /* moeilijkste: laagste badge, dan het grootste deel fout; bij gelijkheid kiest de datum, zodat het niet elke dag dezelfde is */
  const h = [...vandaag].reduce((a, c)=>(a * 31 + c.charCodeAt(0)) % 9973, 7);
  const score = n => S.t[n].b * 10 - (S.t[n].f / Math.max(1, S.t[n].j + S.t[n].f)) * 5 + ((n * 7 + h) % 10) / 3;
  const t = lijst.slice().sort((a, b)=>score(a) - score(b))[0];
  S.tvd = { d:vandaag, t, i:0, j:0, klaar:false }; bewaar(); return S.tvd;
}
function toonDag(s){
  const tv = tafelVanDeDag();
  s.innerHTML = kop('Tafel van de dag', `Vandaag oefen je de <b>tafel van ${tv.t}</b>: ${TVDN} oefeningen, maal en deel door elkaar.`) + statusBalk();
  const k = document.createElement('div'); k.className = 'tt-keuze tt-dag';
  k.innerHTML = `<div class="tt-dagkaart">${medaille(tv.t, S.t[tv.t].b, 70)}<div><p class="groot">Tafel van ${tv.t}</p><p>${tv.klaar ? `<b>Vandaag al gedaan:</b> ${tv.j} van ${TVDN} juist. Morgen is er een nieuwe tafel van de dag. Je mag ze gerust nog eens doen.` : `${esc(volgende(tv.t).tekst)}`}</p></div></div>`;
  const start = document.createElement('button'); start.type = 'button'; start.className = 'btn tt-start'; start.textContent = tv.klaar ? 'Nog eens' : 'Start'; k.append(start); s.append(k);
  start.onclick = ()=>{ const vak = document.createElement('div'); k.replaceWith(vak);
    lopend = oefenpaneel(vak, { tafels:[tv.t], soorten:['m', 'd'], n:TVDN, opEinde:({ gedaan, juist, gestopt })=>{ lopend = null;
      if(!gestopt){ S = lees(); S.tvd = Object.assign(tafelVanDeDag(), { j:Math.max(tv.klaar ? tv.j : 0, juist), klaar:true }); bewaar(); }
      vak.innerHTML = `<div class="tt-einde"><p>${gestopt ? `Gestopt na ${gedaan} oefeningen.` : `<b>Tafel van de dag gedaan!</b> ${juist} van ${TVDN} juist.`}</p></div>`;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Naar mijn badges'; b.onclick = ()=>ga('badges'); vak.firstChild.append(b);
      s.querySelector('.tt-status').outerHTML = statusBalk(); } });
  };
}
/* 6 · mijn badges: medailles per tafel, het superheldenpak, Tafelheld, vlammetje en records */
function toonBadges(s){
  const moeilijk = Object.entries(S.m).filter(([, m])=>m[0] > 0 && m[0] >= m[1] / 2).sort((a, b)=>(b[1][0] - b[1][1] / 2) - (a[1][0] - a[1][1] / 2)).slice(0, 6)
    .map(([k])=>{ const [f, n] = k.split('x'); return `${f} × ${n} = ${f * n}`; });
  s.innerHTML = kop('Mijn badges', `Brons: ${BRONS} juist. Zilver: ${REEKS} na elkaar juist. Goud: ${REEKS} na elkaar juist, elk binnen 4 seconden. Elke gouden tafel geeft een stuk van je superheldenpak.`)
    + `<div class="tt-bord"><div class="tt-medailles">${TAFELS.map(n=>{ const x = volgende(n); return `<div class="tt-med">${medaille(n, S.t[n].b, 44)}<b>tafel van ${n}</b><span class="balk"><i style="width:${Math.round(x.p * 100)}%"></i></span><small>${esc(x.tekst)}</small><small class="stuk${S.t[n].b >= 3 ? ' aan' : ''}">${S.t[n].b >= 3 ? '✓ ' : ''}${PAK[n - 1]}</small></div>`; }).join('')}</div>
      <div class="tt-heldvak">${superheld(190)}<p><b>${goud()} van ${TAFELS.length}</b> stukken</p>${held() ? `<div class="tt-held">${HELDBADGE}<b>Tafelheld!</b></div>` : `<p class="mini">Alle tafels goud? Dan word je <b>Tafelheld</b>.</p>`}</div></div>
    <div class="tt-status"><span>${VLAM}<b>${vlam()}</b> ${vlam() === 1 ? 'dag' : 'dagen'} op rij <small>(beste: ${S.dag.beste || 0})</small></span><span>sprint-record: <b>${S.sprint.b || 0}</b></span><span>snelste rooster: <b>${S.rooster.b ? S.rooster.b + ' s' : '–'}</b></span></div>
    ${moeilijk.length ? `<div class="tt-moeilijk"><h3>Deze sommen oefen je best nog eens</h3><p>${moeilijk.map(x=>`<span>${x}</span>`).join('')}</p></div>` : ''}`;
}

/* ---------- start ---------- */
addEventListener('hashchange', ()=>{ const h = location.hash.slice(1); if(h && h !== actief) ga(h); });
/* voor test/catalogus.js en de testscripts */
window.SECTIONS = SECS.map(x=>({ id:x.id, nav:x.nav }));
window.show = id => ga(id);
window.__tafels = { lees:()=>S, maak, verwerk, ga, superheld, medaille, tafelVanDeDag, SNEL, REEKS, BRONS };
ga(decodeURIComponent(location.hash.slice(1)));
})();
