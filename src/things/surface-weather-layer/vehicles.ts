import {DynamicDrawUsage,InstancedBufferAttribute,Vector3,type Object3D} from 'three'
import type {Motors} from '../../motors.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {Woods} from '../../trees.ts'
import {type Film,transmission,type Position} from './film.ts'
import {Path} from './motion.ts'
import type {Load,SurfaceStage} from './shader.ts'
import type {Winter} from './winter.ts'

// Matrix identity survives the parked -> occupied -> parked transition.
// The two distance tiers also share this identity, never a draw-slot number.
export const fleets=new WeakMap<object,Motors>()

export function fleet(owner:Motors,env:EnvironmentState,woods?:Woods,stage?:SurfaceStage){
  const buffers=owner.bins.map((mesh,i)=>{
    // Geometry owns the buffer. Reuse it on a host restart, clearing
    // the previous generation before the first render.
    const old=mesh.geometry.getAttribute('swRide')
    const a=old instanceof InstancedBufferAttribute&&old.count===mesh.instanceMatrix.count?
      old:new InstancedBufferAttribute(new Float32Array(3*mesh.instanceMatrix.count),3)
    a.array.fill(-1);a.needsUpdate=true
    a.setUsage(DynamicDrawUsage)
    mesh.geometry.setAttribute('swRide',a)
    owner.panes[i]?.geometry.setAttribute('swRide',a)
    return a
  })
  let carried=carrier(env,woods,stage)
  let latest=-Infinity,active=false
  function clear(){
    if(!active)return
    active=false;latest=-Infinity
    carried=carrier(env,woods,stage)
    for(const a of buffers){a.array.fill(-1);a.needsUpdate=true}
  }
  const invalidate=()=>{latest=-Infinity}
  function update(film:Film,solid:Winter){
    const now=film.instant
    // Once per committed tick, independent of mirrors and capture cameras.
    if(now===latest)return
    latest=now;active=true
    for(let i=0;i<owner.bins.length;i++){
      const a=buffers[i],bin=owner.bins[i]
      let dirty=false
      for(let n=0;n<bin.count;n++){
        const id=owner.receivers[i][n]
        if(!id)continue
        const v=id.elements,x=v[12],z=v[14],y=v[13]+[1.47,1.77,1.57,1.42][i%4]
        const frozen=carried(id,{x,y,z},film,solid,n>=owner.parked[i])
        const W=frozen?.wetness??-1,I=frozen?.ice??-1,S=frozen?.snowDepthM??-1
        if(a.getX(n)!==Math.fround(W)||a.getY(n)!==Math.fround(I)||a.getZ(n)!==Math.fround(S)){
          a.setXYZ(n,W,I,S);dirty=true
        }
      }
      if(dirty)a.needsUpdate=true
    }
  }
  return {update,invalidate,clear}
}

// A shared carrier for moving objects. Static items retain fragment-level
// shelter. Moving owners close an exposure segment at the roof or shoulder
// every 20 cm and use the carried value until the static solution catches up.
function carrier(env:EnvironmentState,woods?:Woods,stage?:SurfaceStage){
  type State=Position & {E:number,path:Path,carried:boolean,load?:Load}
  const states=new WeakMap<object,State>()
  return (id:object,p:Position,film:Film,solid:Winter,moving=true)=>{
    const {x,y,z}=p
    let state=states.get(id)
    if(!moving&&!state)return
    if(!state||Math.hypot(x-state.x,y-state.y,z-state.z)>.2){
      const {exposure}=env.at({x,y,z})
      const E=exposure==='covered'||exposure==='inside'?0:exposure==='unknown'?1:
        transmission(p,woods?.grid.around(x,z,32)??[])
      const path=state?.path??new Path(),face={A:E,B:E,up:1}
      const deposit=path.read(film,solid,360,face)??{wetness:film.sample(E,360),...solid.sample(E,E)}
      path.commit(film.instant,deposit,face)
      state={x,y,z,E,path,carried:!!state&&(state.carried||E!==state.E),load:state?.load}
      states.set(id,state)
    }
    const snow=stage?.snow
    state.load=snow?.ride(state.load,state.E)
    if(!state.carried)return
    const E=state.E
    const result=state.path.read(film,solid,360,{A:E,B:E,up:1})
    if(!result)return
    const target=solid.sample(E,E)
    if(state.load){
      result.snowDepthM=state.load.snowDepthM
      target.snowDepthM=snow!.ride(undefined,E)!.snowDepthM
    }
    if(result.wetness!==film.sample(E,360)||result.ice!==target.ice||result.snowDepthM!==target.snowDepthM)
      return result
    state.carried=false
  }
}

// A coach can be drawn by the same material as the terminal. Pass its
// actual model origin to the vertex shader instead of cloning a material.
export const travellers=new WeakMap<Object3D,Vector3>()
export function travel(root:Object3D,x:number,y:number,z:number){
  travellers.set(root,new Vector3(x,y,z))
}
export function movingParts(stage:SurfaceStage,env:EnvironmentState,woods?:Woods){
  let carried=carrier(env,woods,stage)
  const point=new Vector3(),u=stage.uniforms
  const seen=new Set<string>()
  function update(film:Film,solid:Winter){
    seen.clear()
    u.swMoving.value=0
    for(const root of stage.moving){
      const offset=travellers.get(root)
      if(!offset)continue
      root.updateWorldMatrix(true,false)
      point.copy(offset).applyMatrix4(root.matrixWorld)
      const value=carried(root,point,film,solid)
      if(!value)continue
      root.updateWorldMatrix(false,true)
      root.traverseVisible(mesh=>{
        if(!('isMesh' in mesh)||u.swMoving.value>=u.swMotion.value.length/8)return
        const m=mesh.matrixWorld.elements,x=m[12],y=m[13],z=m[14],key=[x,y,z].join(',')
        // World-coordinate batches share the identity origin with the map.
        if(!(x||y||z)||seen.has(key))return
        seen.add(key)
        u.swMotion.value.set([x,y,z,0,value.wetness,value.ice,value.snowDepthM,0],8*u.swMoving.value++)
      })
    }
  }
  return {update,clear(){carried=carrier(env,woods,stage);u.swMoving.value=0}}
}
