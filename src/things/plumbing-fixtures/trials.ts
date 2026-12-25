import type {Plumbing,Context} from './index.ts'
import {origin} from './index.ts'
import {stock} from './stock.ts'
import {Vector3,Quaternion} from 'three'
import type {Pose,Room,Vec} from '../furniture-asset-contract/index.ts'

export function trial(api:Plumbing,key:string,angle=0){
 const def=api.definition(key),s=stock[key],{width:w,height:h,depth:d}=s
 const rotation=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),angle)
 const pose:Pose={center:[3,0,s.kind==='kitchen'?.03:0],rotation:rotation.toArray()}
 const world=(v:Vec)=>new Vector3(...v).multiplyScalar(.001).applyQuaternion(rotation).add(new Vector3(...pose.center)).toArray()
 const context:Context={room:{instance:key,support:{id:def.data.supports[0],pose:origin,ancestors:[],gap:()=>0},
  connected:true,required:def.data.points.map(p=>p.id),obstacles:[],route:()=>true},backing:true,service:world(s.points.service),
  branch:[1000],envelope:[w,h,d],side:s.hand,cut:[450,30,370],turn:900,circulation:900}
 const fit=(change:Partial<Context>={},room:Partial<Room>={})=>api.fit(def,pose,{...context,...change,room:{...context.room,...room}})
 function obstacle(center:Vec,size:Vec):Room['obstacles'][number]{
  return {kind:'solid',id:'wall',type:'box',center:world(center),size:size.map(n=>n/1000) as Vec,rotation:pose.rotation}
 }
 function audit(){
  const verdicts:Record<string,string[]>={}
  function check(name:string,expected:string,...args:Parameters<typeof fit>){
   const r=fit(...args)
   verdicts[name]=r.reasons
   if(expected?!r.reasons.includes(expected):!r.ok)throw Error(key+' '+name+' '+JSON.stringify(r.reasons))
  }
  check('fit','')
  const qDepth=s.points.seat&&s.kind!=="level"?100:d
  for(const mm of [0,1])check('wall'+mm,mm?'blocked':'',{},{
   obstacles:[obstacle([w/2+5-mm,1500,qDepth/2],[10,3000,qDepth])]})
  for(const mm of [1,2])check('gap'+mm,mm===1?'':'unsupported',{},{
   support:{...context.room.support,gap:()=>mm/1000}})
  check('exit','unavailable',{},{route:(_,__,side)=>side!=='exit'})
  check('missing mount','unsupported',{backing:false})
  check('anchor','service',{service:world([0,0,2000])})
  const box:Record<string,Vec>={compact:[700,2000,700],narrow:[500,2000,400],curtain:[800,2200,800]}
  if(box[s.kind])check('trial','',{envelope:box[s.kind]})
  if(s.kind==='kitchen'){
   check('uncut','cutout',{cut:undefined});check('wrong hand','cutout',{side:-s.hand})
  }
  if(s.kind==='alcove'){
   check('limit','',{branch:[1200,1200]});check('long','branch',{branch:[1200,1201]})
  }
  if(s.points.drawer)check('halfway','blocked',{},{
   obstacles:[obstacle([-w/4,550,d-29.5+93.75],[10,10,10])]})
  if(s.kind==='glass')check('slider','blocked',{},{obstacles:[obstacle([200,1000,d-16],[10,10,10])]})
  if(s.kind==='level')check('seat','occupied',{occupied:true})
  return {key,angle,span:angle?[d,w]:[w,d],verdicts}
 }
 return {fit,audit,pose,context,def}
}
