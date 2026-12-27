import test from 'node:test'
import assert from 'node:assert/strict'
import {refine} from '../src/things/night-light-rendering/cells.ts'
import {directions} from '../src/things/night-light-rendering/rays.ts'
import {coarse,MotionBuffers,Neighbourhoods,pack} from '../src/things/night-light-rendering/field.ts'
import {registry} from '../src/things/night-light-rendering/index.ts'
import {source,resolve} from '../src/things/night-light-rendering/photometry.ts'
import {Bounds} from '../src/physics.ts'

function random(){
  let state=1234
  return ()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
}
const lamp=(id,position,overrides={})=>source('motion',{id:String(id),key:'lamp/'+id,position,kind:'point',
  level:0,world:'waterloo',inferred:true,rangeM:9,candela:45,kelvin:4300,evidence:{test:'light'},...overrides},1)

for(const span of [8,4,2])test(`dense lighting cells preserve every lit sample and lens tie across ${span} columns`,()=>{
  const rng=random(),left=-717,front=250,stride=17,base=6501
  const samples=Array.from({length:220},(_,i)=>{
    const p={x:left-3+23*rng(),y:13*rng()-4,z:front-3+23*rng()}
    const s=lamp(i,p,{rangeM:1+8*rng(),gate:i%3?'automatic':'owner',enabled:i%7!==0})
    return {s,p}
  })
  const bins=new Map([[0,samples.map((_,i)=>i*4)]])
  assert.equal(refine(bins,samples,left,front,1,stride,base,base+1).cells.size,0)
  const focus={x:left+(span===2?75:span===4?40:0),z:front}
  const {extra,cells}=refine(bins,samples,left,front,1,stride,base,base+65536,focus)
  assert.equal(cells.get(0),base)
  const [bottom,levels]=extra
  assert.equal(extra[2],span)
  let checked=0
  for(let i=0;i<800;i++){
    const x=Math.fround(left+(i%8?stride*rng():stride*(i%3+1)/4))
    const z=Math.fround(front+stride*rng()),y=Math.fround(i%7?20*rng()-6:4)
    const col=Math.floor((x-left)*span/stride),row=Math.floor((z-front)*span/stride),floor=Math.floor(y/4)-bottom
    assert(floor>=0&&floor<levels)
    for(const day of [true,false]){
      const at=4*(1+(floor*span+row)*span+col)+(day?2:0),first=(extra[at]-base)*4
      const ids=Array.from(extra.subarray(first,first+extra[at+1]))
      const match=k=>{
        const {s,p}=samples[k/4]
        if(day&&(s.gate==='automatic'||!s.effectiveCandela))return false
        return Math.hypot(x-p.x,y-p.y,z-p.z)<(day?s.rangeM:Math.max(s.rangeM,5))
      }
      assert.deepEqual(ids.filter(match),bins.get(0).filter(match))
      checked+=ids.length
    }
  }
  assert(checked>1000&&checked<800*220)
})

test('the motion upload occupies only the spare rows beyond the fixed lighting page',()=>{
  const lights=Array.from({length:200},(_,i)=>lamp(i,{x:i%7,y:i%4,z:i%6}))
  const fixed=pack(lights)
  for(const height of [0,1,63,64,65,256]){
    const page=pack(lights,undefined,undefined,undefined,undefined,undefined,undefined,height)
    assert.deepEqual(page,fixed)
    const full=new Float32Array(page.data.buffer)
    assert.equal(full.length,page.data.length+Math.ceil(height/64)*64*1024)
    full.fill(5,page.data.length)
    assert.deepEqual(page.data,fixed.data)
  }
})

test('angular light index keeps every reachable slab and capsule, including vertical rays and wedge boundaries',()=>{
  const rng=random(),base=40300,walls=501,p={x:-1812.742,y:12.3,z:438.12}
  const barriers=new Map(),references=[],hits=[]
  const add=(a,b,r,base,top,slab)=>{
    const id=barriers.size
    barriers.set({a,b,r,base,top,slab},id)
    references.push(slab&&id%3===0?~id:id)
  }
  for(let i=0;i<300;i++){
    const angle=i<16?i*Math.PI/8:Math.PI*2*rng(),r=i%13===0?0:rng()*9
    const x=r*Math.cos(angle),z=r*Math.sin(angle)
    const y=i%11===0?0:i%9===0?.5*Math.max(Math.abs(x),Math.abs(z)):10*rng()-5
    const u=p.x+x,v=p.z+z,h=p.y+y
    hits.push([x,y,z])
    if(i%4===0)add([u-rng(),v-rng()],[u+rng(),v+rng()],0,h,h,[])
    else{
      const a=rng()*2*Math.PI,along=rng(),dx=6*rng()-3,dz=6*rng()-3,w=rng()*.5
      const ox=u+w*Math.sin(a),oz=v+w*Math.cos(a)
      add([ox-along*dx,oz-along*dz],[ox+(1-along)*dx,oz+(1-along)*dz],w,h-rng(),h+rng())
    }
  }
  const samples=[{p,start:0,count:references.length}]
  const {data,offsets}=directions(samples,barriers,references,walls,base,base+100000)
  assert.equal(offsets.get(0),base+1)
  assert.equal(data[0],references.length)
  assert.equal(directions(samples,barriers,references,walls,base,base+1).offsets.size,0)
  const key=i=>(references[i]<0?-1:1)*(walls+2*i)
  for(const [i,[x,y,z]] of hits.entries()){
    const east=Math.abs(x)>=Math.abs(z),axis=east?x:z
    const face=(east?0:2)+(axis<0?1:0),d=Math.max(Math.abs(axis),1e-20)
    const col=Math.min(3,Math.max(0,Math.floor((east?z:x)/d*2+2)))
    const slope=Math.min(7,Math.max(0,Math.floor(y/d*4+4)))
    const index=data[1+(face*4+col)*8+slope]-base
    const list=Array.from(data.subarray(index+1,index+1+data[index]))
    assert(list.includes(key(i)),'missing barrier '+i)
    assert.deepEqual(list,list.toSorted((a,b)=>Math.abs(a)-Math.abs(b)))
  }
})

test('the moving page can reclaim both optional indexes without dropping a light or changing a barrier',()=>{
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  for(let x=1;x<=21;x++)physics.walls.line([x/3,0],[x/3,1],.06,0,5)
  const lights=Array.from({length:38},(_,i)=>lamp(i,{x:0,y:2,z:i*.05}))
  const field=pack(lights,physics)
  assert(field.height>field.baseHeight)
  assert(field.data[14]<0)
  const raw=pack(lights,physics,[])
  coarse(field)
  assert.equal(field.height,field.baseHeight)
  assert.equal(field.data.length,field.height*1024)
  for(let i=0;i<lights.length;i++){
    assert.equal(field.data[16*i+14],21)
    assert.equal(field.data[16*i+14],raw.data[16*i+14])
  }
  for(let k=0;k<field.grid[2]*field.grid[3];k++)assert.equal(field.data[(field.headers+k)*4+2],0)
  assert.deepEqual(field.ids,raw.ids)
  assert.deepEqual(field.glows,raw.glows)
})

test('motion scratch respects uncommitted pages and probes across cell boundaries',()=>{
  const host=registry(),rng=random(),scratch=new MotionBuffers()
  const lights=Array.from({length:120},(_,i)=>lamp(i,{x:160*rng()-80,y:2,z:160*rng()-80},{rangeM:i===0?300:16}))
  const blockers=[{a:[-10,0],b:[20,4],r:.3,base:0,top:3}]
  const prior=pack(lights,undefined,blockers,undefined,undefined,scratch)
  const bytes=prior.data.slice(),energy=prior.glows.slice(),ids=prior.ids.slice()
  for(const subset of [lights.slice(0,20),[],lights.slice(-3),lights,lights.slice(4)]){
    const field=pack(subset,undefined,blockers,undefined,undefined,scratch)
    assert.deepEqual(field,pack(subset,undefined,blockers))
    assert.deepEqual(prior.data,bytes)
    assert.deepEqual(prior.glows,energy)
    assert.deepEqual(prior.ids,ids)
    scratch.spare=field.data
    host.motion(subset)
    for(const x of [-16.1,-16,-15,0,16,16.01,32,48,60]){
      const p={x,y:1,z:-x}
      assert.deepEqual(host.service.at(p),resolve(host.service.current().sources,p))
    }
  }
})

test('sparse moving lighting preserves ordered beams and blockers at odd grid edges and after reuse',()=>{
  const scratch=new MotionBuffers(),rng=random()
  const lights=Array.from({length:330},(_,i)=>lamp(i,{x:2140*rng()-1070,y:2,z:1620*rng()-810},
    {rangeM:i%7?9:35}))
  const blockers=Array.from({length:181},(_,i)=>{
    const x=i===0?-1110:2120*rng()-1060,z=i===0?830:1640*rng()-820
    return {a:[x,z],b:[x+6,z+.25],r:.3,base:0,top:3}
  })
  for(const [sources,walls] of [[lights,blockers],[[],blockers],[lights.slice(-80),[]],[lights,blockers]]){
    const {data,headers,cell,grid:[left,front,nx,nz]}=pack(sources,undefined,walls,undefined,undefined,scratch)
    assert(headers<0)
    const expected=new Map()
    function add(x0,x1,z0,z1,r,mask,value){
      for(let z=Math.floor((z0-r-front)/cell);z<=Math.floor((z1+r-front)/cell);z++)
        for(let x=Math.floor((x0-r-left)/cell);x<=Math.floor((x1+r-left)/cell);x++){
          const key=z*nx+x
          if(!expected.has(key))expected.set(key,[[],[]])
          expected.get(key)[mask].push(value)
        }
    }
    sources.forEach(({position:{x,z},rangeM},i)=>add(x,x,z,z,rangeM,0,i*4))
    walls.forEach(({a,b,r},i)=>add(a[0],b[0],a[1],b[1],r,1,i))
    const stride=Math.ceil(nx/4),directory=~headers
    const first=directory+Math.ceil(stride*Math.ceil(nz/2)/4)
    const barrierBase=first+expected.size+[...expected.values()].reduce((n,[a])=>n+Math.ceil(a.length/4),0)
    assert(first+expected.size-directory<nx*nz/5)
    const seen=new Set()
    for(let z=0;z<nz;z++)for(let x=0;x<nx;x++){
      const group=Math.floor(z/2)*stride+Math.floor(x/4),bit=2**((z%2)*4+x%4)
      const entry=data[directory*4+group]
      const row=expected.get(z*nx+x)
      assert.equal(!!(entry&bit),!!row)
      if(!row)continue
      const rank=(entry&(bit-1)).toString(2).replaceAll('0','').length
      const i=4*(first+Math.floor(entry/256)+rank)
      assert(!seen.has(i));seen.add(i)
      const [a,n,b,m]=data.slice(i,i+4)
      assert.deepEqual(Array.from(data.slice(4*a,4*a+n)),row[0])
      assert.deepEqual(Array.from(data.slice(b,b+m)),row[1].map(k=>barrierBase+2*k))
    }
    assert.equal(seen.size,expected.size)
    scratch.spare=data
  }
  const empty=pack([],undefined,[],undefined,undefined,scratch)
  assert.equal(empty.headers,0)
  assert(empty.data.every(n=>!n))
})

test('moving spot cells cover the whole beam and nearby lens probes even when pointing straight up',()=>{
  const rng=random(),scratch=new MotionBuffers(),p={x:52.9,y:10,z:-26.5}
  for(let i=0;i<128;i++){
    const angle=rng()*2*Math.PI,pitch=i<2?Math.PI*(i-.5):Math.PI*(rng()-.5)
    const dir={x:Math.cos(angle)*Math.cos(pitch),y:Math.sin(pitch),z:Math.sin(angle)*Math.cos(pitch)}
    const outer=[5,18,45,84][i%4],rangeM=12+rng()*80
    const light=lamp(1,p,{kind:'spot',inner:1,outer,axis:dir,rangeM})
    const {data,headers,cell,grid:[left,front,nx]}=pack([light],undefined,[],undefined,undefined,scratch)
    assert(headers>=0)
    for(let j=0;j<256;j++){
      const phase=rng()*Math.PI*2,a=(j%3===0?outer:j%3===1?outer*rng():180*rng())*Math.PI/180
      const d=(j%3===2?5:rangeM)*(j%2?1:rng()),side=Math.sin(a)*Math.cos(phase)
      const forward=Math.cos(a)*Math.cos(pitch)-Math.sin(a)*Math.sin(phase)*Math.sin(pitch)
      const x=p.x+d*(forward*Math.cos(angle)-side*Math.sin(angle))
      const z=p.z+d*(forward*Math.sin(angle)+side*Math.cos(angle))
      const bin=Math.floor((x-left)/cell)+nx*Math.floor((z-front)/cell)
      assert.equal(data[(headers+bin)*4+1],1)
    }
    scratch.spare=data
  }
})

test('rotating a stationary socket drops only blockers outside the current cone',()=>{
  const physics={walls:new Bounds(),outdoor:new Bounds(),headers:new Bounds()}
  for(const x of [-18,18])physics.walls.line([x,-1],[x,1],.1,0,4)
  const cache=new Neighbourhoods(),scratch=new MotionBuffers()
  for(const x of [1,-1,1]){
    const s=lamp(1,{x:0,y:2,z:0},{kind:'spot',inner:8,outer:18,axis:{x,y:0,z:0},rangeM:28})
    const row=pack([s],physics,[],undefined,cache,scratch)
    assert.deepEqual(row.data,pack([s],physics,[]).data)
    assert.equal(row.barriers,1)
    assert.equal(row.data[row.data[row.data[13]]*4],18*x)
    scratch.spare=row.data
  }
})

test('mobile probes keep source order across wide, rejected and empty updates',()=>{
  let reject=false
  const host=registry({stageMotion(){if(reject)throw Error('staging');return ()=>{}}})
  const rows=[lamp(6,{x:-32,y:2,z:-14}),lamp(3,{x:0,y:2,z:0},{rangeM:300}),
    lamp(9,{x:1e13,y:2,z:-2}),lamp(2,{x:-17,y:2,z:0}),lamp(0,{x:-24,y:2,z:-10},{rangeM:43})]
  const verify=()=>{
    const all=host.service.current().sources
    for(const x of [-32,-31.99,-16,-16.01,0,16,32,1e13,0,-16,32,1e13+1]){
      const p={x,y:1,z:x>1e12?-2:x/3}
      assert.deepEqual(host.service.at(p),resolve(all,p))
    }
  }
  host.motion(rows);verify()
  reject=true
  assert.throws(()=>host.motion(rows.slice(1)),/staging/);verify()
  reject=false
  for(const list of [rows.slice(-1),[],rows.toReversed()]){host.motion(list);verify()}
  host.stop()
})

test('wet street lamps survive the dense cell and moving spotlight filters out to the reflection limit',()=>{
  const p={x:-20,y:4,z:4}
  const s=lamp('street',p,{face:'lamp',kind:'spot',inner:8,outer:18,axis:{x:0,y:-1,z:0}})
  const samples=[{s,p},...Array.from({length:160},(_,i)=>{
    const q={x:i%8,y:i%4,z:i%10}
    return {s:lamp(i,q,{rangeM:2}),p:q}
  })]
  const base=4000
  const {extra,cells}=refine(new Map([[0,samples.map((_,i)=>i*4)]]),samples,0,0,1,10,base,base+65536,{x:0,z:0})
  assert.equal(cells.get(0),base)
  const [low,,span]=extra
  const cell=4*(1+(-low*span+Math.floor(4*span/10))*span)
  const offset=(extra[cell]-base)*4
  assert.ok(extra[cell+1]>0)
  assert.equal(extra[offset],0)
  const physics={walls:new Bounds(),headers:new Bounds(),outdoor:new Bounds()}
  physics.walls.line([-4,2],[-4,6],.1,0,5)
  physics.walls.line([-2,2],[-2,6],.1,0,5)
  for(const moving of [undefined,[]]){
    const {data,grid:[left,front,nx],headers,cell}=pack([s],physics,moving)
    assert.equal(data[3],9*9)
    assert.ok(data[13]<0)
    assert.equal(data[14],2)
    const bin=Math.floor((1-left)/cell)+nx*Math.floor((4-front)/cell)
    assert.equal(data[(headers+bin)*4+1],1)
    const start=Math.abs(data[13])
    assert.deepEqual(Array.from(data.subarray(start,start+2),ref=>data[4*Math.trunc(ref)]),[-4,-2])
    if(!moving)assert.ok(data[start]%1>0)
  }
})

test('a crowded tile keeps each bulb and window lens and skips the unlit side beyond it',()=>{
  const start=117,cell=16
  const p={x:8,y:2,z:8}
  const window=(x,y=0)=>({p,s:{kind:'rectangle',face:'window',axis:{x,y,z:0},rangeM:8,gate:'owner',effectiveCandela:1}})
  const lamps=[{p,s:{kind:'point',face:'bulb',rangeM:3,gate:'owner',effectiveCandela:1}},
    window(1),window(-1),window(.6,.8)]
  const samples=Array.from({length:200},(_,i)=>lamps[i%lamps.length])
  const bins=new Map([[0,samples.map((_,i)=>i*4)]])
  const build=(x,n=65536)=>refine(bins,samples,0,0,1,cell,start,start+n,{x,z:8})
  const {extra}=build(8)
  const [bottom,,across]=extra
  assert.equal(across,8)
  function kinds(x,y=2){
    const row=4*(1+((Math.floor(y/4)-bottom)*across+4)*across+Math.floor(x/2))
    const first=(extra[row]-start)*4
    return Array.from(extra.slice(first,first+extra[row+1]),id=>(id/4)%4)
  }
  const keep=(...kinds)=>samples.map((_,i)=>i%4).filter(k=>kinds.includes(k))
  assert.deepEqual(kinds(1),keep(2,3))
  assert.deepEqual(kinds(2.25),keep(1,2,3))
  assert.deepEqual(kinds(4.5),keep(0,1,2,3))
  assert.deepEqual(kinds(14),keep(1,3))
  // A tilted rectangle can still reach above its own back edge.
  assert.deepEqual(kinds(1.9,6),keep(2,3))
  const ordinary=build(40)
  assert.equal(ordinary.extra[2],4)
  assert.ok(ordinary.extra.length<extra.length)
  assert.deepEqual(build(8,ordinary.extra.length/4),ordinary)
})
