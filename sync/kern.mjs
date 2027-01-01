/* Kern van de synchronisatie met Smartschool: Smartschool lezen (webservices V3, SOAP) en berekenen wat er in Firestore moet
   veranderen. Bevat geen Firebase-code, zodat test/smartschool.js alles kan testen met een nep-Smartschool en een nep-database.
   De repository is openbaar en de logboeken van GitHub Actions dus ook: hier komt nooit een naam of e-mailadres in een melding,
   enkel groepsnamen en aantallen. */

/* ---------- kleine hulpjes ---------- */
export const norm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[\s'’`-]+/g, '');
export const maakMail = (fam, voor, domein) => `${norm(fam)}.${norm(voor)}@${domein}`;
/* zelfde regel als dashboard.js: het document-id van een groep is haar naam met spaties en schuine strepen als koppelteken */
export const groepId = naam => String(naam).trim().replace(/[\/\s]+/g, '-');
const sleutel = s => String(s == null ? '' : s).toLowerCase().replace(/[\s_\-.]+/g, '');
/* e-mailadressen uit elke tekst halen, voor foutmeldingen die in het openbare logboek komen */
export const zonderMail = t => String(t).replace(/[^\s"'\/<>()]+@[^\s"'\/<>()]+/g, '[e-mail]');

const ENT = { amp:'&', lt:'<', gt:'>', quot:'"', apos:"'" };
export const ontsnap = s => String(s).replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e)=>e[0] === '#' ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] ?? m));
const xmlEsc = s => String(s).replace(/[&<>"']/g, c=>`&${{ '&':'amp', '<':'lt', '>':'gt', '"':'quot', "'":'apos' }[c]};`);

/* ---------- minimale XML-lezer (genoeg voor de antwoorden van Smartschool) ---------- */
export function leesXml(tekst){
  const wortel = { naam:'#wortel', kind:[], tekst:'' }; const stapel = [wortel];
  const re = /<!\[CDATA\[([\s\S]*?)\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[^>]*>|<\/\s*([\w:.-]+)\s*>|<\s*([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while((m = re.exec(tekst))){
    const top = stapel[stapel.length - 1];
    if(m[1] != null) top.tekst += m[1];
    else if(m[2]){ const i = stapel.map(n=>n.naam).lastIndexOf(m[2].replace(/^[\w.-]+:/, '')); if(i > 0) stapel.length = i; }
    else if(m[3]){ const n = { naam:m[3].replace(/^[\w.-]+:/, ''), kind:[], tekst:'' }; top.kind.push(n); if(!m[5]) stapel.push(n); }
    else if(m[6] != null) top.tekst += ontsnap(m[6]);
  }
  return wortel;
}
function* alleKnopen(n){ yield n; for(const k of n.kind) yield* alleKnopen(k); }

/* ---------- SOAP ---------- */
export class SmartschoolFout extends Error { constructor(bericht, code){ super(bericht); this.code = code; } }
/* foutcodes van Smartschool die we zelf uitleggen; een andere code wordt als nummer getoond */
const CODES = { '8':'ongeldige sleutel (wachtwoord webservices) of webservices niet geactiveerd', '12':'gebruiker niet gevonden' };

export function maakSmartschool({ platform, sleutel, fetch: f = globalThis.fetch, url }){
  const adres = url || `https://${platform}/Webservices/V3`;
  async function roep(methode, params){
    const velden = Object.entries(Object.assign({ accesscode:sleutel }, params)).map(([k, v])=>`<${k}>${xmlEsc(v)}</${k}>`).join('');
    const body = `<?xml version="1.0" encoding="utf-8"?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" xmlns:tns="${xmlEsc(adres)}"><soap:Body><tns:${methode}>${velden}</tns:${methode}></soap:Body></soap:Envelope>`;
    let r;
    try{ r = await f(adres, { method:'POST', headers:{ 'content-type':'text/xml; charset=utf-8', soapaction:`${adres}#${methode}` }, body, signal:AbortSignal.timeout(120000) }); }
    catch(e){ throw new SmartschoolFout(`${methode}: Smartschool niet bereikbaar (${e.name === 'TimeoutError' ? 'time-out' : 'netwerkfout'})`, 'NETWERK'); }
    const t = await r.text();
    const fout = t.match(/<faultstring[^>]*>([\s\S]*?)<\/faultstring>/i);
    if(fout) throw new SmartschoolFout(`${methode}: Smartschool weigerde de vraag (${zonderMail(ontsnap(fout[1]).trim()).slice(0, 200)})`, 'SOAP');
    if(!r.ok) throw new SmartschoolFout(`${methode}: HTTP ${r.status}`, 'HTTP_' + r.status);
    const ret = t.match(/<(?:[\w.-]+:)?return[^>]*>([\s\S]*?)<\/(?:[\w.-]+:)?return>/i);
    let waarde = ret ? ontsnap(ret[1].replace(/^<!\[CDATA\[|\]\]>$/g, '')).trim() : t.trim();
    if(/^\d{1,3}$/.test(waarde) && waarde !== '0') throw new SmartschoolFout(`${methode}: foutcode ${waarde}${CODES[waarde] ? ' (' + CODES[waarde] + ')' : ''}`, waarde);
    return waarde;
  }
  /* getAllGroupsAndClasses: base64-XML met naam, omschrijving, code en type van elke groep en klas */
  async function groepen(){
    let x = await roep('getAllGroupsAndClasses', {});
    if(!/^\s*</.test(x)) x = Buffer.from(x.replace(/\s+/g, ''), 'base64').toString('utf8');
    const uit = [];
    for(const n of alleKnopen(leesXml(x))){
      const veld = naam => { const k = n.kind.find(c=>c.naam.toLowerCase() === naam); return k ? k.tekst.trim() : undefined; };
      const code = veld('code'), naam = veld('name') ?? veld('naam');
      if(code != null && naam != null) uit.push({ code, naam, type:veld('type') || '', omschrijving:veld('desc') || '' });
    }
    return uit;
  }
  /* getAllAccountsExtended: JSON met alle profielvelden van de leden van één groep (zonder subgroepen).
     We houden enkel over wat het platform nodig heeft; de rest wordt meteen vergeten en nooit getoond. */
  async function leden(code){
    const x = await roep('getAllAccountsExtended', { code, recursive:'0' });
    let d; try{ d = JSON.parse(x); }catch(e){ throw new SmartschoolFout(`getAllAccountsExtended: onverwacht antwoord voor groep ${code}`, 'ANTWOORD'); }
    const lijst = Array.isArray(d) ? d : Array.isArray(d && d.accounts) ? d.accounts : Object.values(d || {}).filter(v=>v && typeof v === 'object');
    return lijst.map(a=>{
      const klas = (Array.isArray(a.groups) ? a.groups : []).find(g=>g && (g.isKlas === true || g.isKlas === 1 || g.isKlas === '1') && g.isOfficial !== false);
      return { voornaam:String(a.voornaam || '').trim(), familienaam:String(a.naam || '').trim(), email:String(a.emailadres || '').trim().toLowerCase(),
        rol:String(a.basisrol ?? ''), status:String(a.status ?? ''), klas:klas ? String(klas.name || klas.code || '') : '' };
    });
  }
  return { groepen, leden };
}

export const isLeerling = a => (a.rol === '' || a.rol === '1' || /leerling/i.test(a.rol)) && !/inactief|uitgeschakeld|niet\s*actief|deleted/i.test(a.status);

/* Smartschool-groep zoeken bij een groep uit sync/smartschool.json: eerst op code, dan op naam */
export function zoekGroep(ssGroepen, gezocht){
  const k = sleutel(gezocht);
  return ssGroepen.find(g=>sleutel(g.code) === k) || ssGroepen.find(g=>sleutel(g.naam) === k) || null;
}

/* ---------- de synchronisatie ----------
   ss:  { groepen(), leden(code) } (zie maakSmartschool)
   db:  { leesGroepen() -> [{id, ...}], leesLeerlingen() -> Map(e-mail -> data), schrijf(ops) }
        ops: [{ soort:'set'|'update', col, id, data }]; 'set' voegt samen (merge), 'update' wijzigt enkel de gegeven velden
   Geeft { ops, regels, waarschuwingen } terug; schrijft enkel als schrijven = true. */
export async function synchroniseer({ ss, db, cfg, schooljaar, schrijven = false, forceer = false, log = ()=>{} }){
  const regels = [], waarschuwingen = [], ops = [];
  const waarsch = t => { waarschuwingen.push(t); log('LET OP: ' + t); };
  const ssGroepen = await ss.groepen();
  log(`Smartschool: ${ssGroepen.length} groepen en klassen gevonden.`);
  const platform = await db.leesGroepen();
  const bestaand = await db.leesLeerlingen();
  const leerlingenOps = new Map(); /* e-mail -> data */
  const maxWeg = cfg.maxAandeelWeg ?? 0.5;

  for(const g of cfg.groepen){
    const S = zoekGroep(ssGroepen, g.smartschool || g.naam);
    if(!S){ waarsch(`${g.naam}: geen groep "${g.smartschool || g.naam}" in Smartschool, overgeslagen.`); regels.push({ groep:g.naam, status:'niet gevonden in Smartschool' }); continue; }
    const alle = await ss.leden(S.code);
    const leerl = alle.filter(isLeerling);
    const mails = [], hier = new Map();
    for(const a of leerl){
      if(!a.familienaam && !a.voornaam){ continue; }
      const mail = a.email.endsWith('@' + cfg.domein) ? a.email : maakMail(a.familienaam, a.voornaam, cfg.domein);
      if(!mails.includes(mail)) mails.push(mail);
      if(!hier.has(mail)) hier.set(mail, { familienaam:a.familienaam, voornaam:a.voornaam, klas:a.klas, jaar:String(g.jaar), stroom:g.stroom });
    }
    /* zelfde regel als de import (PR 102): eerst op naam zoeken, zodat een hernoemde groep haar document-id houdt */
    const P = platform.find(p=>String(p.naam || '').trim().toLowerCase() === g.naam.trim().toLowerCase()) || platform.find(p=>p.id === groepId(g.naam));
    const oud = P && Array.isArray(P.leerlingen) ? P.leerlingen : [];
    const erbij = mails.filter(m=>!oud.includes(m));
    const eraf = cfg.vertrokkenUitGroep === false ? [] : oud.filter(m=>!mails.includes(m));
    const regel = { groep:g.naam, smartschool:S.naam, inSmartschool:mails.length, opPlatform:oud.length, erbij:erbij.length, eraf:eraf.length, status:'' };
    regels.push(regel);
    /* veiligheid: een lege of sterk gekrompen groep in Smartschool is eerder een fout (verkeerde groep, storing) dan echt */
    if(!forceer && oud.length && !mails.length){ regel.status = 'overgeslagen: leeg in Smartschool'; waarsch(`${g.naam}: Smartschool geeft 0 leerlingen, op het platform staan er ${oud.length}. Niets gewijzigd (start met "forceer" als dit klopt).`); continue; }
    if(!forceer && eraf.length > Math.max(3, oud.length * maxWeg)){ regel.status = `overgeslagen: ${eraf.length} van ${oud.length} zouden eruit gaan`; waarsch(`${g.naam}: ${eraf.length} van de ${oud.length} leerlingen zouden uit de groep gaan. Niets gewijzigd (start met "forceer" als dit klopt).`); continue; }
    for(const [m, d] of hier) if(!leerlingenOps.has(m)) leerlingenOps.set(m, d); /* enkel leerlingen van groepen die niet overgeslagen zijn */
    const nieuw = oud.filter(m=>!eraf.includes(m)).concat(erbij);
    if(!P){ ops.push({ soort:'set', col:'groepen', id:groepId(g.naam), data:{ naam:g.naam, jaar:String(g.jaar), stroom:g.stroom, soort:g.soort || '', leerkrachten:[], leerlingen:nieuw, aan:{} } }); regel.status = 'nieuwe groep'; }
    else if(erbij.length || eraf.length){ ops.push({ soort:'update', col:'groepen', id:P.id, data:{ leerlingen:nieuw } }); regel.status = 'bijgewerkt'; }
    else regel.status = 'ongewijzigd';
  }

  /* leerlingenlijst: nieuwe leerlingen toevoegen, bij bestaande enkel klas, jaar, stroom en schooljaar bijwerken */
  let nieuweLl = 0, gewijzigdLl = 0;
  for(const [mail, d] of leerlingenOps){
    const b = bestaand.get(mail);
    if(!b){ if(cfg.nieuweLeerlingenToevoegen === false) continue; ops.push({ soort:'set', col:'leerlingen', id:mail, data:Object.assign({}, d, { schooljaar }) }); nieuweLl++; continue; }
    const w = {}; if(d.klas && b.klas !== d.klas) w.klas = d.klas; if(b.jaar !== d.jaar) w.jaar = d.jaar; if(b.stroom !== d.stroom) w.stroom = d.stroom; if(b.schooljaar !== schooljaar) w.schooljaar = schooljaar;
    if(Object.keys(w).length){ ops.push({ soort:'update', col:'leerlingen', id:mail, data:w }); gewijzigdLl++; }
  }
  log(`Leerlingenlijst: ${nieuweLl} nieuw, ${gewijzigdLl} met andere klas, jaar, stroom of schooljaar.`);
  if(schrijven && ops.length) await db.schrijf(ops);
  return { ops, regels, waarschuwingen, nieuweLl, gewijzigdLl, ssGroepen };
}

/* samenvatting als Markdown-tabel (voor het overzicht van de run op GitHub), zonder namen */
export function samenvatting({ regels, waarschuwingen, nieuweLl, gewijzigdLl, ssGroepen }, { schrijven }){
  const r = [`## Groepen uit Smartschool ${schrijven ? '(bijgewerkt)' : '(proefdraai: niets geschreven)'}`, '',
    '| Groep | Smartschool | In Smartschool | Op het platform | Erbij | Eraf | Resultaat |', '| --- | --- | ---: | ---: | ---: | ---: | --- |'];
  for(const x of regels) r.push(`| ${x.groep} | ${x.smartschool || '–'} | ${x.inSmartschool ?? '–'} | ${x.opPlatform ?? '–'} | ${x.erbij ?? '–'} | ${x.eraf ?? '–'} | ${x.status} |`);
  r.push('', `Leerlingenlijst: ${nieuweLl} nieuwe leerlingen, ${gewijzigdLl} met een andere klas, jaar, stroom of schooljaar.`);
  if(waarschuwingen.length) r.push('', '### Let op', '', ...waarschuwingen.map(w=>'- ' + w));
  const ng = (ssGroepen || []).filter(g=>/ng/i.test(g.naam + g.code)).map(g=>g.code === g.naam ? g.naam : `${g.naam} (code ${g.code})`);
  if(ng.length) r.push('', '### Groepen in Smartschool met "ng" in de naam of code', '', ng.slice(0, 80).join(', '));
  return r.join('\n');
}
