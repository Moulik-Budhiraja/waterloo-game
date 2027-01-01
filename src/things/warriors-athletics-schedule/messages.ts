import type {Row} from '../localized-text-system/messages.ts'
function entry<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:string,fr:string){
 return {id:`warriors-athletics-schedule.entry.${key}` as const,owner:'warriors-athletics-schedule',context,channel:'interface',params,
  'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
export const athleticsMessages=[
 entry('opens','PAC reader refusal with the next known opening',{date:'civil',time:'minute'},'PAC closed · Opens {date} at {time}','PAC fermé · Ouvre le {date} à {time}'),
 entry('estimated','PAC reader refusal when no hours are posted and the next opening is a guess',{date:'civil',time:'minute'},'PAC closed · Estimated opening {date} at {time}','PAC fermé · Ouverture estimée le {date} à {time}'),
 entry('closed','PAC reader refusal without a known opening',{},'PAC closed','PAC fermé'),
 entry('membership','Recreation membership is not paid',{},'No current recreation membership','Aucun abonnement aux loisirs en vigueur'),
 entry('expired','Recreation card expired',{},'Recreation access expired','Accès aux loisirs expiré'),
 entry('revoked','Recreation card revoked',{},'Recreation access revoked','Accès aux loisirs révoqué')
] as const
