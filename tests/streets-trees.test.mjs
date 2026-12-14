import test from 'node:test'
import assert from 'node:assert/strict'
import {data,site} from './world.mjs'
import {Grid,segments,distSq,bounds,inRing,local} from '../src/geo.ts'
import {busway} from '../src/rail-line.ts'
import {specimen} from '../src/trees.ts'
import {stemSpread,trunkRadius} from '../src/canopy.ts'

test('the stem collider encloses every above-ground bark edge at every tree detail',()=>{
  for(const type of [0,1,2])for(const variant of [0,1])for(const lod of [0,1,2]){
    const {wood,stemCount:n}=specimen(type,variant,lod),p=wood.attributes.position,idx=wood.index
    assert.ok(n>20&&n<=p.count)
    // The thick foot begins below ground. Intersect each triangle with
    // the local grade as well as checking its exposed vertices.
    for(let i=0;i<idx.count;i++){
      const j=idx.getX(i),k=idx.getX(i%3===2?i-2:i+1)
      if(j>=n||k>=n)continue
      const a=p.getY(j),b=p.getY(k)
      if(a<0&&b<0)continue
      const t=a>=0?0:-a/(b-a)
      const r=Math.hypot(p.getX(j)*(1-t)+p.getX(k)*t,p.getZ(j)*(1-t)+p.getZ(k)*t)
      assert.ok(r<=stemSpread(type),'Stem at '+[type,variant,lod]+' needs '+r)
    }
  }
})

test('tree trunks clear every drive lane, crossing, bike track and footpath',t=>{
  const routes=new Grid(19),trunks=new Grid(16)
  const add=(p,w,label)=>{
    for(const [a,b] of segments(p))routes.addBox({a,b,w,label},bounds([a,b]),w+4)
  }
  let crossings=0
  for(const line of data.streets){
    if(line.sky)continue
    if(line.cross)crossings++
    if(line.cross||['road','rail','service','driveway','aisle','foot','steps','bike','approach'].includes(line.type))
      add(line.p,line.w/2,line.name||line.type)
  }
  for(const line of data.streetPlan.paint)add(line.p,line.w/2,line.kind)
  for(const lane of data.drives)add(lane.p,1.32,lane.name)
  for(const tree of data.trees){
    const [x,z]=tree,r=trunkRadius(tree)
    trunks.add(tree,x,z,3)
    for(const {a,b,w,label} of routes.at(x,z)||[]){
      const gap=Math.sqrt(distSq(x,z,a,b))-w-r
      assert.ok(gap>.03,'Trunk on '+label+' at '+[x,z]+' with '+gap.toFixed(3)+' m of clearance')
    }
    const [u,v]=busway.uv(x,z)
    assert.ok(u< -25||u>199||v< -4.5||v>27.33||u< -1.8&&v>=11,'Tree on bus lane or platform')
  }
  for(const {outline:p} of data.streets)if(p){
    const [x,z,a,b]=bounds(p)
    for(const tree of trunks.around((x+a)/2,(z+b)/2,Math.hypot(a-x,b-z)/2+1)){
      assert.ok(!inRing(tree[0],tree[1],p),'Tree on a tapered road edge')
    }
  }
  for(const c of site.cars){
    const w=[.907,.965,.88,.92][c.body],d=[2.368,2.412,2.145,2.313][c.body]
    for(const tree of trunks.around(c.x,c.z,4)){
      const [u,v]=local(0,0,-c.a,tree[0]-c.x,tree[1]-c.z)
      const gap=Math.hypot(Math.max(0,Math.abs(u)-w),Math.max(0,Math.abs(v)-d))
      assert.ok(gap>trunkRadius(tree),'Parked car intrudes at '+tree.slice(0,2))
    }
  }
  assert.ok(crossings>360&&data.drives.length>35&&data.trees.length>14000)
  t.diagnostic(data.trees.length+' trunks, '+data.drives.length+' routes, '+crossings+' crossings and '+site.cars.length+' parked cars')
})
