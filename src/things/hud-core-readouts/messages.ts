import type {Row} from '../localized-text-system/messages.ts'

function body<const K extends string,const P extends Row['params']>(key:K,params:P,en:string,fr:string){
  return {id:`hud-core-readouts.body.${key}` as const,owner:'hud-core-readouts',context:'Player condition · '+key,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}

export const bodyMessages=[
  body('title',{},'Player condition','État du personnage'),
  body('health',{},'Health','Santé'),
  body('stamina',{},'Stamina','Endurance'),
  body('injured',{},'Injured','Blessure'),
  body('cold',{},'Cold','Froid'),
  body('wet',{},'Wet','Mouillé'),
  body('drunk',{},'Drunk','Ivresse'),
  body('clear',{},'Conditions cleared','Aucun effet actif'),
  body('value',{amount:'percent'},'{amount}','{amount}'),
  body('low',{amount:'percent'},'{amount}, low','{amount}, faible'),
  body('empty',{amount:'percent'},'{amount}, empty','{amount}, à zéro')
] as const
