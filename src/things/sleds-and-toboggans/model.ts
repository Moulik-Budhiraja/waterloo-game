import {Mesh,Group,MeshStandardMaterial,Vector3} from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {bind,plane,surfaceAt} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {pairedProfile} from '../pick-up-and-hold/carry.ts'
import {both} from '../held-props-and-grips/profiles.ts'

export const issuer='sleds-and-toboggans'
export const forms=['saucer','toboggan','carpet','wood'] as const
export type Form=typeof forms[number]
export function finish(seed:number){
  return {colour:['#B63828','#275E9F','#E9AE2E','#28786C'][seed>>>5&3],
    wear:(['clean','used','used','worn'] as const)[seed>>>7&3]}
}
export function describe(asset:ReturnType<typeof readAsset>,instance:string){
  const state={instance},parts=partsFor(asset,state),shapes=shapesFor(asset,state),sockets=socketsFor(asset,state)
  const size=asset.levels[0].bounds
  const profile=pairedProfile('box',size)
  profile.kind=asset.model
  profile.centre=[0,-.32,.50]
  const nose=shapes.filter(s=>asset.model==='carpet'&&s.type==='box'&&s.center[2]<-.33)
  const rest=nose.map(s=>s.center[1])
  // The four-millimetre contact sheet starts at the underside.
  for(const s of shapes)if(asset.model==='carpet'&&s.type==='box'&&s.part==='body'){
    s.center=[s.center[0],s.center[1]+(.004-.000762)/2,s.center[2]]
  }
  profile.parts=shapes.flatMap(s=>{
    if(s.type!=='box')return []
    const q=s.rotation,centre=new Vector3(...s.center)
    const [x,y,z]=s.size
    const ry=Math.abs(2*q[0]*q[3]),rz=Math.abs(1-2*q[0]*q[0])
    const extent:[number,number,number]=[x,y*rz+z*ry,y*ry+z*rz]
    return [{part:s.part+'-'+s.id,centre:centre.toArray(),size:extent}]
  })
  function curve(t:number){
    nose.forEach((s,i)=>{
      const part=profile.parts.find(p=>p.part===s.part+'-'+s.id)!
      s.center[1]=rest[i]+(.004-.000762)/2+.04*t*((-s.center[2]-.33)/.14)**2
      part.centre[1]=s.center[1]
    })
  }
  if(asset.model==='saucer')profile.parts.push({part:'dish',centre:[0,.0525,0],size,cylinder:true})
  profile.patches=both(sign=>{
    const patch=profile.patches[sign>0?'R':'L']
    const grip=sockets.find(s=>s.id===(sign>0?'grip-right':'grip-left'))!
    return {...patch,part:'handles-piece-'+(sign<0?0:asset.model==='carpet'?1:asset.model==='wood'?4:3),
      point:grip.center,pad:[-sign*.042,-.084,asset.model==='saucer'?.058:asset.model==='toboggan'?.084:.04],inferred:false}
  })
  return {profile,parts,shapes,sockets,curve,mass:Math.round(1000*parts.reduce((n,p)=>n+p.mass,0)),
    size:size.map(n=>Math.ceil(n*1000)) as typeof size,cost:asset.levels.map((_,i)=>costFor(asset,'stock',i,state,1))}
}
async function decode(form:Form,seed:number,id:string,materials:Materials,signal:AbortSignal,level=0){
  const asset=readAsset(await (await fetch('/assets/things/'+issuer+'/'+form+'/manifest.json',{signal})).json())
  const info=describe(asset,id),loaded=await loadLevel(asset,'stock',level,signal)
  const root=new Group(),bindings:ReturnType<typeof bind>[]=[],paint:MeshStandardMaterial[]=[]
  const curlers:((t:number)=>void)[]=[]
  const originals=new Set<MeshStandardMaterial>()
  function dispose(){
    root.removeFromParent()
    bindings.forEach(b=>b.release())
    loaded.release()
    originals.forEach(m=>m.dispose())
  }
  function tint(n:number){
    const {colour,wear}=finish(n)
    paint.forEach(m=>m.color.set(colour))
    bindings.forEach(b=>b.update({wear,seed:n}))
  }
  try{
    root.add(loaded.scene)
    for(const [part,node] of loaded.parts)node.traverse(o=>{
      if(!(o instanceof Mesh))return
      o.castShadow=o.receiveShadow=true
      originals.add(o.material)
      const mat=o.material=o.material.clone() as MeshStandardMaterial
      const painted=['plastics','paint'].includes(mat.name)
      if(painted)paint.push(mat)
      mat.metalness=mat.name==='metals'?1:0
      bindings.push(bind(o,{owner:issuer,part,family:mat.name==='paint'?'wood':mat.name,
        frame:plane([0,0,0],[0,0,-1],[1,0,0]),contact:part==='handles'||part==='runners'?1:0},materials))
      if(surfaceAt({object:o}).owner!==issuer)throw Error('Unbound finish')
      if(form==='carpet'&&part==='body'){
        const pos=o.geometry.attributes.position,rest=pos.clone()
        let last=0
        curlers.push(t=>{
          if(t===last)return
          last=t
          for(let i=0;i<pos.count;i++){
            const f=Math.max(0,(-rest.getZ(i)-.33)/.14)
            pos.setY(i,rest.getY(i)+.04*t*f*f)
          }
          pos.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere()
        })
      }
    })
    tint(seed)
    let last=0
    function curl(t:number){
      if(t===last)return
      last=t
      info.curve(t)
      curlers.forEach(f=>f(t))
    }
    return {root,info,tint,dispose,hide(part:string){const node=loaded.parts.get(part);if(node)node.visible=false},curl,level,eligible:asset.levels[1].eligible}
  }catch(error){dispose();throw error}
}

// Only the carpet's coplanar reduction is eligible. Keep the pickup root
// stable when the display mesh changes, including while a grip is active.
export async function model(form:Form,seed:number,id:string,materials:Materials,signal:AbortSignal,level=0){
  const full=await decode(form,seed,id,materials,signal,level)
  let low:typeof full|undefined
  try{
    if(!level&&full.eligible)low=await decode(form,seed,id,materials,signal,1)
    signal.throwIfAborted()
  }catch(e){full.dispose();low?.dispose();throw e}
  const root=new Group()
  let current=full
  root.add(full.root)
  return {root,info:full.info,get level(){return current.level},
    hide(part:string){full.hide(part);low?.hide(part)},
    detail(pixels:number){
      const next=low&&pixels<80?low:full
      if(current!==next){root.remove(current.root);root.add(next.root);current=next}
    },
    tint(n:number){full.tint(n);low?.tint(n)},
    curl(t:number){full.curl(t);low?.curl(t)},
    dispose(){root.removeFromParent();full.dispose();low?.dispose()}
  }
}
