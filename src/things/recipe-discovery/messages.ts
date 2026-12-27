import type {Pattern,Row} from '../localized-text-system/messages.ts'

function message<const K extends string,const P extends Row['params']>(key:K,params:P,en:Pattern,fr:Pattern){
  return {id:`recipe-discovery.${key}` as const,owner:'recipe-discovery',context:'Try parts · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

const part={name:'literal',number:'count'} as const
const operation=(tray:string,bay:string):Pattern=>{
  const line=(where:string)=>'{operation} · {tools} · '+where+' · {seconds} s · {price}'
  return {select:'destination',branches:{tray:line(tray),bay:line(bay)}}
}

export const recipeMessages=[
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
