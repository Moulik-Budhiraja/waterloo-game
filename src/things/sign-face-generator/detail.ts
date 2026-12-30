import * as T from 'three'
import {loadLevel, costFor, type readAsset} from '../asset-pipeline/index.ts'
import type {Part} from '../level-of-detail/index.ts'
import {project,type View} from '../level-of-detail/policy.ts'
import type {Face} from './catalogue.ts'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

export type Proof={digest:string,full:string,level:1|2,extent:number,signature:string}
type Asset=ReturnType<typeof readAsset>
export function signature(view:View,pose:T.Matrix4,state:string){
  return JSON.stringify([view.width,view.height,view.profile,view.pass,view.signature,
    view.camera.matrixWorldInverse.elements,view.camera.projectionMatrix.elements,pose.elements,state])
}
export function qualifies(test:Proof,f:Face,v:View,pose:T.Matrix4,state:string,extent:number){
  return (test.level===1||test.level===2)&&test.full===f.levels[0].digest&&test.digest===f.levels[test.level].digest&&
    Number.isSafeInteger(test.extent)&&test.extent>0&&Number.isFinite(extent)&&extent>=0&&extent<=test.extent&&
    signature(v,pose,state)===test.signature
}

// A streaming owner holds the preparation lease. Swapping only geometry keeps
// material uniforms, masks, owner identity and the object's transform intact.
export function detail(mesh:T.Mesh,asset:Asset,face:Face,instance:string,clamp:T.BufferGeometry|undefined,
                       state:()=>string,approved:Proof[]){
  const original=mesh.geometry,variant=face.entry.id
  const levels=new Map<number,{geometry:T.BufferGeometry,release:()=>void}>()
  const proofs=structuredClone(approved)
  const bounds=new T.Box3()
  const lifetime=new AbortController()
  let current=0,leases=0
  function update(){
    if(!original.boundingBox)original.computeBoundingBox()
    bounds.copy(original.boundingBox!).applyMatrix4(mesh.matrixWorld)
  }
  update()
  function apply(level:number){
    const prepared=levels.get(level)
    if(level&&!prepared)throw Error('Unprepared level')
    mesh.geometry=prepared?.geometry??original
    current=level
  }
  async function prepare(level:1|2,signal:AbortSignal){
    if(levels.has(level))return
    const token=AbortSignal.any([lifetime.signal,signal])
    const decoded=await loadLevel(asset,variant,level,token)
    let geometry:T.BufferGeometry|undefined
    try{
      token.throwIfAborted()
      if(levels.has(level))return
      const part=decoded.parts.get('panel')
      if(!(part instanceof T.Mesh))throw Error('Missing level panel')
      geometry=clamp?mergeGeometries([part.geometry,clamp]):part.geometry.clone()
      if(!geometry)throw Error('Invalid level geometry')
      // Inherit the actual shader channels of the full mesh, keyed by side
      // and region. A reduction can remove vertices but cannot add new ink.
      const src=original.getAttribute('uv1'),data=original.getAttribute('panelChannel')
      if(data){
        const table=new Map<number,number[]>()
        for(let i=0;i<src.count;i++)table.set(src.getX(i)*3+src.getY(i),[data.getX(i),data.getY(i),data.getZ(i)])
        const uv=geometry.getAttribute('uv1'),channels=new Float32Array(uv.count*3)
        for(let i=0;i<uv.count;i++){
          const row=table.get(uv.getX(i)*3+uv.getY(i))
          if(!row)throw Error('Unrecognised level region')
          channels.set(row,3*i)
        }
        geometry.setAttribute('panelChannel',new T.BufferAttribute(channels,3))
      }
      const held=geometry
      levels.set(level,{geometry:held,release:()=>held.dispose()})
      geometry=undefined
    }finally{geometry?.dispose();decoded.release()}
  }
  function clear(){
    apply(0)
    for(const value of levels.values())value.release()
    levels.clear()
  }
  function proof(test:Proof,v:View,extent=project(bounds,v)){
    return qualifies(test,face,v,mesh.matrixWorld,state(),extent)
  }
  const options=[0,1,2].map(level=>{
    const cost=costFor(asset,variant,level,{instance},1)
    return {level,triangles:cost.triangles+(clamp?.index?.count??0)/3,draws:cost.colourDraws,
      bytes:cost.downloadBytes,missing:0}
  })
  function part(area:string):Part{
    return {area,owner:face.entry.owner,instance,part:'panel',variant,revision:face.entry.revision,
      bounds,transform:mesh.matrixWorld,bindings:mesh.material,passes:['eye','shadow','reflection'],
      batch:face.levels[0].digest,apply,
      levels:options.filter(o=>!o.level||proofs.some(p=>p.level===o.level)).map(o=>({...o,
        limit:o.level?Math.max(...proofs.filter(p=>p.level===o.level).map(p=>p.extent)):Infinity,
        proof:v=>!o.level||levels.has(o.level)&&proofs.some(p=>p.level===o.level&&proof(p,v))})),
      async prepare(views,signal){
        leases++
        let done=false
        const release=()=>{if(!done){done=true;if(!--leases)clear()}}
        try{
          for(const p of proofs)if(views.some(v=>proof(p,v)))await prepare(p.level,signal)
          signal.throwIfAborted()
          return {release}
        }catch(e){release();throw e}
      }}
  }
  function inspect(v:View,extent=project(bounds,v)){
    const test=proofs.find(p=>levels.has(p.level)&&proof(p,v,extent))
    return {extent,level:test?.level??0,signature:signature(v,mesh.matrixWorld,state()),
      digest:face.levels[1].digest,full:face.levels[0].digest}
  }
  function dispose(){lifetime.abort();clear()}
  return {update,part,inspect,prepare,apply,dispose,proofs,options,get current(){return current}}
}
