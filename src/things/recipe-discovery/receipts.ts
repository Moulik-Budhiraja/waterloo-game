import {check,key,integer,valid,type Request} from '../inventory-and-ownership/index.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Outcome} from '../relationships/index.ts'
import type {Crafting} from '../crafting-system/index.ts'
import {identity,type Fact} from './record.ts'

export const lamp='bike-tail-light',rover='inspection-rover',teacher='recipe-discovery',studySource='bench-study'
export type Social=ReturnType<Residents['socialSource']>['events']
export const projects=[lamp,rover]
export const team=(product:string)=>product===rover?'robotics':'public'
export function transcript(product:string,fr=false){
  if(product===rover)return fr?['Voici le support du capteur.','Emboîtez le télémètre.','Alignez la fiche du moteur sur le repère.','Vérifiez le pivotement du capteur.']:
    ['Start with the sensor carrier.','Seat the distance scanner.','Match the motor plug to the keyed header.','Test the scanner pivot.']
  return fr?['La bande DEL repose sur la carte.','Placez la lentille rouge sur la bande.','Reliez les contacts au bloc-piles.','Essayez le bouton latéral.']:
    ['The LED strip sits on the board.','Fit the red ribs over the strip.','Join the strip contacts to the pack lead.','Test the side switch.']
}
export function validAssignment(value:string){
  const [owner,revision]=JSON.parse(value)
  return (owner==='resident'&&revision===1||owner==='comp-design-teams'&&integer(revision,1)>0)&&value===key(owner,revision)
}
export function visitFact(c:Crafting,event:Social[number]):Fact|undefined{
  if(event.producer!==teacher||event.social?.length!==1)return
  const change=event.social[0]
  if(change.kind!=='fact'||change.provider!==teacher||change.key!=='relationships/outcomes'||change.version!==1||
    !Array.isArray(change.value)||change.value.length!==1)return
  const o=change.value[0] as Outcome
  if(o.kind!=='visit'||o.subject!==change.id||o.actor!=='player'||o.minute!==event.minute||
    o.receipt!==o.fact||!o.encounter||!valid(o.subject)||o.actor===o.subject)return
  const [actor,subject,product,encounter,minute,role,revision,meaning,assignment]=JSON.parse(o.receipt)
  const p=c.result(product)
  check(projects.includes(product)&&actor===o.actor&&subject===o.subject&&minute===o.minute&&encounter===o.encounter&&
    role===team(product)&&validAssignment(assignment)&&revision===1&&valid(meaning)&&(!p||meaning===identity(p))&&
    o.receipt===key(actor,subject,product,encounter,minute,role,revision,meaning,assignment))
  return {actor,product,source:key(subject,role),revision,minute,receipt:o.receipt,sequence:integer(event.serial,1),
    producer:teacher,state:'known',identity:meaning}
}
export function studyFact(c:Crafting,q:Request):Fact|undefined{
  const change=q.changes[0]
  if(q.changes.length!==1||change?.kind!=='retire'||!change.cause)return
  let evidence
  try{evidence=JSON.parse(change.cause)}catch{return}
  if(evidence?.source!==studySource)return
  const {product,station,unit,actor,waste,joint,revision,meaning}=evidence,p=c.result(product)
  check(product===lamp&&actor===q.actor&&valid(station)&&unit===change.id&&revision===1&&waste===80&&
    q.producer===JSON.parse(unit)[0]&&joint==='emitter'&&valid(meaning)&&(!p||identity(p)===meaning))
  return {actor,product,source:key(station,unit),minute:q.minute,revision,receipt:key(actor,unit,q.serial),
    sequence:q.serial,producer:studySource,state:'known',identity:meaning}
}
