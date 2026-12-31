import {transparent} from '../../pane-passes.ts'
import {tracked} from '../material-library/world.ts'
import * as T from 'three'
import {integrate,requirePoint,type Crossing,type Point,type RGB} from './index.ts'
import {response} from './shader.ts'
import {hierarchy,type Face} from './trace.ts'

export type Control={rays?:Crossing[][],K?:RGB,G?:RGB,normal?:Point,gaps?:number[]}
export function detached(renderer:T.WebGLRenderer,input:Control){
  const {K=[1,1,1],G=[.5,.5,.5],normal={x:0,y:-1,z:0},gaps=[]}=input
  requirePoint(normal,true)
  if(![K,G].every(c=>c.length===3&&c.every(x=>Number.isFinite(x)&&x>=0))||
    !gaps.every(v=>Number.isFinite(v)&&v>=0))throw RangeError('Invalid diagnostic')
  const {A,P}=input.rays?integrate(input.rays):{A:1,P:[0,0,0]}
  const blockers:Face[]=gaps.map((gap,i)=>{
    const y=Math.max(gap,.002)
    return {a:new T.Vector3(-1,y,-1),b:new T.Vector3(1,y,-1),c:new T.Vector3(0,y,1),
      part:'plane/'+i,primitive:0,colour:[0,0,0],transmission:0}
  })
  const gap=hierarchy(blockers).gap(new T.Vector3(),new T.Vector3(0,1,0))
  const material=new T.ShaderMaterial({
    uniforms:{K:{value:K},G:{value:G},field:{value:[...P,A]},ny:{value:normal.y},gap:{value:gap}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:response+`
      uniform vec3 K,G;
      uniform vec4 field;
      uniform float ny,gap;
      void main(){
        gl_FragColor=vec4(ambientDiffuse(mix(G,K,ny*.5+.5),G,field),ambientContact(gap));
      }`
  })
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
  mesh.frustumCulled=false
  const target=new T.WebGLRenderTarget(1,1,{type:T.FloatType,depthBuffer:false})
  const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  try{
    renderer.setRenderTarget(target)
    renderer.render(mesh,new T.Camera())
    const rgba=new Float32Array(4)
    renderer.readRenderTargetPixels(target,0,0,1,1,rgba)
    if(!rgba.every(Number.isFinite)||!rgba[3])throw Error('Invalid ambient diagnostic')
    return {K,G,A,P,gap,L:[...rgba.slice(0,3)],C:rgba[3]}
  }finally{
    renderer.setRenderTarget(prior,face,level)
    target.dispose();mesh.geometry.dispose();material.dispose()
  }
}

// Read the actual opaque draws before the grade, with their depth, geometry,
// deformation and current lighting. A diagnostic never edits the live target.
export function layer(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.Camera,panes=false){
  const size=renderer.getDrawingBufferSize(new T.Vector2())
  const target=new T.WebGLRenderTarget(size.x,size.y,{type:T.FloatType})
  const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  const hidden:T.Object3D[]=[],auto=renderer.shadowMap.autoUpdate
  const shadow=renderer.shadowMap.needsUpdate
  const flags=new Map<T.Material,T.Blending>()
  try{
    scene.traverseVisible(o=>{
      if(!(o instanceof T.Mesh)||!transparent(o))return
      const kind=tracked.get(o.material)?.kind
      if(panes&&(kind==='pane'||kind==='door')){
        for(const m of Array.isArray(o.material)?o.material:[o.material]){
          if(!flags.has(m))flags.set(m,m.blending)
          m.blending=T.NoBlending
        }
      }else hidden.push(o)
    })
    for(const obj of hidden)obj.visible=false
    renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    const rgba=new Float32Array(size.x*size.y*4)
    renderer.readRenderTargetPixels(target,0,0,size.x,size.y,rgba)
    return rgba
  }finally{
    for(const obj of hidden)obj.visible=true
    for(const [m,blending] of flags)m.blending=blending
    renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=shadow
    renderer.setRenderTarget(prior,face,level)
    target.dispose()
  }
}
