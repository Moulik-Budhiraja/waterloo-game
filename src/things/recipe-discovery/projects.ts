import {partName,titles,verbs,terms} from '../crafting-interface/french.ts'
import type {Crafting,Product} from '../crafting-system/index.ts'
import {forbidden} from '../crafting-system/catalogue.ts'
import {key} from '../inventory-and-ownership/index.ts'
import {literal,ref,resolve,type Reference} from '../localized-text-system/index.ts'
import {fixed} from '../localized-text-system/screen.ts'
import {kitchen,techniques,subjectLabels,lampDirections,roverDirections} from './messages.ts'

export const lamp='bike-tail-light',rover='inspection-rover'
const locale=(fr:boolean)=>fr?'fr-CA':'en-CA'
const render=(fields:Reference[],fr:boolean)=>fields.map(field=>resolve(field,locale(fr)).text)
export const lessonLines=(product:string)=>product===rover?roverDirections:lampDirections
export function transcript(product:string,fr=false){
  return render(lessonLines(product).map(row=>fixed(row.id)),fr)
}

export const teams=new Map([['carbon-drone-frame','aerial'],['inspection-rover','robotics'],['delivery-robot','autonomy']])
export const subjects=['wood','printing','metal','electronics','digital','textiles','cooking']
export function subjectField(id:string){
  return Object.hasOwn(subjectLabels,id)?fixed(subjectLabels[id as keyof typeof subjectLabels].id):
    ref('recipe-discovery.project.title',{name:literal(id)})
}
export const subjectName=(id:string,fr:boolean)=>resolve(subjectField(id),locale(fr)).text
export const joints=new Map([[lamp,'emitter'],['desk-fan','motor lead'],['portable-radio','speaker terminals'],
  ['alarm-clock','drive'],['line-following-robot','motor header'],['doorbell','chime connection']])
export const publicDesign=(p:Product)=>!teams.has(p.id)&&!forbidden(p)&&!!p.routes[0]?.slots.length
export function catalogue(c:Crafting){
  const ids=new Set(c.requirements('player').map(r=>r.product))
  return [...ids].sort().map(id=>c.result(id)!)
}
const label=(s:string)=>s.replaceAll('-',' ')
export function title(p:Product,fr=false){return fr?titles[p.id]??p.name:p.name}
export function projectName(p:Product,fr:boolean){
  return literal(title(p,fr),locale(fr&&!!titles[p.id]))
}
export function projectTitle(p:Product,fr:boolean){
  return ref('recipe-discovery.project.title',{name:projectName(p,fr)})
}
function materials(p:Product,fr:boolean){
  return p.routes[0].slots.map(s=>fr?partName(s):s.name)
}
function equipment(p:Product,fr:boolean){
  return p.routes[0].needs.map(n=>fr?terms[n.capability]??label(n.capability):label(n.capability)).join(' + ')
}
export function instructionFields(p:Product,fr=false):Reference[]{
  if(p.id===lamp||p.id===rover)return lessonLines(p.id).map(row=>fixed(row.id))
  const r=p.routes[0],parts=literal(materials(p,fr).join(' → '),locale(fr))
  if(r.discipline==='cooking'&&Object.hasOwn(kitchen,r.verb)){
    const [setup,method]=kitchen[r.verb as keyof typeof kitchen]
    return [fixed(setup.id),ref('recipe-discovery.cook.add',{parts}),fixed(method.id),
      ref('recipe-discovery.cook.servings',{name:projectName(p,fr),count:p.effect.portions??1})]
  }
  const subject=teams.get(p.id)??r.discipline
  const joint=Object.hasOwn(techniques,subject)?techniques[subject as keyof typeof techniques]:techniques.general
  return [ref('recipe-discovery.project.tools',{tools:literal(equipment(p,fr),locale(fr))}),
    ref('recipe-discovery.project.order',{parts}),fixed(joint.id),
    // What a design does is recorded as English words such as feed, garden and birds.
    fr?ref('recipe-discovery.project.try',{name:projectName(p,fr)}):ref('recipe-discovery.project.test',{use:literal(label(p.use),'en-CA'),
      target:literal(label(p.effect.on),'en-CA'),effect:literal(label(p.effect.field),'en-CA')})]
}
export function instructions(p:Product,fr=false){return render(instructionFields(p,fr),fr)}
export function articleFields(p:Product,fr=false):Reference[]{
  const r=p.routes[0],verb=fr?verbs[r.verb]??r.verb:r.verb
  return [ref('recipe-discovery.project.heading',{verb:literal(verb,locale(fr)),tools:literal(equipment(p,fr),locale(fr))}),
    ref('recipe-discovery.project.parts',{parts:literal(materials(p,fr).join(' + '),locale(fr)),name:projectName(p,fr)}),
    ...instructionFields(p,fr)]
}
export function article(p:Product,fr=false){return render(articleFields(p,fr),fr)}
export function search(c:Crafting,query:string){
  const terms=label(query).trim().toLowerCase().split(/\s+/)
  return catalogue(c).filter(p=>{
    if(!publicDesign(p))return false
    const r=p.routes[0]
    const words=[p.name,title(p,true),...materials(p,true),p.use,p.effect.field,p.effect.on,r.discipline,subjectName(r.discipline,true),r.verb,...r.slots.flatMap(s=>[s.name,...typeof s.require.material==='string'?[s.require.material]:[]])].map(label).join(' ').toLowerCase()
    return terms.every(term=>words.includes(term))
  })
}

export type Reading={
  owner:string,copy:string,product:string,revision:number,actor:string,
  access:()=>boolean,foreground:()=>boolean,pose?:(opening:number)=>void,release?:()=>void
}
export type Medium='plan'|'manual'|'class'
export const local='project-lesson'
export const pageKey=(kind:Medium,owner:string,copy:string,product:string)=>key(kind,key(owner,copy,product))
