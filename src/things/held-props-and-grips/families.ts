import {Matrix4 as M,Quaternion as Q,Vector3 as V} from 'three'
import type {Body,Side} from '../character-animation/rig.ts'
import {base,basis,both,defaults,frame,rotation,sign,socket,type Patch,type Point,type Profile,type Solid} from './profiles.ts'

export const opposite=(side:Side)=>side==='L'?'R':'L'
const part=(part:string,centre:Point,size:Point):Solid=>({part,centre,size})
const bar=(s:number,name:string,point:Point,under=false):Patch=>{
  const d=under?-1:1
  // Bring the cuff around the side edge rather than under the centre.
  // The thumb becomes the highest vertex on this fixed hand silhouette.
  const q=new Q().setFromRotationMatrix(new M().makeBasis(new V(0,s*d,0),new V(0,0,1),new V(s*d,0,0)))
  if(under)q.premultiply(new Q().setFromAxisAngle(new V(0,1,0),s*1.18))
  return {part:name,point,shape:under?'flat':'bar',normal:[0,d,0],tangent:[1,0,0],inferred:true,
    pad:[-s*(under?.03975:.036),-.084,-.012],rotation:q.toArray()}
}
const vertical=(s:number,name:string,point:Point):Patch=>({...defaults[1].patches[s===1?'R':'L'],
  part:name,point,shape:'bar',normal:[s,0,0],tangent:[0,1,0]})
const grip=(s:number,name:string,point:Point):Patch=>({...defaults[2].patches[s===1?'R':'L'],part:name,point})
const loop=(s:number,x:number):Patch=>{
  const patch=bar(s,s===1?'right':'left',[s*x,.015,0])
  return {...patch,pad:[-s*(x<.02?.040:.036),-.084,-.012],shape:'hook',tangent:[0,0,1],
    rotation:new Q().setFromAxisAngle(new V(0,1,0),s*Math.PI/2).multiply(new Q(...patch.rotation)).toArray()}
}
function duffel(kind:string,width:number,spread:number,paired:boolean):Profile{
  return {...base,kind,variant:paired?'spread':'default',mode:'hockey',minimum:paired?2:1,
    centre:paired?[0,kind==='grocery'?-.39:-.34,kind==='grocery'?.32:.35]:[.34,-.50,.08],
    parts:[part('body',[0,-.2025,0],[width,.195,.175]),
      ...[-1,1].map(s=>part(s===1?'right':'left',[s*spread,0,0],[.03,.03,.146]))],
    patches:both(s=>loop(s,spread))}
}
export function tray(width:number,depth:number,payload:Solid[]=[]):Profile{
  if(!(width>.05&&depth>0))throw Error('Tray needs alternate handles')
  return {...base,kind:'tray',mode:'tray',minimum:2,centre:[0,-.34,.36],
    parts:[part('base',[0,.009,0],[width,.018,depth]),...payload],
    patches:both(s=>bar(s,'base',[s*(width/2-.025),0,0],true))}
}
export function stroller(span:number):Profile{
  if(span<.36)throw Error('Outside padded span')
  return {...base,kind:'stroller',mode:'stroller',minimum:2,centre:[0,-.414,.32],attachment:'control',release:'control',
    parts:[part('rail',[0,0,0],[span,.03,.03])],patches:both(s=>bar(s,'rail',[s*.18,.015,0]))}
}
export const satchelPair={centre:[0,-.39,.32] as Point,patches:both(s=>grip(s,s===1?'grip':'outer',[0,.3465,s*.093]))}
const book=(variant:string,width:number,height:number,depth:number):Profile=>{
  const stack=variant==='default',closed=variant==='closed'
  return {...base,kind:'books',variant,mode:variant==='open'?'pages':'book',minimum:closed?1:2,
    centre:stack?[0,-.33,.33]:closed?[.22,-.32,.24]:[0,-.22,.34],
    parts:[part('covers',[0,height/2,0],[width,height,depth])],
    patches:both(s=>bar(s,'covers',[s*(width/2-.025),0,variant==='open'?.08:0],true))}
}
const pack:Profile={...base,kind:'pack',mode:'pack',attachment:'back',minimum:0,centre:[0,0,0],
  parts:[part('shell',[0,-.04,.215],[.36,.45,.26]),
    ...[-1,1].map(s=>part(s===1?'WebR':'WebL',[s*.144,.173,-.112],[.046,.10,.046]))],
  // Measured from models.py. Follow the first 120 mm of the front polyline
  // from the crest through (145,1484,-97) to the outer face of the webbing.
  patches:both(s=>({...vertical(s,s===1?'WebR':'WebL',[s*.167,.173,-.112]),shape:'strap',pad:[-s*.032,-.084,-.012],
    rotation:new Q().setFromAxisAngle(new V(1,0,0),-Math.PI/2).toArray()}))}
const shovel:Profile={...base,kind:'shovel',mode:'shovel',centre:[0,-.31,.32],minimum:2,
  parts:[part('end',[.2,0,0],[.03,.03,.15]),part('shaft',[-.275,0,0],[.81,.03,.03]),
    part('blade',[-.755,0,0],[.26,.023,.224])],
  patches:{L:bar(-1,'shaft',[-.2,.015,0]),R:{...loop(1,.2),part:'end'}}}
export const families:Profile[]=[
  {...base,mode:'umbrella',kind:'umbrella',centre:[.27,-.16,.26],clearance:.406,
    parts:[part('handle',[0,0,0],[.04,.14,.04]),part('shaft',[0,.242,0],[.016,.344,.016]),
      part('canopy',[0,.443,0],[1,.074,1])],patches:both(s=>vertical(s,'handle',[s*.02,0,0]))},
  {...base,mode:'umbrella',kind:'umbrella',variant:'folded',centre:[.34,-.5,.08],
    parts:[part('handle',[0,0,0],[.04,.14,.04]),part('fold',[0,-.275,0],[.076,.41,.076])],
    patches:both(s=>vertical(s,'handle',[s*.02,0,0]))},
  {...defaults[2],variant:'outer',patches:both(s=>({
    ...grip(s,'outer',[0,.3465,-.093]),pad:[-s*.0415,-.084,-.012]}))},
  {...defaults[2],variant:'inner',patches:both(s=>bar(s,'grip',[0,.3465,.093]))},
  pack,{...pack,variant:'single'},
  {...base,kind:'pack',variant:'haul',mode:'bag',centre:[.34,-.50,.08],
    parts:[part('shell',[0,-.04,.215],[.36,.45,.26]),part('loop',[0,.219,.19],[.092,.018,.018])],
    patches:both(s=>({...grip(s,'loop',[0,.228,.19]),pad:[-s*.032,-.084,-.012]}))},
  duffel('grocery',.30,.015,false),duffel('grocery',.30,.09,true),
  {...base,kind:'lead',mode:'leash',attachment:'control',release:'tether',centre:[.29,-.38,.22],
    parts:[part('loop',[0,0,0],[.03,.11,.03])],patches:both(s=>vertical(s,'loop',[s*.015,0,0]))},
  stroller(.48),tray(.41,.28,[part('dish',[0,.04,0],[.192,.044,.192])]),
  book('default',.425,.270,.29),book('closed',.19,.07,.25),book('open',.38,.07,.25),shovel,
  duffel('hockey',.48,.015,false),duffel('hockey',.85,.18,true),
  {...base,kind:'hockey',mode:'hockey',variant:'sling',minimum:0,attachment:'shoulder',centre:[.415,-.616,-.405],
    parts:[part('bag',[0,0,0],[.24,.27,.85]),part('pad',[-.270,.676,-.405],[.06,.03,.13])],
    patches:both(s=>vertical(s,'pad',[-s*.270,.676,-.405]))},
  {...base,kind:'hockey',mode:'hockey',variant:'wheels',attachment:'control',release:'control',
    centre:[.34,-.5,.08],parts:[part('pull',[0,0,0],[.18,.03,.03])],patches:both(s=>bar(s,'pull',[0,.015,0]))}
]
export function adapt(p:Profile,side:Side,hands:number):Profile|undefined{
  if(p.variant==='sling'&&side==='L')return {...p,parts:p.parts.map(o=>({...o,centre:[-o.centre[0],o.centre[1],o.centre[2]]}))}
  if(p.mode==='shovel'&&side==='L')return {...p,parts:p.parts.map(o=>({...o,centre:[-o.centre[0],o.centre[1],o.centre[2]]})),
    patches:{R:bar(1,'shaft',[.2,.015,0]),L:{...loop(-1,.2),part:'end'}}}
  if(hands<=p.minimum||p.attachment==='back')return p
  const pair=p.kind==='satchel'?satchelPair:p.pair
  if(pair)return {...p,...pair,minimum:2}
  if(p.kind==='grocery')return families.find(x=>x.kind===p.kind&&x.variant==='spread'&&x.minimum===hands)
  // A second rated hockey handle is a separate registration. Never
  // extrapolate one from the length of a short or single-loop bag.
}
export function worn(h:Body,p:Profile,side:Side){
  const chest=h.bones.Chest,signum=sign(side)
  const yoke=frame(chest.getWorldPosition(new V()),chest.getWorldQuaternion(new Q()).normalize())
  if(p.attachment==='shoulder')return yoke.multiply(new M().makeTranslation(signum*.415,-.423,.405))
  if(p.variant!=='single')return yoke
  return yoke.multiply(new M().makeTranslation(.08*signum,-.04,.20))
    .multiply(new M().makeRotationZ(-.12*signum)).multiply(new M().makeTranslation(0,.04,-.20))
}
export function webbing(h:Body){
  return frame(h.bones.Chest.getWorldPosition(new V()),h.bones.Chest.getWorldQuaternion(new Q()).normalize())
}
export function leadPath(handle:V,ring:V){
  const distance=handle.distanceTo(ring),sag=Math.min(distance*.32,Math.max(.055,Math.min(.24,.42-.24*distance)))
  return Array.from({length:13},(_,i)=>{
    const t=i/12,v=handle.clone().lerp(ring,t)
    v.y-=4*t*(1-t)*sag
    return v
  })
}

export type Use={kind:'ear'|'camera'|'mouth'|'work',ray?:V,pitch?:number,roll?:number,pose?:M,lip?:V}
export function usePose(h:Body,p:Profile,side:Side,use:Use){
  const {shoulders,forward,right}=basis(h),s=sign(side)
  if(use.kind==='work')return use.pose?.clone()
  if(use.kind==='mouth'&&p.mode==='cup'){
    const q=new Q().setFromAxisAngle(new V(1,0,0),use.pitch??.776)
      .multiply(new Q().setFromAxisAngle(new V(0,0,1),s*(use.roll??.141)))
      .premultiply(rotation(new M().makeBasis(right,new V(0,1,0),forward.negate())))
    const lip=use.lip??new V(0,.07,.045)
    return frame(socket(h,'mouth').sub(lip.clone().applyQuaternion(q)),q)
  }
  if(p.mode!=='phone')return
  if(use.kind==='ear'){
    const ear=h.bones.Head.localToWorld(new V(s*.124,.074,0))
    // Tilt about the earpiece to clear the folded elbow limit.
    const q=h.bones.Head.getWorldQuaternion(new Q()).normalize()
      .multiply(new Q().setFromAxisAngle(new V(1,0,0),-.40)).multiply(new Q().setFromAxisAngle(new V(0,1,0),-s*Math.PI/2))
    return frame(ear.sub(new V(0,.059,.00625).applyQuaternion(q)),q)
  }
  const back=use.ray?.clone().normalize().negate()
  if(!back?.lengthSq())return
  const x=new V(0,1,0).cross(back)
  if(x.lengthSq()<1e-9)x.copy(right).projectOnPlane(back)
  x.normalize()
  const q=rotation(new M().makeBasis(x,back.clone().cross(x),back))
  return frame(shoulders.addScaledVector(right,s*.14).addScaledVector(forward,.42)
    .sub(new V(...p.patches[side].point).applyQuaternion(q)),q)
}
