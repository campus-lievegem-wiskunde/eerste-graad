/* Groepen van het platform bijwerken met de leerlingen uit Smartschool. Draait elke nacht op GitHub Actions
   (.github/workflows/smartschool.yml); instellingen in sync/smartschool.json, rekenwerk in sync/kern.mjs.
   Nodig (GitHub-secrets): SMARTSCHOOL_SLEUTEL (wachtwoord webservices) en FIREBASE_SERVICEACCOUNT (JSON-sleutel van een
   serviceaccount van het Firebase-project). SCHRIJVEN=ja schrijft echt, anders is het een proefdraai. FORCEER=ja slaat de
   veiligheidscontrole op lege of sterk gekrompen groepen over.
   Het logboek is openbaar: er komen enkel groepsnamen en aantallen in, nooit namen of e-mailadressen. */
import fs from 'node:fs';
import { maakSmartschool, synchroniseer, samenvatting, zonderMail } from './kern.mjs';

const hier = new URL('.', import.meta.url);
const cfg = JSON.parse(fs.readFileSync(new URL('smartschool.json', hier), 'utf8'));
const schooljaar = (fs.readFileSync(new URL('../gedeeld/firebase-config.js', hier), 'utf8').match(/SCHOOLJAAR\s*=\s*'([^']+)'/) || [])[1];
const { SMARTSCHOOL_SLEUTEL, FIREBASE_SERVICEACCOUNT, SCHRIJVEN, FORCEER, GITHUB_STEP_SUMMARY } = process.env;
const schrijven = SCHRIJVEN === 'ja', forceer = FORCEER === 'ja';

function stop(t){ console.error('FOUT: ' + zonderMail(t)); if(GITHUB_STEP_SUMMARY) fs.appendFileSync(GITHUB_STEP_SUMMARY, `## Groepen uit Smartschool: mislukt\n\n${zonderMail(t)}\n`); process.exit(1); }
if(!SMARTSCHOOL_SLEUTEL) stop('Het geheim SMARTSCHOOL_SLEUTEL ontbreekt (GitHub: Settings, Secrets and variables, Actions).');
if(!FIREBASE_SERVICEACCOUNT) stop('Het geheim FIREBASE_SERVICEACCOUNT ontbreekt (GitHub: Settings, Secrets and variables, Actions).');
if(!schooljaar) stop('SCHOOLJAAR niet gevonden in gedeeld/firebase-config.js.');
let sa; try{ sa = JSON.parse(FIREBASE_SERVICEACCOUNT); }catch(e){ stop('FIREBASE_SERVICEACCOUNT is geen geldige JSON: plak de volledige inhoud van het gedownloade sleutelbestand.'); }

const { initializeApp, cert } = await import('firebase-admin/app');
const { getFirestore } = await import('firebase-admin/firestore');
let fdb; try{ fdb = getFirestore(initializeApp({ credential:cert(sa) })); }catch(e){ stop('FIREBASE_SERVICEACCOUNT is geen geldig sleutelbestand van een serviceaccount (' + (e.code || 'onbekende fout') + ').'); }

const db = {
  async leesGroepen(){ return (await fdb.collection('groepen').get()).docs.map(d=>Object.assign({ id:d.id }, d.data())); },
  async leesLeerlingen(){ return new Map((await fdb.collection('leerlingen').get()).docs.map(d=>[d.id, d.data()])); },
  async schrijf(ops){
    for(let i = 0; i < ops.length; i += 400){
      const b = fdb.batch();
      for(const o of ops.slice(i, i + 400)){ const ref = fdb.collection(o.col).doc(o.id); o.soort === 'update' ? b.update(ref, o.data) : b.set(ref, o.data, { merge:true }); }
      await b.commit(); console.log(`Geschreven: ${Math.min(i + 400, ops.length)}/${ops.length}`);
    }
  },
};

try{
  console.log(schrijven ? 'Modus: bijwerken' : 'Modus: proefdraai (er wordt niets geschreven)');
  const ss = maakSmartschool({ platform:cfg.platform, sleutel:SMARTSCHOOL_SLEUTEL, url:process.env.SMARTSCHOOL_URL /* enkel voor een lokale test */ });
  const uit = await synchroniseer({ ss, db, cfg, schooljaar, schrijven, forceer, log:t=>console.log(zonderMail(t)) });
  for(const r of uit.regels) console.log(`${r.groep}: ${r.status}${r.inSmartschool != null ? ` (Smartschool ${r.inSmartschool}, platform ${r.opPlatform}, +${r.erbij} −${r.eraf})` : ''}`);
  console.log(`${uit.ops.length} wijzigingen${schrijven ? ' geschreven' : ' (niet geschreven: proefdraai)'}.`);
  if(GITHUB_STEP_SUMMARY) fs.appendFileSync(GITHUB_STEP_SUMMARY, zonderMail(samenvatting(uit, { schrijven })) + '\n');
  /* een groep die niet gevonden of overgeslagen werd, moet opvallen: de run eindigt dan rood (GitHub mailt daarover) */
  if(uit.waarschuwingen.length) process.exit(2);
}catch(e){ stop(e && e.message ? e.message : String(e)); }
