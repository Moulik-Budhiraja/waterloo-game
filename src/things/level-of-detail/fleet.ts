import * as T from 'three'
import type {Motors} from '../../motors.ts'

type Fleet=Pick<Motors,'bins'|'panes'|'group'>
type Attributes=T.BufferGeometry['attributes']

// The tyre shader rolls about the axle, then steers about a vertical line
// through the axle. Both rotations preserve distance from their common
// pivot. Allow any rack half-width in [0,1] and both signs of the wheel.
function envelope(g:T.BufferGeometry){
  const p=g.getAttribute('position'),axle=g.getAttribute('_axle')
  let body=0,wheel=0
  for(let i=0;i<p.count;i++){
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i)
    body=Math.max(body,x*x+y*y+z*z)
    const h=axle.getX(i),a=axle.getY(i)
    if(h>0){
      const width=Math.max(x,1-x)
      const rim=width*width+1.001*((y-h)**2+(z-a)**2)
      wheel=Math.max(wheel,Math.sqrt(1+h*h+a*a)+Math.sqrt(rim))
    }
  }
  return {body:Math.sqrt(body),wheel}
}

// Pull the eye planes through each affine instance. Their local normal
// lengths account for scale and shear, even on banked or airborne cars.
function inside(planes:T.Plane[],m:Float32Array,i:number,r:number){
  const k=i*16
  if(m[k+3]!==0||m[k+7]!==0||m[k+11]!==0||m[k+15]!==1)return true
  for(let j=0;j<6;j++){
    const {normal:{x,y,z},constant}=planes[j]
    const d=x*m[k+12]+y*m[k+13]+z*m[k+14]+constant+.1
    if(d<0){
      const a=x*m[k]+y*m[k+1]+z*m[k+2]
      const b=x*m[k+4]+y*m[k+5]+z*m[k+6]
      const c=x*m[k+8]+y*m[k+9]+z*m[k+10]
      if(d*d>r*r*(a*a+b*b+c*c))return false
    }
  }
  return true
}

const keys=['instanceMatrix','instanceColor','_condition','_cruise','_steer','_travel','swRide']
const sizes=[16,3,4,4,3,4,3],stride=sizes.reduce((a,b)=>a+b,0)
const slot='_fleetView'

function supported(a:Attributes,pane=false){
  for(const key in a){
    const field=a[key]
    if(key===slot)continue
    if('isInstancedBufferAttribute' in field){
      if(pane?key!=='_condition'&&key!=='swRide':!keys.includes(key))return false
    }else if('data' in field&&'isInstancedInterleavedBuffer' in field.data)return false
  }
  return !a.instanceMatrix&&!a.instanceColor
}

function stream(body:T.InstancedMesh,pane?:T.InstancedMesh){
  const g=body.geometry,a=g.attributes,max=body.instanceMatrix.count
  const paint=body.material,glazing=pane?.material
  const channel=new T.InstancedInterleavedBuffer(new Float32Array(max*stride),stride,1).setUsage(T.DynamicDrawUsage)
  const dst=new Uint32Array(channel.array.buffer),ids=new Uint16Array(max)
  const p=a.position,axle=a._axle,glassGeometry=pane?.geometry,glassSource=glassGeometry?.attributes
  const original='data' in p?p.data:p,originalVersion=original.version
  const axleSource='data' in axle?axle.data:axle,axleVersion=axleSource.version
  const bounds=envelope(g),range={start:0,count:0}
  const shell:Attributes=Object.create(a)
  const glass:Attributes|undefined=pane&&Object.create(pane.geometry.attributes)
  const sources:(Float32Array|undefined)[]=[],bits:(Uint32Array|undefined)[]=[]
  let offset=0
  for(let j=0;j<keys.length;j++){
    const key=keys[j]
    shell[key]=new T.InterleavedBufferAttribute(channel,sizes[j],offset)
    if(glass&&(key==='instanceMatrix'||key==='_condition'||key==='swRide'))glass[key]=shell[key]
    offset+=sizes[j]
  }
  // Three uploads the complete interleaved buffer via one geometry attribute.
  // Only the main eye binds the views under the shader's ordinary input names.
  g.setAttribute(slot,shell.instanceMatrix)
  const state={body,pane,shell,glass,kept:-1,total:0,channel,uploaded:-1,ids}
  channel.onUpload(()=>{state.uploaded=channel.version;range.count=0;channel.clearUpdateRanges()})
  g.addEventListener('dispose',()=>{
    state.uploaded=-1
    // Three drops the body's buffer but retains the pane's vertex bindings.
    // A fresh view makes the pane bind the replacement buffer on reuse.
    if(glass)glass.instanceMatrix=new T.InterleavedBufferAttribute(channel,16,0)
  })
  function prepare(frustum:T.Frustum,camera:T.Camera){
    const count=body.count
    state.kept=count===0?0:-1;state.total=count
    if(!count||!body.visible||!camera.layers.test(body.layers)||body.material!==paint||Array.isArray(paint)||!paint.visible||
       body.geometry!==g||g.attributes!==a||count>max||
       g.getAttribute(slot)!==shell.instanceMatrix||g.morphAttributes.position||!supported(a)||
       a.position!==p||a._axle!==axle||original.version!==originalVersion||axleSource.version!==axleVersion)return
    if(pane&&(pane.material!==glazing||pane.instanceMatrix!==body.instanceMatrix||pane.count!==count||pane.instanceColor||
      pane.geometry!==glassGeometry||pane.geometry.attributes!==glassSource||glassSource.position!==p||
      !supported(glassSource,true)||pane.geometry.morphAttributes.position||
      !pane.matrixWorld.equals(body.matrixWorld)||pane.geometry.attributes._condition!==a._condition||
      pane.geometry.attributes.swRide!==a.swRide))return
    for(let j=0;j<keys.length;j++){
      const src=j===0?body.instanceMatrix:j===1?body.instanceColor:a[keys[j]]
      if(!src&&keys[j]==='swRide'){sources[j]=bits[j]=undefined;continue}
      if(!src||!('meshPerAttribute' in src)||src.itemSize!==sizes[j]||
        src.meshPerAttribute!==1||src.count<count||src.normalized||!(src.array instanceof Float32Array))return
      if(sources[j]!==src.array){
        sources[j]=src.array
        bits[j]=new Uint32Array(src.array.buffer,src.array.byteOffset,src.array.length)
      }
    }
    const m=sources[0]!,cruise=sources[3]!,rack=sources[4]!,travel=sources[5]!
    let kept=0
    for(let i=0;i<count;i++){
      const j=i*4,pivot=rack[i*3+1],gain=cruise[j]*cruise[j]+cruise[j+1]*cruise[j+1]
      const displacement=Math.max(Math.abs(travel[j]),Math.abs(travel[j+1]),Math.abs(travel[j+2]),Math.abs(travel[j+3]))
      const r=Math.max(bounds.body,bounds.wheel+displacement)+.01
      if(!(pivot>=0&&pivot<=1&&gain<=1.001)||inside(frustum.planes,m,i,r))ids[kept++]=i
    }
    if(kept===count)return
    state.kept=kept
    if(!kept)return
    // Preserve row order for transparent panes, keeping canonical instance IDs
    // for picking, weather, lamp masks, contact and every secondary camera.
    let changed=false,at=0
    for(let j=0;j<keys.length;j++){
      const src=bits[j],width=sizes[j]
      if(src)for(let i=0,t=at;i<kept;i++,t+=stride){
        const first=ids[i]*width
        for(let n=0;n<width;n++){
          const value=src[first+n]
          if(dst[t+n]!==value){dst[t+n]=value;changed=true}
        }
      }
      at+=width
    }
    if(changed){
      // Another eye or a skipped shadow upload can leave a larger pending prefix.
      range.count=Math.max(range.count,kept*stride)
      channel.updateRanges[0]=range
      channel.needsUpdate=true
    }
  }
  return {state,prepare}
}

// Prepare after the camera moves, before Three uploads visible geometry.
// Depth, reflection, capture and override passes keep the complete fleet.
export function bindFleetClip(renderer:T.WebGLRenderer,world:T.Scene,eye:T.Camera,fleet:Fleet){
  const streams=fleet.bins.map((body,i)=>stream(body,fleet.panes[i]))
  const views=new WeakMap<T.Object3D,typeof streams[number]['state']>()
  for(const {state} of streams){
    views.set(state.body,state)
    if(state.pane)views.set(state.pane,state)
  }
  const frustum=new T.Frustum(),view=new T.Matrix4(),matrix=new T.Matrix4()
  const prior=world.onBeforeRender,direct=renderer.renderBufferDirect
  const control={enabled:true,streams}
  let prepared=false
  world.onBeforeRender=function(r,s,c,g,m,k){
    prior.call(this,r,s,c,g,m,k)
    if(c!==eye||r!==renderer)return
    prepared=false
    if(!control.enabled||!fleet.group.visible||world.overrideMaterial||r.xr?.isPresenting||'isArrayCamera' in c)return
    view.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    for(let i=0;i<streams.length;i++){
      const entry=streams[i]
      matrix.multiplyMatrices(view,entry.state.body.matrixWorld)
      frustum.setFromProjectionMatrix(matrix,T.WebGLCoordinateSystem,c.reversedDepth)
      entry.prepare(frustum,c)
    }
    prepared=true
  }
  renderer.renderBufferDirect=function(camera,scene,g,material,o,group){
    const mesh=o as T.InstancedMesh
    const s=mesh.isInstancedMesh&&prepared&&control.enabled&&scene===world&&camera===eye&&
      !scene.overrideMaterial&&!group&&views.get(o)
    if(!s||s.kept<0||g!==mesh.geometry||s.total!==mesh.count||material!==mesh.material||
      (s.kept>0&&s.uploaded!==s.channel.version))return direct.call(renderer,camera,scene,g,material,o,group)
    if(!s.kept)return
    const attributes=g.attributes
    // WebGLBindingStates looks up geometry fields before object fields.
    // Override the inputs for this draw only, leaving CPU arrays intact.
    g.attributes=mesh===s.body?s.shell:s.glass!
    mesh.count=s.kept
    try{return direct.call(renderer,camera,scene,g,material,o,group)}
    finally{mesh.count=s.total;g.attributes=attributes}
  }
  return control
}
