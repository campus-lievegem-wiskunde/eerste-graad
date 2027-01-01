# Testen

Alles hier draait lokaal met een **nep-Firebase**: aanmelden en de database worden nagebootst in de browser (localStorage `__fakedb`), zodat er niets in de echte Firebase komt.

Benodigd: Node, Python 3, Playwright met Chromium, en (voor de Excel-import) het npm-pakket `xlsx`.

```bash
test/alles.sh                 # alles hieronder in één keer (zo draait het ook op GitHub Actions bij elke pull request)
test/serve.sh                 # lokale server op http://localhost:8765 (repository als hoofdmap)
node test/rooktest.js         # import, groepen, openzetten, leerling, voortgang: alles OK?
node test/catalogus.js        # gedeeld/sites.js opnieuw maken (na een nieuwe of gewijzigde module)
node test/fouten.js           # Fout melden (leerkracht) en Fouten (beheer)
node test/toeschouwer.js      # toeschouwer (directeur): echte gegevens lezen, wijzigingen enkel lokaal
node test/alsleerling.js      # Bekijk als leerling in een module
node test/groepsoverzicht.js  # Beheer: namen per groep, leerlingen zonder groep, kolom Groep bij opzoeken
node test/groepwijzigen.js    # Beheer: niveaugroep wijzigen (naam, jaar/stroom, soort), dubbele naam geweigerd, koppelingen blijven, import vindt hernoemde groep terug
node test/wiskundigeproblemen.js  # 2A Wiskundige problemen: oefenen, niveau, proeftoets, Bord en niveau in het dashboard
node test/wiskundigeproblemen2b.js  # 2B Wiskundige problemen: thema's van de B-stroom, formuleblad, basisrekentoestel (zwevend, versleepbaar), proeftoets, B-doelen in het dashboard
node test/wiskundigeproblemen1b.js  # 1B Wiskundige problemen oplossen (zelfde inhoud als 2B): tegel en titel, voortgang onder 1b-wp, aanvinken bij Openzetten voor groep 1B
node test/modules1b.js        # 1B Modules: tegel Modules op 1B, verborgen onderdeel, kaart, Verdieping (Romeinse cijfers), volgorde en getallenas aantikken, keuzelijst, proeftoets met deel Verdieping, Bord
node test/escaperoom2b.js     # 2B Module 6 escape room: kamers na elkaar, hint, cijfers en symbolen, slot, voortgang onder 2b-m6, leerkracht ziet alle kamers
node test/driehoek2b.js       # 2B Module 7 driehoek: basis en hoogte aantikken, driehoek tekenen op het rooster, proeftoets, voortgang onder 2b-m7
node test/tafeltrainer.js      # Tafeltrainer: tegels op de startpagina en op 1A, 1B, 2A, 2B, altijd open (ook zonder groep), maal en deel door elkaar, brons/zilver/goud, superheld, rooster, sprint, tafel van de dag, dashboard
node test/modules2b.js        # 2B Modules 1-5: openzetten, kaart controleren, nieuwe opgave, Ik begrijp het niet, puzzels tellen niet mee, rekenmachine, proeftoets met feedback en Oefen dit, punten in het assenstelsel, vierhoek tekenen, geodriehoek, Bord
node test/koppelteken.js      # e-mailadres met koppelteken: melding met het echte adres, nieuwe leerling met eigen adres
node test/allesopen.js        # Beheer: site openzetten voor alle groepen van een jaar
node test/opdrachten.js       # toetsen en taken: openzetten, module dicht, invullen, indienen, sleutelcode, verbeteren, vrijgeven, afdrukken, huistaak opnieuw (voorbeelden in test/opdracht/)
node test/resultaten.js       # resultaten nooit kwijt: mislukt ophalen bij het openen, tweede tabblad (nep-getDoc mislukt met window.__getDocFout = n)
node test/classroom.js        # Google Classroom: klas koppelen, opdracht vanzelf in Classroom, conceptpunten, vrijgeven = definitief en teruggegeven, verbinden (nep-Classroom in fake/classroom.js)
node test/uitgroep.js          # tabblad Leerlingen van een groep: Uit groep en Verplaatsen naar (database én lijst meteen bijgewerkt)
node test/smartschool.js        # groepen uit Smartschool (sync/): nep-Smartschool en nep-database, proefdraai, hernoemde groep, vertrokken en nieuwe leerlingen, veiligheid, geen namen in het logboek
node test/versleep.js          # versleepbare vensters: rekenmachine, woordenboek, spiekbriefje, uitleg bij een stap, 2B-rekenmachine en TI-30XB
node test/rekentoestel.js      # TI-30XB: pijltjes overal in hun kwart klikbaar, mode → SCI met kader-cursor, volledig scherm (pagina en zwevend venster, Esc of Sluiten)
node test/sleutel.js           # oplossingssleutel voor leerkrachten (dashboard/sleutel.html): 1A heuristieken, knop Sleutel in het dashboard, link in de module, niet voor leerling of toeschouwer
node test/veeltermen2a.js      # 2A Module 6: elke vraag met een veelterm-, term- of tekenvak aanvaardt zijn eigen oplossing (8 willekeurige reeksen), geen JavaScript-fouten
node test/module6_1a.js        # 1A Module 6: elke tekenopdracht aanvaardt haar eigen oplossing en geen leeg blad, meerkeuze, schetsen, klikfiguren (4 reeksen; RONDES=12 voor meer), geen JavaScript-fouten
```

| Bestand | Rol |
| --- | --- |
| `fake/app.js`, `fake/auth.js`, `fake/fs.js` | Nep-versies van firebase-app, -auth en -firestore (zelfde functies als de echte SDK die het platform gebruikt) |
| `helpers.js` | Browsercontext met de nep-Firebase, nieuwe pagina met startdatabase, aanmelden als een gekozen gebruiker |
| `voorbeeld.xlsx` | Fictieve leerlingenlijst (72 leerlingen, 20 groepen, 8 leerkrachten) |

Aanmelden in een test: `window.__nextUser = { uid, email, displayName }` en dan op `#loginBtn` klikken (`helpers.aanmelden`).

Op GitHub draait `.github/workflows/tests.yml` bij elke pull request en elke wijziging op main `test/alles.sh`; die faalt ook als `gedeeld/sites.js` niet bijgewerkt is. Een nieuwe test `test/<naam>.js` die eindigt met `process.exit(ok ? 0 : 1)` komt er vanzelf bij. Wie wat moet goedkeuren staat in `.github/goedkeuring.js` (controle "goedkeuring").
