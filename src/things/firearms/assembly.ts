import * as T from 'three'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {bind,describe,plane,surfaceAt,type openMaterials} from '../material-library/index.ts'
import {finish,keys,service} from './index.ts'

type Materials=ReturnType<typeof openMaterials>
export type Pose={key:string,level:number,wear?:number,missing?:boolean,open?:boolean}
export async function assembly(pose:Pose,materials:Materials,signal:AbortSignal){
  const {key,level,missing,open}=pose
  if(!keys.includes(key)||missing&&!service.describe(key)?.magazine||open&&!key.endsWith('-case'))throw Error('Unsupported pose')
  const response=await fetch('/assets/things/firearms/'+key+'/manifest.json',{signal})
  if(!response.ok)throw Error('Missing manifest')
  const a=readAsset(await response.json())
  signal.throwIfAborted()
  const gun=service.describe(key)
  if(a.model!==key||a.item!=='firearms'||a.clips.length||a.slots.length!==1||a.slots[0].id!=='finish'||
    gun&&(!['grip','support','front','action','case','holster'].every(k=>a.sockets.some(s=>s.id===k))||
    a.sockets.some(s=>s.id==='magazine')!==!!gun.magazine))throw Error('Invalid assembly')
  const state={instance:key,removed:missing?['magazine']:[]}
  const active=partsFor(a,state),shapes=shapesFor(a,state),sockets=socketsFor(a,state)
  const glb=await loadLevel(a,'base',level,signal)
  const cleanup=[glb.release]
  const release=()=>{while(cleanup.length)cleanup.pop()!()}
  try{
    signal.throwIfAborted()
    const cost=costFor(a,'base',level,state,1)
    let triangles=0
    const matrices=a.parts.map(part=>{
      const pivot=new T.Vector3(...part.pivot)
      const m=new T.Matrix4()
      if(open&&part.id==='lid'){
        m.makeTranslation(pivot).multiply(new T.Matrix4().makeRotationZ(-105*Math.PI/180))
          .multiply(new T.Matrix4().makeTranslation(pivot.clone().negate()))
      }
      return m
    })
    const ranges:Record<string,number[]>={}
    const surfaces=[]
    for(const [id,obj] of glb.parts){
      obj.visible=active.some(p=>p.id===id)
      if(!(obj instanceof T.Mesh)||!obj.visible)continue
      const mesh=obj as T.Mesh<T.BufferGeometry,T.Material>
      const g=mesh.geometry,index=g.index!,tag=g.getAttribute('_piece'),pos=g.getAttribute('position')
      if(!tag||!index||!g.getAttribute('color'))throw Error('Missing part attributes')
      const live:number[]=[]
      for(let j=0;j<index.count;j+=3){
        const i=tag.getX(index.getX(j)),part=a.parts[i].id
        if(!active.some(p=>p.id===part))continue
        const indices=[index.getX(j),index.getX(j+1),index.getX(j+2)]
        if(indices.some(v=>tag.getX(v)!==i))throw Error('Mixed triangle')
        ;(ranges[part]??=[]).push(live.length)
        live.push(...indices)
      }
      g.setIndex(live)
      triangles+=live.length/3
      const normal=g.getAttribute('normal')
      if(open)for(let i=0;i<pos.count;i++){
        const m=matrices[tag.getX(i)]
        const p=new T.Vector3().fromBufferAttribute(pos,i).applyMatrix4(m)
        const n=new T.Vector3().fromBufferAttribute(normal,i).transformDirection(m)
        pos.setXYZ(i,p.x,p.y,p.z)
        normal.setXYZ(i,n.x,n.y,n.z)
      }
      g.computeBoundingSphere()
      mesh.castShadow=mesh.receiveShadow=true
      const original=mesh.material
      const material=mesh.material=original.clone()
      cleanup.push(()=>{mesh.material=original;material.dispose()})
      const family=(key==='field'&&id==='action'||key==='club'&&id==='frame')?'wood':
        id==='shell'||id==='tray'?'fabric':id==='frame'||id==='lid'||id==='token'||id==='bow'?'plastics':'metals'
      const exposed=id==='latch'
      const descriptor={owner:'firearms',part:id,family,seed:37,wear:finish(pose.wear??37),
        roughness:family==='plastics'?.52:family==='metals'&&!exposed?.44:describe(family).roughness,
        metalness:exposed?1:0,frame:plane([0,0,0],[0,0,1],[0,1,0])}
      const handle=bind(mesh,descriptor,materials)
      cleanup.push(handle.release)
      surfaces.push(surfaceAt({object:mesh}))
    }
    if(active.some(p=>!ranges[p.id]))throw Error('Missing part range')
    const transform=(id:string)=>matrices[a.parts.findIndex(p=>p.id===id)]
    const contacts=shapes.map(s=>{
      const m=transform(s.part)
      return {...s,center:new T.Vector3(...s.center).applyMatrix4(m).toArray(),
        rotation:new T.Quaternion().setFromRotationMatrix(m).multiply(new T.Quaternion(...s.rotation)).toArray()}
    })
    return {root:glb.scene,release,details:{key,level,active:active.map(p=>p.id),contacts,sockets,surfaces,
      cost:{...cost,triangles},bounds:a.levels[level].bounds},ranges}
  }catch(e){release();throw e}
}
