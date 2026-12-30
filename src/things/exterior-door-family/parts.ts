import type {Profile,PartRegistration,PartView} from '../damage-model/parts.ts'
import type {Mechanism,Pose} from './mechanism.ts'
import {id,type Placement,type Vec} from './fit.ts'

const structure=['frame','skin','leaf','vision','slat']
const locks=['bolt','bolts','hook','latch']
const fittings=['hinges','rollers','joint','interlock','closer','lever','edge','bar','pull','grip','recess',...locks]
const motors=['drive','chain','core','motor','left-guide','right-guide','left-rocker','right-rocker','detector']
export const movingRoot=(name:string)=>structure.includes(name)
export const actuator=(name:string)=>motors.includes(name)
export const fitting=(name:string)=>fittings.includes(name)
export type Mark={cp:number,point:Vec,char:boolean}
export type Component={
  p:Pose,name:string,def:PartRegistration,mass:number,view?:PartView
}
function material(bank:Mechanism,p:Pose,piece:Placement):Profile{
  const {node,slot}=piece,{cut,options}=bank.assembly
  if(slot==='glass')return cut.laminated?'laminated':'glass'
  if(['bolt','bolts','hinges','joint','cap'].includes(node))return 'steel'
  if(['switch','beam','indicator','receiver','detector','release','key'].includes(node)||
    node.startsWith('plate-')||node.startsWith('reader-')||slot==='seal'&&node!=='hook')return 'plastic'
  const wood=['wood','french'].includes(p.m.mass?p.m.model:options.stock)||p.m.name==='storm'&&cut.screen
  return wood&&['frame','leaf','strike','jamb','head','panel','transom','astragal','muntins'].includes(node)?'wood':'metal'
}
// Cosmetic seals and articulated linkages travel with their supporting part.
// They have no independent loose mass or durability.
export function inventory(bank:Mechanism,p:Pose){
  const pieces=p.m.pieces.filter(v=>!['wire','arm','link','string','carriage','gasket','sweep','seam','rubber','weather'].includes(v.node))
  const glass=pieces.filter(v=>v.slot==='glass').length
  const moving=p.m.mass>0
  const paneMass=!moving||!glass?0:(['lobby','shop','sensor'].includes(p.m.model)?12:p.m.mass/2)/glass
  const components=pieces.map(piece=>{
    const {name,node}=piece,profile=material(bank,p,piece)
    const key=JSON.stringify([...JSON.parse(p.m.key).slice(0,8),name])
    const def:PartRegistration={owner:id,key,profile,kind:piece.slot==='glass'?'glass':'fixture',
      removable:true,source:id+'/'+piece.asset+'/'+piece.node}
    const mass=name==='fixed-frame'||name==='fixed-pane'?16:!moving||movingRoot(name)?0:piece.slot==='glass'?paneMass:node==='bar'?1:
      node==='hinges'||node==='joint'?.5:locks.includes(node)?.25:.1
    return {p,name,def,mass} as Component
  })
  if(moving){
    const root=components.find(c=>movingRoot(c.name))!
    root.mass=p.m.mass-components.reduce((sum,c)=>sum+c.mass,0)
    if(!(root.mass>0))throw Error('Invalid leaf mass split')
  }
  return components
}
export function detached(bank:Mechanism,parts:Component[]){
  const missing=new Map(bank.leaves.map(p=>[p,new Set<string>()]))
  const fixed=bank.named('surround')!,main=bank.named('main')!
  const trim=missing.get(fixed)!
  for(const {p,name,view} of parts)if(view?.cp===0)missing.get(p)!.add(name)
  // A rolling curtain hangs from the hood. Only the continuous run above
  // the highest failed slat is supported. Sections have independent rollers.
  let hanging=!trim.has('core')&&!trim.has('hood')
  for(const p of [...bank.leaves].reverse()){
    const absent=missing.get(p)!
    if(!p.m.mass)continue
    if(p.m.model==='rolling'&&absent.has('slat'))hanging=false
    if([...absent].some(movingRoot)||absent.has('hinges')||p.m.guide&&(!hanging||absent.has('joint')||
      trim.has('left-guide')&&trim.has('right-guide'))){
      for(const piece of p.m.pieces)absent.add(piece.name)
    }
    if(absent.has('pane'))absent.add('wire')
    if(absent.has('closer')||trim.has('motor'))absent.add('arm')
    if(absent.has('bolts'))absent.add('edge')
  }
  for(const side of ['left-','right-','fixed-']){
    if(trim.has(side+'frame'))for(const name of ['pane','panel'])trim.add(side+name)
    if(trim.has(side+'jamb'))trim.add(side+'weather')
    if(trim.has(side+'guide'))trim.add(side+'rocker')
  }
  if(trim.has('transom'))trim.add('top')
  if(trim.has('hood')){trim.add('drive');trim.add('core')}
  if(trim.has('drive')){trim.add('chain');trim.add('carriage');trim.add('link')}
  if(trim.has('chain')){trim.add('carriage');trim.add('link')}
  if(missing.get(main)!.has('skin')||missing.get(main)!.has('slat')||trim.has('handle')){
    trim.add('handle');trim.add('string')
  }
  if(missing.get(bank.named('joint-3')??fixed)!.has('frame'))trim.add('link')
  if(trim.has('reader-in')||trim.has('reader-out'))trim.add('indicator')
  return missing
}
