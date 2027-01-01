/* Synchronisatie met Smartschool (sync/kern.mjs) met een nep-Smartschool (lokale SOAP-server) en een nep-database.
   Test: groepen lezen (base64-XML), leden lezen (JSON), leerlingen en leerkrachten scheiden, proefdraai schrijft niets,
   hernoemde groep (PR 102) niet dubbel, vertrokken leerling eruit, leerkrachten en openzetten blijven, nieuwe leerling in de lijst,
   veiligheid bij lege of sterk gekrompen groep, foutcode van Smartschool, en geen namen of e-mailadressen in het logboek. */
const http = require('http');
const path = require('path');
let ok = 0, fout = 0;
const check = (naam, v) => { if(v){ ok++; console.log('OK   ' + naam); } else { fout++; console.log('FOUT ' + naam); } };

const GROEPEN_XML = `<?xml version="1.0" encoding="UTF-8"?><groups>
  <group><name>1A NG 2a</name><desc>Niveaugroep 2a</desc><code>1ANg2a</code><type>G</type>
    <children><group><name>1ANg2b</name><desc>x</desc><code>WIS-1ANg2b</code><type>G</type></group></children></group>
  <group><name>1ANg1</name><desc>Niveaugroep 1</desc><code>1ANg1</code><type>G</type></group>
  <group><name>1ANg3</name><desc>Niveaugroep 3</desc><code>1ANg3</code><type>G</type></group>
  <group><name>1E</name><desc>Klas 1E</desc><code>1E</code><type>K</type></group>
</groups>`;
const ll = (voornaam, naam, emailadres, klas, extra = {}) => Object.assign({ voornaam, naam, emailadres, basisrol:'1', status:'actief', rijksregisternummer:'00.00.00-000.00',
  groups:[{ code:klas, name:klas, isKlas:true, isOfficial:true }, { code:'x', name:'iets', isKlas:false }] }, extra);
let LEDEN = {
  '1ANg2a': [ ll('Gaëlle', 'Van den Bossche', '', '1E'), ll('Ali', 'Peeters', 'peeters.ali@svsl.be', '1F'), ll('Mira', 'De Smet-Claes', 'desmet-claes.mira@svsl.be', '1E'),
              { voornaam:'Leo', naam:'Leraar', emailadres:'leraar.leo@svsl.be', basisrol:'leerkracht', status:'actief', groups:[] },
              ll('Oud', 'Inactief', 'inactief.oud@svsl.be', '1E', { status:'inactief' }) ],
  'WIS-1ANg2b': [ ll('Bo', 'Janssens', 'janssens.bo@svsl.be', '1G') ],
  '1ANg1': [],
  '1ANg3': [ ll('Zoë', 'Maes', 'maes.zoe@svsl.be', '1H') ],
};
let laatsteBody = '';
const srv = http.createServer((q, r)=>{ let b = ''; q.on('data', d=>b += d); q.on('end', ()=>{
  laatsteBody = b;
  const sleutel = (b.match(/<accesscode>([^<]*)<\/accesscode>/) || [])[1];
  const stuur = x => { r.writeHead(200, { 'content-type':'text/xml' }); r.end(`<?xml version="1.0"?><SOAP-ENV:Envelope xmlns:SOAP-ENV="http://schemas.xmlsoap.org/soap/envelope/"><SOAP-ENV:Body><ns1:resp xmlns:ns1="x"><return xsi:type="xsd:string">${x}</return></ns1:resp></SOAP-ENV:Body></SOAP-ENV:Envelope>`); };
  if(sleutel !== 'geheim-123') return stuur('8');
  if(b.includes('getAllGroupsAndClasses')) return stuur(Buffer.from(GROEPEN_XML).toString('base64'));
  if(b.includes('getAllAccountsExtended')){ const code = b.match(/<code>([^<]*)<\/code>/)[1]; const l = LEDEN[code];
    if(!l) return stuur('3');
    /* afwisselend als gewone JSON met entiteiten en als CDATA, zoals SOAP-servers doen */
    const j = JSON.stringify(l); return stuur(code === '1ANg3' ? `<![CDATA[${j}]]>` : j.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')); }
  stuur('0');
}); });

function nepDb(groepen, leerlingen){
  const G = new Map(groepen.map(g=>[g.id, JSON.parse(JSON.stringify(g))])), L = new Map(Object.entries(leerlingen));
  return { G, L, schrijfkeer:0,
    async leesGroepen(){ return [...G.values()].map(g=>JSON.parse(JSON.stringify(g))); },
    async leesLeerlingen(){ return new Map([...L].map(([k, v])=>[k, Object.assign({}, v)])); },
    async schrijf(ops){ this.schrijfkeer++; for(const o of ops){ const M = o.col === 'groepen' ? G : L; const oud = M.get(o.id);
      if(o.soort === 'update'){ if(!oud) throw new Error('bestaat niet: ' + o.id); Object.assign(oud, o.data); } else M.set(o.id, Object.assign(oud || (o.col === 'groepen' ? { id:o.id } : {}), o.data)); } } };
}

(async()=>{
  await new Promise(res=>srv.listen(0, res)); const url = `http://127.0.0.1:${srv.address().port}/Webservices/V3`;
  const K = await import(path.join(__dirname, '..', 'sync', 'kern.mjs'));
  const cfg = { platform:'x', domein:'svsl.be', vertrokkenUitGroep:true, nieuweLeerlingenToevoegen:true, maxAandeelWeg:0.5, groepen:[
    { naam:'1ANg1', smartschool:'1ANg1', jaar:'1', stroom:'A', soort:'niveaugroep' },
    { naam:'1ANg2a', smartschool:'1ANg2a', jaar:'1', stroom:'A', soort:'niveaugroep' },
    { naam:'1ANg2b', smartschool:'1ANg2b', jaar:'1', stroom:'A', soort:'niveaugroep' },
    { naam:'1ANg3', smartschool:'1ANg3', jaar:'1', stroom:'A', soort:'niveaugroep' },
    { naam:'1ANg2c', smartschool:'1ANg2c', jaar:'1', stroom:'A', soort:'niveaugroep' } ] };
  const ss = K.maakSmartschool({ platform:'x', sleutel:'geheim-123', url });

  const gr = await ss.groepen();
  check('groepen uit base64-XML gelezen, ook geneste', gr.length === 5 && gr.some(g=>g.code === 'WIS-1ANg2b'));
  check('groep zoeken op code, op naam zonder spaties, en op naam bij andere code', K.zoekGroep(gr, '1ANg2a').code === '1ANg2a' && K.zoekGroep(gr, '1A NG 2a').code === '1ANg2a' && K.zoekGroep(gr, '1ANg2b').code === 'WIS-1ANg2b');
  const leden = await ss.leden('1ANg2a');
  check('leden gelezen, officiële klas eruit gehaald', leden.length === 5 && leden[0].klas === '1E' && leden[0].familienaam === 'Van den Bossche');
  check('gevoelige velden worden niet bijgehouden', !('rijksregisternummer' in leden[0]) && !JSON.stringify(leden).includes('00.00.00'));
  check('leerkracht en inactieve leerling vallen weg', leden.filter(K.isLeerling).length === 3);
  check('geen recursieve subgroepen gevraagd', /<recursive>0<\/recursive>/.test(laatsteBody));

  /* platform: 1ANg2a werd in Beheer hernoemd (PR 102): document-id 'NG2a-oud', naam 1ANg2a */
  const start = () => nepDb([
    { id:'NG2a-oud', naam:'1ANg2a', jaar:'1', stroom:'A', soort:'niveaugroep', leerkrachten:['lk@svsl.be'], aan:{ m1:{ on:true, uit:[] } }, leerlingen:['peeters.ali@svsl.be', 'weg.vertrokken@svsl.be'] },
    { id:'1ANg1', naam:'1ANg1', jaar:'1', stroom:'A', soort:'niveaugroep', leerkrachten:[], aan:{}, leerlingen:['een.twee@svsl.be', 'drie.vier@svsl.be'] },
    { id:'1ANg3', naam:'1ANg3', jaar:'1', stroom:'A', soort:'niveaugroep', leerkrachten:[], aan:{}, leerlingen:['a.a@svsl.be', 'b.b@svsl.be', 'c.c@svsl.be', 'd.d@svsl.be', 'e.e@svsl.be', 'f.f@svsl.be', 'g.g@svsl.be', 'h.h@svsl.be'] },
  ], { 'peeters.ali@svsl.be':{ familienaam:'Peeters', voornaam:'Ali', klas:'1F', jaar:'1', stroom:'A', schooljaar:'2026-2027' },
       'maes.zoe@svsl.be':{ familienaam:'Maes', voornaam:'Zoë', klas:'1G', jaar:'1', stroom:'A', schooljaar:'2025-2026' } });

  const logs = []; const log = t=>logs.push(t);
  let db = start();
  const proef = await K.synchroniseer({ ss, db, cfg, schooljaar:'2026-2027', schrijven:false, log });
  check('proefdraai schrijft niets', db.schrijfkeer === 0 && db.G.get('NG2a-oud').leerlingen.length === 2);
  check('proefdraai berekent wel de wijzigingen', proef.ops.length > 0);

  db = start(); logs.length = 0;
  const uit = await K.synchroniseer({ ss, db, cfg, schooljaar:'2026-2027', schrijven:true, log });
  const g2a = db.G.get('NG2a-oud');
  check('hernoemde groep bijgewerkt onder haar oude id, geen dubbele groep', !db.G.has('1ANg2a') && g2a.naam === '1ANg2a');
  check('nieuwe leerlingen in de groep, vertrokken leerling eruit', JSON.stringify(g2a.leerlingen) === JSON.stringify(['peeters.ali@svsl.be', 'vandenbossche.gaelle@svsl.be', 'desmet-claes.mira@svsl.be']));
  check('leerkrachten en openzetten blijven', g2a.leerkrachten[0] === 'lk@svsl.be' && g2a.aan.m1.on === true);
  check('e-mail: uit Smartschool (met koppelteken) of gemaakt zonder accenten en spaties', db.L.has('desmet-claes.mira@svsl.be') && db.L.has('vandenbossche.gaelle@svsl.be'));
  const nl = db.L.get('vandenbossche.gaelle@svsl.be');
  check('nieuwe leerling met klas, jaar, stroom en schooljaar', nl.klas === '1E' && nl.jaar === '1' && nl.stroom === 'A' && nl.schooljaar === '2026-2027' && nl.voornaam === 'Gaëlle');
  check('leerkracht en inactieve leerling niet in de leerlingenlijst', !db.L.has('leraar.leo@svsl.be') && !db.L.has('inactief.oud@svsl.be'));
  check('nieuwe platformgroep aangemaakt met lege leerkrachten en openzetten', db.G.get('1ANg2b') && db.G.get('1ANg2b').leerlingen[0] === 'janssens.bo@svsl.be' && Array.isArray(db.G.get('1ANg2b').leerkrachten) && db.G.get('1ANg2b').soort === 'niveaugroep');
  check('lege groep in Smartschool: niets gewijzigd', db.G.get('1ANg1').leerlingen.length === 2 && /leeg/.test(uit.regels.find(r=>r.groep === '1ANg1').status));
  check('sterk gekrompen groep: niets gewijzigd', db.G.get('1ANg3').leerlingen.length === 8 && /overgeslagen/.test(uit.regels.find(r=>r.groep === '1ANg3').status));
  check('leerling van een overgeslagen groep niet aangeraakt', db.L.get('maes.zoe@svsl.be').klas === '1G' && db.L.get('maes.zoe@svsl.be').schooljaar === '2025-2026');
  check('groep die niet in Smartschool staat: gemeld', uit.waarschuwingen.some(w=>w.startsWith('1ANg2c')));
  const tekst = logs.join('\n') + '\n' + uit.waarschuwingen.join('\n') + '\n' + K.samenvatting(uit, { schrijven:true });
  check('geen e-mailadressen of namen in logboek en samenvatting', !/@|Gaëlle|Peeters|Bossche|Janssens|Maes/.test(tekst));
  check('samenvatting toont groepen met ng uit Smartschool', /1A NG 2a \(code 1ANg2a\)/.test(K.samenvatting(uit, { schrijven:true })));

  db = start();
  const f = await K.synchroniseer({ ss, db, cfg, schooljaar:'2026-2027', schrijven:true, forceer:true, log:()=>{} });
  check('forceer: lege en gekrompen groep toch bijgewerkt', db.G.get('1ANg1').leerlingen.length === 0 && JSON.stringify(db.G.get('1ANg3').leerlingen) === '["maes.zoe@svsl.be"]' && f.ops.length > 0);
  const zoe = db.L.get('maes.zoe@svsl.be');
  check('bestaande leerling: klas en schooljaar bijgewerkt, naam niet aangeraakt', zoe.klas === '1H' && zoe.schooljaar === '2026-2027' && zoe.voornaam === 'Zoë');

  const slecht = K.maakSmartschool({ platform:'x', sleutel:'fout', url });
  let e1 = null; try{ await slecht.groepen(); }catch(e){ e1 = e; }
  check('foutcode 8 van Smartschool wordt uitgelegd', e1 && e1.code === '8' && /ongeldige sleutel/.test(e1.message) && !/fout/.test(e1.message.replace('foutcode', '')));
  check('zonderMail haalt adressen uit een foutmelding', K.zonderMail('leerlingen/jan.peeters@svsl.be bestaat niet') === 'leerlingen/[e-mail] bestaat niet');

  srv.close();
  console.log(`${ok} OK, ${fout} FOUT`);
  process.exit(fout ? 1 : 0);
})().catch(e=>{ console.error(e); process.exit(1); });
