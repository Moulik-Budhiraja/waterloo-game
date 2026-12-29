import test from 'node:test'
import assert from 'node:assert/strict'
import {Bounds} from '../src/physics.ts'
import {Optics} from '../src/things/night-light-rendering/occlusion.ts'
import {source} from '../src/things/night-light-rendering/photometry.ts'
import {coarse,pack} from '../src/things/night-light-rendering/field.ts'
import {indexReach} from '../src/things/night-light-rendering/rays.ts'

const lamp=(x,y=2,z=0)=>source('test',{id:String(x),key:'light/'+x,position:{x,y,z},kind:'point',
  level:0,world:'waterloo',rangeM:12,candela:45,kelvin:4300,evidence:{test:'light'}},1)
const walls=()=>({walls:new Bounds(),outdoor:new Bounds(),headers:new Bounds()})
const fraction=value=>Math.abs(value)%1
const {fround:f}=Math

test('static tiles keep repeated groups in order and respect distinct grid sizes',()=>{
  for(const size of [10,1]){
    const physics=walls()
    physics.headers.grid.size=size
    const shared=physics.walls.line([3,-18],[3,18],.1,0,4)
    physics.headers.grid.addBox(shared,[3,-18,3,18])
    physics.headers.line([6,-18],[6,18],.1,0,4)
    physics.outdoor.line([9,-18],[9,18],.1,0,4)
    const {data,links,barriers}=pack([lamp(0),lamp(-.25)],physics)
    assert.equal(links,8)
    assert.equal(barriers,3)
    for(const i of [0,16]){
      const start=data[i+13]
      assert.equal(data[i+14],4)
      const row=Array.from(data.subarray(start,start+4),ref=>data[4*Math.trunc(ref)])
      assert.deepEqual(row,[3,3,6,9])
    }
  }
})

test('shared directional rows keep the nearest safe bound, including reverse lamp order and coarse fallback',()=>{
  for(const focus of [0,5.6]){
    const physics=walls()
    for(let i=0;i<12;i++)physics.walls.line([6,-1],[6,1],.1,0,4)
    const sources=[lamp(5.6),lamp(0),...Array.from({length:6},(_,i)=>lamp((i+1)/10))]
    const field=pack(sources,physics,undefined,undefined,undefined,undefined,{x:focus,z:0})
    assert.ok(field.height>field.baseHeight)
    const {data}=field
    // The shared +X sector at zero slope.
    const row=i=>data[-data[16*i+14]+2*8+4]
    assert.ok(data[14]<0&&data[30]<0)
    assert.equal(row(0),row(1))
    assert.equal(data[row(0)],12)
    const original=data.slice(data[13],data[13]+12)
    for(let j=0;j<12;j++){
      const tagged=data[row(0)+1+j]
      assert.equal(Math.trunc(tagged),original[j])
      assert.equal(fraction(tagged),1/64)
    }
    coarse(field)
    assert.equal(field.data[14],12)
    assert.deepEqual(field.data.slice(data[13],data[13]+12),original)
  }
})

test('a shared row drops conflicting axes and moving lights keep their integer references',()=>{
  const physics=walls()
  for(let i=0;i<12;i++)physics.walls.line([6,-1],[6,1],.1,-20,4)
  const lamps=[lamp(5.6,6),lamp(0)]
  const row=(data,i)=>data[-data[16*i+14]+2*8]
  const first=light=>{
    const {data}=pack([light],physics)
    return fraction(data[row(data,0)+1])
  }
  const [vertical,horizontal]=lamps.map(first)
  assert.ok(vertical>.5&&horizontal>0&&horizontal<.5)
  const {data}=pack(lamps,physics)
  const start=row(data,0)
  assert.equal(start,row(data,1))
  assert.equal(data[start],12)
  for(let i=1;i<=12;i++)assert.equal(fraction(data[start+i]),0)
  const moving=pack(lamps,physics,[]).data
  for(const i of [0,16]){
    assert.equal(moving[i+14],12)
    for(let j=0;j<12;j++)assert.ok(Number.isInteger(moving[moving[i+13]+j]))
  }
})

test('shorter rays miss the packed wall or floor, including full slabs and shared lists',()=>{
  const physics=walls(),optics=new Optics(),sources=[]
  let state=1288
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/2**32)
  for(let i=0;i<75;i++){
    const x=20*rand()-10,z=20*rand()-10
    physics.walls.line([x,z],[x+6*rand()-3,z+6*rand()-3],.2*rand(),rand()*2,2+rand()*3)
  }
  for(const r of [2,30]){
    const slab=[[-r,-r],[-r,r],[r,r],[r,-r]]
    optics.slabs.addBox({slab:[slab],a:slab[0],b:slab[2],r:0,base:0,top:0},[-r,-r,r,r])
  }
  for(let i=0;i<24;i++)sources.push(lamp(i/16,1+rand()*5,rand()*2))
  const {data}=pack(sources,physics,undefined,optics)
  let vertical=0,horizontal=0,full=0
  for(let i=0;i<sources.length*16;i+=16){
    const x=data[i],y=data[i+1],z=data[i+2],header=-data[i+14]
    assert.ok(header>0)
    for(let j=0;j<128;j++){
      const row=data[header+j]
      if(!row)continue
      for(let h=1;h<=data[row];h++){
        const entry=data[row+h],k=4*Math.abs(Math.trunc(entry)),tag=fraction(entry)
        if(!tag)continue
        // At the encoded distance, even the farthest float32 endpoints
        // must still miss the box or the allowed height interval.
        const q=16*(tag%.5)
        if(tag>=.5){
          vertical++
          if(entry<0)full++
          for(const dy of [q,-q]){
            const lo=f(f(data[k+4]-y)/dy),hi=f(f(data[k+5]-y)/dy)
            assert.ok(Math.max(lo,hi)<f(.0001)||Math.min(lo,hi)>f(.9999))
          }
        }else{
          horizontal++
          assert.ok(entry>0)
          const a=data[k],b=data[k+1],c=data[k+2],d=data[k+3],r=data[k+6]
          assert.ok(f(f(x+q)+r)<Math.min(a,c)||f(f(x-q)-r)>Math.max(a,c)||
            f(f(z+q)+r)<Math.min(b,d)||f(f(z-q)-r)>Math.max(b,d))
        }
      }
    }
  }
  assert.ok(vertical&&horizontal&&full)
})

test('large addresses retain the complete signed reference when float32 cannot represent a bound',()=>{
  const low=262142,high=262144
  const data=new Float32Array(4*(high+2))
  data[13]=16;data[14]=2
  for(const p of [4*low,4*high])data.set([4,-1,4,1,4,4,.1,0],p)
  for(const sign of [1,-1]){
    data[16]=sign*low;data[17]=sign*high
    indexReach(data,1,low,2,data.length,{data:new Float32Array(),offsets:new Map()})
    assert.equal(Math.trunc(data[16]),sign*low)
    assert.ok(fraction(data[16])>0)
    assert.equal(data[17],sign*high)
  }
})
