import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {readAsset,partsFor,socketsFor,shapesFor,costFor,loadLevel} from '../asset-pipeline/index.ts'
import {bind,openMaterials} from '../material-library/index.ts'
import {site,tray,type Portable} from './index.ts'
const owner='tabletop-and-bar-games-equipment'
const base='/assets/things/'+owner+'/'
const palette=[0xad3423,0x185054,0xe3a943,0x243954]
export async function library(renderer:T.WebGLRenderer,signal:AbortSignal){
 const materials=openMaterials(renderer)
 const handles=new Map<string,Awaited<ReturnType<typeof loadLevel>>>()
 const atlas=new T.Texture()
 try{
 const image=await new T.ImageLoader().loadAsync(base+'print.png')
 signal.throwIfAborted()
 atlas.image=image;atlas.needsUpdate=true
 atlas.colorSpace=T.SRGBColorSpace
 await materials.ready
 const models=['block','die','pawn','knight','bishop','rook','queen','king','stone','house']
 for(const model of models){
  const a=readAsset(await (await fetch(base+model+'/manifest.json',{signal})).json())
  signal.throwIfAborted()
  const state={instance:model}
  if(!partsFor(a,state).length||!socketsFor(a,state).length||!shapesFor(a,state).length||!costFor(a,'plain',0,state,1).triangles)throw Error(model)
  handles.set(model,await loadLevel(a,'plain',0,signal))
 }
 signal.throwIfAborted()
 }catch(error){
  for(const h of handles.values())h.release()
  materials.release();atlas.dispose();throw error
 }
 const root=new T.Group(),cleanup:(()=>void)[]=[]
 function clear(){root.clear();while(cleanup.length)cleanup.pop()!()}
 function part(model:string,x:number,y:number,z:number,w:number,h:number,d:number,color:number,print?:number[]){
  const source=handles.get(model)!.parts.get('body') as T.Mesh
  const geo=source.geometry.clone()
  const mat=new T.MeshStandardMaterial({color,roughness:print ? .65 : .4})
  if(print){
   mat.map=atlas
   const {position:p,normal:n,uv}=geo.attributes
   for(let i=0;i<p.count;i++){
    const a=[n.getX(i),n.getY(i),n.getZ(i)],axis=a.map(Math.abs).indexOf(Math.max(...a.map(Math.abs)))
    const index=print[axis+(a[axis]<0?3:0)]??print[0]
    const u=axis===0?p.getZ(i):p.getX(i),v=axis===1?-p.getZ(i):p.getY(i)
    uv.setXY(i,(index%8+.5+u*46)/8,1-(Math.floor(index/8)+.5-v*46)/8)
   }
  }
  const mesh=new T.Mesh(geo,mat)
  mesh.scale.set(w/20,h/20,d/20);mesh.position.set(x/1000,(y+h/2)/1000,z/1000)
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh)
  const binding=bind(mesh,{owner,part:'part-'+root.children.length,family:print?'plastics':w>1000?'concrete':'wood',seed:37,
   colour:[mat.color.r,mat.color.g,mat.color.b],roughness:mat.roughness},materials)
  cleanup.push(()=>{binding.release();geo.dispose();mat.dispose()})
  return mesh
 }
 // Bake the current rigid transforms into one range per piece, grouped by finish.
 function batch(){
  const pieces=root.children.slice() as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[]
  root.clear()
  for(const printed of [false,true]){
   const group=pieces.filter(p=>!!p.material.map===printed)
   if(!group.length)continue
   const ranges:{name:string,start:number,count:number}[]=[]
   let start=0
   const sources=group.map(mesh=>{
    mesh.updateMatrix()
    const g=mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
    g.applyMatrix4(mesh.matrix)
    const count=g.attributes.position.count
    ranges.push({name:mesh.name,start,count});start+=count
    const colors=new Float32Array(count*3)
    for(let i=0;i<count;i++)mesh.material.color.toArray(colors,i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    for(const name of Object.keys(g.attributes))if(!['position','normal','uv','color'].includes(name))g.deleteAttribute(name)
    return g
   })
   const geo=mergeGeometries(sources)
   for(const g of sources)g.dispose()
   const mat=new T.MeshStandardMaterial({vertexColors:true,map:printed?atlas:null,roughness:printed ? .65 : .4})
   const mesh=new T.Mesh(geo,mat)
   mesh.userData.ranges=ranges;mesh.castShadow=mesh.receiveShadow=true
   root.add(mesh)
   const binding=bind(mesh,{owner,part:printed?'print':'timber',family:printed?'plastics':'wood',
    colour:[1,1,1],roughness:mat.roughness,seed:37},materials)
   cleanup.push(()=>{binding.release();geo.dispose();mat.dispose()})
  }
 }
 function draw(s:Portable['state'],viewer:string,dark=false){
  clear()
  const timber=dark?0x78432e:0xcead7d,ink=dark?0x243954:0x185054
  const {kind,open}=s,board=!['deck','dice'].includes(kind)
  const [w,d,h,t,l]=board?[280,280,55,4,6]:kind==='deck'?[68,93,22,1,1]:[40,24,24,1,1]
  const box=open?board?-295:kind==='dice'?-160:0:0
  const block=(...args:[number,number,number,number,number,number,number])=>part('block',...args)
  block(box,0,0,w,t,d,timber)
  for(const sign of [-1,1]){
   block(box+sign*(w-t)/2,t,0,t,h-l-t,d,ink)
   block(box,t,sign*(d-t)/2,w-2*t,h-l-t,t,ink)
  }
  const lid=open?board?0:box-w-8:0,top=open?0:h-l
  block(lid,top,0,w,l,d,timber)
  if(board){
   if(kind==='go')for(let i=-4;i<=4;i++){
    block(lid+i*25,top+l,0,.8,.1,201,ink);block(lid,top+l,25*i,201,.1,.8,ink)
   }else for(let i=0;i<(kind==='chess'?64:12);i++){
    const [x,,z]=site(kind,i)
    if(kind==='chess'){if((i+Math.floor(i/8))%2===0)block(lid+x,top+l,z,30,.1,30,ink)}
    else block(lid+x,top+l,z,46,.1,46,palette[i%4])
   }
  }
  for(const p of s.pieces){
   if(p.missing)continue
   const [width,height,depth]=p.size
   let [x,y,z]=p.position
   if(board&&(!open||!p.slot&&(y<6||s.order.includes(p.cell))&&!p.holder&&!p.moving)){
    ;[x,y,z]=tray(kind,p.cell);x+=box
   }else if(kind==='dice'&&y===1&&!p.moving)x+=box
   if(kind==='deck'&&!p.holder&&!p.visible){
    const order=[...s.order,...s.boxed]
    const i=order.indexOf(p.cell)
    if(i>=0)y=1+(order.length-i-1)*.3
   }
   const card=p.model==='card',die=p.model==='die',face=p.face??52
   const print=die?[59,58,60,62,63,61]:card?[52,p.visible||p.holder===viewer?face:kind==='party'?53:52,52,52,52,52]:undefined
   const color=print?0xbfbab1:kind==='chess'?p.cell<16?0x292529:0xffefc6:kind==='go'?p.cell%2?0xfff6e4:0x23212a:palette[p.cell%(kind==='party'?4:3)]
   const mesh=part(card||p.model==='tile'?'block':p.model,x,y,z,width,height,depth,color,print)
   mesh.name=p.key;mesh.quaternion.fromArray(p.orientation)
   if(kind==='chess'&&p.cell<16)mesh.rotateY(Math.PI)
  }
  batch()
  return root
 }
 return {draw,root,part,release(){clear();root.removeFromParent();atlas.dispose();for(const h of handles.values())h.release();materials.release()}}
}
