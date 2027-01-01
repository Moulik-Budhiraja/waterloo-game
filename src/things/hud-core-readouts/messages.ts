import type {Pattern,Row} from '../localized-text-system/messages.ts'

function reading<const K extends string,const P extends Row['params']>(key:K,params:P,en:Pattern,fr:Pattern){
  return {id:`hud-core-readouts.${key}` as const,owner:'hud-core-readouts',context:'Player readout · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

export const bodyMessages=[
  reading('extension.score',{team:'literal'},'{team}','{team}'),
  reading('extension.points',{points:'count'},
    {select:'points',branches:{one:'{points} pt',other:'{points} pts'}},{select:'points',branches:{one:'{points} pt',many:'{points} pts',other:'{points} pts'}}),
  reading('extension.warning',{},'Warning','Alerte'),
  reading('hand.title',{},'In hand','En main'),
  reading('hand.fists',{},'Fists','Poings'),
  reading('hand.satchel',{},'Satchel','Sacoche'),
  reading('hand.books',{},'Books','Livres'),
  reading('hand.reading',{},'Reading material','Lecture'),
  reading('hand.picnic',{},'Picnic bag','Sac de pique-nique'),
  reading('hand.person',{},'Person','Personne'),
  reading('hand.phone',{},'Phone','Téléphone'),
  reading('hand.card',{},'Card','Carte'),
  reading('hand.key',{},'Key','Clé'),
  reading('hand.laptop',{},'Laptop','Ordinateur portable'),
  reading('hand.pack',{},'Backpack','Sac à dos'),
  reading('hand.lead',{},'Leash','Laisse'),
  reading('hand.item',{},'Item','Objet'),
  reading('money.title',{},'Balances','Soldes'),
  reading('money.cash',{},'Cash','Espèces'),
  reading('money.bank',{},'Chequing','Compte-chèques'),
  reading('money.credit',{amount:'cents'},'+{amount}','+{amount}'),
  reading('money.missing',{},'Unavailable','Indisponible'),
  reading('money.history',{},'Last change','Dernière variation'),
  reading('body.title',{},'Player condition','État du personnage'),
  reading('body.health',{},'Health','Santé'),
  reading('body.stamina',{},'Stamina','Endurance'),
  reading('body.injured',{},'Injured','Blessure'),
  reading('body.cold',{},'Cold','Froid'),
  reading('body.wet',{},'Wet','Mouillé'),
  reading('body.drunk',{},'Drunk','Ivresse'),
  reading('body.clear',{},'Conditions cleared','Aucun effet actif'),
  reading('body.value',{amount:'percent'},'{amount}','{amount}'),
  reading('body.low',{amount:'percent'},'{amount}, low','{amount}, faible'),
  reading('body.empty',{amount:'percent'},'{amount}, empty','{amount}, à zéro')
] as const
