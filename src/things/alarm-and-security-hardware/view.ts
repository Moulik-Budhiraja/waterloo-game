import {Group,Mesh,MeshStandardMaterial,Vector3} from 'three'
import type {Context} from '../feature-modules/index.ts'
import type {AudioService} from '../audio-system/index.ts'
import {readAsset,partsFor,shapesFor,socketsFor,costFor,loadLevel} from '../asset-pipeline/index.ts'
import {bind,describe} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Fire,Mount} from './index.ts'
import {sound} from './audio.ts'
import type {station} from './action.ts'
export async function assemble(ctx:Context,fire:Fire,mounts:Mount[],action:ReturnType<typeof station>,signal:AbortSignal){
  const root=new Group(),cleanup:(()=>void)[]=[],updates:(()=>void)[]=[],ready:Promise<unknown>[]=[]
  const release=()=>{root.removeFromParent();while(cleanup.length)cleanup.pop()!()}
  const library=ctx.get<{open():Materials}>('material-library')
  const materials=library?.open()
  if(materials)cleanup.push(()=>materials.release())
  try{
    await materials?.ready.catch(()=>{})
    for(const m of mounts){
      const url='/assets/things/'+ctx.id+'/'+m.kind+'/manifest.json'
      const asset=readAsset(await (await fetch(url,{signal})).json())
      const state={instance:m.id}
      const parts=partsFor(asset,state),sockets=socketsFor(asset,state)
      if(!parts.length||!shapesFor(asset,state).length||!sockets.some(s=>s.id==='mount')||
        !costFor(asset,'standard',0,state,1).triangles)throw Error('Invalid fitting '+m.id)
      const model=await loadLevel(asset,'standard',0,signal)
      cleanup.push(model.release)
      const {scene}=model
      root.add(scene)
      scene.position.copy(m.point);scene.rotation.y=m.yaw
      if(m.kind==='detector'||m.kind==='domestic')scene.rotation.set(Math.PI/2,0,0)
      const guard=model.parts.get('guard'),handle=model.parts.get('handle'),lens=model.parts.get('lens')
      for(const part of parts){
        const mesh=model.parts.get(part.id)
        if(!(mesh instanceof Mesh))throw Error('Missing rigid mesh '+part.id)
        mesh.castShadow=true;mesh.receiveShadow=true
        if(materials?.pack){
          const family=part.id==='lens'?'glass':part.id==='gong'||m.id==='stand'?'metals':'plastics'
          describe(family)
          const binding=bind(mesh,{owner:ctx.id,part:m.id+'/'+part.id,family,...(family==='glass'?{opacity:.78}:{})},materials)
          cleanup.push(()=>binding.release())
        }
      }
      const cue=sound(ctx.get<AudioService>('audio-system'),ctx.id,m,fire)
      if(cue){cleanup.push(()=>cue.dispose());ready.push(cue.ready)}
      const pivot=new Vector3(0,.012,.04)
      updates.push(()=>{
        const d=fire.device(m.id),p=fire.snapshot(m.circuit)
        scene.visible=d?.condition!=='removed'&&d?.condition!=='detached'
        const live=d?.condition==='intact'&&p&&p.power!=='absent'&&p.mode!=='idle'
        cue?.update(!!live&&p?.mode!=='silenced')
        if(guard)guard.position.z=-action.pose(m).guard
        if(handle){
          handle.rotation.x=-action.pose(m).angle
          handle.position.copy(pivot).applyQuaternion(handle.quaternion).negate().add(pivot)
        }
        if(lens instanceof Mesh&&lens.material instanceof MeshStandardMaterial){
          lens.material.emissive.setHex(0xfff6ec)
          lens.material.emissiveIntensity=live&&(matchMedia('(prefers-reduced-motion: reduce)').matches||fire.time%1<.08)?2:0
        }
      })
    }
    signal.throwIfAborted()
    return {root,release,update(){for(const fn of updates)fn()},audio:Promise.allSettled(ready)}
  }catch(e){release();throw e}
}
