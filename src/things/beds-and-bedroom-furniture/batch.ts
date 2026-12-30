import * as T from 'three'
import {chart,hash} from '../material-library/index.ts'
import {mirror} from './mirrors.ts'
import type {prepare} from './thing.ts'
type Ticket=Awaited<ReturnType<typeof prepare>>
type Point=T.Vector3

// Clip conservatively to the pyramid from the reflected eye through the four
// corners. Crossing triangles stay whole: the GPU clips them at the pane.
function aperture(pane:T.Mesh,eye:Point){
 const center=pane.getWorldPosition(new T.Vector3()),n=new T.Vector3(0,0,1).transformDirection(pane.matrixWorld)
 const reflected=eye.clone().addScaledVector(n,-2*n.dot(eye.clone().sub(center)))
 const corners=[0,1,3,2].map(i=>new T.Vector3().fromBufferAttribute(pane.geometry.attributes.position,i).applyMatrix4(pane.matrixWorld))
 const planes=corners.map((a,i)=>{
   const plane=new T.Plane().setFromCoplanarPoints(reflected,a,corners[(i+1)%4])
   return plane.distanceToPoint(center)<0?plane.negate():plane
 })
 planes.push(new T.Plane().setFromNormalAndCoplanarPoint(n,center))
 return {reflected,planes}
}
export function roomBatch(pieces:{ticket:Ticket,x:number,z:number}[],fraction:number,eye:Point){
 const root=new T.Group(),panes:ReturnType<typeof mirror>[]=[],groups=new Map<string,ReturnType<typeof stream>>()
 const passes=new Map<T.Mesh|undefined,T.Mesh[]>()
 function stream(material:T.Material){
   const pos:number[]=[],normal:number[]=[],colour:number[]=[],uv:number[]=[],seeds:number[]=[],indices:number[]=[]
   const shared=material.clone(),compile=material.onBeforeCompile
   // Preserve the original metric charts, even when several hinged parts
   // share one draw. Uniform seed becomes a flat per-triangle attribute.
   shared.customProgramCacheKey=()=>material.customProgramCacheKey()+'-bedroom-batch'
   shared.onBeforeCompile=(shader,renderer)=>{
     compile.call(shared,shader,renderer)
     shader.vertexShader='attribute vec2 chartUV;attribute uint partSeed;flat out highp uint bedroomSeed;\n'+shader.vertexShader.replace('#include <project_vertex>',`mlRest=vec3(chartUV,0.);bedroomSeed=partSeed;\n#include <project_vertex>`)
     shader.fragmentShader=shader.fragmentShader.replace('uniform highp uint mlSeed;','flat in highp uint bedroomSeed;\n#define mlSeed bedroomSeed\n')
   }
   function add(mesh:T.Mesh,m:T.Matrix4,seed:number){
     const g=mesh.geometry,p=g.attributes.position,c=g.attributes.color,offset=pos.length/3
     const frame=chart(g,new T.Vector3(1,1,1))!,o=new T.Vector3(...frame.origin),u=new T.Vector3(...frame.u),v=new T.Vector3(...frame.v)
     const q=new T.Vector3()
     for(let i=0;i<p.count;i++){
       q.fromBufferAttribute(p,i).sub(o);uv.push(q.dot(u),q.dot(v));seeds.push(seed)
       pos.push(...q.fromBufferAttribute(p,i).applyMatrix4(m).toArray())
       normal.push(...q.fromBufferAttribute(g.attributes.normal,i).transformDirection(m).toArray())
       colour.push(c?.getX(i)??1,c?.getY(i)??1,c?.getZ(i)??1)
     }
     for(let i=0;i<(g.index?.count??p.count);i++)indices.push(offset+(g.index?.getX(i)??i))
   }
   function pass(camera:Point,planes:T.Plane[]){
     const visible:number[]=[],a=new T.Vector3(),b=a.clone(),c=a.clone(),n=a.clone(),d=a.clone()
     for(let i=0;i<indices.length;i+=3){
       a.fromArray(pos,3*indices[i]);b.fromArray(pos,3*indices[i+1]);c.fromArray(pos,3*indices[i+2])
       if(planes.some(p=>p.distanceToPoint(a)<-1e-5&&p.distanceToPoint(b)<-1e-5&&p.distanceToPoint(c)<-1e-5))continue
       if(n.subVectors(b,a).cross(d.subVectors(c,a)).dot(d.subVectors(camera,a))<0)continue
       visible.push(indices[i],indices[i+1],indices[i+2])
     }
     if(!visible.length)return
     const g=new T.BufferGeometry()
     g.setIndex(visible)
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(normal,3))
     g.setAttribute('color',new T.Float32BufferAttribute(colour,3));g.setAttribute('chartUV',new T.Float32BufferAttribute(uv,2))
     g.setAttribute('partSeed',new T.Uint32BufferAttribute(seeds,1))
     const mesh=new T.Mesh(g,shared);mesh.frustumCulled=false;root.add(mesh);return mesh
   }
   return {add,pass,shared}
 }
 function select(pane?:T.Mesh){for(const [key,list] of passes)for(const mesh of list)mesh.visible=key===pane}
 for(const {ticket:{model,b},x,z} of pieces){
   model.scene.updateMatrixWorld(true)
   for(const [part,obj] of model.parts){
     if(!(obj instanceof T.Mesh))throw Error('Not a rigid assembly')
     const m=new T.Matrix4().makeTranslation(x,0,z)
     if(b.key==='mirror'&&part!=='frame'){
       const sign=part==='right'?1:-1
       m.multiply(new T.Matrix4().makeTranslation(sign*.398,0,.3)).multiply(new T.Matrix4().makeRotationY(sign*fraction*Math.PI/2)).multiply(new T.Matrix4().makeTranslation(-sign*.398,0,-.3))
     }
     if(part==='glass'){
       const p=mirror(.29,1.37,select);panes.push(p)
       p.pane.position.set(-.2,1,.3001);p.pane.applyMatrix4(m);root.add(p.pane);continue
     }
     const family=part==='linen'?'fabric':part.startsWith('rail')?'metals':'wood'
     if(!groups.has(family))groups.set(family,stream(obj.material))
     groups.get(family)!.add(obj,m.multiply(obj.matrixWorld),hash(b.key,part,family))
   }
 }
 root.updateMatrixWorld(true)
 for(const pane of [undefined,...panes.map(p=>p.pane)]){
   const {reflected,planes}=pane?aperture(pane,eye):{reflected:eye,planes:[]}
   const list:T.Mesh[]=[]
   for(const group of groups.values()){
     const mesh=group.pass(reflected,planes)
     if(mesh)list.push(mesh)
   }
   passes.set(pane,list)
 }
 select()
 return {root,panes,dispose(){
   root.removeFromParent();panes.forEach(p=>p.dispose())
   for(const list of passes.values())for(const mesh of list)mesh.geometry.dispose()
   for(const group of groups.values())group.shared.dispose()
 }}
}
