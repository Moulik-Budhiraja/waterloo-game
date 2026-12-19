import test from 'node:test'
import assert from 'node:assert/strict'
import {blockWall,exitSign,heater,upperGlass} from '../src/eng-earth-lobby.ts'
import {domtarDoors,landing} from '../src/eng-earth-door.ts'
import {domtarFloor} from '../src/eng-east-plan.ts'
import {lobbyWindow,museumSkin} from '../src/eng-earth-shell.ts'
import {BRICK,Batch,PLASTER,TILE} from '../src/mesh.ts'
import {where,plan} from './world.mjs'
import {floor,walk} from './routes.mjs'

const l=where('EIT')
// Every flat upward quad in a floor's batch, as [x0,z0,x1,z1,y].
function treads(r){
  const P=r.m.positions,N=r.m.normals,out=[]
  for(let i=0;i+11<P.length;i+=12){
    if(N[i+1]<.99)continue
    const q=[0,3,6,9].map(k=>P.slice(i+k,i+k+3))
    if(Math.max(...q.map(v=>v[1]))-Math.min(...q.map(v=>v[1]))>1e-4)continue
    const x=q.map(v=>v[0]),z=q.map(v=>v[2])
    out.push([Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z),q[0][1]])
  }
  return out
}

test('the landing is drawn right up to the window, where people can walk',()=>{
  const r=floor(l,1),tops=treads(r)
  for(let x=-26.85;x<-19.95;x+=.23)for(let z=57.6;z<59.2;z+=.19){
    if(x>-22.1&&x<-21.7)continue
    assert.equal(domtarFloor(x,z),landing)
    assert.ok(tops.some(([a,b,c,d,y])=>x>=a&&x<=c&&z>=b&&z<=d&&Math.abs(y-landing)<.02),'hole at '+[x.toFixed(2),z.toFixed(2)])
  }
})

test('the heater stands on the landing in front of the glass and stops a walker',()=>{
  const r=floor(l,1),world=(u,v)=>r.world(u,v)
  assert.ok(heater.high-heater.low>.25&&heater.high<.45)
  for(const u of [-26,-24,-22.6]){
    const [x,z]=world(u,(heater.back+heater.front)/2)
    assert.ok(r.barriers.blocked(x,r.y+landing+.17,z,.2,1.6))
    const [a,b]=world(u,heater.front+.32)
    assert.ok(!r.barriers.blocked(a,r.y+landing+.17,b,.25,1.6),'room to stand at the window')
  }
})

test('the block wall meets the door frame and leaves the way through clear',()=>{
  const opening=domtarDoors.x+domtarDoors.w/2
  assert.ok(blockWall.face-opening>.03&&blockWall.face-opening<.08)
  // Hugging the wall, both ways, from the stair to the vestibule.
  const line=[[-20.6,66.9],[-20.21,64.6],[-20.21,60.1],[-20.5,58.2]].map(p=>[...p,'EIT',1])
  walk(line,1);walk(line.slice().reverse(),1)
})

test('level 2 has glass over the doors under a solid bulkhead',()=>{
  const r=floor(l,2),{left,right,z,head}=upperGlass
  const x=(left+right)/2
  // No opaque quad facing the foyer across the middle of the pane.
  for(const {x:X,y:Y,z:Z} of quads(r.m,landing)){
    if(Z[0]<z-.2||Z[1]>z+.2||X[0]>x||X[1]<x)continue
    assert.ok(Y[1]<.1||Y[0]>head-.06,'opaque at '+Y)
  }
  const [a,b]=r.world(x,z)
  assert.ok(r.barriers.blocked(a,r.y+.17,b,.1,1.6),'glass still stops people')
  // The sign hangs on the beam, centred on the doors.
  assert.ok(Math.abs(exitSign.x-domtarDoors.x)<.02&&exitSign.y-exitSign.h/2>2.7)
})

// Quads of a batch in room coordinates, heights above the landing.
// Tubes and slabs have other vertex counts, so quads are found by their indices.
function quads(m,y0,at=(x,z)=>[x,z]){
  const P=m.positions,N=m.normals,I=m.indices,out=[]
  for(let k=0;k+5<I.length;k+=3){
    const i=I[k]
    if(I[k+1]!==i+1||I[k+2]!==i+2||I[k+3]!==i||I[k+4]!==i+2||I[k+5]!==i+3)continue
    const q=[0,1,2,3].map(j=>{const v=(i+j)*3,[x,z]=at(P[v],P[v+2]);return [x,P[v+1]+y0-landing,z]})
    const span=a=>[Math.min(...q.map(v=>v[a])),Math.max(...q.map(v=>v[a]))]
    out.push({x:span(0),y:span(1),z:span(2),down:N[i*3+1]<-.99,kind:m.kinds[i]})
  }
  return out
}
const outside=(near=true)=>{
  const m=new Batch(),r=floor(l,1)
  museumSkin(m,new Batch(),l,plan,near)
  return quads(m,-r.y,(x,z)=>r.toRoom([x,z]))
}
// Long undersides between the sill and head of one glazed bay.
const dividers=(all,[x0,x1],[z0,z1])=>all.filter(q=>q.down&&q.z[0]>z0&&q.z[1]<z1&&q.x[0]>x0-.1&&q.x[1]<x1+.1&&q.x[1]-q.x[0]>3&&q.y[0]>.2&&q.y[0]<5.6)
  .sort((a,b)=>a.y[0]-b.y[0])

test('three dividers cross the tall lobby window at the photographed heights',()=>{
  const bars=dividers(outside(),[-26.945,-21.977],[56.95,57.35])
  assert.equal(bars.length,3)
  for(const [i,y] of [2.12,3.25,4.39].entries()){
    const centre=bars[i].y[0]+.031
    assert.ok(Math.abs(centre-y)<.03,'divider '+(i+1)+' at '+centre)
    // Wall to wall, with the frame standing inside the glass.
    assert.ok(bars[i].x[0]<-26.93&&bars[i].x[1]>-21.99)
    assert.ok(bars[i].z[1]>57.22&&bars[i].z[1]-bars[i].z[0]>.15)
  }
})

test('the vestibule glass beside it keeps its own dividers',()=>{
  const bars=dividers(outside(),[-21.977,-18.373],[55.5,55.95]).map(q=>+q.y[0].toFixed(3))
  // The head of the lower band and the sill of the upper one. The entrance
  // cuts the rest.
  assert.deepEqual(bars,[3.114,3.271])
})

test('no floor edge, skirting or guard crosses the window on the upper level',()=>{
  const r=floor(l,2),lower=floor(l,1),all=quads(r.m,r.y-lower.y)
  const hit=all.filter(q=>q.x[0]<-22.2&&q.x[1]>-26.6&&q.z[0]>57.1&&q.z[1]<57.5&&q.y[1]<5.6)
  assert.deepEqual(hit,[])
  // The guard still stops people where the panel was taken away.
  const [x,z]=r.world(-26.547,58.5)
  assert.ok(r.barriers.blocked(x,r.y+.17,z,.1,1.6))
})

test('the soffit outside is pale plaster over its whole view from the lobby',()=>{
  const all=outside(),lowest=(x,z)=>all.filter(q=>q.down&&x>q.x[0]&&x<q.x[1]&&z>q.z[0]&&z<q.z[1]&&q.y[0]>5.5&&q.y[0]<6.2).sort((a,b)=>a.y[0]-b.y[0])[0]
  for(const x of [-26.5,-25,-23,-20,-17.5])for(const z of [54.72,55.3,56.8]){
    const q=lowest(x,z)
    assert.equal(q?.kind,PLASTER,'at '+[x,z])
    assert.ok(q.y[0]>5.785&&q.y[0]<5.9)
  }
})

test('the left return is brick from the window to the ramp, over two storeys',()=>{
  const r=floor(l,1),up=floor(l,2)
  const faces=n=>quads(n.m,n.y-r.y).filter(q=>q.x[1]-q.x[0]<1e-6&&q.x[0]>-27.2&&q.x[0]<-26.5)
  const all=[...faces(r),...faces(up)]
  for(const z of [57.4,58.5,59.4])for(const y of [.6,2.5,3.2,5.5]){
    const front=all.filter(q=>z>q.z[0]&&z<q.z[1]&&y>q.y[0]&&y<q.y[1]&&q.x[0]<-26.895).sort((a,b)=>b.x[0]-a.x[0])[0]
    assert.equal(front?.kind,BRICK,'at '+[z,y])
  }
})

// Horizontal triangles of one finish near one height, slabs included.
function flats(m,y,kind){
  const P=m.positions,I=m.indices,out=[]
  for(let k=0;k+2<I.length;k+=3){
    if(m.kinds[I[k]]!==kind)continue
    const t=[0,1,2].map(j=>[P[I[k+j]*3],P[I[k+j]*3+1],P[I[k+j]*3+2]])
    if(t.every(v=>Math.abs(v[1]-y)<.004))out.push(t.map(v=>[v[0],v[2]]))
  }
  return out
}
const covers=(tris,x,z)=>tris.some(([a,b,c])=>{
  const s=(p,q)=>(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0])
  const u=s(a,b),v=s(b,c),w=s(c,a)
  return (u>=0&&v>=0&&w>=0)||(u<=0&&v<=0&&w<=0)
})

test('the upper floor and the ceiling below it stop at the lobby glass, jamb to jamb',()=>{
  const {z:glass,left,right}=lobbyWindow,west=-right,east=-left
  const lower=floor(l,1),upper=floor(l,2)
  const plates=[['level 1 plaster',flats(lower.m,lower.h,PLASTER),lower.h-landing],['level 2 tile',flats(upper.m,0,TILE),upper.y-lower.y-landing]]
  for(const [name,tris,height] of plates){
    assert.ok(tris.length>20,name)
    assert.ok(height>2.9&&height<3.3,name+' at '+height)
    // Nothing between the glass and the first walkable line, across the bay.
    for(let x=west+.006;x<east-.002;x+=.0207)for(const z of [glass+.001,glass+.004,glass+.0079,57.16,57.4]){
      assert.ok(!covers(tris,x,z),name+' crosses the window at '+[x.toFixed(3),z])
    }
    for(const x of [-26.117,-24.461,-22.805,west+.006,east-.003])assert.ok(!covers(tris,x,57.136),name+' at '+x)
    // The plate is still whole beside the opening and over the vestibule.
    for(const p of [[-27.2,57.136],[-27.2,58.6],[-21.9,57.0],[-21.9,56.2],[-21.7,57.136],[-21.7,58.6],[-20.2,58.2],[-26.87,60.2]]){
      assert.ok(covers(tris,...p),name+' missing at '+p)
    }
  }
})
