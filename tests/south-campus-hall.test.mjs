import {checkTrees} from './tree-survey.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {MeshBasicMaterial,MeshLambertMaterial,Box3} from 'three'
import {Architecture} from '../src/buildings.ts'
import {EdgeStones,stones,stonesAsset} from '../src/edge-stones.ts'
import {bay,hallEdges,hallPoint,hallRoof,hallTread,landing,side,treads,wing} from '../src/south-campus-hall.ts'
import {Walker} from '../src/physics.ts'
import {site,phys,plan,where} from './world.mjs'

const hall=where('SCH'),T=plan.terrain,y=(u,v)=>T.at(...hallPoint(u,v)),area=p=>Math.abs(p.reduce((s,[x,z],i)=>{const [a,b]=p[(i+1)%p.length];return s+x*b-a*z},0)/2)
const step=(p,x,z)=>p.tick(1/60,{forward:Math.min(1,Math.hypot(p.x-x,p.z-z)*4),right:0,jump:false,run:false},Math.atan2(p.x-x,p.z-z),phys)

test('the landing and wing wall stand where the aerials show them',()=>{
  // 2026 corners of the landing clear of the roof, and the far end of the wall
  for(const [u,v,x,z] of [[landing.from,1.41,137.66,118],[landing.to,1.35,139.17,117.2],[wing.u,wing.end,140.88,120.2]]){
    const p=hallPoint(u,v);assert.ok(Math.hypot(p[0]-x,p[1]-z)<.25,`${u},${v} ${p}`)
  }
  for(const [u,v] of [[.5,.5],[1.2,1]]) assert.notEqual(T.surface(...hallPoint(u,v)),1,'slab, not lawn')
  for(const [u,v] of [[-1.2,1],[1,2.6],[3.5,1.5]]) assert.equal(T.surface(...hallPoint(u,v)),1,`lawn ${u},${v}`)
})
test('the lawn drops only on the east side of the wall, and meets the old ground',()=>{
  for(const v of [.4,1.5,3,4.4]){
    const drop=y(wing.u-.35,v)-y(wing.u+.35,v)
    assert.ok(drop>.12&&drop<.6,`${v} ${drop}`)
  }
  for(const [u,v] of [[.8,.7],[1.5,3],[12,2],[4,6.6],[-2,1]])assert.equal(y(u,v),T.raw(...hallPoint(u,v)))
  // No ledge is left beyond the end of the wall or past the second door.
  for(let v=wing.end+.3;v<6.4;v+=.1)assert.ok(y(wing.u-.35,v)-y(wing.u+.35,v)<.3)
  for(let u=side.to+.1;u<12;u+=.1)assert.ok(Math.abs(y(u,1)-y(u+.1,1))<.06)
})
test('the bay is one storey high and the roof is open above it',()=>{
  const edges=hallEdges(hall),cut=hallRoof(hall.b.p)
  assert.equal(edges.filter(e=>e.low).length,1)
  assert.ok(Math.abs(area(hall.b.p)-area(cut)-bay.w*bay.d)<.1)
  const all=edges.reduce((s,e)=>s+e.length,0),was=hall.edges.reduce((s,e)=>s+e.length,0)
  assert.ok(Math.abs(was-all-bay.w)<.01,'only the bay front is replaced')
  // The split lies on the court wall. Two centimetres off shows the skirting.
  const low=edges.find(e=>e.low),court=hall.edges.find(e=>e.b[0]===low.b[0]&&e.b[1]===low.b[1])
  assert.ok(Math.abs(low.yaw-court.yaw)<1e-9)
})
test('the low roof hides only for someone on the floors above',()=>{
  const arch=new Architecture(plan,{walls:new MeshLambertMaterial(),poster:{sign(){}}})
  for(const near of [true,false]){
    const model=arch.make(hall,near);arch.live.set(hall,model)
    assert.ok(model.recess)
    const b=new Box3().setFromObject(model.recess)
    assert.ok(b.max.y<hall.b.base+hall.b.h+.2&&b.min.y<hall.b.base)
    for(const [l,n,seen] of [[undefined,undefined,true],[hall,1,true],[hall,2,false],[hall,3,false],[undefined,undefined,true]]){
      arch.upstairs(l,n);assert.equal(model.recess.visible,seen,`${n}`)
    }
  }
  const other=arch.make(where('TC')??plan.layouts.find(l=>l.b.ref==='TC'),true)
  assert.equal(other.recess,undefined)
})
test('a walker reaches both doors, and is stopped by the wall, the doors and the stones',()=>{
  const walk=(a,b,n=900)=>{
    const p=new Walker();p.teleport(a[0],phys.height(...a),a[1],0)
    for(let i=0;i<n&&Math.hypot(p.x-b[0],p.z-b[1])>.12;i++)step(p,...b)
    return [Math.hypot(p.x-b[0],p.z-b[1]),p]
  }
  assert.ok(walk(hallPoint(.8,4),hallPoint(.8,.5))[0]<.15,'to the bay door')
  assert.ok(walk(hallPoint(.8,.5),hallPoint(-3.5,2.5))[0]<.15,'back toward the tables')
  const [d,p]=walk(hallPoint(side.door,4),hallPoint(side.door,0))
  assert.ok(d<.15,'up the steps '+d);assert.ok(Math.abs(p.y-treads[0][1])<.03,'stands on the top slab '+p.y)
  assert.ok(walk(hallPoint(side.door,0),hallPoint(side.door,4))[0]<.15,'down the steps')
  assert.ok(walk(hallPoint(.6,3),hallPoint(4,3),400)[0]>1.5,'through the wall')
  assert.ok(walk(hallPoint(.9,1),hallPoint(.9,-2),400)[0]>1.5,'through the bay door')
  assert.ok(walk(hallPoint(side.door,1),hallPoint(side.door,-2),400)[0]>1,'through the side door')
  assert.ok(walk([143.8,131],[143.8,125],400)[0]>2,'through the stones')
  assert.ok(walk([133,128],[145,124])[0]<.2,'along the lawn behind them')
  assert.equal(hallTread(143.8,118),undefined)
})
test('only the absent conifer is cleared from the Hall lawn and stone row',()=>{
  // fix-model-campus-table-1 documents the bare spot in 2023, 2025 and 2026.
  const inCourt=(x,z)=>x>=125&&x<=160&&z>=110&&z<=139
  for(const [x,z] of stones)assert.ok(inCourt(x,z))
  checkTrees(inCourt,[[148,126]],[[132,129.3]])
})

test('sixteen stones follow the curb line without gaps, floating ends or trees',async()=>{
  assert.equal(stones.length,16)
  for(let i=1;i<stones.length;i++){
    const [a,b]=[stones[i-1],stones[i]],gap=Math.hypot(a[0]-b[0],a[1]-b[1])-(a[2]+b[2])/2
    assert.ok(gap>-.12&&gap<.3,`${i} ${gap}`)
  }
  for(const [i,s] of site.edgeStones.items.entries()){
    const e=s.matrix.elements,top=e[13]+e[5],[x,z,,d]=stones[i],a=Math.atan2(e[8],e[10])+(i%2?Math.PI:0)
    const pave=T.at(x+Math.sin(a)*(d/2+.1),z+Math.cos(a)*(d/2+.1)),lawn=T.at(x-Math.sin(a)*(d/2+.2),z-Math.cos(a)*(d/2+.2))
    assert.ok(top-pave>.33&&top-pave<.6,`${i} ${top-pave}`)
    assert.notEqual(T.surface(x+Math.sin(a)*(d/2+.45),z+Math.cos(a)*(d/2+.45)),1,`${i} grass in front`)
    assert.ok(e[13]<Math.min(pave,lawn)-.05,`${i} buried`)
    assert.ok(lawn>pave&&lawn<top+.2,`${i} lawn ${lawn-pave}`)
  }
  const bytes=await readFile(new URL('../public/assets/'+stonesAsset,import.meta.url))
  const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')
  const own=new EdgeStones(site,new MeshBasicMaterial());own.adopt(scene)
  const cost=(x,z)=>{own.update(x,z);const m=own.group.children.filter(m=>m.visible);return [m.reduce((t,m)=>t+m.count,0),m.length,m.reduce((t,m)=>t+m.count*m.geometry.index.count/3,0)]}
  const [n,draws,tris]=cost(143,130);assert.ok(n===16&&draws<=4&&tris<3000,`${n} ${draws} ${tris}`)
  const [f,farDraws,far]=cost(143,200);assert.ok(f===16&&farDraws<=4&&far<200)
  assert.equal(cost(143,400)[0],0)
  own.set(3,false);assert.equal(cost(143,130)[0],15);assert.ok(!own.items[3].barriers.some(b=>b.top>-1e9))
  own.set(3,true);assert.equal(cost(143,130)[0],16)
})
