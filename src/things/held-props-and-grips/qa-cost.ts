// The court and its contacts are frozen for a paired timing batch. Only an
// exactly repeated, previously cleared segment can reuse a collision query.
import {Matrix4,Vector3} from 'three'
import {fitContact,type Target} from '../character-animation/hands.ts'
import type {Body} from '../character-animation/rig.ts'
import {families} from './families.ts'
import {patchFrame} from './profiles.ts'
import type {Sweep} from './index.ts'

export function trayBatch(h:Body,world:Matrix4,sweep:Sweep,pairs:number){
  const a=h.bones.HandL,b=h.bones.HandR,m=new Matrix4()
  const profile=families.find(p=>p.kind==='tray')!
  const targets:Target[]=(['R','L'] as const).map(side=>{
    const clear:{a:Vector3,b:Vector3,r:number}[]=[]
    return {side,socket:'palm',object:'tray',part:'base',revision:1,level:'0',frame:world,
      local:patchFrame(h,side,profile.patches[side]),sweep:(a,b,r)=>{
        if(clear.some(v=>v.a.equals(a)&&v.b.equals(b)&&v.r===r))return
        const hit=sweep(a,b,r,'hand','0')
        if(hit)return hit.fraction
        if(clear.length<8)clear.push({a:a.clone(),b:b.clone(),r})
      }}
  })
  function batch(fit:boolean,count:number){
    const start=performance.now()
    for(let j=0;j<count;j++){
      a.updateWorldMatrix(true,false);b.updateWorldMatrix(true,false)
      m.copy(a.matrixWorld).invert().multiply(b.matrixWorld)
      if(fit)for(const t of targets)if(fitContact(h,t).status!=='fit')throw Error('tray contact lost')
    }
    return performance.now()-start
  }
  const rows=[]
  if(!pairs)batch(true,1)
  for(let i=0;i<pairs;i++){
    const control=batch(false,10000),loaded=batch(true,10000)
    rows.push({control,loaded,extra:loaded-control})
  }
  return rows
}
