/* ============================================================
   ESCAPE ROOM (gedeeld door 1B module 6 en 2B module 6): één kamer per onderdeel (soort:'kamer').
   Het modulebestand geeft KAMERS (opdrachten per kamer), SYMBOLEN en ESCAPE (teksten en tekening van het verhaal).
   - De kamers gaan na elkaar open; een leerkracht kan elke kamer openen.
   - Per opdracht één antwoord; juist geeft een cijfer met een symbool. Na 2 foute pogingen verschijnt een hint.
   - Het slot vraagt de cijfers in de volgorde van de symbolen op het slot (niet de volgorde van de opdrachten).
   - Bewaard onder de sleutel 'esc' (zaad, open kamers, antwoorden, starttijd); telt mee via CLvraag/CLres
     met vraag-id <kamer>_<nr> en het slot als <kamer>_slot.
   ============================================================ */
const ESC_KEY = 'esc';
function escStaat(){
  let st = lees(ESC_KEY);
  if(!st || !st.seed){ st = { seed:nieuwZaad(), open:0, k:{}, start:null, einde:null }; bewaar(ESC_KEY, st); }
  return st;
}
const isLeerkracht = () => /leerkracht|beheerder|toeschouwer/.test(document.body.dataset.rol || '');
function kamerData(st, kid, ki){
  const K0 = KAMERS[kid], R = RNG(st.seed + ki * 7919);
  const op = K0.opdrachten.map(f=>f(R));
  const vol = R.shuffle([0, 1, 2, 3]);                         /* symbool van opdracht i = SYMBOLEN[vol[i]] */
  const slotVolg = R.shuffle([0, 1, 2, 3]);                    /* volgorde van de symbolen op het slot */
  const code = slotVolg.map(s=>op[vol.indexOf(s)].cijfer).join('');
  return { K0, op, vol, slotVolg, code };
}
function kamerPaneel(sec){
  const pane = el('div', 'kamer');
  const kid = sec.kamer, volgorde = SECS.filter(s=>s.soort === 'kamer').map(s=>s.kamer), ki = volgorde.indexOf(kid);
  function teken(){
    pane.innerHTML = '';
    const st = escStaat(); const ks = st.k[kid] = st.k[kid] || { v:{}, ok:{}, fout:{}, slot:'', open:false };
    const D = kamerData(st, kid, ki);
    /* elke opdracht en het slot tellen als vraag, ook als de kamer nog dicht is (catalogus en dashboard) */
    D.op.forEach((_, i)=>CLvraag(`${sec.id}_${i}`)); CLvraag(`${sec.id}_slot`);
    if(ki > st.open && !isLeerkracht()){
      pane.append(el('div', 'card kaart kamer-dicht', `<div class="kd-slot">${icon('slot')}</div><h3>${ESCAPE.dicht}</h3><p>Open eerst <b>${KAMERS[volgorde[st.open]].naam.toLowerCase()}</b>.</p>`));
      pane.append(knop('btn', 'Ga naar ' + KAMERS[volgorde[st.open]].naam.toLowerCase() + ' →', ()=>show(SECS.find(s=>s.kamer === volgorde[st.open]).id, true)));
      return;
    }
    if(!st.start){ st.start = Date.now(); bewaar(ESC_KEY, st); }
    pane.append(el('div', 'kamer-verhaal', `${ESCAPE.beeld ? `<div class="kv-beeld">${ESCAPE.beeld}</div>` : ''}<div><div class="kv-nr">Kamer ${ki + 1} van ${volgorde.length} · ${D.K0.module}</div><p>${D.K0.verhaal}</p></div>`));
    const raster = el('div', 'kamer-raster'); pane.append(raster);
    D.op.forEach((o, i)=>{
      const id = `${sec.id}_${i}`;
      const kaart = el('div', 'card kaart op-kaart' + (ks.ok[i] ? ' klaar' : ''));
      const sym = SYMBOLEN[D.vol[i]];
      kaart.append(el('div', 'op-kop', `<b>Opdracht ${i + 1}</b>${ks.ok[i] ? `<span class="op-cijfer" style="--sk:${sym[2]}"><span class="sym">${sym[1]}</span> = ${o.cijfer}</span>` : `<span class="op-sym" style="--sk:${sym[2]}">${sym[1]}</span>`}`));
      const body = el('div', 'op-body'); if(o.fig) body.append(el('div', 'op-fig', o.fig)); body.append(el('div', 'op-t', o.t)); kaart.append(body);
      const v = { a:o.a, voor:o.voor, na:o.na, w:o.w || 'sm', geld:o.geld, label:'antwoord opdracht ' + (i + 1) };
      const fb = el('div', 'fb');
      const inv = vraagInvoer(v, ks.v[i], x=>{ ks.v[i] = x; bewaar(ESC_KEY, st); fb.textContent = ''; }, { enter:()=>ctl() });
      if(ks.ok[i]){ inv._markeer(true); if(inv._inp) inv._inp.readOnly = true; }
      const rijE = el('div', 'op-rij'); rijE.append(inv);
      if(!ks.ok[i]) rijE.append(knop('btn klein', 'Controleer', ()=>ctl()));
      /* rm:true bij een opdracht: knop voor het basisrekentoestel (gemiddelde, omtrek, oppervlakte, kommagetallen). Vraag Tom, 2 december 2026 */
      if(o.rm && !ks.ok[i]) rijE.append(knop('btn ghost klein rm-knop', icon('rm') + ' Rekenmachine', rekenmachine));
      kaart.append(rijE, fb);
      const hint = el('div', 'tip op-hint', '💡 ' + o.hint); hint.hidden = !((ks.fout[i] || 0) >= 2) || ks.ok[i]; kaart.append(hint);
      if(ks.ok[i]) kaart.append(el('div', 'op-uitleg klein', `Jouw cijfer is ${o.welk}: <b>${o.cijfer}</b>.`));
      function ctl(){
        if(ks.ok[i]) return; const val = ks.v[i]; if(leeg(v, val)){ fb.className = 'fb bad'; fb.textContent = 'Vul eerst een antwoord in.'; return; }
        const ok = vraagJuist(v, val); CLres(id, ok);
        if(ok){ ks.ok[i] = 1; bewaar(ESC_KEY, st); teken(); return; }
        ks.fout[i] = (ks.fout[i] || 0) + 1; bewaar(ESC_KEY, st); inv._markeer(false);
        fb.className = 'fb bad'; fb.textContent = ks.fout[i] >= 2 ? 'Nog niet juist. Lees de hint.' : 'Nog niet juist. Probeer opnieuw.'; hint.hidden = ks.fout[i] < 2;
      }
      raster.append(kaart); if(o.mount) setTimeout(()=>o.mount(kaart), 0);
    });
    /* het slot */
    const alle = D.op.every((_, i)=>ks.ok[i]);
    const slotK = el('div', 'card kaart slot-kaart' + (ks.open ? ' open' : ''));
    slotK.append(el('div', 'op-kop', `<b>${icon('slot')} Het slot van ${D.K0.naam.toLowerCase()}</b>`));
    const sv = el('div', 'slot-sym', D.slotVolg.map(s=>`<span style="--sk:${SYMBOLEN[s][2]}">${SYMBOLEN[s][1]}</span>`).join(''));
    slotK.append(el('p', '', ks.open ? 'Het slot is open!' : alle ? 'Je hebt alle cijfers. Zet ze in de volgorde van de symbolen op het slot.' : 'Los eerst de vier opdrachten op. Elke opdracht geeft je een cijfer.'), sv);
    if(!ks.open){
      const vs = { a:+D.code, soort:'tekst', w:'sm', label:'code van het slot' };
      const sfb = el('div', 'fb');
      const sinv = vraagInvoer(vs, ks.slot, x=>{ ks.slot = x; bewaar(ESC_KEY, st); sfb.textContent = ''; }, { enter:()=>open() });
      if(sinv._inp){ sinv._inp.maxLength = 4; sinv._inp.inputMode = 'numeric'; sinv._inp.classList.add('code-inp'); sinv._inp.disabled = !alle; }
      const r = el('div', 'op-rij'); r.append(sinv, knop('btn', '🔓 Open het slot', ()=>open())); slotK.append(r, sfb);
      function open(){
        if(!alle) return; const ok = String(ks.slot || '').replace(/\s/g, '') === D.code; CLres(`${sec.id}_slot`, ok);
        if(!ok){ sfb.className = 'fb bad'; sfb.textContent = 'Het slot gaat niet open. Kijk goed naar de volgorde van de symbolen.'; return; }
        ks.open = true; st.open = Math.max(st.open, ki + 1); if(ki === volgorde.length - 1) st.einde = Date.now(); bewaar(ESC_KEY, st);
        document.dispatchEvent(new Event('esc-vernieuw'));
      }
    } else {
      const volg = SECS.find(s=>s.kamer === volgorde[ki + 1]) || SECS.find(s=>s.soort === 'einde');
      slotK.append(el('div', 'slot-open', `🔑 Gelukt! Code <b>${D.code}</b>.`), knop('btn', (volg && volg.soort === 'einde' ? 'Naar de uitgang' : 'Naar ' + KAMERS[volg.kamer].naam.toLowerCase()) + ' →', ()=>show(volg.id, true)));
    }
    pane.append(slotK);
  }
  pane._vulJuist = ()=>{ const st = escStaat(); const D = kamerData(st, kid, ki); const ks = st.k[kid] = { v:{}, ok:{}, fout:{}, slot:D.code, open:false }; D.op.forEach((o, i)=>{ ks.v[i] = String(o.a).replace('.', ','); }); bewaar(ESC_KEY, st); teken(); };
  pane._code = ()=>kamerData(escStaat(), kid, ki).code;
  document.addEventListener('esc-vernieuw', teken);
  teken();
  return pane;
}
/* de uitgang: oorkonde met de tijd, en opnieuw spelen met nieuwe getallen */
function eindePaneel(){
  const pane = el('div', 'kamer');
  function teken(){
    pane.innerHTML = ''; const st = escStaat(), n = SECS.filter(s=>s.soort === 'kamer').length;
    if(st.open < n){ pane.append(el('div', 'card kaart kamer-dicht', `<div class="kd-slot">${icon('slot')}</div><h3>${ESCAPE.uitgangDicht || 'De uitgang is nog dicht'}</h3><p>Je hebt ${st.open} van de ${n} sloten geopend.</p>`)); return; }
    const min = st.start && st.einde ? Math.max(1, Math.round((st.einde - st.start) / 60000)) : null;
    pane.append(el('div', 'card kaart oorkonde', `<div class="ok-ster">${icon('ster')}</div><h3>${ESCAPE.eindeTitel}</h3><p>${ESCAPE.eindeTekst}</p>${min ? `<p>Je deed er ongeveer <b>${min} minuten</b> over.</p>` : ''}`));
    pane.append(knop('btn ghost', '↻ Opnieuw spelen met nieuwe opdrachten', ()=>{ wis(ESC_KEY); document.dispatchEvent(new Event('esc-vernieuw')); show(SECS[0].id, true); }));
  }
  document.addEventListener('esc-vernieuw', teken);
  pane._teken = teken; teken();
  return pane;
}

/* testhaak (enkel voor de testscripts) */
window.__esc = { get KAMERS(){ return KAMERS; }, RNG, vraagJuist, kamerData, escStaat };   /* getter: KAMERS staat pas verderop in het modulebestand */
