import type {Pattern,Row} from '../localized-text-system/messages.ts'

function message<const K extends string,const P extends Row['params']>(key:K,params:P,en:Pattern,fr:Pattern){
  return {id:`recipe-discovery.${key}` as const,owner:'recipe-discovery',context:'Recipe discovery · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

const part={name:'literal',number:'count'} as const
const operation=(tray:string,bay:string):Pattern=>{
  const line=(where:string)=>'{operation} · {tools} · '+where+' · {seconds} s · {price}'
  return {select:'destination',branches:{tray:line(tray),bay:line(bay)}}
}

export const roverDirections=[
  message('lesson.rover-carrier',{},'Start with the sensor carrier.','Voici le support du capteur.'),
  message('lesson.rover-scanner',{},'Seat the distance scanner.','Emboîtez le télémètre.'),
  message('lesson.rover-plug',{},'Match the motor plug to the keyed header.','Alignez la fiche du moteur sur le repère.'),
  message('lesson.rover-pivot',{},'Test the scanner pivot.','Vérifiez le pivotement du capteur.')
] as const
export const lampDirections=[
  message('lesson.lamp-board',{},'The LED strip sits on the board.','La bande DEL repose sur la carte.'),
  message('lesson.lamp-lens',{},'Fit the red ribs over the strip.','Placez la lentille rouge sur la bande.'),
  message('lesson.lamp-contacts',{},'Join the strip contacts to the pack lead.','Reliez les contacts au bloc-piles.'),
  message('lesson.lamp-switch',{},'Test the side switch.','Essayez le bouton latéral.')
] as const

export const recipeMessages=[
  ...lampDirections,
  ...roverDirections,
  message('journal.empty',{},'No designs learned yet.','Aucun modèle appris.'),
  message('lesson.stopped',{},'The demonstration stopped.','Démonstration interrompue.'),
  message('menu.journal',{},'Design journal','Carnet de modèles'),
  message('menu.samples',{},'Take apart','Démonter'),
  message('study.confirm',{},'Take apart this lamp','Démonter ce feu'),
  message('study.empty',{},'No accessible intact lamp. Keep both hands free.','Aucun feu intact accessible. Libérez les deux mains.'),
  message('study.loading',{},'Loading','Chargement'),
  message('study.loading-tools',{},'Loading tools…','Chargement des outils…'),
  message('study.retry',{},'Retry','Réessayer'),
  message('study.sight',{},'Bring the intact lamp into view.','Gardez le feu intact en vue.'),
  message('talk.ask',{},'What are you making?','Tu fabriques quoi ?'),
  message('talk.busy',{},'I can’t stop now.','Je ne peux pas m’arrêter maintenant.'),
  message('talk.lamp',{},'I’m wiring a bike tail light. The LED strip goes behind the red lens.','Je câble un feu arrière de vélo. La bande DEL se place derrière la lentille rouge.'),
  message('talk.leave',{},'Maybe later','Une autre fois'),
  message('talk.no',{},'Not today.','Pas aujourd’hui.'),
  message('talk.other-lamp',{},'And the bike light?','Et le feu arrière ?'),
  message('talk.other-rover',{},'And the rover?','Et le robot ?'),
  message('talk.rover',{},'I’m fitting the scanner to our inspection rover. It needs to pivot freely.','Je monte le capteur sur notre robot d’inspection. Il doit pivoter librement.'),
  message('talk.show',{},'Could you show me?','Tu peux me montrer ?'),
  message('talk.sight',{},'Look at the sample and ask again.','Regardez la pièce et redemandez.'),
  message('lesson.learned',{name:'literal'},'Learned · {name}','Modèle appris · {name}'),
  message('talk.greeting',{},'Hi, good to see you.','Salut, ça fait plaisir de te voir.'),
  message('talk.goodbye',{},'See you later','À plus tard'),
  message('study.lamp',{number:'count'},'Bike tail light {number}','Feu arrière {number}'),
  message('study.unavailable',{},'The lamp or bench is no longer available.','Le feu ou le poste n’est plus disponible.'),
  message('study.terms',{specimen:'literal',seconds:'fixed2',grams:'count'},
    '{specimen} · Insulated probe · Power isolated · {seconds} s\nThe lamp will be destroyed. All {grams} g become waste. No parts returned.',
    '{specimen} · Sonde isolée · Hors tension · {seconds} s\nLe feu sera détruit. {grams} g de déchets. Aucune pièce récupérée.'),
  message('menu.back',{},'Back to designs','Retour aux modèles'),
  message('menu.limit',{},'32 parts maximum','32 pièces maximum'),
  message('menu.reset',{},'Unavailable part · Clear selection','Pièce indisponible · Effacer'),
  message('menu.stale',{},'Terms changed. Review the parts.','Conditions modifiées. Vérifiez les pièces.'),
  message('menu.title',{},'Try parts','Essayer des pièces'),
  message('menu.try',{},'Try','Essayer'),
  message('part.bench',{},'Bench','Établi'),
  message('part.carried',{},'Carried','Sur soi'),
  message('part.nearby',{},'Nearby','À proximité'),
  message('part.stolen',{},'Stolen','Volé'),
  message('reason.busy',{},'Station in use','Poste occupé'),
  message('reason.choose',{},'Choose the pieces to risk.','Choisissez les pièces à risquer.'),
  message('reason.combination',{},'This combination won’t work here.','Cette combinaison ne fonctionne pas ici.'),
  message('reason.deposit',{},'Deposit required','Dépôt requis'),
  message('reason.empty',{},'No accessible parts','Aucune pièce accessible'),
  message('part.name',part,'{name} {number}','{name} {number}'),
  message('part.selected',{...part,position:'count'},'{position} · {name} {number}','{position} · {name} {number}'),
  message('part.mass',{grams:'count'},'{grams} g','{grams} g'),
  message('quote.operation',{operation:'literal',tools:'literal',destination:['tray','bay'],seconds:'decimal',price:'cents'},
    operation('output tray','bay'),operation('bac de sortie','aire de montage')),
  message('quote.skill',{skill:'count',quality:'count',waste:'count'},
    'Skill {skill} · Quality {quality}/100 · {waste} g waste','Niveau {skill} · Qualité {quality}/100 · {waste} g de déchets'),
  message('quote.risk',{failure:'count',...part,grams:'count'},
    '{failure}% failure · Lose {name} {number} ({grams} g)','{failure} % d’échec · Perte de {name} {number} ({grams} g)'),
  message('quote.stolen',{},'Stolen parts · The owner keeps their claim','Pièces volées · Droits du propriétaire maintenus')
] as const
