import test from 'node:test'
import assert from 'node:assert/strict'
import {Film,approach,catchment,supply,centre,distance,retention,transmission} from './film.ts'
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' != '+y)

test('rain, trace drizzle, freezing and mixed use the already gained estimate',()=>{
  for(const precipitation of ['rain','drizzle','mixed','freezingRain'])
    assert.equal(supply({precipitation,wetness:.122}),.122)
  for(const precipitation of ['none','snow','hail','icePellets'])
    assert.equal(supply({precipitation,wetness:.5}),0)
  assert.deepEqual([-1,-1/3,0,.5,1].map(y=>catchment(1,y)),[0,0,.25,.625,1])
})

test('rotated fitted ellipses, bare, overlapping, missing and self crowns',()=>{
  const tree={x:2,y:3,z:5,row:21,h:10,sx:2,sz:1,type:1,turn:Math.PI/2}
  const p={x:2,y:3,z:5}
  assert.deepEqual([0,1.5,3,4].map(d=>transmission({...p,x:p.x+d},[tree])),[.25,.4375,1,1])
  close(transmission({...p,z:8},[tree]),.4375)
  close(transmission(p,[tree,{...tree,row:22}]),.0625)
  close(transmission(p,[{...tree,foliage:.5}]),.625)
  close(transmission(p,[{...tree,foliage:0}]),1)
  close(transmission(p,[tree],21),1)
  close(transmission({...p,y:13},[tree]),1)
  close(transmission({...p,x:3},[{...tree,type:2}]),.4375)
  const skipped=[]
  close(transmission(p,[{...tree,sx:0}],undefined,r=>skipped.push(r)),1)
  assert.deepEqual(skipped,[21])
})

test('signed metre lattice is continuous across tile edges and independent of visits',()=>{
  for(const i of [-200,-129,-1,0,127,200]){
    const [x,z]=centre(i,-i)
    assert.ok(x>=2*i+.6&&x<2*i+1.4)
    close(distance(x,z),0)
    close(distance(2*i-1e-8,z),distance(2*i+1e-8,z))
  }
  assert.deepEqual([0,.5,1,2].map(retention),[600,360,120,120])
})

test('integrate the old interval first, dry from the edge, interrupt and seek back',()=>{
  const f=new Film(17000,1),read=()=>[600,360,120].map(T=>f.sample(1,T))
  f.set(17000,0)
  assert.deepEqual(read(),[1,1,1])
  f.set(197000,0)
  assert.deepEqual(read(),[.7,.5,0])
  const replay=f.copy()
  replay.set(197000,1);replay.set(212000,1);replay.set(212000,1)
  assert.deepEqual([600,360,120].map(T=>replay.sample(1,T)),[1,1,.5])
  assert.deepEqual(read(),[.7,.5,0])
  f.set(377000,0);assert.deepEqual(read(),[.4,0,0])
  f.set(617000,0);assert.deepEqual(read(),[0,0,0])
  f.set(197000,1);assert.deepEqual(read(),[.7,.5,0])
  f.set(0,.3);assert.deepEqual(read(),[.3,.3,.3])
  close(approach(.6,.8,0,120),.6)
})

test('checkpoints agree with direct replay across fronts, changes at one instant and long skips',()=>{
  for(const initial of [undefined,.4])for(const A of [0,.25,.4375,1])for(const T of [120,345,600]){
    let time=0,target=.7,wet=initial??A*target
    const f=new Film(time,target,initial)
    for(let i=0;i<550;i++){
      const dt=i%29===0?600000:i%31===0?0:1257
      time+=dt
      wet=approach(wet,target*A,dt/1000,T)
      target=i%3===0?Math.sin(i*2.73)**2:Math.max(0,target-.001)
      f.set(time,target)
      close(f.sample(A,T),wet)
    }
  }
})

test('nearest drain matches the full nine-cell search at seams and after slot collisions',()=>{
  function reference(x,z,seed){
    const a=Math.floor(x/2),b=Math.floor(z/2)
    let best=Infinity
    for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
      const [u,v]=centre(i,j,seed)
      best=Math.min(best,(x-u)**2+(z-v)**2)
    }
    return Math.sqrt(best)
  }
  const offsets=[0,1e-10,.6,1-1e-10,1,1+1e-10,1.4,2-1e-10]
  for(const x of offsets)for(const z of offsets){
    for(const origin of [0,-64,64,-2,65534,65536,-65536,1e9,0]){
      const X=origin+x,Z=-origin-z
      for(const seed of [undefined,0,1024,-3,0xffffffff,17]){
        assert.equal(distance(X,Z,seed),reference(X,Z,seed))
      }
    }
  }
  const expected=distance(0,0)
  centre(0,0).fill(0)
  assert.equal(distance(0,0),expected)
})
