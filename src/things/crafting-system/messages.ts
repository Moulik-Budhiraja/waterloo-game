import type {Pattern,Row} from '../localized-text-system/messages.ts'
import {disciplines,type Discipline} from './rules.ts'

function message<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:Pattern,fr:Pattern){
  return {id:`crafting-system.${key}` as const,owner:'crafting-system',context:'Crafting · '+context,
    channel:'interface',params,'en-CA':en,'fr-CA':fr,status:'translated'} as const satisfies Row
}
type Grade='rough'|'standard'|'fine'
const grades:readonly Grade[]=['rough','standard','fine']
const english:Record<Discipline,string>={wood:'Wood',metal:'Metal',digital:'Digital',printing:'Printing',
  electronics:'Electronics',textiles:'Textiles',cooking:'Cooking'}
const french:Record<Discipline,string>={wood:'du bois',metal:'du métal',digital:'du numérique',printing:'de l’impression',
  electronics:'de l’électronique',textiles:'des textiles',cooking:'de la cuisine'}
const finishes:Record<Grade,string>={rough:'grossière',standard:'standard',fine:'soignée'}

// Every line ends with the practice standing. The top level has no next one to count towards.
const by=(line:(d:Discipline)=>string):Pattern=>({select:'discipline',branches:Object.fromEntries(disciplines.map(d=>[d,line(d)]))})
const en=(first:string,top:boolean)=>by(d=>first+english[d]+' practice {points}/100, level {level}'+(top?'':', {next} to the next'))
const fr=(first:string,top:boolean)=>by(d=>first+'Pratique '+french[d]+' : {points}/100, niveau {level}'+(top?'':', encore {next} avant le suivant'))
const graded=(line:(g:Grade)=>Pattern):Pattern=>({select:'grade',branches:Object.fromEntries(grades.map(g=>[g,line(g)]))})
const reached={discipline:disciplines,points:'count',level:'count'} as const,rising={...reached,next:'count'} as const
const made={grade:grades,name:'literal',quality:'count'} as const,failed={operation:'literal',loss:'literal',waste:'count'} as const
const madeEn=(top:boolean)=>graded(g=>en(`Made a ${g} {name}, quality {quality}/100. `,top))
const madeFr=(top:boolean)=>graded(g=>fr(`Fabrication : {name}, finition ${finishes[g]}, qualité {quality}/100. `,top))
const failedEn=(top:boolean)=>en('{operation} failed. Lost the {loss}, {waste} g. ',top)
const failedFr=(top:boolean)=>fr('Échec : {operation}. Perte : {loss}, {waste} g. ',top)

export const craftingMessages=[
  message('notice.unsaved','start refused by the save',{},'Your progress cannot be saved, so nothing was started',
    'Votre progression ne peut pas être enregistrée. Rien n’a été commencé.'),
  message('notice.worn','worn tool or utensil',{},'This is worn out and needs a repair','Cet objet est usé et doit être réparé.'),
  message('notice.vessel','no container nearby',{},'Nothing within reach to stir','Rien à remuer à portée de main'),
  message('result.made','finished piece',{...made,...rising},madeEn(false),madeFr(false)),
  message('result.made-top','finished piece at the top level',{...made,...reached},madeEn(true),madeFr(true)),
  message('result.failed','failed attempt',{...failed,...rising},failedEn(false),failedFr(false)),
  message('result.failed-top','failed attempt at the top level',{...failed,...reached},failedEn(true),failedFr(true))
] as const
