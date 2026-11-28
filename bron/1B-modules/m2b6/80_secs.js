/* ---------- 2B MODULE 6: de kamers van de escape room ----------
   Kamer-id's en onderdeel-id's nooit hernoemen (opslag en vraag-id's). */
const SECS = [
  { id:'kleed', nav:'De kleedkamer', title:'Kamer 1 · De kleedkamer', ic:'gem', soort:'kamer', kamer:'kleed', tip:'Elke juiste opdracht geeft je een <b>cijfer</b> met een symbool. Zet de cijfers in de volgorde van de symbolen op het slot. Na twee foute pogingen krijg je een hint.' },
  { id:'opslag', nav:'De opslagruimte', title:'Kamer 2 · De opslagruimte', ic:'massa', soort:'kamer', kamer:'opslag', tip:'Gebruik de trap: lengte en massa x 10 per trede, vlaktematen x 100 per trede.' },
  { id:'food', nav:'De foodtruck', title:'Kamer 3 · De foodtruck', ic:'geld', soort:'kamer', kamer:'food', rm:true, tip:'Een verhoudingstabel helpt: boven en onder doe je telkens hetzelfde.' },
  { id:'licht', nav:'De lichtregie', title:'Kamer 4 · De lichtregie', ic:'assen', soort:'kamer', kamer:'licht', tip:'Eerst x (groen, horizontaal), dan y (rood, verticaal).' },
  { id:'podium', nav:'Het podium', title:'Kamer 5 · Het podium', ic:'opp', soort:'kamer', kamer:'podium', tip:'Omtrek rechthoek = 2 x (lengte + breedte). Oppervlakte rechthoek = lengte x breedte.' },
  { id:'uitgang', nav:'Het optreden', title:'Het optreden', ic:'ster', soort:'einde', sepBefore:true, telt:false }
];
const TOETS = null, QUIZ = [];
