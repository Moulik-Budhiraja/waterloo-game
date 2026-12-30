import {Matrix4} from 'three'
import {authored} from './authored.ts'
import type {Binding,Patch} from './service.ts'
import type {Point} from './index.ts'

// The crown is a line, never a rectangular walking surface. A provider
// without measured paving may offer a lean but cannot promise an exit.
export function rail(instance:string,pose:Matrix4,width:number,height:number,radius:number,
  owner:string,paving:boolean,level=0):Binding{
  const {path,crown,directions}=authored({kind:'rail',width,height,radius,spiked:false})
  const revision=JSON.stringify([width,height,radius,paving])
  const patches:Patch[]=directions!.map(({side,hands,exit,stance})=>{
    const profile={version:1 as const,owner,part:'tube',model:'rail',variant:'round',surface:'crown',
      source:revision,reason:owner==='fixture'?'inferred test only':'structural tube',material:'steel',
      date:'2026-12-25',floor:paving?0:null,triangles:[]}
    const common={...profile,side:String(side),parts:['tube'],states:['intact'],confidence:'interpreted',
      rotation:[0,0,0,1],normal:[0,1,0],polygon:path,edge:path,point:[0,crown!,0] as Point,
      radius,width,checkStance:true,rule:'round crown',feet:[stance.map((q,i)=>i===2?q*side:q)]}
    const marks:Patch['marks']=[{...common,key:'lean/'+side,kind:'lean'}]
    if(paving)marks.push({...common,key:'vault/'+side,kind:'vault',hands,crest:crown,depth:2*radius,
      exit:[0,height,-radius],landing:[0,0,side*exit[2]],checkLanding:true})
    return {profile,marks,local:new Matrix4().makeRotationY(side===1?0:Math.PI)}
  })
  return {owner,instance,pose,level,revision,parts:['tube'],variant:'round',patches}
}
