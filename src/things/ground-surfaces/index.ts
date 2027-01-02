import {buildNow} from '../../mesh.ts'
import {columns} from './columns.ts'
import {joinBorders} from './borders.ts'
import {deckAt} from './decks.ts'
import {expose,removeBuried} from './envelope.ts'
import {region} from './region.ts'
import * as T from 'three'
import {inRing,local,distSq,type Pt,type Ring} from '../../geo.ts'
import {porterPoint} from '../../porter-plan.ts'
import {northCourt,pride} from '../../arts-quad.ts'
import {slabs} from '../../commons-paving.ts'
import {eastInset,half,pathPoint,ends,line,pathAt} from '../../two-row-path.ts'
import {survey} from './survey.ts'

import {stageGround,type Change} from './refresh.ts'
import type {Terrain} from '../../terrain.ts'
import {Fragments} from './fragments.ts'
import {Faces} from './faces.ts'
import {tileAt} from './tiles.ts'
import {writeTile} from './vertices.ts'
import type {WorldStreaming} from '../world-streaming/index.ts'
import {pageHeights,type Grid,type LocalGround} from '../world-streaming/ground.ts'
import {unpackTile} from './transfer.ts'
import type {TileWorkers} from './workers.ts'
import {Atlas,streamPlans} from './atlas.ts'
import {Corridor,type Part} from './ring.ts'
import type {Ground} from '../../height.ts'
import type {Campus} from '../../data.ts'
export const parts:Part[]=[]
function add(ring:Ring,code:number,id:string){parts.push({ring,code,id,rank:parts.length+1})}
for(const [i,{points,code,width}] of survey.entries()){
 const id='commons-'+i
 if(!width){add(points,code,id);continue}
 const r=width/2,n=Math.ceil(Math.PI/Math.acos(1-.0018/r))
 for(const [j,[x,z]] of points.entries()){
  add(Array.from({length:n},(_,k)=>[x+r*Math.cos(2*Math.PI*k/n),z+r*Math.sin(2*Math.PI*k/n)]),code,id)
  if(!j)continue
  const [u,v]=points[j-1],scale=r/Math.hypot(x-u,z-v),a=(z-v)*scale,b=(u-x)*scale
  add([[u+a,v+b],[x+a,z+b],[x-a,z-b],[u-a,v-b]],code,id)
 }
}
const courts:Ring[]=[northCourt,...slabs.map(([x,z,u,v]):Ring=>[[x,z],[u,z],[u,v],[x,v]])]
for(const ring of courts)add(ring.map(([x,z])=>porterPoint(...local(...pride.p,pride.a,x,z))),3,'table-court')

// End the two offsets independently at each surveyed straight joint.
export function margin(s:number,east:boolean){return pathPoint(s,east?eastInset(s)-half:half)}
function joint(i:number,east:boolean){
 const [p,n]=ends[i]
 let a=i?175:-20,b=i?182:-10
 for(let j=0;j<48;j++){
  const m=(a+b)/2,[x,z]=margin(m,east)
  if(((x-p[0])*n[0]+(z-p[1])*n[1]>0)===!!i)a=m
  else b=m
 }
 return (a+b)/2
}
export function stations(east:boolean){
 const end=joint(1,east),out=[joint(0,east),59]
 for(let i=1;i<=22;i++)out.push(59+i*.25)
 let s=0
 for(const {k,l} of line){
  const length=Math.min(end-s,l)
  // Sagitta at the outer radius must stay below two millimetres.
  const n=k?Math.ceil(length*Math.abs(k)/(2*Math.acos(1-.0018/(1/Math.abs(k)+half)))):1
  for(let j=1;j<=n;j++)out.push(s+length*j/n)
  s+=l
 }
 return out
}
const edge=(east:boolean)=>stations(east).map(s=>margin(s,east))
add([...edge(true),...edge(false).reverse()],4,'two-row')
type Edge=[Pt,Pt]
type Cell={parts:Part[],edges:Edge[]}
const cells=new Map<number,Cell>()
const key=(x:number,z:number)=>Math.floor(x/2)+256*Math.floor(z/2)
function visit(r:Ring,fn:(c:Cell)=>void){
 const x=r.map(p=>p[0]),z=r.map(p=>p[1]),u=Math.floor(Math.max(...x)/2),v=Math.floor(Math.max(...z)/2)
 for(let i=Math.floor(Math.min(...x)/2);i<=u;i++)for(let j=Math.floor(Math.min(...z)/2);j<=v;j++){
  const k=i+256*j
  if(!cells.has(k))cells.set(k,{parts:[],edges:[]})
  fn(cells.get(k)!)
 }
}
for(const part of parts){
 visit(part.ring,c=>c.parts.unshift(part))
 part.ring.forEach((a,i)=>{
  const b=part.ring[(i+1)%part.ring.length]
  visit([a,b],c=>c.edges.push([a,b]))
 })
}
function cell(x:number,z:number){return x>=-36&&x<=154&&z>=0&&z<=142?cells.get(key(x,z)):undefined}
function winner(c:Cell,x:number,z:number){
 return c.parts.find(p=>inRing(x,z,p.ring)||c.edges.some(([a,b])=>distSq(x,z,a,b)<1e-18&&p.ring.includes(a)))
}
type V=number[]
function cross(a:V,b:V,x:number,z:number){return (b[0]-a[0])*(z-a[2])-(b[2]-a[2])*(x-a[0])}
type ContactChange={previous:ReturnType<Surfaces['groundAt']>,current:ReturnType<Surfaces['groundAt']>,body:object,tick:number}
type Cooked={page:Atlas,open():{geometry:T.BufferGeometry,faces:Faces}|undefined}
export class Surfaces{
 ring?:Corridor
 base?:Ground
 overrides=new Map<string,number>()
 terrain?:Terrain
 stageGround(revision:number,parts:Change[]){
  if(!this.terrain)throw Error('No terrain')
  return stageGround(this,this.terrain,revision,parts)
 }
 revision=1
 private changes=new Set<(revision:number,ids:string[])=>void>()
 changed(ids:string[]){for(const f of this.changes)f(this.revision,ids)}
 groundChanged(f:(revision:number,ids:string[])=>void){this.changes.add(f);return ()=>this.changes.delete(f)}
 async groundReady(keys:string[],revision=this.revision){
  await Promise.all(keys.map(key=>this.terrain?.pending.get(key)))
  if(this.revision!==revision)throw Error('Stale ground revision')
  for(const key of keys)if(!this.tiles.has(key))throw Error('Missing ground '+key)
 }
 constructor(data?:Campus,base?:Ground){
  if(data&&base){this.ring=new Corridor(data);this.base=base}
 }

 original=false
 pages=new Map<string,Atlas>()
 full=false
 manifest?:Awaited<ReturnType<typeof streamPlans>>
 world?:WorldStreaming
 async connect(world:WorldStreaming,date:string){
  if(this.world===world)return
  this.manifest=await streamPlans(world,this,date)
  this.world=world
 }
 workers?:TileWorkers
 // Workers know the shipped survey and nothing else. Anything changed in
 // this session, or compiled by other code, is built on this thread.
 private get shipped(){
  const {compile,compileSteps}=Surfaces.prototype
  return !this.original&&!this.overrides.size&&this.compile===compile&&this.compileSteps===compileSteps
 }
 // Undefined, now or later, means the caller still has to build the tile.
 cook(key:string,wanted:()=>boolean,page=this.pages.get(key),grid:Grid|undefined=(this.base as LocalGround|undefined)?.pages?.get(key as `${number}_${number}`)):Promise<Cooked|undefined>|undefined{
  if(!this.workers||!this.ring||!page||!grid||!this.shipped)return
  const revision=this.revision
  return this.workers.build({key,plan:page.bytes,splits:page.splits,height:pageHeights(grid)},wanted)?.then(tile=>tile&&{
   page,open:()=>this.revision===revision&&this.shipped?unpackTile(tile,page.parts):undefined
  })
 }
 // Contacts go live in the same turn as the mesh which carries them.
 adopt(key:string,cooked:Cooked){
  const tile=this.pages.get(key)===cooked.page?cooked.open():undefined
  if(!tile)return
  this.tiles.set(key,tile.faces)
  tile.faces.retireWithGeometry(this.tiles,key)
  return tile.geometry
 }
 private prepared=new Map<string,{geometry?:T.BufferGeometry}>()
 stageTile(key:string,page:Atlas,base:Ground,cooked?:Cooked){
  const made=cooked?.open()
  if(made){
   made.faces.retireWithGeometry(this.tiles,key)
   return this.stageGeometry(key,this.revision,made.geometry,made.faces)
  }
  const next=new Surfaces(),revision=this.revision
  next.pages.set(key,page);next.ring=this.ring;next.base=base;next.overrides=this.overrides
  const [i,j]=key.split('_').map(Number),g=this.terrain!.shape(256*i,256*j,next)
  const faces=next.tiles.get(key)
  if(!faces||!g.attributes.position.array.every(Number.isFinite)||!g.index?.array.every(i=>i<g.attributes.position.count)){
   g.dispose();throw Error('Invalid staged ground '+key)
  }
  faces.retireWithGeometry(this.tiles,key)
  return this.stageGeometry(key,revision,g,faces)
 }
 private stageGeometry(key:string,revision:number,geometry:T.BufferGeometry,faces:Faces|undefined){
  // The batch outlives terrain eviction. Clear both owning links at
  // transfer, including the Faces index which points back to the geometry.
  const slot:{geometry?:T.BufferGeometry}={geometry}
  return {
   publish:()=>{
    if(!faces||this.revision!==revision)throw Error('Stale ground '+key)
    this.prepared.set(key,slot);this.tiles.set(key,faces)
    faces=undefined
   },
   drop:()=>{
    if(this.prepared.get(key)===slot)this.prepared.delete(key)
    faces=undefined
    const unclaimed=slot.geometry
    slot.geometry=undefined
    unclaimed?.dispose()
   }
  }
 }
 take(key:string){
  const slot=this.prepared.get(key)
  if(!slot)return
  this.prepared.delete(key)
  const geometry=slot.geometry
  slot.geometry=undefined
  return geometry
 }
 tiles=new Map<string,Faces>()
 private locate(x:number,z:number){
  if(this.original)return
  return this.tiles.get(tileAt(x,z))?.locate(key(x,z),x,z)
 }
 height(x:number,z:number){return this.locate(x,z)?.y}
 // The scaled grass clump's outermost root is 0.15144 m from its origin.
 rootClear(x:number,z:number){
  if(this.original)return true
  if(this.ring){
   if(this.locate(x,z)?.part.code!==1)return false
   const r=.152
   for(let i=Math.floor((x-r)/2);i<=Math.floor((x+r)/2);i++)
    for(let j=Math.floor((z-r)/2);j<=Math.floor((z+r)/2);j++){
     const sheet=this.tiles.get(tileAt(2*i,2*j))
     if(!sheet?.rootClear(i+256*j,x,z,r))return false
    }
   return true
  }
  if(!cell(x,z))return true
  const r=.152
  for(let i=Math.floor((x-r)/2);i<=Math.floor((x+r)/2);i++)
   for(let j=Math.floor((z-r)/2);j<=Math.floor((z+r)/2);j++){
    const c=cells.get(i+j*256)
    if(c?.edges.some(([a,b])=>distSq(x,z,a,b)<=r*r))return false
   }
  return true
 }
 owner(x:number,z:number){
  const c=cell(x,z)
  return this.locate(x,z)?.part.id??(c&&winner(c,x,z)?.id)
 }
 surface(x:number,z:number){
  if(this.original)return
  const at=this.locate(x,z)
  if(at)return at.part.code
  const page=this.pages.get(tileAt(x,z))
  if(page)return page.resolve(x,z).code
  const c=cell(x,z)
  return c&&winner(c,x,z)?.code
 }
 groundAt(x:number,z:number,level='ground'){
  const tile=tileAt(x,z)
  if(level!=='ground')return this.tiles.has(tile)?deckAt(x,z,this.revision,level):null
  const found=this.locate(x,z)
  if(!found||found.part.code===6||found.part.code===8)return null
  const {id,y,part}=found,[a,b,c]=this.tiles.get(tile)!.face(id).v
  const normal=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a)).cross(new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a))).normalize()
  if(normal.y<0)normal.negate()
  return {x,y,z,normal,revision:this.revision,slope:Math.acos(Math.min(1,normal.y))*180/Math.PI,code:part.code,
   part:part.id,run:part.id,owner:'ground-surfaces',level,triangle:tile+'/'+id,vertices:[a,b,c].map(p=>p.slice(0,3)),...pathAt(x,z,4)}
 }
 groundRegion(box:import('../../geo.ts').Rect,level='ground'){return region(this,box,level)}
 deck(x:number,z:number){
  if(x<878||z<420||!this.tiles.has(tileAt(x,z)))return null
  return deckAt(x,z,this.revision)
 }
 supportsAt(x:number,z:number){
  const hit=this.groundAt(x,z),deck=this.deck(x,z)
  return [...(hit?[hit]:[]),...(deck?[deck]:[])].sort((a,b)=>b.y-a.y)
 }
 contactAt(x:number,z:number,y:number){
  const deck=this.deck(x,z)
  if(deck&&Math.abs(deck.y-y)<.001)return deck
  const hit=this.groundAt(x,z)
  return hit&&Math.abs(hit.y-y)<.001?hit:null
 }
 sweepGround(from:Pt,to:Pt,body?:{y:number,step:number}){
  const dx=to[0]-from[0],dz=to[1]-from[1],length=Math.hypot(dx,dz)
  const times=new Set([0,1])
  for(let i=Math.floor(Math.min(from[0],to[0])/2);i<=Math.floor(Math.max(from[0],to[0])/2);i++)
   for(let j=Math.floor(Math.min(from[1],to[1])/2);j<=Math.floor(Math.max(from[1],to[1])/2);j++){
    const faces=this.tiles.get(tileAt(2*i,2*j))?.get(i+j*256)
    for(const f of faces??[]){
     f.v.forEach((a,k)=>{
      const b=f.v[(k+1)%3],u=cross(a,b,...from),v=cross(a,b,...to)
      if(u===v||u*v>0)return
      const t=u/(u-v),x=from[0]+dx*t,z=from[1]+dz*t
      if((x-a[0])*(x-b[0])+(z-a[2])*(z-b[2])<=1e-10)times.add(t)
     })
    }
   }
  const result=[],ordered=[...times].sort((a,b)=>a-b)
  for(let i=0;i<ordered.length;i++){
   const t=ordered[i]
   for(const s of i?[.5*(ordered[i-1]+t),t]:[t]){
    const hit=this.groundAt(from[0]+dx*s,from[1]+dz*s)
    if(hit)result.push({...hit,distance:s*length,blocked:!!body&&hit.y>body.y+body.step})
   }
  }
  return result
 }
 private contacts=new Map<object,ReturnType<Surfaces['groundAt']>>()
 private listeners=new Set<(e:ContactChange)=>void>()
 groundContact(body:object){return this.contacts.get(body)??null}
 groundContactChanged(fn:(e:ContactChange)=>void){this.listeners.add(fn);return ()=>this.listeners.delete(fn)}
 commitContact(body:object,current:ReturnType<Surfaces['groundAt']>,tick:number){
  const previous=this.groundContact(body)
  if(current)this.contacts.set(body,current)
  else this.contacts.delete(body)
  if(previous?.part!==current?.part||previous?.code!==current?.code||previous?.level!==current?.level)
   for(const fn of this.listeners)fn({previous,current,body,tick})
 }
 compile(g:T.BufferGeometry,x:number,z:number){
  return buildNow(this.compileSteps(g,x,z))
 }
 *compileSteps(g:T.BufferGeometry,x:number,z:number){
  const tile=x/256+'_'+z/256,faces=new Faces(g,!this.ring),page=this.pages.get(tile)
  const ring=this.ring?.tiles.has(tile)?this.ring:undefined
  if(!ring&&(this.original||!this.ring&&(z!==0||(x!==0&&x!==-256))))return g
  const stone=ring?yield* ring.sections(this.base!,x,z,this.overrides,this.original):undefined
  g.userData.profiles=stone?.profiles
  const {position:p,normal:n,uv:t}=g.attributes,indices=g.index!.array
  const data=columns(p.array,n.array,t.array),out=data.triangles
  const fragments=new Fragments()
  const {polygons,regions}=fragments
  function projected(a:V,b:V,c:V){
   const f=Math.fround,x=f(a[0]),z=f(a[2])
   return (f(b[0])-x)*(f(c[2])-z)-(f(b[2])-z)*(f(c[0])-x)
  }
  const classes=new Map<number,Part>()
  const groundPart=(u:number,v:number)=>{
   const code=this.base?.baseSurface(u,v)??1
   if(!classes.has(code))classes.set(code,{id:'substrate-'+code,ring:[],code})
   return classes.get(code)!
  }
  const assigned=new Map<number,number>()
  function use(i:number,code:number){
   if(!data.codes[i]||data.codes[i]===code){data.codes[i]=code;return i}
   const k=i*16+code
   let id=assigned.get(k)
   if(id!==undefined)return id
   id=data.count
   data.add(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i),t.getX(i),t.getY(i),code)
   assigned.set(k,id)
   return id
  }
  const resolve=(x:number,z:number,c:Cell|undefined,road:boolean)=>page?.resolve(x,z)??(c&&winner(c,x,z))??(road?ring?.resolve(x,z):undefined)??(this.ring?groundPart(x,z):undefined)
  function covered(x:number,z:number){
   const spans=stone?.spans.at(x,z)
   if(spans)for(let i=0;i<spans.length;i++)if(inRing(x,z,spans[i].part.ring))return true
   return false
  }
  for(let i=0;i<indices.length;i+=3){
   if(i%768===0)yield
   const a=indices[i],b=indices[i+1],d=indices[i+2]
   if(this.original){out.push(a,b,d);continue}
   const u=(p.getX(a)+p.getX(b)+p.getX(d))/3,v=(p.getZ(a)+p.getZ(b)+p.getZ(d))/3
   const c=page?undefined:cell(u,v),road=!page&&!!ring?.band.at(u,v)
   const edges=page?.edges.at(u,v)??c?.edges,walk=road?ring?.edges.at(u,v):undefined,curb=stone?.cuts.at(u,v)
   if(!edges?.length&&!walk?.length&&!curb?.length){
    if(covered(u,v))continue
    const part=resolve(u,v,c,road)
    if(!part){out.push(a,b,d);continue}
    if(part.code===8)continue
    if((p.getX(b)-p.getX(a))*(p.getZ(d)-p.getZ(a))!==(p.getX(d)-p.getX(a))*(p.getZ(b)-p.getZ(a)))
     faces.add(key(u,v),out.length/3,part)
    out.push(use(a,part.code),use(b,part.code),use(d,part.code))
    continue
   }
   fragments.begin(g,i)
   fragments.split(edges)
   fragments.split(walk)
   fragments.split(curb)
   for(let k=0;k<fragments.count;k++){
    const poly=polygons[k]
    let cx=0,cz=0
    for(let j=0;j<poly.length;j++){cx+=poly[j][0];cz+=poly[j][2]}
    cx/=poly.length;cz/=poly.length
    regions[k]=covered(cx,cz)?null:resolve(cx,cz,c,road)
   }
   fragments.dissolve()
   for(let k=0;k<fragments.count;k++){
    const poly=polygons[k],part=regions[k]
    if(part===null)continue
    if(part?.code===8)continue
    const start=data.count
    for(let j=0;j<poly.length;j++){
     const q=poly[j]
     data.add(q[0],q[1],q[2],q[3],q[4],q[5],q[6],q[7],part?.code??0)
    }
    for(let j=2;j<poly.length;j++){
     const a=poly[0],b=poly[j-1],c=poly[j]
     if(projected(a,b,c)>=0)continue
     if(part)faces.add(key(u,v),out.length/3,part,this.ring?undefined:[a.slice(),b.slice(),c.slice()])
     out.push(start,start+j-1,start+j)
    }
   }
  }
  const before=out.length
  g.userData.sideStart=before
  const sides=g.userData.sides=new Set<number>()
  const normal=new T.Vector3(),edge=new T.Vector3()
  const corner=(p:V)=>{
   data.add(p[0],p[1],p[2],normal.x,normal.y,normal.z,(p[0]-x)/256,1-(p[2]-z)/256,3)
  }
  const triangle=(a:V,b:V,d:V,part:Part,side:boolean)=>{
   const area=projected(a,b,d)
   if(!side&&Math.abs(area)<1e-13)return
   if(area>0){const last=d;d=a;a=last}
   normal.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
   normal.cross(edge.set(d[0]-a[0],d[1]-a[1],d[2]-a[2])).normalize()
   const id=out.length/3,start=data.count
   corner(a);corner(b);corner(d)
   out.push(start,start+1,start+2)
   if(side){sides.add(id);return}
   if(this.original)return
   const right=Math.floor(Math.max(a[0],b[0],d[0])/2),bottom=Math.floor(Math.max(a[2],b[2],d[2])/2)
   const top=Math.floor(Math.min(a[2],b[2],d[2])/2)
   for(let j=Math.floor(Math.min(a[0],b[0],d[0])/2);j<=right;j++)
    for(let k=top;k<=bottom;k++)faces.add(j+256*k,id,part)
  }
  const planes=[[0,x,1],[0,x+256,-1],[2,z,1],[2,z+256,-1]]
  const inside=(p:V)=>p[0]>=x&&p[0]<=x+256&&p[2]>=z&&p[2]<=z+256
  const emit=(a:V,b:V,d:V,part:Part,side=false)=>{
   // Only curb triangles at tile seams need a polygon and clipping planes.
   if(inside(a)&&inside(b)&&inside(d))return triangle(a,b,d,part,side)
   let poly=[a,b,d]
   for(const [axis,bound,sign] of planes){
    if(poly.every(p=>(p[axis]-bound)*sign>=0))continue
    const result:V[]=[]
    for(let i=0;i<poly.length;i++){
     const a=poly[i],b=poly[(i+1)%poly.length],u=(a[axis]-bound)*sign,v=(b[axis]-bound)*sign
     if(u>=0)result.push(a)
     if(u*v<0)result.push(a.map((q,k)=>q+(b[k]-q)*u/(u-v)))
    }
    if(result.length<3)return
    poly=result
   }
   for(let i=2;i<poly.length;i++)triangle(poly[0],poly[i-1],poly[i],part,side)
  }
  // Where the return meets the base, follow both lattice axes and the
  // original terrain diagonal. Interpolate the toe wall on the same grid.
  const boundary=(a:V,b:V,opposite:V,part:Part,side:boolean)=>{
   const breaks=new Set([0,1])
   for(const [u,v] of [[a[0],b[0]],[a[2],b[2]],[a[0]+a[2],b[0]+b[2]]])
    for(let k=2*Math.ceil(Math.min(u,v)/2);k<Math.max(u,v);k+=2)breaks.add((k-u)/(v-u))
   let prev:V|undefined
   for(const t of [...breaks].sort((a,b)=>a-b)){
    const x=a[0]+t*(b[0]-a[0]),z=a[2]+t*(b[2]-a[2]),q=[x,this.base!.at(x,z),z]
    if(prev)emit(prev,q,opposite,part,side)
    prev=q
   }
  }
  let section=0
  for(const {a,b,part} of stone?.all??[]){
   if(section++%32===0)yield
   for(let i=0;i<5;i++){
    if(i===4&&!this.original)boundary(a[5],b[5],b[4],part,false)
    else emit(a[i+1],b[i+1],b[i],part)
    emit(a[i+1],b[i],a[i],part)
   }
   if(this.original)continue
   const toe=(p:V)=>[p[0],this.base!.at(p[0],p[2]),p[2]]
   emit(a[0],b[0],toe(b[0]),part,true);boundary(b[0],a[0],a[0],part,true)
  }
  g.userData.curb=(out.length-before)/3
  yield
  if(!this.original&&stone?.all.length){
   expose(faces,before/3,data,sides)
   g.userData.sideStart=0
  }
  if(page&&!this.original)removeBuried(faces,out,data.pos,sides)
  if(page?.splits&&!this.original)joinBorders(page.splits,x,z,faces,data)
  writeTile(g,x,z,data)
  faces.seal()
  g.userData.extra=(out.length-indices.length)/3-(stone?.all.filter(({a})=>a[0][0]>=x&&a[0][0]<x+256&&a[0][2]>=z&&a[0][2]<z+256).length??0)*10
  data.release()
  this.tiles.set(tile,faces)
  faces.retireWithGeometry(this.tiles,tile)
  return g
 }
}
