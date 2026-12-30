import type {Row} from '../localized-text-system/messages.ts'

function control<const K extends string>(key:K,en:string,fr:string){
  return {id:`touch-hud-layout.${key}` as const,owner:'touch-hud-layout',context:'Touch controls · '+key,
    channel:'interface',params:{},'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
export const touchMessages=[
  control('aim.name','Hold to aim','Maintenir pour viser'),
  control('sprint.name','Sprint','Sprinter'),
  control('grab.name','Grab','S’agripper'),
  control('dive.name','Dive','Plonger'),
  control('rise.name','Swim up','Remonter'),
  control('review.name','Current actions','Actions en cours'),
  control('review.note','Choosing an action only moves to its button. Press that button to use it.',
    'Choisir une action mène seulement à son bouton. Appuyez sur ce bouton pour l’utiliser.'),
  control('control.unavailable','Not available right now','Pas disponible pour le moment'),
  control('verb.take','Take','Prendre'),
  control('verb.sit','Sit','S’asseoir'),
  control('verb.stand','Stand','Se lever'),
  control('verb.talk','Talk','Parler'),
  control('verb.read','Read','Lire'),
  control('verb.eat','Eat','Manger'),
  control('verb.drink','Sip','Boire'),
  control('verb.order','Order','Commander'),
  control('verb.enter','Enter','Monter'),
  control('verb.open','Open','Ouvrir'),
  control('verb.exit','Exit','Sortir'),
  control('verb.brake','Brake','Freiner'),
  control('recovery.name','Compact controls','Commandes compactes'),
  control('recovery.note','There is not enough room for the controls. Rotate the device or enlarge the window.',
    'Il n’y a pas assez de place pour les commandes. Tournez l’appareil ou agrandissez la fenêtre.'),
  control('recovery.ready','The controls fit again.','Les commandes ont de nouveau assez de place.')
] as const
