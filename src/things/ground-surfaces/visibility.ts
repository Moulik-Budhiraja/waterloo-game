import * as T from 'three'
import type {Terrain} from '../../terrain.ts'
import {drawGround} from './flight.ts'

// QA only. Keep the live objects' depth, then rasterize unfiltered triangle
// numbers. The diagnostic geometry is released before returning to play.
export function visibleOwners(renderer:T.WebGLRenderer,scene:T.Scene,camera:T.PerspectiveCamera,t:Terrain){
 const index=t.ground.surfaces!
 const {x:width,y:height}=renderer.getDrawingBufferSize(new T.Vector2())
 const target=new T.WebGLRenderTarget(width,height)
 const prior=renderer.getRenderTarget(),auto=renderer.autoClear,shown=t.group.visible
 const alpha=renderer.getClearAlpha(),clear=renderer.getClearColor(new T.Color())
 const diagnostic=new T.Scene()
 const tiles=Array.from(t.tiles.values()).sort((a,b)=>a.key.localeCompare(b.key))
 const ends:number[]=[],copies:T.Mesh<T.BufferGeometry,T.RawShaderMaterial>[]=[]
 const report={width,height,points:0,side:0,edge:0,interiorPart:0,interiorHeight:0,miss:0,part:0,code:0,heightError:0,changed:0,depthChanged:0}
 try{
  let offset=0
  for(const {mesh} of tiles){
   const g=mesh.geometry,attr=g.attributes.position,ix=g.index!.array
   const xyz=new Float32Array(ix.length*3)
   for(let i=0;i<ix.length;i++)for(let j=0;j<3;j++)xyz[3*i+j]=attr.array[3*ix[i]+j]
   const geometry=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(xyz,3))
   const material=new T.RawShaderMaterial({
    glslVersion:T.GLSL3,uniforms:{start:{value:offset+1},depth:{value:false}},
    vertexShader:`precision highp float;
     uniform mat4 projectionMatrix,modelViewMatrix;
     uniform int start;
     in vec3 position;
     flat out int face;
     void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);face=start+gl_VertexID/3;}`,
    fragmentShader:`precision highp float;
     precision highp int;
     flat in int face;
     uniform bool depth;
     out vec4 colour;
     void main(){
      int q=depth?int(gl_FragCoord.z*16777215.+.5):face;
      colour=vec4(float(q&255),float((q>>8)&255),float((q>>16)&255),255.)/255.;
     }`
   })
   const copy=new T.Mesh(geometry,material)
   copies.push(copy);diagnostic.add(copy)
   offset+=ix.length/3;ends.push(offset)
  }
  if(offset>=16777215)throw Error('ID overflow')
  function read(full:boolean,depth:boolean){
   renderer.setRenderTarget(target)
   renderer.autoClear=true
   t.group.visible=false
   renderer.render(scene,camera)
   t.group.visible=shown
   renderer.setClearColor(0,0)
   renderer.clear(true,false,false)
   renderer.autoClear=false
   drawGround(t,camera,()=>{
    copies.forEach((copy,i)=>{
     copy.visible=shown&&tiles[i].mesh.visible
     copy.material.uniforms.depth.value=depth
    })
    renderer.render(diagnostic,camera)
   },full)
   const pixels=new Uint8Array(width*height*4)
   renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
   renderer.setClearColor(clear,alpha)
   return new Uint32Array(pixels.buffer)
  }
  const ids=read(true,false),reduced=read(false,false),a=read(true,true),b=read(false,true)
  const eye=camera.position,inv=new T.Matrix4().multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  const ray=new T.Vector3(),aa=new T.Vector3(),bb=new T.Vector3(),cc=new T.Vector3(),plane=new T.Plane()
  const sample=new T.Vector3(),bary=new T.Vector3()
  let last=-1,wall=false,part='',code=0
  for(let i=0;i<ids.length;i++){
   if(ids[i]!==reduced[i])report.changed++
   if(a[i]!==b[i])report.depthChanged++
   const number=ids[i]&0xffffff
   if(!number)continue
   if(last!==number){
    last=number
    const k=ends.findIndex(end=>number<=end),tile=tiles[k],id=number-1-(ends[k-1]??0)
    wall=tile.mesh.geometry.userData.sides.has(id)
    if(!wall){
     const f=index.tiles.get(tile.key)!.face(id)
     part=f.part.id;code=f.part.code
     aa.fromArray(f.v[0]);bb.fromArray(f.v[1]);cc.fromArray(f.v[2])
     plane.setFromCoplanarPoints(aa,bb,cc)
    }
   }
   if(wall){report.side++;continue}
   report.points++
   ray.set(((i%width)+.5)*2/width-1,(Math.floor(i/width)+.5)*2/height-1,0).applyMatrix4(inv).sub(eye)
   sample.copy(eye).addScaledVector(ray,-plane.distanceToPoint(eye)/plane.normal.dot(ray))
   const {x,y,z}=sample
   T.Triangle.getBarycoord(sample,aa,bb,cc,bary)
   const edge=Math.min(bary.x,bary.y,bary.z)<0
   if(edge)report.edge++
   const hit=index.tiles.get(Math.floor(x/256)+'_'+Math.floor(z/256))?.locate(Math.floor(x/2)+256*Math.floor(z/2),x,z)
   if(!hit){report.miss++;continue}
   if(hit.part.id!==part){report.part++;if(!edge)report.interiorPart++}
   if(hit.part.code!==code)report.code++
   if(Math.abs(hit.y-y)>.001){report.heightError++;if(!edge)report.interiorHeight++}
  }
  return report
 }finally{
  renderer.setRenderTarget(prior);renderer.setClearColor(clear,alpha);renderer.autoClear=auto;t.group.visible=shown
  for(const m of copies){m.geometry.dispose();m.material.dispose()}
  target.dispose()
 }
}
