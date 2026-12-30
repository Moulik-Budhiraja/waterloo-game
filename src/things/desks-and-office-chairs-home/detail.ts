import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {batch} from './batch.ts'
import {costFor} from '../asset-pipeline/index.ts'

// No reduced export is qualified for either profile. Damage without a
// separation receipt never removes a mesh from the render or physics.
export function selectedDetail(){return 0}

export async function reduced(level:number){
  const root=new T.Group()
  for(const name of ['full','task']){
    const {scene}=await new GLTFLoader().loadAsync('/assets/things/desks-and-office-chairs-home/'+name+'-l'+level+'.glb')
    batch(scene)
    if(name==='task')scene.position.z=-.25
    root.add(scene)
  }
  return root
}

// Each instance reuses the complete material binding and all authored indices.
export function grid(source:T.Group,first:number,last:number){
  const group=new T.Group(),matrix=new T.Matrix4()
  source.updateMatrixWorld(true)
  const inverse=source.matrixWorld.clone().invert()
  source.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const local=inverse.clone().multiply(o.matrixWorld)
    const mesh=new T.InstancedMesh(o.geometry,o.material,(last-first)*8)
    for(let row=first;row<last;row++)for(let col=0;col<8;col++){
      matrix.makeTranslation(5*(col-3.5),0,5*(row-3)).multiply(local)
      mesh.setMatrixAt((row-first)*8+col,matrix)
    }
    group.add(mesh)
  })
  return group
}
export function stress(scene:T.Scene,renderer:T.WebGLRenderer,models:T.Group[],forced:boolean,overlap:boolean){
  const view=new T.Scene(),cam=new T.PerspectiveCamera(60,16/9,.05,100)
  cam.up.set(0,0,-1);cam.position.set(0,35,0);cam.lookAt(0,0,0)
  for(const light of scene.children)if(light instanceof T.Light)view.add(light.clone())
  const rows=forced?[[0,0,1],[1,1,3],[2,3,7]]:[[selectedDetail(),0,7]]
  for(let i=0;i<(overlap?2:1);i++)for(const [level,start,end] of rows)view.add(grid(models[level],start,end))
  let triangles=0,calls=0,expected=0
  view.traverse(o=>{
    if(!(o instanceof T.InstancedMesh))return
    const count=(o.geometry.index??o.geometry.attributes.position).count/3
    // Adapter for the older single-level GLBs. Count a submitted instance
    // group as one draw, and charge every copy of its index buffer.
    const cost={triangles:count,colourDraws:1,shadowDraws:0}
    const asset={variants:[{id:'grid',outputs:['mesh']}],parts:[{id:'mesh',parent:null}],
      files:{mesh:{parts:{mesh:cost},textureBytes:0,bytes:0}}} as unknown as Parameters<typeof costFor>[0]
    expected+=costFor(asset,'grid',0,{instance:'grid'},o.count).triangles
    o.onBeforeRender=()=>{calls++;triangles+=count*o.count}
  })
  renderer.info.reset()
  renderer.render(view,cam)
  const pass={...renderer.info.render}
  view.traverse(o=>{if(o instanceof T.InstancedMesh)o.dispose()})
  if(expected!==triangles||pass.triangles!==triangles||calls!==pass.calls)throw Error(JSON.stringify({expected,triangles,calls,pass}))
  return {forced,overlap,calls,triangles,expected,pass}
}

// Freeze scene and camera between passes. Only the family contributes to
// coverage. The room and actor are included for the two interior views.
export function compare(renderer:T.WebGLRenderer,scene:T.Scene,cam:T.PerspectiveCamera,
  origin:T.Vector3,model:T.Group,replacement?:T.Group,flight=false){
  const gl=renderer.getContext(),width=gl.drawingBufferWidth,height=gl.drawingBufferHeight
  const pixels=[new Uint8Array(width*height*4),new Uint8Array(width*height*4)]
  // The game's opaque backbuffer forces alpha to 255. Resolve the same
  // samples to RGBA8 with a transparent clear for a real coverage mask.
  const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha()
  const target=new T.WebGLRenderTarget(width,height,{samples:Math.min(4,renderer.capabilities.maxSamples),colorSpace:T.SRGBColorSpace})
  renderer.setRenderTarget(target);renderer.setClearAlpha(0)
  const original=scene.background
  const floor=scene.children.find(o=>o instanceof T.Group&&o!==model&&o.children[0] instanceof T.Mesh)
  const results:{view:string,error:number,changed:number,coverage:number}[]=[]
  const view=cam.clone()
  function pair(name:string){
    view.updateMatrixWorld()
    for(let i=0;i<2;i++){
      const swap=i===1&&replacement
      if(swap){
        model.visible=false
        swap.position.copy(model.position);scene.add(swap)
      }
      try{
        renderer.render(scene,view)
        renderer.readRenderTargetPixels(target,0,0,width,height,pixels[i])
      }finally{if(swap){swap.removeFromParent();model.visible=true}}
    }
    const [a,b]=pixels
    let error=0,changed=0,coverage=0
    const u=new Uint32Array(a.buffer),v=new Uint32Array(b.buffer)
    for(let i=0;i<u.length;i++)if(u[i]!==v[i]){
      changed++
      if(a[4*i+3]!==b[4*i+3])coverage++
      for(let j=i*4;j<i*4+3;j++)error=Math.max(error,Math.abs(a[j]-b[j]))
    }
    results.push({view:name,error,changed,coverage})
  }
  const hidden=floor?.children??[]
  try{
  if(!flight){
    pair('chase')
    view.fov=55;view.updateProjectionMatrix()
    view.position.copy(origin).add(new T.Vector3(model.userData.left?2.45:-2.45,2.25,-2.3))
    view.lookAt(origin.x,origin.y+.75,origin.z);pair('wide')
  }
  for(const o of hidden)o.visible=false
  scene.background=null
    view.copy(cam)
    if(!flight){
      for(const [x,y,z] of [[0,1.6,-8],[8,3,-20],[0,80,-1]]){
        view.position.copy(origin).add(new T.Vector3(x,y,z))
        view.lookAt(origin.x,origin.y+.74,origin.z);pair('range-'+y)
      }
    }else{
      // Vertical legs from Aerial.fly, at the RSH start of the trip to 57.8,58.1.
      const high=Math.min(545,370+.16*Math.hypot(origin.x-57.8,origin.z-58.1))
      const stops=[cam.position,...[cam.position.y+17,cam.position.y+72,high].map(y=>new T.Vector3(origin.x,y,origin.z))]
      const overhead=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,cam.rotation.y,0,'YXZ'))
      for(const up of [true,false])for(const i of up?[0,1,2]:[2,1,0]){
        const duration=[460,315,365][i]
        for(let ms=0;ms<duration+10;ms+=10){
          const t=T.MathUtils.smoothstep(Math.min(ms,duration),0,duration),k=up?t:1-t
          view.position.lerpVectors(stops[i],stops[i+1],k)
          view.quaternion.slerpQuaternions(cam.quaternion,overhead,i?1:k)
          pair([up?'up':'down',i,Math.min(ms,duration)].join('-'))
        }
      }
    }
  }finally{
    renderer.setRenderTarget(previous);renderer.setClearAlpha(alpha);target.dispose()
    scene.background=original
    for(const o of hidden)o.visible=true
  }
  return results
}
