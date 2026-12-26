import assert from 'node:assert/strict'
import test from 'node:test'
import {coarse,MotionBuffers,pack} from '../src/things/night-light-rendering/field.ts'
import {maskStride} from '../src/things/night-light-rendering/mask-intervals.ts'

function blockers(n,x=-720,z=208){
  return Array.from({length:n},(_,i)=>{
    const a=x+(i%5)*1.5,b=z+Math.floor(i/5)*1.4
    return {a:[a,b],b:i%2?[a+1,b+.6]:[a,b],base:i*.12,top:i*.12+1.6,r:.21}
  })
}

test('moving interval masks preserve endpoints, grazing rays and the last bit of a full cell',()=>{
  let seed=77
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const scratch=new MotionBuffers()
  let total=0,kept=0
  for(const n of [24,2,3,25,16,24]){
    const objects=blockers(n)
    const f=pack([],undefined,objects,undefined,undefined,scratch),{data,headers,cell}=f
    const offset=4*headers+2,start=data[offset]
    assert.equal(f.grid[2]*f.grid[3],1)
    scratch.spare=data
    if(n<3||n>24){
      assert.equal(data[offset+1],n)
      assert.equal(f.tables,0)
      continue
    }
    const base=-data[offset+1]*4
    assert.equal(f.tables,1)
    assert.equal(data[base+2],n)
    const scale=[16/cell,data[base+1],16/cell],origin=[f.grid[0],data[base],f.grid[1]]
    const axes=[base+4,base+68,base+6]
    const bucket=(x,j)=>Math.min(15,Math.max(0,Math.floor(Math.fround((x-origin[j])*scale[j]))))
    const point=()=>[origin[0]+14*random()-2,8*random()-2,origin[2]+14*random()-2]
    for(let i=0;i<1500;i++){
      const a=point(),b=point(),k=i%n,{a:[x,z],r,base:lo,top}=objects[k]
      if(i%3===0){
        a[0]=x-r;a[1]=lo;a[2]=z
        b[0]=x-r;b[1]=top;b[2]=z
      }
      let bits=(1<<n)-1
      for(let j=0;j<3;j++){
        const p=bucket(a[j],j),q=bucket(b[j],j)
        bits&=data[axes[j]+4*Math.max(p,q)]&data[axes[j]+1+4*Math.min(p,q)]
      }
      if(i%3===0)assert(bits&(1<<k))
      for(let j=0;j<n;j++){
        total++
        if(bits&(1<<j)){kept++;continue}
        // Removing a candidate requires at least one separating axis.
        const t=data[start+j]*4,h=data[t+6]
        assert(Math.max(a[0],b[0])<Math.min(data[t],data[t+2])-h||
          Math.min(a[0],b[0])>Math.max(data[t],data[t+2])+h||
          Math.max(a[2],b[2])<Math.min(data[t+1],data[t+3])-h||
          Math.min(a[2],b[2])>Math.max(data[t+1],data[t+3])+h||
          Math.max(a[1],b[1])<data[t+4]||Math.min(a[1],b[1])>data[t+5])
      }
    }
  }
  assert(kept<total/2)
})

test('moving interval tables yield their texture rows without losing any ordered list',()=>{
  const f=pack([],undefined,Array.from({length:18},(_,i)=>blockers(8,-600+20*i)).flat())
  assert(f.height>f.baseHeight)
  assert(f.tables>=18)
  const raw=f.data.slice(0,f.baseHeight*1024)
  for(let j=0;j<f.tables;j++){
    const t=4*(f.tableStart+maskStride*j),header=f.data[t+3]
    assert.equal(raw[header],-t/4)
    raw[header]=f.data[t+2]
  }
  coarse(f)
  assert.equal(f.height,f.baseHeight)
  assert.equal(f.tables,0)
  assert.deepEqual(f.data,raw)
  coarse(f)
  assert.deepEqual(f.data,raw)
  assert.equal(pack([],undefined,blockers(8,1e6)).tables,0)
})
