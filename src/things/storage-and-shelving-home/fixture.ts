import type {Definition,Room,Vec} from '../furniture-asset-contract/index.ts'
import {origin,type Context} from './index.ts'
import {rotation,mm} from './catalogue.ts'

// Detached surveyed clearance evidence. No city records or inventory writes.
export type Controls={gap?:number,exit?:boolean,entry?:boolean,backing?:Context['backing'],blocked?:string,
 obstacles?:Room['obstacles'],arm?:'left'|'right',height?:number}
export function box(id:string,pos:Vec,size:Vec,kind:Room['obstacles'][number]['kind']='solid'):Room['obstacles'][number]{
 return {id,type:'box',center:mm(pos),size:mm(size),rotation,kind}
}
export function fixture(def:Definition,c:Controls={}):Context{
 const pose=origin(def.asset.model)
 if(c.height!==undefined)pose.center[1]=c.height/1000
 const blocked=def.asset.sockets.find(s=>s.id===c.blocked)
 const room:Room={instance:'sample-'+def.asset.model,support:{id:def.data.supports[0],pose:origin('floor'),ancestors:[],
  gap:p=>blocked&&blocked.center.every((n,i)=>Math.abs(n+pose.center[i]-p[i])<1e-7)?undefined:(c.gap??0)/1000},
  connected:true,route:(_,__,side)=>c[side]!==false,required:def.data.points.map(p=>p.id),obstacles:c.obstacles??[]}
 return {pose,room,continuous:true,backing:c.backing??'rated',rating:250000,reach:(_,hand)=>hand!==c.arm}
}
