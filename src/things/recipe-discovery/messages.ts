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

export const subjectLabels={
  wood:message('subject.wood',{},'wood','bois'),
  printing:message('subject.printing',{},'printing','impression 3D'),
  metal:message('subject.metal',{},'metal','métal'),
  electronics:message('subject.electronics',{},'electronics','électronique'),
  digital:message('subject.digital',{},'digital','fabrication numérique'),
  textiles:message('subject.textiles',{},'textiles','textile'),
  cooking:message('subject.cooking',{},'cooking','cuisine'),
  aerial:message('subject.aerial',{},'aerial','robotique aérienne'),
  robotics:message('subject.robotics',{},'robotics','robotique'),
  autonomy:message('subject.autonomy',{},'autonomy','autonomie')
} as const
export const kitchen={
  Mix:[
    message('cook.mix-setup',{},'Set out a bowl.','Préparez le matériel · bol'),
    message('cook.mix-method',{},'Fold from the bottom until the ingredients are evenly distributed.','Mélangez en soulevant les ingrédients du fond.')
  ],
  Boil:[
    message('cook.boil-setup',{},'Set out a pot.','Préparez le matériel · casserole'),
    message('cook.boil-method',{},'Stir along the bottom as the liquid thickens.','Remuez le fond quand le liquide épaissit.')
  ],
  Fry:[
    message('cook.fry-setup',{},'Set out a pan.','Préparez le matériel · poêle'),
    message('cook.fry-method',{},'Leave space between portions so the edges can brown.','Espacez les portions pour faire dorer les bords.')
  ],
  Toast:[
    message('cook.toast-setup',{},'Set out a tray.','Préparez le matériel · plaque'),
    message('cook.toast-method',{},'Turn the pieces to crisp the second side.','Retournez les morceaux pour griller les deux côtés.')
  ],
  Bake:[
    message('cook.bake-setup',{},'Set out an oven tray.','Préparez le matériel · plaque'),
    message('cook.bake-method',{},'Space the portions evenly so the centre sets with the edges.','Espacez les portions pour obtenir une cuisson uniforme.')
  ],
  Blend:[
    message('cook.blend-setup',{},'Set out a blender jar.','Préparez le matériel · bol du mélangeur'),
    message('cook.blend-method',{},'Blend in short pulses until the mixture holds together.','Mélangez par impulsions pour lier la préparation.')
  ],
  Steam:[
    message('cook.steam-setup',{},'Set out a steamer basket.','Préparez le matériel · panier vapeur'),
    message('cook.steam-method',{},'Leave gaps for the steam to reach each fold of the wrapper.','Laissez passer la vapeur entre les plis.')
  ]
} as const
export const techniques={
  wood:message('technique.wood',{},'Mark across the grain first. Work back to the line and smooth the edge.','Tracez le repère en travers du fil et lissez le bord.'),
  printing:message('technique.printing',{},'Lay the broad face flat. Check that the first layer holds at both corners.','Posez la face large à plat et vérifiez les coins de la première couche.'),
  textiles:message('technique.textiles',{},'Match the edges and secure the last loop before pulling on the seam.','Alignez les bords et arrêtez la dernière boucle avant de tirer sur la couture.'),
  electronics:message('technique.electronics',{},'Match the terminals with power disconnected. Check the connection before testing.','Hors tension, alignez les bornes et vérifiez le raccord.'),
  metal:message('technique.metal',{},'Align the two witness marks. Check the fit against the straight edge.','Alignez les deux repères et vérifiez l’ajustement à la règle.'),
  digital:message('technique.digital',{},'Set the origin at the stock corner. Check the outline against the usable area.','Placez l’origine au coin et vérifiez le contour dans la zone utile.'),
  aerial:message('technique.aerial',{},'Centre the flight plate between the arms. Align both mounting holes.','Centrez la plaque entre les bras et alignez les trous.'),
  autonomy:message('technique.autonomy',{},'Seat the sensor bar between the drive mounts. Keep the lenses clear.','Placez les capteurs entre les supports du moteur et dégagez les lentilles.'),
  general:message('technique.general',{},'Match the order of the parts to the procedure. Check the finished result.','Suivez l’ordre des pièces et vérifiez le résultat final.')
} as const

function location(west:string):Pattern{
  const line=(direction:string)=>'{place} · {from}–{to} · {x} m '+direction+' · {z} m {vertical}'
  return {select:'east',branches:{yes:line('E'),no:line(west)}}
}
export const recipeMessages=[
  message('manual.read',{},'Read manual','Lire le manuel'),
  message('manual.return',{},'Return book','Rendre le livre'),
  message('manual.select',{},'Reference manual · Select a spread','Manuel de référence · Choisissez une page'),
  message('manual.borrow',{},'Read reference manual','Lire le manuel'),
  message('class.join',{},'Join','Participer'),
  message('class.info',{},'One seat · Starts now · Watch the full demonstration.',
    'Une place · Début immédiat · Suivez toute la démonstration.'),
  message('class.seat',{},'Workshop · One free seat','Atelier · Une place libre'),
  message('class.browse',{},'Workshop classes','Ateliers'),
  message('lesson.unavailable',{},'No demonstration available now.','Aucune démonstration disponible.'),
  message('talk.project',{name:'literal'},'I’m working on a {name}.','Je travaille sur un modèle · {name}.'),
  message('talk.other',{name:'literal'},'{name}?','{name}?'),
  message('phone.back',{},'Back','Retour'),
  message('phone.placeholder',{},'Task, subject or material','Projet, sujet ou matériau'),
  message('phone.previous',{},'Previous','Précédent'),
  message('phone.more',{},'More','Suite'),
  message('phone.query',{query:'literal'},'{query}','{query}'),
  message('phone.empty',{},'No projects found.','Aucun projet.'),
  message('phone.search',{},'Search','Rechercher'),
  message('phone.tutors',{},'Meet the tutors','Rencontrer les tuteurs'),
  message('phone.home',{},'Free workshop plans','Plans d’atelier gratuits'),
  message('phone.open',{},'Projects','Projets'),
  message('phone.site',{},'projects.walk','projects.walk'),
  message('meeting.bench',{},'Public bench','Banc public'),
  message('meeting.location',{place:'literal',from:'literal',to:'literal',x:'count',z:'count',east:['yes','no'],vertical:'literal'},
    location('W'),location('O')),
  message('meeting.pending',{},'Checking schedules…','Vérification des horaires…'),
  message('meeting.unavailable',{topic:'literal'},'{topic} · Unavailable','{topic} · Indisponible'),
  message('meeting.tutor',{topic:'literal',name:'literal'},'{topic} · {name}','{topic} · {name}'),
  message('meeting.thanks',{},'Thanks for volunteering!','Merci pour ton aide!'),
  message('meeting.kit',{},'I brought my workshop kit.','J’ai apporté ma trousse.'),
  ...Object.values(subjectLabels),
  ...Object.values(kitchen).flat(),
  ...Object.values(techniques),
  message('project.title',{name:'literal'},'{name}','{name}'),
  message('project.heading',{verb:'literal',tools:'literal'},'{verb} · {tools}','{verb} · {tools}'),
  message('project.parts',{parts:'literal',name:'literal'},'{parts} → {name}','{parts} → {name}'),
  message('project.tools',{tools:'literal'},'Set up the station · {tools}','Préparez le poste · {tools}'),
  message('project.order',{parts:'literal'},'Lay out in order · {parts}','Dans cet ordre · {parts}'),
  message('project.test',{use:'literal',target:'literal',effect:'literal'},'Test · {use} → {target} → {effect}','Essai · {use} → {target} → {effect}'),
  message('project.try',{name:'literal'},'Test · {name}','Essai · {name}'),
  message('cook.add',{parts:'literal'},'Add in order · {parts}','Ajoutez dans cet ordre · {parts}'),
  message('cook.servings',{name:'literal',count:'count'},
    {select:'count',branches:{one:'{name} · {count} serving',other:'{name} · {count} servings'}},
    {select:'count',branches:{one:'{name} · {count} portion',many:'{name} · {count} portions',other:'{name} · {count} portions'}}),
  ...lampDirections,
  ...roverDirections,
  message('journal.empty',{},'No designs learned yet.','Aucun modèle appris.'),
  message('lesson.stopped',{},'The demonstration stopped.','Démonstration interrompue.'),
  message('menu.journal',{},'Design journal','Carnet de modèles'),
  message('menu.samples',{},'Take apart','Démonter'),
  message('study.confirm',{},'Take apart this sample','Démonter cet objet'),
  message('study.empty',{},'No accessible intact sample. Keep both hands free.','Aucun objet intact accessible. Libérez les deux mains.'),
  message('study.loading',{},'Loading','Chargement'),
  message('study.loading-tools',{},'Loading tools…','Chargement des outils…'),
  message('study.retry',{},'Retry','Réessayer'),
  message('study.sight',{},'Bring the intact sample into view.','Gardez l’objet intact en vue.'),
  message('talk.ask',{},'What are you making?','Tu fabriques quoi?'),
  message('talk.busy',{},'I can’t stop now.','Je ne peux pas m’arrêter maintenant.'),
  message('talk.lamp',{},'I’m wiring a bike tail light. The LED strip goes behind the red lens.','Je câble un feu arrière de vélo. La bande DEL se place derrière la lentille rouge.'),
  message('talk.leave',{},'Maybe later','Une autre fois'),
  message('talk.no',{},'Not today.','Pas aujourd’hui.'),
  message('talk.other-lamp',{},'And the bike light?','Et le feu arrière?'),
  message('talk.other-rover',{},'And the rover?','Et le robot?'),
  message('talk.rover',{},'I’m fitting the scanner to our inspection rover. It needs to pivot freely.','Je monte le capteur sur notre robot d’inspection. Il doit pivoter librement.'),
  message('talk.show',{},'Could you show me?','Tu peux me montrer?'),
  message('talk.sight',{},'Look at the sample and ask again.','Regardez la pièce et redemandez.'),
  message('lesson.learned',{name:'literal'},'Learned · {name}','Modèle appris · {name}'),
  message('talk.greeting',{},'Hi, good to see you.','Salut, ça fait plaisir de te voir.'),
  message('talk.goodbye',{},'See you later','À plus tard'),
  message('study.sample',{name:'literal',number:'count'},'{name} {number}','{name} {number}'),
  message('study.unavailable',{},'The sample or bench is no longer available.','L’objet ou le poste n’est plus disponible.'),
  message('study.terms',{specimen:'literal',seconds:'fixed2',grams:'count'},
    '{specimen} · Insulated probe · Power isolated · {seconds} s\nThe sample will be destroyed. All {grams} g become waste. No parts returned.',
    '{specimen} · Sonde isolée · Hors tension · {seconds} s\nL’objet sera détruit. {grams} g de déchets. Aucune pièce récupérée.'),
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
    '{failure}% failure · Lose {name} {number} ({grams} g)','{failure} % d’échec · Perte : {name} {number} ({grams} g)'),
  message('quote.stolen',{},'Stolen parts · The owner keeps their claim','Pièces volées · Droits du propriétaire maintenus')
] as const
