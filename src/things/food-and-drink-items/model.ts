import {BufferGeometry,Group,Mesh,MeshStandardMaterial,Vector3,Box3,type BufferAttribute} from 'three'
import {readAsset,loadLevel,partsFor,socketsFor,shapesFor,costFor} from '../asset-pipeline/index.ts'
import {bind,registerFinish} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {physical,fill,type Recipe,type Section} from './catalogue.ts'
import {validate as validateGrip} from '../held-props-and-grips/profiles.ts'
import {profile} from './grip.ts'
import {assembly} from './parts.ts'
import {page,printOn} from './print.ts'

type Manifest=ReturnType<typeof readAsset>&{sections:Section[]}
const surfaces=['food-board','food-bread','food-gravy','metals','glass','plastics','vegetation',
 'food-ceramic','food-gravy','food-gravy','metals','food-gravy','glass']
const metal=3,glass=4,fluid=8,foam=9,tab=10,pearl=11,lid=12
export function finishes(){
 const release=[['board',.72],['bread',.82],['gravy',.28],['ceramic',.22],['foil',.26]].map(([id,roughness])=>
  registerFinish('food-'+id,id==='foil'?'metals':'plastics',{roughness:Number(roughness),metalness:id==='foil'?1:0}))
 return ()=>release.reverse().forEach(f=>f())
}

export function validate(r:Recipe,a:Manifest,offset=0){
 const s={instance:r.key},grip=socketsFor(a,s).find(v=>v.id==='grip-right')
 const p=physical(r,r.count),shapes=shapesFor(a,s)
 if(a.model!==r.form||a.item!=='food-and-drink-items'||!grip||p.grip.some((mm,i)=>
    Math.abs(grip.center[i]*1000-mm+(i?0:offset))>1+1e-9))throw Error('socket')
 if(a.levels[0].bounds.some((m,i)=>Math.abs(m*1000-r.size[i])>1.000001)||
    !shapes.length||!partsFor(a,s).length||costFor(a,r.key,0,s,1).triangles>768)throw Error('shape')
 const c=a.sections
 if(r.drink&&(!c?.length||Math.abs(c.at(-1)![0]-r.net)>.00001||c[0][0]!==0||
  c.some(([v,y,rad],i)=>![v,y,rad].every(Number.isFinite)||rad<=0||y<0||y>r.size[1]||
   i>0&&(c[i-1][0]>=v||c[i-1][1]>=y))))throw Error('cavity')
}
function label(r:Recipe,empty:boolean){
 const [w,h]=r.size
 const range:Record<string,number[]>={coffee:[25,70],bottle:[50,118],straw:[85,123],pint:[57,97],
  roll:[12,95],cone:[28,94],takeout:[5,49],plate:[3,20],slice:[25,38],wedge:[3,19],pressed:[3,19],
  hinge:[10,29],dome:[10,29],burger:[4,21],bakery:[3,22],bar:[3,21],produce:[45,67]}
 const [a,b]=empty&&r.fold?[6,25]:range[r.form]??[h*.18,h*.78]
 const width=Math.min(r.print.length*(b-a)*.37,empty&&r.fold?48:w*(r.form==='hinge'||r.form==='dome'?.52:.75))
 return [width,(a+b)/2,Math.min((b-a)*.59,width*1.88/r.print.length)] as const
}
export type Fault='shape'|'print'|'stall'|'late'|''
export async function serving(r:Recipe,materials:Materials,signal:AbortSignal,fault:Fault='',offset=0){
 const cleanup:(()=>void)[]=[]
 let released=false
 const root=new Group()
 root.name=r.key
 function release(){
  if(released)return
  released=true;root.removeFromParent()
  for(const f of cleanup.reverse())f()
  root.clear()
 }
 try{
  const response=await fetch('/assets/things/food-and-drink-items/'+r.form+'/manifest.json',{signal})
  signal.throwIfAborted()
  if(!response.ok)throw Error('manifest '+response.status)
  const data=await response.json()
  signal.throwIfAborted()
  if(fault==='shape')data.parts[0].shapes=[]
  const a=readAsset(data) as Manifest
  validate(r,a)
  validateGrip(profile(r,r.count))
  const loaded=await loadLevel(a,r.key,0,signal)
  cleanup.push(loaded.release)
  signal.throwIfAborted()
  for(const {id,center} of a.sockets){
   const socket=loaded.scene.getObjectByName('socket__'+id)
   if(!socket)throw Error('socket '+id)
   const p=socket.getWorldPosition(new Vector3())
   if(id==='grip-right')p.x+=offset/1000
   if(p.toArray().some((v,i)=>Math.abs(v-center[i])>.001000001))throw Error('socket '+id)
  }
  const ready=await materials.ready
  signal.throwIfAborted()
  if(ready.event!=='materialsReady')throw Error('materials')
  const source=(loaded.parts.get('serving') as Mesh<BufferGeometry>).geometry
  const tags=source.getAttribute('_food'),pos=source.getAttribute('position') as BufferAttribute
  if(!tags||!source.index||tags.count!==pos.count||fault==='print'||!/^[A-Z]{1,8}$/.test(r.print))throw Error('print')
  const print=page()
  cleanup.push(print.release)
  const channels=new Map<number,number[]>(),regions=new Set<number>()
  for(let i=0;i<source.index.count;i+=3){
   const j=source.index.getX(i),channel=tags.getY(j),face=tags.getZ(j)
   if(!surfaces[channel]||!Number.isInteger(tags.getX(j))||tags.getX(j)>r.count)throw Error('range')
   if(face&&tags.getX(j)!==-1)regions.add(face)
   if(!channels.has(channel))channels.set(channel,[])
   channels.get(channel)!.push(j,source.index.getX(i+1),source.index.getX(i+2))
  }
  if(regions.size!==1)throw Error('print')
  const original=Array.from({length:pos.count},(_,i)=>[pos.getX(i),pos.getY(i),pos.getZ(i)])
  const bins=Array.from(channels,([kind,indices])=>{
   const geometry=new BufferGeometry()
   for(const [name,attribute] of Object.entries(source.attributes))geometry.setAttribute(name,attribute)
   geometry.setIndex(indices)
   const m=new MeshStandardMaterial({vertexColors:true})
   if(kind===fluid&&r.form==='straw'){m.transparent=true;m.opacity=.85;m.depthWrite=false}
   const mesh=new Mesh(geometry,m)
   mesh.name='serving-'+kind
   const clear=kind===glass||kind===lid
   mesh.renderOrder=clear?3:kind===fluid?2:1
   mesh.castShadow=!clear;mesh.receiveShadow=true
   root.add(mesh)
   cleanup.push(()=>{m.dispose();geometry.dispose()})
   const put=printOn(m,r,print.map)
   const family=kind===tab&&r.form==='tub'?'plastics':
    (kind===metal||kind===tab)&&['foil','tin','frozen'].includes(r.form)?'food-foil':surfaces[kind]
   const binding=bind(mesh,{family,owner:r.key,part:mesh.name,layout:'owner',wear:'clean',
     frame:{origin:[0,0,0],u:[1,0,0],v:[0,1,0]},...(clear?{opacity:.16}:family==='food-foil'?{metalness:.19}:family==='metals'?{metalness:.48}:{})},materials)
   cleanup.push(binding.release)
   const hinged=kind===lid||kind===tab&&['tin','tub'].includes(r.form)
   return {geometry,mesh,indices,kind,put,binding,hinged}
  })
  // The finishes share positions. Append the other opaque ranges after
  // the first visible caster's colour indices so the shadow pass can draw
  // this whole serving once. No second vertex buffer or extra scene node.
  const casters=bins.filter(b=>b.mesh.castShadow)
  const capacity=casters.reduce((n,b)=>n+b.indices.length,0)
  for(const b of casters){
   b.geometry.setIndex(new Array(capacity).fill(0))
   b.mesh.onBeforeShadow=()=>{b.geometry.setDrawRange(0,shadowCount)}
   b.mesh.onAfterShadow=()=>{b.geometry.setDrawRange(0,colourCount)}
  }
  let shadowCount=0,colourCount=0
  const up=new Vector3(),point=new Vector3(),axis=new Vector3(1,0,0)
  const normals=source.getAttribute('normal') as BufferAttribute
  const restNormals=Array.from({length:normals.count},(_,i)=>new Vector3().fromBufferAttribute(normals,i)),normal=new Vector3()
  let layout:ReturnType<ReturnType<typeof assembly>['finish']>
  function pose(left:number,opening=false,fading=false){
   if(released)throw Error('released')
   const state=physical(r,left),box=new Box3(),fold=r.fold&&!left
   const height=r.drink?fill(a.sections,state.fraction):0
   up.set(0,1,0).applyQuaternion(root.getWorldQuaternion(root.quaternion.clone()).invert())
   let triangles=0,pearls=0
   const pieces=assembly(r,left)

   for(const b of bins){
    const {geometry,mesh,kind}=b
    const keep=b.indices.filter(i=>{
     const zone=tags.getX(i)
     if(fold)return zone===-1
     if(fading&&kind===foam)return false
     if(zone===-1||zone>0&&zone<=state.cut)return false
     return left>0||kind!==fluid&&kind!==foam
    })
    mesh.visible=!!keep.length
    if(!keep.length)continue
    geometry.index!.array.set(keep);geometry.index!.needsUpdate=true
    geometry.setDrawRange(0,keep.length)
    triangles+=keep.length/3
    const [width,mid,tall]=label(r,!left)
    b.put(width,mid,tall,!fold&&['plate','takeout','bowl'].includes(r.form))
    b.binding.update({wear:fold?'worn':left<r.count?'used':'clean',
     tint:fading&&[1,2,6,8].includes(kind)?[.8,.74,.68]:[1,1,1]})
    for(const [index,i] of keep.entries()){
     const [x,y,z]=original[i]
     point.set(x,y,z)
     if(fold&&r.form==='bar')point.y/=.7
     if(kind===fluid||kind===foam){
      const [,,rad]=a.sections.at(-1)!,[bottomY,bottomR]=a.sections[0].slice(1)
      const full=a.sections.at(-1)![1]
      if(kind===foam||y*1000>bottomY+1){
       const slope=(rad-bottomR)/(full-bottomY)
       const tilt=1000*(up.x*x+up.z*z)/Math.max(.01,up.y)
       const level=(height-tilt*(bottomR-bottomY*slope)/rad)/(1+tilt*slope/rad)
       const surface=Math.max(bottomY,Math.min(r.body-1,level))
       const ratio=(bottomR+(surface-bottomY)*slope)/rad
       point.set(x*ratio,Math.min(r.body-.05,surface+(kind===foam?y*1000-full:0))/1000,z*ratio)
      }
     }
     if(b.hinged){
      const angle=left===r.count&&!opening?0:kind===lid?-1.63:-1.87
      const pivot=kind===lid?.0322:r.size[1]/1000-.003,back=-r.size[2]/2000
      point.y-=pivot;point.z-=back
      point.applyAxisAngle(axis,angle)
      point.y+=pivot;point.z+=back
      normal.copy(restNormals[i]).applyAxisAngle(axis,angle)
      normals.setXYZ(i,normal.x,normal.y,normal.z)
     }else if(kind===tab&&(opening||left<r.count))point.y+=Math.max(0,-point.z)*.66
     pos.setXYZ(i,point.x,point.y,point.z)
     box.expandByPoint(point)
     pieces.add(kind,index,tags.getX(i),point)
    }
    if(kind===pearl)pearls=keep.length/24 // eight triangles per pearl
   }
   const first=casters.find(b=>b.mesh.visible)
   for(const b of casters)b.mesh.castShadow=b===first
   if(first){
    colourCount=shadowCount=first.geometry.drawRange.count
    for(const b of casters)if(b!==first&&b.mesh.visible){
     const n=b.geometry.drawRange.count
     first.geometry.index!.array.set(b.geometry.index!.array.subarray(0,n),shadowCount)
     shadowCount+=n
    }
   }
   layout=pieces.finish()
   pos.needsUpdate=true;normals.needsUpdate=true
   root.updateMatrixWorld(true)
   return {left,support:layout.support.length,grams:state.gross,triangles,pearls,height,printRegions:regions.size,
     size:box.getSize(point).multiplyScalar(1000).toArray(),base:box.min.y*1000}
  }
  const full=pose(r.count)
  if(full.size.some((mm,i)=>Math.abs(mm-r.size[i])>1.00001)||Math.abs(full.base)>1)throw Error('visible bounds '+r.key)
  const sockets=socketsFor(a,{instance:r.key})
  return {root,pose,release,manifest:a,get parts(){return layout.parts},get support(){return layout.support},
   get sockets(){return sockets.flatMap(s=>s.id!=='bite'?[s]:layout.bite?[{...s,center:layout.bite}]:[])},
   get shapes(){return layout.shapes}}
 }catch(e){release();throw e}
}
export type Serving=Awaited<ReturnType<typeof serving>>
