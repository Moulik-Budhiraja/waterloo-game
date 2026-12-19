// Baseline for the two current generic rows. Deliberately fails after a redesign.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Vector3,Ray,MeshBasicMaterial,Matrix4} from 'three'
import {data,plan,site,phys} from '../../../../tests/world.mjs'
import {Terrain} from '../../../../src/terrain.ts'
import {Walker} from '../../../../src/physics.ts'
import {CycleParking} from '../../../../src/cycle-parking.ts'
import {STEEL,STONE} from '../../../../src/mesh.ts'
import {local} from '../../../../src/geo.ts'
import {low} from '../../../../src/approach.ts'
const {origin:[ox,oz],yaw}=plan.engineering
const world=(u,v)=>local(ox,oz,yaw,u,v),uv=(x,z)=>local(0,0,-yaw,x-ox,z-oz)
const rows=[[-7.053,86.818,2.091],[1.132,86.36,1.644]]
const eq=(a,b,t=.0001)=>assert(Math.abs(a-b)<t,a+' vs '+b)
const key=({x,z})=>[x,z].join(',')
const test=new CycleParking({plan,outdoor:{line(){}}},new MeshBasicMaterial())
const nearby=[]
for(const [x,z,type,a] of data.props)if(type==='rack'){
 const supported=test.site(x,z,a)
 if(Math.hypot(x-132,z+294)<12){
   const [u,v]=uv(x,z)
   assert(u>-8&&u<2&&v>67&&v<113)
   nearby.push({x,z,u,v,supported})
 }
}
const full=site.parking,all=test.racks.U.map(key),placed=full.racks.U.map(key)
const projected=all.filter(k=>!['10.25,-313.24','11.12,-328.02'].includes(k))
assert.equal(all.length,38)
assert.equal(projected.length,36)
assert.deepEqual(all.filter(k=>!placed.includes(k)).sort(),['10.25,-313.24','11.12,-328.02','132.5,-289.13'])
assert.deepEqual(placed.slice().sort(),projected.filter(k=>k!=='132.5,-289.13').sort())
assert.equal(placed.length,35)
const lines=(x,z,r)=>[...new Set(phys.outdoor.grid.around(x,z,r))]
for(const [x,z,n] of [[-10.19,-203.91,1],[10.25,-313.24,0],[11.12,-328.02,0],[132.5,-289.13,0]]){
 assert.equal(all.filter(k=>k===[x,z].join(',')).length,1)
 assert.equal(placed.filter(k=>k===[x,z].join(',')).length,n)
 const barriers=lines(x,z,3).filter(l=>l.r===.019&&Math.hypot((l.a[0]+l.b[0])/2-x,(l.a[1]+l.b[1])/2-z)<1.5)
 assert.equal(barriers.length,4*n)
}
console.log({all:all.length,projected:projected.length,placed:placed.length,nearby})
// Connected indexed steel components retain coincident duplicates as separate tubes.
function measure(g){
 const {position:p,surface:s}=g.attributes,I=g.index.array
 const roots=new Map(),pads=[]
 const root=i=>roots.has(i)&&roots.get(i)!==i?root(roots.get(i)):i
 const point=i=>new Vector3().fromBufferAttribute(p,i)
 for(let i=0;i<I.length;i+=3){
   const a=I[i],b=I[i+1],c=I[i+2]
   if(s.getX(a)===STEEL){
     for(const j of [a,b,c])roots.set(root(j),root(a))
   }
   if(s.getX(a)===43&&Math.abs(p.getY(a)-low)<.008){
     const t=[a,b,c].map(point)
     if(t.every(q=>Math.abs(q.y-t[0].y)<1e-6))pads.push(t)
   }
 }
 const sets=new Map()
 for(const i of new Set(I))if(s.getX(i)===STEEL){
   const k=root(i)
   if(!sets.has(k))sets.set(k,[])
   sets.get(k).push(point(i))
 }
 const parts=[]
 for(const pts of sets.values()){
   const bounds=fn=>{const a=pts.map(fn);return [Math.min(...a),Math.max(...a)]}
   const [a,b]=bounds(q=>uv(q.x,q.z)[0]),[c,d]=bounds(q=>uv(q.x,q.z)[1]),[y,h]=bounds(q=>q.y)
   const u=(a+b)/2,v=(c+d)/2
   if(!rows.some(([x,z])=>Math.abs(u-x)<.5&&Math.abs(v-z)<2))continue
   parts.push({u,v,y,h,w:b-a,d:d-c})
 }
 return {parts,pads}
}
const terrain=new Terrain({tiles:[]},plan.terrain,{}).shape(0,-512)
const ground=[]
for(let i=0;i<terrain.index.count;i+=3){
 const a=terrain.index.getX(i),p=terrain.attributes.position
 if(Math.hypot(p.getX(a)-132,p.getZ(a)+294)<13)
   ground.push([0,1,2].map(k=>new Vector3().fromBufferAttribute(p,terrain.index.getX(i+k))))
}
function terrainAt(x,z){
 const ray=new Ray(new Vector3(x,20,z),new Vector3(0,-1,0))
 const y=Math.max(...ground.map(t=>ray.intersectTriangle(...t,false,new Vector3())?.y??-Infinity))
 assert(Number.isFinite(y))
 return y
}
console.log('centre patch',world(-2.314,85),terrainAt(...world(-2.314,85)),low)
function verify({parts,pads},modules){
 assert.equal(modules.filter(r=>Math.hypot(r.x-132,r.z+294)<10).length,0,'unexpected placed module')
 const results=[]
 for(const [u,v,width] of rows){
   const [x,z]=world(u,v),here=r=>Math.abs(r.u-u)<.5
   const tubes=parts.filter(here),legs=tubes.filter(r=>r.h-r.y>.5),bars=tubes.filter(r=>r.w>.5)
   assert.equal(tubes.length,15,'tube count')
   assert.equal(legs.length,10);assert.equal(bars.length,5)
   const sides=lines(x,z,3).filter(l=>l.ledge&&Math.hypot(l.ledge.x-x,l.ledge.z-z)<.01)
   assert.equal(sides.length,4);assert.equal(new Set(sides.map(l=>l.ledge)).size,1)
   const ledge=sides[0].ledge
   eq(ledge.w,1.393);eq(ledge.d,3.464);eq(ledge.a,yaw);eq(ledge.top,low+1.095)
   const fixed=full.steel.filter(r=>Math.hypot(r.x-x,r.z-z)<1.7)
   assert.equal(fixed.length,5);assert(fixed.every(r=>r.rods.length===3))
   const slab=pads.filter(t=>t.every(q=>Math.abs(q.y-low+.003)<.0001&&Math.abs(uv(q.x,q.z)[0]-u)<width/2+.001))
   assert.equal(slab.length,2)
   const gaps=[],visible=[],earth=[]
   for(let i=-2;i<=2;i++){
     const at=r=>Math.abs(r.v-v-i*.74)<.0001
     const bar=bars.find(at);assert(bar);eq(bar.u,u);eq(bar.w,.56);eq(bar.h,low+.724)
     for(const sign of [-1,1]){
       const leg=legs.find(r=>at(r)&&Math.abs(r.u-u-sign*.28)<.0001)
       assert(leg);eq(leg.h,low+.7);eq(leg.w,.048,.003)
       const [a,b]=world(leg.u,leg.v)
       const ray=new Ray(new Vector3(a,low+.2,b),new Vector3(0,-1,0))
       const top=tris=>Math.max(...tris.map(t=>ray.intersectTriangle(...t,false,new Vector3())?.y??-Infinity))
       const gap=leg.y-top(slab),shown=leg.y-top(pads)
       eq(gap,.003);eq(shown,u<0?.003:0);assert(terrainAt(a,b)<leg.y-.004)
       earth.push((leg.y-terrainAt(a,b))*1000);gaps.push(gap*1000);visible.push(shown*1000)
     }
   }
   const bikes=[...full.bikes.values()].filter(b=>b.id.startsWith(x.toFixed(2)+','+z.toFixed(2)+':'))
   assert.equal(bikes.length,5)
   results.push({x,z,legs:legs.length,bars:bars.length,sides:sides.length,bikes:bikes.length,
     groundMM:earth.map(v=>+v.toFixed(3)),padMM:gaps.map(v=>+v.toFixed(3)),upperConcreteMM:visible.map(v=>+v.toFixed(3))})
 }
 return results
}
globalThis.self??=globalThis
const bytes=readFileSync(new URL('../../../../public/assets/racks.glb',import.meta.url))
full.adopt((await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene)
const cell=site.cells.get(Math.floor(141/56)*256+Math.floor(-293/56))
const read=()=>{
 site.update(132,-294)
 assert(cell.obj?.parent===site.group)
 const mesh=measure(cell.obj.geometry)
 const actual=Object.values(full.racks).flat()
 const result=verify(mesh,actual)
 for(const [u] of rows){
   const row=mesh.parts.filter(p=>Math.abs(p.u-u)<.5)
   const rest=mesh.parts.filter(p=>!row.includes(p))
   const mutate=(parts,modules=actual)=>verify({...mesh,parts},modules)
   assert.throws(()=>mutate(rest),/tube count/)
   assert.throws(()=>mutate([...mesh.parts,...row]),/tube count/)
   assert.throws(()=>mutate(rest,[...actual,test.racks.U.find(r=>r.x===132.5)]),/unexpected placed module/)
 }
 return result
}
const first=read(),before=cell.obj
site.update(510,-294)
assert(!cell.obj&&!before.parent)
const next=read()
assert.notEqual(cell.obj,before);assert.deepEqual(first,next)
console.log(JSON.stringify(next))
for(const u of [-5.35,-.18,-2.314])for(const dir of [1,-1]){
 const start=dir>0?82:92,end=dir>0?92:82
 const [x,z]=world(u,start),a=yaw+(dir>0?Math.PI:0),p=new Walker()
 p.teleport(x,phys.height(x,z),z,a)
 let ticks=0,drift=0,step=0
 while(dir*(end-uv(p.x,p.z)[1])>0&&ticks<700){
   const y=p.y
   p.tick(1/90,{right:0,forward:1,run:false,jump:false},a,phys)
   assert(!phys.blocked(p.x,p.y+.14,p.z))
   drift=Math.max(drift,Math.abs(uv(p.x,p.z)[0]-u));step=Math.max(step,Math.abs(p.y-y))
   ticks++
 }
 assert(ticks<700&&drift<.01&&step<.04,JSON.stringify({u,dir,ticks,drift,step}))
 console.log({u,dir,ticks,drift,step})
}
// Press into each row from the aisle and stop at its inner edge.
for(const [u,v] of rows){
 const dir=Math.sign(u),p=new Walker(),[x,z]=world(u-2*dir,v)
 p.teleport(x,phys.height(x,z),z,yaw-dir*Math.PI/2)
 const tick=()=>p.tick(1/90,{right:0,forward:1,run:false,jump:false},yaw-dir*Math.PI/2,phys)
 for(let i=0;i<135;i++)tick()
 const middle=uv(p.x,p.z)
 for(let i=0;i<90;i++)tick()
 const stop=uv(p.x,p.z)
 eq(stop[0],middle[0],.001);eq(stop[1],v,.001)
 eq(Math.abs(stop[0]-u),.6965+.01+.29,.025)
 console.log('stop',stop)
}
// Check near-detail bicycle instances against the wall face in the same cell.
const {position:pos,surface:material}=cell.obj.geometry.attributes
const face=[]
for(let i=0;i<pos.count;i++)if(material.getX(i)===STONE){
 const [u,v]=uv(pos.getX(i),pos.getZ(i))
 if(Math.abs(u+8.066)<.0001&&Math.abs(v-87.18)<3.077)face.push([u,v,pos.getY(i)])
}
assert(face.length>=4)
const bounds=face[0].map((_,i)=>[Math.min(...face.map(p=>p[i])),Math.max(...face.map(p=>p[i]))])
const [[,wall],[start,end],[base,top]]=bounds
eq(start,84.1035);eq(end,90.2565);eq(top,low+.9365)
const mesh=full.group.getObjectByName('Cycle kit'),p=mesh.geometry.attributes.position
const matrix=new Matrix4(),q=new Vector3(),depths=[]
let lamp=Infinity
for(let i=0;i<mesh.count;i++){
 mesh.getMatrixAt(i,matrix)
 if(Math.hypot(matrix.elements[12]-132,matrix.elements[14]+294)>9)continue
 let depth=-Infinity
 for(let j=0;j<p.count;j++){
   q.fromBufferAttribute(p,j).applyMatrix4(matrix)
   const [u,v]=uv(q.x,q.z)
   if(v>=start&&v<=end&&q.y>=base&&q.y<=top)depth=Math.max(depth,wall-u)
   lamp=Math.min(lamp,Math.hypot(u-2.278,v-87.383)-.067)
 }
 if(depth>0)depths.push(depth*1000)
}
console.log('Bicycle kit into wall (mm)',depths,'minimum kit to lamp (m)',lamp)
