import {finishColour} from './finish.ts'
import {stockNames,leads,partName,terms} from './french.ts'
import type {Crafting,Eligible,Preview,Slot} from '../crafting-system/index.ts'
import type {Materials} from '../crafting-materials/index.ts'
import {sourceTitle} from '../crafting-materials/rows.ts'
import {fixed,phrase,type StaticKey} from '../localized-text-system/screen.ts'
import {resolve,type Locale} from '../localized-text-system/index.ts'
import type {Item} from '../ui-framework/index.ts'
import {formats} from '../localized-text-system/formats.ts'
import type {Residents} from '../resident-model/index.ts'
import type {Printer} from './printer.ts'
import type {Presentation} from './index.ts'

export type Words=(en:string,fr:string)=>string
function reader(locale:Locale){
  const cache=new Map<StaticKey,string>()
  return (key:StaticKey)=>{
    let text=cache.get(key)
    if(text===undefined){text=resolve(fixed(key),locale).text;cache.set(key,text)}
    return text
  }
}
const english=reader('en-CA'),french=reader('fr-CA')
const numbers={'en-CA':formats('en-CA').format,'fr-CA':formats('fr-CA').format}
export const wordsFor=(t:Words)=>t('en-CA','fr-CA')==='fr-CA'?french:english
const reasons:Record<string,StaticKey>={
  stock:'crafting-interface.reason.stock',authority:'crafting-interface.reason.authority',
  tools:'crafting-interface.reason.tools',hands:'crafting-interface.reason.hands',
  output:'crafting-interface.reason.output',busy:'crafting-interface.reason.busy',
  rental:'crafting-interface.reason.rental',save:'crafting-interface.reason.save',
  permission:'crafting-interface.reason.permission',power:'crafting-interface.reason.power',
  stale:'crafting-interface.reason.stale',closed:'crafting-interface.reason.closed'
}
export function reason(code:string|undefined,t:Words){
  const words=wordsFor(t)
  if(!code)return words('crafting-interface.menu.ready')
  return Object.hasOwn(reasons,code)?words(reasons[code]):code.replaceAll('-',' ')
}
// French counts nought in the singular: « 0 / 2 prêt ».
export const tally=(ready:number,total:number,t:Words)=>
  ready+' / '+total+wordsFor(t)(ready<2?'crafting-interface.menu.single':'crafting-interface.menu.count')

function limits(slot:Slot,t:Words){
  return Object.entries(slot.require).map(([k,v])=>{
    const name=t(k.replaceAll('_',' '),terms[k]??k)
    const value=String(v)
    return typeof v==='object'?[v.min!==undefined?name+' ≥ '+v.min:'',v.max!==undefined?name+' ≤ '+v.max:''].filter(Boolean).join(', '):name+' '+t(value,k==='form'?partName(slot):terms[value]??value)
  }).join(' · ')
}

export function bill(c:Crafting,materials:Materials,station:string,p:Preview,pins:Record<string,string>,
  expanded:string,t:Words,adapters:Presentation[],printer?:Printer,people?:Pick<Residents,'get'>){
  const actor='player',items:Item[]=[],actions=new Map<string,()=>void>()
  const product=c.result(p.product)!,route=product.routes.find(r=>r.id===JSON.parse(p.route)[1])!
  const stock=c.eligible(actor,station)??[],available=c.availability(actor,station)!
  const term=(id:string)=>t(id.replaceAll('-',' '),terms[id]??id.replaceAll('-',' '))
  const locale=t('en-CA','fr-CA')==='fr-CA'?'fr-CA':'en-CA',words=locale==='fr-CA'?french:english
  const seconds=(n:number)=>n.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1})+' s'
  const format=numbers[locale]
  const practice=c.practice(actor,route.discipline)
  const rows=new Map(stock.map(s=>[s.unit.id,s]))
  const place=({unit:v}:Eligible)=>v.holder?words('crafting-interface.place.carried'):'parent' in v.place?words('crafting-interface.place.station'):words('crafting-interface.place.nearby')
  const name=({unit:v}:Eligible)=>{
    const en=c.material(v.def.kind)?.name??v.def.kind
    return t(en,stockNames[v.def.kind]??en)
  }
  const describe=(unit:Eligible)=>{
    const {unit:v,right}=unit
    const peers=stock.filter(x=>place(x)===place(unit)&&x.unit.def.kind===v.def.kind).map(x=>x.unit.id).sort()
    return place(unit)+(peers.length>1?' '+(peers.indexOf(v.id)+1):'')+' · '+name(unit)+' · '+v.gross+' g'+
      (right==='taken'?words('crafting-interface.bill.disputed'):'')
  }
  const details=adapters.map(a=>a.detail?.(station,p.route)).find(Boolean)
  const supplied=materials.preview(actor,station,p.route,pins)
  const managed=p.units.length>0&&p.units.every(u=>rows.get(u.id)?.unit.def.condition?.startsWith('materials '))
  const matching=supplied.status==='complete'&&JSON.stringify(supplied.plan.work)===JSON.stringify(p.plan)?supplied.plan:undefined
  const lost=Object.entries(pins).some(([slot,id])=>!p.units.some(u=>u.slot===slot&&u.id===id))
  const printing=c.station(station)?.family==='3d-printer'
  const quote=printing?printer?.quote(actor,station,p.route):undefined
  const problem=printing&&!quote?words('crafting-interface.bill.quote'):lost?words('crafting-interface.bill.lost'):
    !available.power&&p.missing.length?reason('power',t):p.reason?reason(p.reason,t):
    managed&&!matching?words('crafting-interface.bill.terms'):undefined
  const loss=p.units.find(u=>u.slot===route.loss),mass=loss&&rows.get(loss.id)?.unit.gross
  const part=(id:string)=>{
    const slot=route.slots.find(s=>s.id===id)
    return slot?t(slot.name,partName(slot)):term(id)
  }
  const text=(id:string,label:string)=>items.push({id,label,type:'text'})
  if(p.plan&&!problem){
    text('estimate',seconds(p.seconds)+'   ·   '+term(p.grade)+' '+p.quality+'/100   ·   '+p.waste+' g '+words('crafting-interface.bill.waste')+
      '\n'+format('percent',p.failure/100)+' '+words('crafting-interface.bill.failure')+'   ·   '+words('crafting-interface.bill.loss')+part(route.loss)+(mass?' ('+mass+' g)':''))
  }else text('estimate',problem??reason('stock',t))
  for(const [i,slot] of route.slots.entries()){
    const match=p.units.find(u=>u.slot===slot.id),unit=match&&rows.get(match.id)
    const options=supplied.status==='incomplete'?supplied.missing.find(m=>m.slot===slot.id)?.options:undefined
    const hint=adapters.map(a=>a.source?.(p.route,slot.id)).find(s=>s!==undefined)??
      (options?.length?[...new Set(options.flatMap(o=>o.sources))].map(id=>phrase(sourceTitle(id))).join(' / '):t(slot.source,leads[slot.source]??slot.source))
    const open=slot.id===expanded
    const head=unit?describe(unit):part(slot.id)+' · '+words('crafting-interface.bill.missing')+'\n'+(hint||words('crafting-interface.bill.unknown'))
    const label=(open?'− ':'+ ')+head+(pins[slot.id]?'  ◆ '+words('crafting-interface.bill.pinned'):'')
    items.push({id:'slot-'+i,label})
    if(!open)continue
    text('limits-'+i,part(slot.id)+' · '+(unit?'1/1':'0/1')+' · '+(slot.retain?words('crafting-interface.bill.retained'):words('crafting-interface.bill.consumed'))+'\n'+limits(slot,t))
    const auto='auto-'+i
    items.push({id:auto,label:words('crafting-interface.bill.automatic'),type:'toggle',value:!pins[slot.id]})
    actions.set(auto,()=>{delete pins[slot.id]})
    for(const [j,x] of stock.entries()){
      const v=x.unit
      if(x.right==='none'||!c.matches(slot,v.id))continue
      const id='pin-'+i+'-'+j,pinned=pins[slot.id]===v.id
      const used=!pinned&&Object.values(pins).includes(v.id)
      const condition=v.def.condition??words('crafting-interface.bill.intact')
      const fits=!used&&c.preview(actor,station,p.route,{...pins,[slot.id]:v.id}).units.some(u=>u.slot===slot.id&&u.id===v.id)
      if(!used&&!fits)continue
      items.push({id,type:'toggle',value:pinned,label:(pinned?'✓ ':'')+describe(x)+'\n'+v.def.size.join(' × ')+' mm · '+condition+' · '+
        (v.owner===actor?words('crafting-interface.bill.yours'):people?.get(v.owner)?.name??words('crafting-interface.bill.third-party')),
        disabled:used?words('crafting-interface.bill.used'):undefined})
      actions.set(id,()=>{pins[slot.id]=v.id})
    }
  }
  const tools=route.needs.map(n=>{
    const level=Math.max(0,...available.tools.filter(v=>v.capability===n.capability).map(v=>v.level))
    return term(n.capability)+' '+level+' / '+n.level+' '+words('crafting-interface.bill.required')+(n.covers?' · '+t(n.covers,part(n.covers)):'')
  })
  const title=term(c.station(station)!.family)
  const owned=p.units.every(u=>rows.get(u.id)?.unit.owner===actor)
  text('tools',title+' · '+tools.join(', ')+'\n'+words('crafting-interface.bill.skill')+p.skill+'/10 · '+words('crafting-interface.bill.practice')+p.points+'/100 · '+
    (practice.toNext?'+'+practice.toNext+' '+words('crafting-interface.bill.next'):words('crafting-interface.bill.maximum')))
  text('output',p.name+' · '+product.def.mass+' g · '+product.def.size.join(' × ')+' mm\n'+
    (product.output==='bay'?words('crafting-interface.bill.bay'):words('crafting-interface.bill.shelf'))+' · '+
    (p.machine?words('crafting-interface.bill.setup')+seconds(.6)+' + '+seconds(p.seconds-.6):p.strokes+' × '+seconds(.6))+
    '\n'+(details??(owned?words('crafting-interface.bill.own'):words('crafting-interface.bill.third-party')))+
    (quote?' · '+format('price',quote.cents):'')+(available.deposit!==undefined?' · '+words('crafting-interface.bill.deposit')+format('price',available.deposit):''))
  const first=rows.get(p.units[0]?.id)?.unit.def.kind
  const colour=quote?.colour??finishColour(p.product,route,first?c.material(first):undefined)
  const review=JSON.stringify([{...p,name:undefined,method:undefined,verb:undefined},quote,available,pins,matching,stock.map(({unit:v,right})=>[v.id,v.revision,right])])
  return {items,actions,problem,matching,colour,review,signature:JSON.stringify([review,items])}
}
