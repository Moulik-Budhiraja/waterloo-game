import {Quaternion as Q,Vector3 as V} from 'three'
import type {Part,Vec} from '../physics-and-ragdoll/service.ts'

export const strokes={
  serve:['tennis',.59,.70,.92,20],hockey:['puck',.25,.45,.8,12],
  club:['golf',.6,.84,1.56,25],kick:['soccer',0,.25,.5,12],
  palm:['volleyball',0,.11,.33,6],bat:['baseball',0,.11,.33,12],
  racket:['tennis',0,.11,.33,12],paddle:['pickleball',0,.11,.33,12],
  badminton:['shuttle',0,.11,.33,12]
} as const
export type Stroke=keyof typeof strokes
export function reference(m:Stroke):Vec{
  switch(m){
    case 'serve':return [.2,2.565,-.35]
    case 'hockey':return [.7,.0127,-.55]
    case 'club':return [.52,.021335,-.6]
    case 'kick':return [.22,.11,-.4]
    case 'palm':return [.3,1.65,-.38]
    default:return [.78,1.05,-.52]
  }
}
// Tool space has its origin at the striking patch, -Z through the face.
export function implement(m:Stroke,sign=1){
  const parts:Part[]=[],grips:V[]=[]
  function box(material:string,half:Vec,offset:Vec=[0,0,0]){
    parts.push({id:material,material,shape:{kind:'box',half},offset})
  }
  function shaft(a:number,b:number,r=.015,material='shaft'){
    parts.push({id:material,material,shape:{kind:'capsule',radius:r,halfLength:(b-a)/2-r},offset:[0,(a+b)/2,0]})
  }
  let mass=1,depth=0
  if(m==='hockey'){
    mass=.45;depth=.012
    box('face',[.159,.0345,depth])
    const base=new V(-.695*sign,1.195,0),axis=new V(.557*sign,-1.206,0)
    grips.push(base.clone().addScaledVector(axis,.284),base)
    parts.push({id:'shaft',material:'shaft',shape:{kind:'box',half:[.016,axis.length()*.5475,.016]},
      offset:base.clone().addScaledVector(axis,.4265).toArray(),
      orientation:new Q().setFromUnitVectors(new V(0,1,0),axis.normalize()).toArray()})
  }else if(m==='club'){
    mass=.42;depth=.03
    box('face',[.05,.025,depth])
    parts[0].orientation=new Q().setFromAxisAngle(new V(0,0,1),2.79*sign).toArray()
    shaft(-1.075,-.02)
    grips.push(new V(0,-.895,0),new V(0,-.995,0))
  }else if(m==='bat'){
    mass=.9;depth=.033
    shaft(-.65,-.30);shaft(-.30,.20,depth,'face')
    grips.push(new V(0,-.47,0),new V(0,-.57,0))
  }else if(m==='palm'||m==='kick'){
    // Isolated owners without a registered anatomy supply a swept skin patch.
    depth=m==='kick'?.14:.03186
    box(m==='kick'?'boot':'palm',m==='kick'?[.0577,.0765,depth]:[.05785,.09446,depth])
    if(m==='palm')grips.push(new V(.01085*sign,.03446,-.02714))
  }else{
    const paddle=m==='paddle',length=paddle?.24:.53
    mass=paddle?.23:.30;depth=paddle?.006:.0015
    shaft(-length,-.148)
    grips.push(new V(0,-length+(paddle?.045:.08),0))
    const edge=(i:number,r:number,z:number):Vec=>[(.125-r)*Math.cos(i*Math.PI/12),(.16-r)*Math.sin(i*Math.PI/12),z]
    const vertices:Vec[]=[]
    for(let i=0;i<24;i++){
      for(const z of [-depth,depth])vertices.push(edge(i,.012,z))
      parts.push({id:'rim'+i,material:'rim',shape:{kind:'hull',vertices:
        [-.006,.006].flatMap(z=>[0,.012].flatMap(r=>[edge(i,r,z),edge(i+1,r,z)]))}})
    }
    parts.unshift({id:'face',material:'face',shape:{kind:'hull',vertices}})
  }
  return {mass,parts,grips,depth}
}
