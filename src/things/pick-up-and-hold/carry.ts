import {Box3,Matrix4 as M,Vector3 as V} from 'three'
import {local} from '../../geo.ts'
import type {Context} from '../feature-modules/index.ts'
import type {Inventory} from '../inventory-and-ownership/index.ts'
import {satchelPair} from '../held-props-and-grips/families.ts'
import {bounds,point,both,defaults,type Point,type Profile} from '../held-props-and-grips/profiles.ts'
import {ref,type StaticKey} from '../localized-text-system/index.ts'
import {fixed} from '../localized-text-system/screen.ts'

// For providers with verified rectangular side faces or the two existing
// satchel webbing sections. Packed Inventory dimensions remain independent.
export function pairedProfile(kind:'box'|'laptop'|'bag',[x,y,z]:Point):Profile{
  if(kind==='bag')return {...defaults[2],...satchelPair,minimum:2}
  return {...defaults[1],kind,minimum:2,mode:'tray',centre:[0,-.34,.36],
    parts:[{part:'side',centre:[0,0,0],size:[x,y,z]}],
    patches:both(s=>({...defaults[1].patches[s===1?'R':'L'],shape:'pinch',part:'side',
      point:[s*x/2,kind==='box'?0:y/2,0],pad:[-s*(kind==='box'?.040:.030),-.084,-.012]}))}
}

export function required(graph:Inventory,id:string){
  const u=graph.get(id)!
  const length=Math.max(...u.def.size)
  const carried=graph.held('player').reduce((n,v)=>n+(v.path.length||'actor' in v.place&&v.place.slot==='control'?0:v.gross),0)
  if(u.def.fixed||u.def.closure==='locked')return 'Fixed or locked'
  if(length>1200)return 'Too large ('+length+' mm)'
  if(carried+u.gross>20000)return 'Too heavy ('+u.gross+' g)'
  return u.def.hands===2||length>600||u.gross>5000?2:1
}
// The notice for a refusal. Its English name stays the reason that events carry.
const refusals:Record<string,StaticKey>={'Move closer':'connections.notice.move-closer-and-try-again','No clear grip':'interaction.prompt.no-grip',
  'Hands occupied':'interaction.prompt.hands-full','Blocked exit':'interaction.prompt.way-blocked','Fixed or locked':'interaction.prompt.fixed'}
export function explain(reason:string,unit:ReturnType<Inventory['get']>){
  if(unit&&reason.startsWith('Too large'))return ref('interaction.prompt.too-large',{length:Math.max(...unit.def.size)})
  if(unit&&reason.startsWith('Too heavy'))return ref('interaction.prompt.too-heavy',{mass:unit.gross})
  return fixed(refusals[reason]??'interaction.prompt.no-grip')
}
export function obstructed(ctx:Context,box:Box3){
  const centre=box.getCenter(new V()),size=box.getSize(new V())
  return ctx.physics.blocked(centre.x,box.min.y,centre.z,Math.hypot(size.x,size.z)/2,size.y,'arm')
}
export function landing(ctx:Context,p:Profile,start:M,blocked:(box:Box3)=>boolean){
  const {player,physics}=ctx
  for(const offset of [0,Math.PI/2,-Math.PI/2,Math.PI]){
    const [x,z]=local(player.x,player.z,player.heading+offset,-.48,-.32)
    const y=physics.height(x,z)
    if(!Number.isFinite(y)||physics.wet(x,z)||Math.abs(player.y-y)>.21||physics.blocked(x,player.y+.08,z,.26,.38))continue
    const end=start.clone().setPosition(x,y,z)
    end.elements[13]+=y-bounds(p,end).min.y+(p.mode==='bag'?.009:0)
    const from=point(start),to=point(end)
    const sample=(t:number)=>t===1?end.clone():start.clone().setPosition(from.clone().lerp(to,t).setY(from.y+(to.y-from.y)*t*t))
    let prev=bounds(p,start),clear=true
    for(let i=1;i<=24;i++){
      const next=bounds(p,sample(i/24))
      prev.union(next).expandByScalar(.004)
      if(blocked(prev)||obstructed(ctx,prev)){clear=false;break}
      prev=next
    }
    if(clear)return {sample,end,y}
  }
}

// Sample the two posed thighs as tapered capsules in the load frame. A
// hanging bag can extend much farther below the grip than a tray. Raise
// the grip with the lap before trying the normal transport offsets.
export function lapRise(body:import('../character-animation/rig.ts').Body,p:Profile,pose:M){
  if(p.minimum!==2)return 0
  const inv=pose.clone().invert(),box=bounds(p,new M())
  let rise=0
  for(const side of ['L','R']){
    const hip=body.bones['Thigh'+side].getWorldPosition(new V()).applyMatrix4(inv)
    const knee=body.bones['Shin'+side].getWorldPosition(new V()).applyMatrix4(inv)
    for(let j=0;j<=12;j++){
      const at=hip.clone().lerp(knee,j/12),radius=.114-.024*j/12
      const dx=Math.max(0,box.min.x-at.x,at.x-box.max.x),dz=Math.max(0,box.min.z-at.z,at.z-box.max.z)
      const h2=radius*radius-dx*dx-dz*dz
      if(h2>0)rise=Math.max(rise,at.y+Math.sqrt(h2)+.004-box.min.y)
    }
  }
  return rise
}
