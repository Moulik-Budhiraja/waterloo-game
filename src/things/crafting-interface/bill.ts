import {finishColour} from './finish.ts'
import {stockNames,leads,terms} from './french.ts'
import type {Crafting,Eligible,Preview,Slot} from '../crafting-system/index.ts'
import type {Materials} from '../crafting-materials/index.ts'
import {sourceTitle} from '../crafting-materials/rows.ts'
import {phrase} from '../localized-text-system/screen.ts'
import type {Item} from '../ui-framework/index.ts'
import type {Printer} from './printer.ts'
import type {Presentation} from './index.ts'

export type Words=(en:string,fr:string)=>string
export function reason(code:string|undefined,t:Words){
  const reasons:Record<string,string>={
    stock:t('Parts missing','Pièces manquantes'),authority:t('No permission to use this stock','Stock non autorisé'),
    tools:t('Tool unavailable','Outil indisponible'),hands:t('Free both hands','Libérez vos mains'),
    output:t('Clear the output shelf','Libérez la tablette'),busy:t('Station busy','Poste occupé'),
    rental:t('Deposit required','Dépôt requis'),save:t('Waiting for a save','Sauvegarde en cours'),
    permission:t('Training or access required','Formation ou accès requis'),power:t('Power off','Hors tension'),
    stale:t('Bill changed. Review it again.','Vérifiez les changements.'),closed:t('Closed','Fermé')
  }
  return code?reasons[code]??code.replaceAll('-',' '):t('Ready','Prêt')
}

function limits(slot:Slot,t:Words){
  return Object.entries(slot.require).map(([k,v])=>{
    const name=t(k.replaceAll('_',' '),terms[k]??k)
    const value=String(v)
    return typeof v==='object'?[v.min!==undefined?name+' ≥ '+v.min:'',v.max!==undefined?name+' ≤ '+v.max:''].filter(Boolean).join(', '):name+' '+t(value,(k==='form'?stockNames[value]:terms[value])??value)
  }).join(' · ')
}

export function bill(c:Crafting,materials:Materials,station:string,p:Preview,pins:Record<string,string>,
  expanded:string,t:Words,adapters:Presentation[],printer?:Printer){
  const actor='player',items:Item[]=[],actions=new Map<string,()=>void>()
  const product=c.result(p.product)!,route=product.routes.find(r=>r.id===JSON.parse(p.route)[1])!
  const stock=c.eligible(actor,station)??[],available=c.availability(actor,station)!
  const term=(id:string)=>t(id.replaceAll('-',' '),terms[id]??id.replaceAll('-',' '))
  const locale=t('en-CA','fr-CA'),seconds=(n:number)=>n.toLocaleString(locale,{minimumFractionDigits:1,maximumFractionDigits:1})+' s'
  const money=(cents:number)=>(cents/100).toLocaleString(locale,{style:'currency',currency:'CAD',currencyDisplay:'code'})
  const practice=c.practice(actor,route.discipline)
  const rows=new Map(stock.map(s=>[s.unit.id,s]))
  const place=({unit:v}:Eligible)=>v.holder?t('Carried','Sur soi'):'parent' in v.place?t('Station','Poste'):t('Nearby','À proximité')
  const name=({unit:v}:Eligible)=>{
    const en=c.material(v.def.kind)?.name??v.def.kind
    return t(en,stockNames[v.def.kind]??en)
  }
  const describe=(unit:Eligible)=>{
    const {unit:v,right}=unit
    const peers=stock.filter(x=>place(x)===place(unit)&&x.unit.def.kind===v.def.kind).map(x=>x.unit.id).sort()
    return place(unit)+(peers.length>1?' '+(peers.indexOf(v.id)+1):'')+' · '+name(unit)+' · '+v.gross+' g'+
      (right==='taken'?t(' · Disputed title',' · Propriété contestée'):'')
  }
  const details=adapters.map(a=>a.detail?.(station,p.route)).find(Boolean)
  const supplied=materials.preview(actor,station,p.route,pins)
  const managed=p.units.length>0&&p.units.every(u=>rows.get(u.id)?.unit.def.condition?.startsWith('materials '))
  const matching=supplied.status==='complete'&&JSON.stringify(supplied.plan.work)===JSON.stringify(p.plan)?supplied.plan:undefined
  const lost=Object.entries(pins).some(([slot,id])=>!p.units.some(u=>u.slot===slot&&u.id===id))
  const printing=c.station(station)?.family==='3d-printer'
  const quote=printing?printer?.quote(actor,station,p.route):undefined
  const problem=printing&&!quote?t('Print quote unavailable','Tarif indisponible'):lost?t('Pinned part unavailable','Pièce épinglée indisponible'):
    !available.power&&p.missing.length?reason('power',t):p.reason?reason(p.reason,t):
    managed&&!matching?t('Material terms unavailable','Conditions indisponibles'):undefined
  const loss=p.units.find(u=>u.slot===route.loss),mass=loss&&rows.get(loss.id)?.unit.gross
  const text=(id:string,label:string)=>items.push({id,label,type:'text'})
  if(p.plan&&!problem){
    text('estimate',seconds(p.seconds)+'   ·   '+term(p.grade)+' '+p.quality+'/100   ·   '+p.waste+' g '+t('waste','de déchets')+
      '\n'+p.failure+'% '+t('failure','d’échec')+'   ·   '+t('Lose ','Perte de ')+t(p.loss,stockNames[route.loss.replace(/-\d+$/,'')]??p.loss)+(mass?' ('+mass+' g)':''))
  }else text('estimate',problem??reason('stock',t))
  for(const [i,slot] of route.slots.entries()){
    const match=p.units.find(u=>u.slot===slot.id),unit=match&&rows.get(match.id)
    const options=supplied.status==='incomplete'?supplied.missing.find(m=>m.slot===slot.id)?.options:undefined
    const hint=adapters.map(a=>a.source?.(p.route,slot.id)).find(s=>s!==undefined)??
      (options?.length?[...new Set(options.flatMap(o=>o.sources))].map(id=>phrase(sourceTitle(id))).join(' / '):t(slot.source,leads[slot.source]??slot.source))
    const open=slot.id===expanded
    const part=t(slot.name,stockNames[String(slot.require.form)]??stockNames[slot.id.replace(/-\d+$/,'')]??slot.name)
    const head=unit?describe(unit):part+' · '+t('Missing 1','Manque 1')+'\n'+(hint||t('Source unknown','Source inconnue'))
    const label=(open?'− ':'+ ')+head+(pins[slot.id]?'  ◆ '+t('Pinned','Épinglé'):'')
    items.push({id:'slot-'+i,label})
    if(!open)continue
    text('limits-'+i,part+' · '+(unit?'1/1':'0/1')+' · '+(slot.retain?t('Retained','Conservé'):t('Consumed','Consommé'))+'\n'+limits(slot,t))
    const auto='auto-'+i
    items.push({id:auto,label:t('Automatic','Automatique'),type:'toggle',value:!pins[slot.id]})
    actions.set(auto,()=>{delete pins[slot.id]})
    for(const [j,x] of stock.entries()){
      const v=x.unit
      if(x.right==='none'||!c.matches(slot,v.id))continue
      const id='pin-'+i+'-'+j,pinned=pins[slot.id]===v.id
      const used=!pinned&&Object.values(pins).includes(v.id)
      const condition=v.def.condition??t('intact','intacte')
      const fits=!used&&c.preview(actor,station,p.route,{...pins,[slot.id]:v.id}).units.some(u=>u.slot===slot.id&&u.id===v.id)
      if(!used&&!fits)continue
      items.push({id,type:'toggle',value:pinned,label:(pinned?'✓ ':'')+describe(x)+'\n'+v.def.size.join(' × ')+' mm · '+condition+' · '+v.owner,
        disabled:used?t('Already pinned','Déjà épinglé'):undefined})
      actions.set(id,()=>{pins[slot.id]=v.id})
    }
  }
  const tools=route.needs.map(n=>{
    const level=Math.max(0,...available.tools.filter(v=>v.capability===n.capability).map(v=>v.level))
    return term(n.capability)+' '+level+' / '+n.level+' '+t('required','requis')+(n.covers?' · '+t(n.covers,stockNames[n.covers.replace(/-\d+$/,'')]??term(n.covers)):'')
  })
  const title=term(c.station(station)!.family)
  const owned=p.units.every(u=>rows.get(u.id)?.unit.owner===actor)
  text('tools',title+' · '+tools.join(', ')+'\n'+t('Skill ','Niveau ')+p.skill+'/10 · '+t('Practice ','Pratique ')+p.points+'/100 · '+
    (practice.toNext?'+'+practice.toNext+' '+t('to next','avant le suivant'):t('Maximum','Maximum')))
  text('output',p.name+' · '+product.def.mass+' g · '+product.def.size.join(' × ')+' mm\n'+
    (product.output==='bay'?t('Vehicle bay','Baie'):t('Output shelf','Tablette de sortie'))+' · '+
    (p.machine?t('Setup ','Préparation ')+seconds(.6)+' + '+seconds(p.seconds-.6):p.strokes+' × '+seconds(.6))+
    '\n'+(details??(owned?t('Own stock','Stock personnel'):t('Third-party stock','Stock de tiers')))+
    (quote?' · '+money(quote.cents):'')+(available.deposit!==undefined?' · '+t('Refundable deposit ','Dépôt remboursable ')+money(available.deposit):''))
  const first=rows.get(p.units[0]?.id)?.unit.def.kind
  const colour=quote?.colour??finishColour(p.product,route,first?c.material(first):undefined)
  const review=JSON.stringify([{...p,name:undefined,method:undefined,verb:undefined},quote,available,pins,matching,stock.map(({unit:v,right})=>[v.id,v.revision,right])])
  return {items,actions,problem,matching,colour,review,signature:JSON.stringify([review,items])}
}
