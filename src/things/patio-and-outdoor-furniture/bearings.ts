import {Matrix4,Quaternion,Vector3} from 'three'
import {extract,readProfile,slab,type Binding,type Point} from '../traversal-markup/index.ts'
import type {Definition,Placement} from '../furniture-asset-contract/index.ts'
import {item,type Model} from './catalogue.ts'

export function bearings(def:Definition,model:Model,placement:Placement,id:string,loaded:string[],broken:string[],busy:(k:string)=>boolean):Binding{
 const {asset,data}=def,source=def.key,patches:Binding['patches']=[]
 const socket=(k:string)=>asset.sockets.find(s=>s.id===k)!
 for(const p of data.points){
   if(p.verb!=='sit'||p.required.some(k=>broken.includes(k)))continue
   const seat=socket(p.socket),[x,y,z]=seat.center
   const [w,d]=model==='shell'?[.53,.49]:model==='sling'?[.46,.44]:model==='muskoka'?[.546,.54]:[.6,.65]
   const top=y-Number(model==='wicker'&&loaded.includes(p.id))*.015
   const slope=model==='muskoka'?-.045/.54:0
   const local=new Matrix4().makeRotationFromQuaternion(new Quaternion(...seat.rotation)).setPosition(x,0,z)
   const profile=readProfile({version:1,owner:item,model,variant:data.variant,part:p.part,surface:p.id,material:data.roles.find(r=>r.id===p.part)!.profile,
     date:'2026-12-25',reason:'Measured catalogue seat patch',source,triangles:slab(-w/2,w/2,d/2,d,top-slope*d/2,slope),floor:0,
     posture:p.profiles[0],complete:true,canCross:false,sockets:[{id:p.id,center:[0,top,0],size:[w,.001,d],rotation:[0,0,0,1]}]},source)
   const boards=Array.from({length:8},(_,i)=>{
     const z=(i-3.5)*.0675
     return [z-.0325,z+.0325]
   })
   patches.push({profile:model==='muskoka'?{...profile,slats:{boards}}:profile,marks:extract(profile,source),local})
 }
 if((model==='pair'||model==='family')&&!broken.length){
   const [w,h,d]=data.size.map(n=>n/1000)
   const profile=readProfile({version:1,owner:item,model,variant:data.variant,part:'top',surface:'top',material:'metal',date:'2026-12-25',
     reason:'Dining top',source,triangles:slab(-w/2,w/2,d/2,d,h),floor:0,table:true,complete:true,canCross:false},source)
   patches.push({profile,marks:extract(profile,source)})
 }
 const {q,xyz,level}=placement.place
 return {instance:id,owner:item,variant:data.variant,revision:source,level,pose:new Matrix4().compose(new Vector3(...xyz),new Quaternion(...q),new Vector3(1,1,1)),
   parts:asset.parts.map(p=>p.id),patches,occupied:busy,solids:asset.parts.flatMap(p=>p.shapes.flatMap(s=>s.type==='box'?[{id:p.id,center:s.center as Point,size:s.size as Point,rotation:s.rotation}]:[]))}
}
