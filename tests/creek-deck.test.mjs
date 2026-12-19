import test from 'node:test'
import assert from 'node:assert/strict'
import {data,ground,phys,site} from './world.mjs'
import {Terrain} from '../src/terrain.ts'
import {Batch,WOOD} from '../src/mesh.ts'
import {bridges} from '../src/park-plan.ts'
import {local,segments,midpoint,distSq} from '../src/geo.ts'
import {Walker} from '../src/physics.ts'

const cross=([x,,z],[u,,v],[a,,b])=>(u-x)*(b-z)-(v-z)*(a-x)
function height([a,b,c],p){
  return a[1]+((b[1]-a[1])*cross(a,p,c)+(c[1]-a[1])*cross(a,b,p))/cross(a,b,c)
}
// Clip in plan, retaining interpolated terrain elevations. The difference
// between two triangle planes reaches its extrema at polygon vertices.
function contact(soil,board){
  for(let i=0;i<3&&soil.length;i++){
    const side=p=>cross(board[i],board[(i+1)%3],p)*Math.sign(cross(...board))
    const out=[]
    let a=soil.at(-1),s=side(a)
    for(const b of soil){
      const t=side(b)
      if((s<0)!==(t<0))out.push(a.map((v,k)=>v+(b[k]-v)*s/(s-t)))
      if(t>=0)out.push(b)
      a=b;s=t
    }
    soil=out
  }
  return soil
}
function boards(a,b,w){
  const [x,z]=midpoint([a,b]),mesh=new Batch(),out=[]
  for(const draw of site.cells.get(Math.floor(x/56)*256+Math.floor(z/56)).work)draw(mesh)
  for(let i=0;i<mesh.indices.length;i+=3){
    const ids=mesh.indices.slice(i,i+3)
    if(mesh.kinds[ids[0]]!==WOOD)continue
    const tri=ids.map(k=>mesh.positions.slice(3*k,3*k+3).map(Math.fround))
    const [p,,r]=tri
    if(distSq(p[0],p[2],a,b)<(w/2+.001)**2&&Math.abs(Math.hypot(p[0]-r[0],p[2]-r[2])-w)<.01)out.push(tri)
  }
  return out
}
function terrain(a,b,w){
  const terrain=new Terrain(data,ground,{}),out=[]
  // The southwest approach of the middle crossing reaches the next tile.
  const tile=t=>Math.floor(t/256)*256
  const x0=tile(Math.min(a[0],b[0])-4),x1=tile(Math.max(a[0],b[0])+4)
  const z0=tile(Math.min(a[1],b[1])-4),z1=tile(Math.max(a[1],b[1])+4)
  for(let x=x0;x<=x1;x+=256)for(let z=z0;z<=z1;z+=256){
    const mesh=terrain.shape(x,z),pos=mesh.attributes.position.array,ids=mesh.index.array
    for(let i=0;i<ids.length;i+=3){
      const k=ids[i]*3
      if(distSq(pos[k],pos[k+2],a,b)>(w/2+5)**2)continue
      out.push([0,1,2].map(j=>Array.from(pos.subarray(ids[i+j]*3,ids[i+j]*3+3))))
    }
  }
  return out
}
function extrema(deck,soil){
  let intrusion=[-Infinity],gap=[-Infinity]
  for(const board of deck){
    const lo=Math.min(...board.map(p=>p[0])),hi=Math.max(...board.map(p=>p[0]))
    const top=Math.min(...board.map(p=>p[2])),bottom=Math.max(...board.map(p=>p[2]))
    let hits=0
    for(const tri of soil){
      if(tri.every(p=>p[0]<lo)||tri.every(p=>p[0]>hi)||tri.every(p=>p[2]<top)||tri.every(p=>p[2]>bottom))continue
      for(const p of contact(tri,board)){
        hits++
        const [x,y,z]=p,h=height(board,p),d=Math.abs(phys.height(x,z)-h)
        if(y-h>intrusion[0])intrusion=[y-h,x,z]
        if(d>gap[0])gap=[d,x,z]
      }
    }
    assert.ok(hits)
  }
  return {intrusion,gap}
}
function check({intrusion,gap}){
  assert.ok(intrusion[0]<0,'Terrain through boards '+intrusion)
  assert.ok(gap[0]<=.015,'Floor offset '+gap)
}
for(const [a,b,w] of bridges)test('Full deck contact at '+a,()=>{
  const [,,len,yaw]=[...segments([a,b])][0],deck=boards(a,b,w),soil=terrain(a,b,w)
  assert.equal(deck.length,2*Math.ceil(len/.173))
  const result=extrema(deck,soil)
  check(result)
  // A raised vertex inside the middle plank, away from all four corners.
  const tri=deck[2*Math.floor(deck.length/4)]
  const peak=tri[0].map((_,k)=>tri.reduce((sum,p)=>sum+p[k]/3,0))
  peak[1]+=.05
  assert.throws(()=>check(extrema([tri],[[peak,tri[0],tri[1]]])),/Terrain through boards/)
  for(const v of [-w/2,-.7,0,.7,w/2])for(const end of [0,len]){
    const level=u=>phys.height(...local(...a,yaw,u,v))
    for(let i=0;i<=50;i++){
      const u=end+(end?1:-1)*i*.05
      const [x,z]=local(...a,yaw,u,v),p=[x,0,z]
      const tri=soil.find(([a,b,c])=>cross(a,b,p)<=1e-9&&cross(b,c,p)<=1e-9&&cross(c,a,p)<=1e-9)
      assert.ok(tri&&Math.abs(height(tri,p)-level(u))<=.015,'Landing offset at '+[x,z])
      if(i)assert.ok(Math.abs(level(u-(end?1:-1)*.05)-level(u))<.008,'Steep landing at '+[u,v])
    }
  }
  for(const side of [-.7,0,.7])for(const dir of [-1,1]){
    const p=new Walker(),angle=yaw-dir*Math.PI/2
    const [x,z]=local(...a,yaw,dir===1?-2.5:len+2.5,side)
    p.teleport(x,phys.height(x,z),z,angle)
    for(let i=0;i<1200;i++){
      p.tick(1/72,{forward:1,right:0},angle,phys)
      const [u,v]=local(0,0,-yaw,p.x-a[0],p.z-a[1])
      assert.ok(p.grounded&&!p.swimming&&Math.abs(v-side)<.01,'Left track at '+[u,v])
      if(dir===1?u>len+2.5:u< -2.5)break
      assert.ok(i<1199,'Stalled on bridge at '+[u,v])
    }
  }
})
