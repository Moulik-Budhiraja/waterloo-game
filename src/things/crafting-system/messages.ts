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

// The top level has no next one to count towards. A first success may also reveal a design.
const by=(line:(d:Discipline)=>string):Pattern=>({select:'discipline',branches:Object.fromEntries(disciplines.map(d=>[d,line(d)]))})
const en=(first:string,top:boolean,suffix='')=>by(d=>first+english[d]+' practice {points}/100, level {level}'+(top?'':', {next} to the next')+suffix)
const fr=(first:string,top:boolean,suffix='')=>by(d=>first+'Pratique '+french[d]+' : {points}/100, niveau {level}'+(top?'':', encore {next} avant le suivant')+suffix)
const graded=(line:(g:Grade)=>Pattern):Pattern=>({select:'grade',branches:Object.fromEntries(grades.map(g=>[g,line(g)]))})
const reached={discipline:disciplines,points:'count',level:'count'} as const,rising={...reached,next:'count'} as const
const made={grade:grades,name:'literal',quality:'count'} as const,failed={operation:'literal',loss:'literal',waste:'count'} as const
const madeEn=(top:boolean,suffix='')=>graded(g=>en(`Made a ${g} {name}, quality {quality}/100. `,top,suffix))
const madeFr=(top:boolean,suffix='')=>graded(g=>fr(`Fabrication : {name}, finition ${finishes[g]}, qualité {quality}/100. `,top,suffix))
const failedEn=(top:boolean)=>en('{operation} failed. Lost the {loss}, {waste} g. ',top)
const failedFr=(top:boolean)=>fr('Échec : {operation}. Perte : {loss}, {waste} g. ',top)

const articles=['a','an'] as const
const work={verb:'literal',article:articles,name:'literal',seconds:'decimal',grade:grades,risk:'count'} as const
// Only English needs the article, but both languages have to name every variable.
const named=(line:(a:typeof articles[number],g:Grade)=>string)=>graded(g=>({select:'article',branches:Object.fromEntries(articles.map(a=>[a,line(a,g)]))}))
const offer=(end:string)=>named((a,g)=>`{verb} ${a} {name} ({seconds} s, ${g}, {risk}% risk)`+end)
const offerFr=(end:string)=>named((_,g)=>`{verb} : {name} ({seconds} s, finition ${finishes[g]}, risque de {risk} %)`+end)

// Keep hidden designs out of the saved descriptor as well as the visible line.
function machine<const K extends string,const P extends Row['params']>(key:K,context:string,params:P,en:string,fr:string){
  return [
    message(`notice.${key}` as const,context,{...params,name:'literal'} as const,en,fr),
    message(`notice.trial-${key}` as const,context+' before discovery',params,en.replace('{name}','Trial'),fr.replace('{name}','Essai'))
  ] as const
}

export const craftingMessages=[
  message('notice.unsaved','start refused by the save',{},'Your progress cannot be saved, so nothing was started',
    'Votre progression ne peut pas être enregistrée. Rien n’a été commencé.'),
  message('notice.worn','worn tool or utensil',{},'This is worn out and needs a repair','Cet objet est usé et doit être réparé.'),
  message('notice.vessel','no container nearby',{},'Nothing within reach to stir','Rien à remuer à portée de main'),
  message('notice.fasten','no cable nearby',{},'Nothing within reach to clip','Rien à attacher à portée de main'),
  message('notice.target','nothing nearby that a finished thing works on',{name:'literal'},'Nothing within reach to use the {name} on','Rien à portée de main pour ceci : {name}.'),
  message('notice.dressed','that part of the body already has something on it',{},'You are already wearing something there','Vous portez déjà quelque chose à cet endroit.'),
  message('notice.contents','an open container with nothing to put in',{name:'literal'},'Hold something else to put it in the {name}','Tenez un autre objet pour le ranger ici : {name}.'),
  message('notice.eaten','some food is left',{name:'literal',left:'count'},'You had some of the {name}. Portions left: {left}','Vous avez entamé ceci : {name}. Portions restantes : {left}.'),
  message('notice.finished','the last portion was eaten',{name:'literal'},'You finished the {name}','Vous avez terminé ceci : {name}.'),
  message('notice.not-yours','vehicle built by somebody else',{},'This belongs to someone else','Ceci appartient à quelqu’un d’autre.'),
  ...machine('running','machine started',{seconds:'count'},'The {name} will be ready in {seconds} s. You can leave it running',
    'Prêt dans {seconds} s : {name}. Vous pouvez laisser la machine tourner.'),
  ...machine('held','machine paused',{},'The machine making your {name} has stopped for now','La machine est à l’arrêt pour l’instant : {name}.'),
  ...machine('full','no room for a finished piece',{},'Your {name} is waiting for a free space at the machine','En attente d’une place libre à la machine : {name}.'),
  ...machine('stopped','machine job ended early',{},'Your {name} was not finished. Any material left is still at the machine',
    'Fabrication interrompue : {name}. Le reste du matériau est encore à la machine.'),
  message('notice.short','not enough cash for a deposit',{amount:'cents'},'You need {amount} more for the deposit','Il vous manque {amount} pour la caution.'),
  message('notice.refused','deposit not taken',{},'The deposit could not be taken','La caution n’a pas pu être versée.'),
  message('offer.work','start a route',work,offer(''),offerFr('')),
  message('offer.stolen','start a route with stolen stock',work,offer(', with stolen material'),offerFr(', avec du matériau volé')),
  message('offer.collect','finished piece',{name:'literal'},'Pick up the {name}','Prendre : {name}'),
  message('offer.deposit','pay for access',{amount:'cents'},'Leave a {amount} deposit','Verser une caution de {amount}'),
  message('offer.return','end the rental',{amount:'cents'},'Take back your {amount} deposit','Reprendre votre caution de {amount}'),
  message('result.made','finished piece',{...made,...rising},madeEn(false),madeFr(false)),
  message('result.made-top','finished piece at the top level',{...made,...reached},madeEn(true),madeFr(true)),
  message('result.learned','finished piece reveals a design',{...made,...rising},
    madeEn(false,' · Design learned'),madeFr(false,' · Modèle appris')),
  message('result.learned-top','top-level finished piece reveals a design',{...made,...reached},
    madeEn(true,' · Design learned'),madeFr(true,' · Modèle appris')),
  message('result.failed','failed attempt',{...failed,...rising},failedEn(false),failedFr(false)),
  message('result.failed-top','failed attempt at the top level',{...failed,...reached},failedEn(true),failedFr(true))
] as const
