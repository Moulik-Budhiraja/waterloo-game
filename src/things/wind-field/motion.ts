import type {Camera,InstancedMesh} from 'three'
import type {Graphics} from '../../graphics.ts'
import {writeWind,type WindField} from './index.ts'
import {requireValid} from '../environment-state/index.ts'

// Wind direction and buildings determine a stationary plant's exposure.
// Gusts still use the exact root and the current clock on every publication.
// A view can republish the same matrices, or reorder just part of a stand.
export function planted(mesh:InstancedMesh,tree:boolean){
  const capacity=mesh.instanceMatrix.count
  const roots=new Float32Array(capacity*3),gains=new Float64Array(capacity)
  let version=-1,count=0,source:InstancedMesh['instanceMatrix']|undefined,previous:ReturnType<WindField['placement']>
  let x0=0,z0=0,x1=0,z1=0,wasQuiet=false
  function fill(field:WindField,f:ReturnType<WindField['placement']>,out:Float32Array){
    const {count:n,instanceMatrix:m}=mesh
    let moved=count!==n
    if(moved||m!==source||m.version!==version){
      requireValid(n>=0&&Number.isSafeInteger(n)&&n<=capacity)
      const a=m.array
      // Validate before changing either the sampled roots or the output.
      for(let k=12;k<n*16;k+=16){
        const y=tree?Math.fround(a[k+1]+5*a[k-7]):a[k+1]
        requireValid(Number.isFinite(a[k])&&Number.isFinite(y)&&Number.isFinite(a[k+2]))
      }
      x0=z0=Infinity;x1=z1=-Infinity
      for(let i=0,j=0,k=12;i<n;i++,j+=3,k+=16){
        const x=a[k],y=tree?Math.fround(a[k+1]+5*a[k-7]):a[k+1],z=a[k+2]
        x0=Math.min(x,x0);x1=Math.max(x,x1);z0=Math.min(z,z0);z1=Math.max(z,z1)
        if(i<count&&roots[j]===x&&roots[j+1]===y&&roots[j+2]===z)continue
        roots[j]=x;roots[j+1]=y;roots[j+2]=z
        gains[i]=NaN
        moved=true
      }
      source=m;version=m.version;count=n
    }
    if(!f){
      previous=undefined
      field.batch(roots.subarray(0,3*n),out.subarray(0,2*n))
      return true
    }
    if(!moved&&previous===f)return false
    const prior=previous
    const reuse=prior!==undefined&&prior.walls===f.walls&&prior.still===f.still&&
      prior.east===f.east&&prior.south===f.south
    const quiet=!n||f.quiet(x0,z0,x1,z1)
    if(!moved&&reuse&&wasQuiet&&quiet&&prior.mean[0]===f.mean[0]&&prior.mean[1]===f.mean[1]){
      previous=f
      return false
    }
    const {gain,gust,mean,headroom,m:speed,east,south}=f
    const xFree=mean[0],zFree=mean[1]
    for(let i=0,j=0;i<n;i++,j+=3){
      const x=roots[j],z=roots[j+2]
      if(!reuse||Number.isNaN(gains[i]))gains[i]=gain(x,roots[j+1],z)
      const k=gains[i],g=quiet?0:gust(x,z),v=(speed+g*headroom)*k
      // Most samples are well below the diagonal cap. Write those without
      // allocating a vector and keep the exact input for unmodified wind.
      if(v>=24)writeWind(out,2*i,f.vector(g,k),true)
      else if(k===1&&!g){out[2*i]=xFree;out[2*i+1]=zFree}
      else{out[2*i]=east*v;out[2*i+1]=south*v}
    }
    previous=f;wasQuiet=quiet
    return true
  }
  return {roots,fill}
}

export type Binding={
  name:string
  buffers?:()=>number
  view?:(camera:Camera)=>void
  reset?:()=>void
  update:(elapsed:number,revision:number,recording:boolean)=>void
  receipts:()=>unknown[]
  release:()=>void
}
export type Connect=(service:WindField,revision:()=>number,camera?:Camera)=>Binding
function clouds(gfx:Graphics,field:WindField):Binding{
  const {uniforms}=(gfx.sky.material as import('three').ShaderMaterial)
  const {wind,time}=uniforms
  const phase={value:time.value}
  let revision=0
  uniforms.time=phase
  return {
    name:'clouds',
    update(elapsed,next){
      // Preserve the uniform identity. Only a recording may substitute
      // a free input. No street shelter, gust or dawn adjustment here.
      wind.value.set(...field.current().sky)
      phase.value=elapsed
      revision=next
    },
    receipts(){
      return [{owner:'clouds',revision,wind:wind.value.toArray(),phase:phase.value%480}]
    },
    release(){
      uniforms.time=time
      wind.value.set(...field.current().city)
    }
  }
}
type World={readers:Set<Connect>,active?:ReturnType<typeof bind>}
const worlds=new WeakMap<Graphics,World>()
function world(gfx:Graphics){
  let state=worlds.get(gfx)
  if(!state)worlds.set(gfx,state={readers:new Set()})
  return state
}
// Readers belong to the original site or lawn, which outlive a feature
// restart. Only the active generation owns buffers and material hooks.
// The returned function withdraws the reader, for an owner that leaves first.
export function reader(gfx:Graphics,connect:Connect){
  if(!gfx)return ()=>{}
  const state=world(gfx)
  state.readers.add(connect)
  state.active?.connect(connect)
  return ()=>{
    state.readers.delete(connect)
    state.active?.disconnect(connect)
  }
}
export function bind(gfx:Graphics,service:WindField,revision:()=>number,camera?:Camera){
  const state=world(gfx),bindings=new Set<Binding>(),made=new Map<Connect,Binding>()
  if(state.active)throw Error('Wind already bound')
  function release(){
    if(state.active===active)delete state.active
    for(const b of bindings)b.release()
    bindings.clear();made.clear()
  }
  function update(elapsed:number,recording=false){
    const r=revision()
    // In play site.tick poses visible cloth after its existing proximity test.
    for(const b of bindings)if(recording||b.name!=='flagpoles')b.update(elapsed,r,recording)
  }
  const active={update,release,
    connect(fn:Connect){
      const b=fn(service,revision,camera)
      made.set(fn,b);bindings.add(b)
    },
    disconnect(fn:Connect){
      const b=made.get(fn)
      if(!b)return
      made.delete(fn);bindings.delete(b)
      b.release()
    },
    view(camera:Camera){for(const b of bindings)b.view?.(camera)},
    reset(){for(const b of bindings)b.reset?.()},
    receipts:()=>[...bindings].flatMap(b=>b.receipts()),
    resources:()=>({bindings:bindings.size,buffers:[...bindings].reduce((n,b)=>n+(b.buffers?.()??Number(b.name==='lawn-grass-system')),0)})}
  state.active=active
  try{
    if(gfx.sky)bindings.add(clouds(gfx,service))
    for(const fn of state.readers)active.connect(fn)
  }
  catch(e){release();throw e}
  return active
}
// Both the chase and the capture harness call Atmosphere.view after
// selecting (or restoring) their own instance matrices.
export function viewWind(gfx:Graphics,camera:Camera){
  worlds.get(gfx)?.active?.view(camera)
}
export function advanceWind(gfx:Graphics,elapsed:number){
  worlds.get(gfx)?.active?.update(elapsed)
}
