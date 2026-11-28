/* ---------- 1B MODULE 6: de kamers van de escape room ----------
   Kamer-id's en onderdeel-id's nooit hernoemen (opslag en vraag-id's). */
const SECS = [
  { id:'kassa', nav:'De kassa', title:'Kamer 1 · De kassa', ic:'geld', soort:'kamer', kamer:'kassa', tip:'Elke juiste opdracht geeft je een <b>cijfer</b> met een symbool. Zet de cijfers in de volgorde van de symbolen op het slot. Na twee foute pogingen krijg je een hint.' },
  { id:'snoep', nav:'De snoepkraam', title:'Kamer 2 · De snoepkraam', ic:'reken', soort:'kamer', kamer:'snoep', tip:'Je mag <b>geen</b> rekenmachine gebruiken. Schrijf tussenstappen op een kladblad.' },
  { id:'achtbaan', nav:'De achtbaan', title:'Kamer 3 · De achtbaan', ic:'lengte', soort:'kamer', kamer:'achtbaan', tip:'Denk aan de trap: elke trede naar beneden x 10. De meetlat kan je verslepen.' },
  { id:'glijbaan', nav:'De waterglijbaan', title:'Kamer 4 · De waterglijbaan', ic:'inhoud', soort:'kamer', kamer:'glijbaan', tip:'1 l = 10 dl = 100 cl = 1 000 ml.' },
  { id:'scorebord', nav:'Het scorebord', title:'Kamer 5 · Het scorebord', ic:'gem', soort:'kamer', kamer:'scorebord', tip:'Lees de titel en de assen van de grafiek goed.' },
  { id:'uitgang', nav:'De uitgang', title:'De uitgang', ic:'ster', soort:'einde', sepBefore:true, telt:false }
];
const TOETS = null, QUIZ = [];
