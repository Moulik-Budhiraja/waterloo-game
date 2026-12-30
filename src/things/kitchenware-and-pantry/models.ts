import {Group,Mesh,MeshStandardMaterial,BufferGeometry,Box3,LinearFilter,CanvasTexture} from 'three'
import {readAsset,loadLevel,costFor,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import {bind} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Furniture} from '../furniture-asset-contract/index.ts'
import type {FoodItems} from '../food-and-drink-items/index.ts'
import type {Unit} from './index.ts'
import {page as alphabet} from '../food-and-drink-items/print.ts'
import {assembly} from './assembly.ts'
import {register} from './storage.ts'

function letters(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=512
 const c=canvas.getContext('2d')!
 const shared=alphabet()
 c.drawImage(shared.map.image as HTMLCanvasElement,0,0)
 shared.release()
 c.strokeStyle='white';c.lineWidth=4;c.lineCap='round'
 const segments=['M4 5H20','M20 5V27','M20 29V51','M4 51H20','M4 29V51','M4 5V27','M4 28H20']
 ;['012345','12','01643','01623','5612','05623','056234','012','0123456','012356'].forEach((digits,i)=>{
  c.save();c.translate(4+32*i,196)
  for(const d of digits)c.stroke(new Path2D(segments[Number(d)]))
  c.restore()
 })
 c.save();c.translate(228,388);c.stroke(new Path2D('M20 15V46Q20 53 5 53M20 24Q20 14 12 14Q4 14 4 26Q4 39 12 39Q20 39 20 32'));c.restore()
 c.drawImage(canvas,160,256,32,64,480,448,32,64)
 c.stroke(new Path2D('M493 457L501 453'))
 const t=new CanvasTexture(canvas);t.flipY=false;t.minFilter=LinearFilter;t.generateMipmaps=false
 return t
}
function print(m:MeshStandardMaterial,r:Unit,page:CanvasTexture){
 const fr=['SEL','POIVRE','CANNELLE','CUMIN','CORIANDRE','CURCUMA','PAPRIKA','ORIGAN','PIMENT','GINGEMBRE']
 const text=r.form==='jar'?[r.name.toUpperCase(),fr[r.variant]]:r.form==='rice'?['RICE','RIZ']:r.form==='noodle'?['NOODLES','NOUILLES']:['CEREAL','CÉRÉALES']
 text.push(r.net+' g')
 const chars=text.flatMap(s=>Array.from({length:12},(_,i)=>Math.min(127,s.padStart(Math.floor((12+s.length)/2)).charCodeAt(i)||32)))
 const [w,h]=r.size
 m.customProgramCacheKey=()=>'pantry-letters'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{pageInk:{value:page},codes:{value:chars},span:{value:[w*.001,h*.001]}})
  s.vertexShader='attribute vec3 _pantry; varying vec3 posInk; varying float region;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nposInk=position;region=_pantry.z;')
  s.fragmentShader='varying vec3 posInk;varying float region;uniform sampler2D pageInk;uniform float codes[36];uniform vec2 span;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   if(region>.5 && posInk.z>0.0){
    float u=region<1.5?atan(posInk.x,posInk.z)*.43:posInk.x/span.x;
    float line=min(span.y*.19,span.x*.153);
    float spacing=min(span.x/12.,line*.63);
    vec2 p=vec2(u*span.x/spacing+6.,(span.y*.49-posInk.y)/line+1.5);
    if(all(greaterThanEqual(p,vec2(0)))&&all(lessThan(p,vec2(12,3)))){
     float ch=codes[int(floor(p.x)+12.*floor(p.y))];
     vec2 uv=(vec2(mod(ch,16.),floor(ch/16.))+vec2(.074,.04)+fract(p)*vec2(.852,.92))/vec2(16,8);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.94,.78),texture2D(pageInk,uv).a);
    }
   }`)
 }
}
export function library(materials:Materials,service:Furniture,food:FoodItems,signal:AbortSignal){
 let page:CanvasTexture|undefined
 async function load(r:Unit){
  const cleanup:(()=>void)[]=[],root=new Group()
  function release(){root.removeFromParent();while(cleanup.length)cleanup.pop()!()}
  try{
   if(r.food){
    const generation=await food.ready(r.key,1)
    if(food.current(r.key)?.generation!==generation)throw Error('stale serving')
    cleanup.push(()=>{if(food.current(r.key)?.generation===generation)food.release(r.key)})
    const model=food.current(r.key)!.value
    root.add(model.root)
    const metrics=model.pose(r.count!)
    return {root,release,metrics}
   }
   const res=await fetch('/assets/things/kitchenware-and-pantry/'+r.key+'/manifest.json',{signal})
   if(!res.ok)throw Error(r.key)
   const a=readAsset(await res.json()),state={instance:r.key}
   if(r.form==='tray'||r.form==='rack')register(service,a,r)
   const model=await loadLevel(a,r.key,0,signal)
   cleanup.push(model.release)
   const src=(model.parts.get('pantry') as Mesh).geometry
   const {groups,layout}=assembly(r,src)
   for(const [kind,indices] of groups){
    const geometry=new BufferGeometry()
    for(const [k,v] of Object.entries(src.attributes))geometry.setAttribute(k,v)
    geometry.setIndex(indices)
    const m=new MeshStandardMaterial({vertexColors:true}),mesh=new Mesh(geometry,m)
    mesh.name=r.key+'-'+kind;mesh.castShadow=kind!==4;mesh.receiveShadow=true
    root.add(mesh)
    cleanup.push(()=>{geometry.dispose();m.dispose()})
    if(r.net&&(kind===0||kind===4))print(m,r,page??=letters())
    const family=['food-board','wood','food-gravy','metals','glass','plastics','vegetation','food-ceramic'][kind]
    const binding=bind(mesh,{family,owner:r.key,part:mesh.name,layout:'owner',wear:r.net||r.form==='purchase'?'clean':'used',
     frame:{origin:[0,0,0],u:[1,0,0],v:[0,1,0]},...(kind===3?{metalness:.48}:kind===7?{roughness:.24}:kind===4?{opacity:r.form==='jar'?.93:.43}:{})},materials)
    cleanup.push(binding.release)
   }
   const box=new Box3().setFromObject(root,true)
   const [w,h,d]=r.size
   if(box.min.y<-.000001||box.min.y>.001||box.max.y>h/1000+.00004||
    box.min.x<(r.centre-w/2)/1000-.000001||box.max.x>(r.centre+w/2)/1000+.000001||
    Math.max(-box.min.z,box.max.z)>d/2000+.000001)throw Error('outside '+r.key)
   const sockets=socketsFor(a,state)
   if(!partsFor(a,state).length||!shapesFor(a,state).length||sockets.length<r.grips.length+1)throw Error('contact '+r.key)
   return {root,release,metrics:{...costFor(a,r.key,0,state,1),...layout,bounds:box,sockets}}
  }catch(e){release();throw e}
 }
 return {load,dispose:()=>page?.dispose()}
}
