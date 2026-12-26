import test from 'node:test'
import assert from 'node:assert/strict'
import {AudioService,buses,distanceGain,protect,ramp,transfer} from '../src/things/audio-system/index.ts'

const ear={x:0,y:0,z:0},pose={ear,right:{...ear,x:1},forward:{...ear,z:-1}}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`)
test('head crossings, hard sides, vertical and distance knee',()=>{
  for(const [x,g] of [[0,1],[.125,1],[2,1],[4,.5],[24,1/12],[28,1/28],[32,0],[512,0]]){
    for(const sign of [-1,1]){
      const v=transfer(pose,{...ear,x:x*sign})
      assert.equal(distanceGain(pose,{...ear,x:x*sign}),v.gain)
      near(v.gain,g);near(v.pan,sign*Math.min(1,x/.25))
    }
  }
  const up=transfer(pose,{...ear,y:4})
  near(up.pan,0);near(up.elevation,Math.PI/2);near(up.gain,.5)
  near(transfer(pose,{...ear,z:-4}).forward,4)
  const raised={...pose,ear:{x:3,y:-1,z:5}}
  assert.equal(distanceGain(raised,ear,1,7),transfer(raised,ear,1,7).gain)
})
test('interrupted automation starts at the instantaneous level',()=>{
  const values=[]
  const set=ramp({cancelScheduledValues(){},setValueAtTime:v=>values.push(v),linearRampToValueAtTime(){}})
  set(1,0);set(0,0);set(0,.005);set(1,.01)
  assert.deepEqual(values,[1,1,.5])
})
test('safety curve, detached factors and invalid writes',()=>{
  near(protect(1),.952319);near(protect(-1),-.952319);near(protect(.8),.8);near(protect(NaN),0)
  const a=new AudioService()
  for(const b of buses)a.setBus(b,.8,.5,.5)
  a.setMaster(.5);a.setMaster(NaN)
  a.levels().buses.music.user=0
  near(a.levels().master,.5);near(a.levels().buses.music.user,.8)
})
test('lazy loads, validation and disposal',()=>{
  const a=new AudioService(),asset=async()=>{throw Error('unexpected load')}
  const h=a.register('a','b',{asset,point:ear})
  for(const opts of [{point:{...ear,x:NaN}},{r:0},{R:3},{gain:-1},{bus:'bad'},{asset:{duration:0}}])
    assert.throws(()=>a.register('a','x',{asset,...opts}))
  assert.throws(()=>a.register('a','b',{asset}))
  assert.equal(h.start(),false);assert.ok(h.start({loop:true}));h.stop()
  h.dispose();assert.equal(h.start(),false);assert.equal(h.move(ear),false)
  const restore=a.replace('road')
  assert.throws(()=>a.replace('road'));restore();restore()
  a.dispose();a.dispose();assert.equal(a.stats().handles,0)
})
test('legacy audio cannot connect around the output gate or write another listener',async()=>{
  const {readFileSync}=await import('node:fs')
  const files=['sound','main','life','trail','trail-host','picnic-view','things/audio-system/index','things/audio-system/graph']
  const code=files.map(f=>readFileSync(new URL('../src/'+f+'.ts',import.meta.url),'utf8')).join('\n')
  assert.deepEqual(code.match(/\w+\.connect\(\w+\.destination\)/g),['output.connect(c.destination)'])
  assert.doesNotMatch(code,/\.ctx\.listener\b|\.createPanner\(/)
})
test('material, zone and family registrations are independently removable',()=>{
  const a=new AudioService()
  const shape={a:ear,b:{...ear,x:2},base:0,top:2,radius:.1}
  const s=a.surface('shop','pane',shape,{kind:'glass'})
  s.update(shape,{kind:'opening'});s.remove();s.remove()
  a.surface('shop','pane',shape,{kind:'wall'}).remove()
  const response={delay:.016,decay:.9,wet:.24}
  const remove=a.profile('hall','inside',()=>true,response)
  assert.throws(()=>a.profile('hall','inside',()=>true,response))
  remove();remove()
  for(const family of ['road','rail','beds','footsteps']){
    const release=a.replace(family)
    release();const again=a.replace(family);release()
    assert.throws(()=>a.replace(family));again()
  }
  a.dispose()
  assert.throws(()=>a.replace('road'))
})

test('Porter slabs, apertures, capsules, height clipping and material changes',()=>{
  const a=new AudioService(),p={x:-22.71,y:8.388,z:39.35},q={...p,y:p.y+4}
  const square=d=>[[-d,-d],[d,-d],[d,d],[-d,d]].map(([x,z])=>({x:p.x+x,y:11.162,z:p.z+z}))
  const gain=(u=p,v=q)=>transfer({...pose,ear:u},v).gain*4**-a.geometry.trace(u,v)
  const slab={polygon:square(1)},floor={kind:'floor'}
  const f=a.surface('building','floor',slab,floor)
  near(gain(),.125)
  f.update({...slab,holes:[square(.25)]},floor);near(gain(),.5)
  f.update(slab,floor);near(gain(q,p),.125);f.remove()
  const end={...p,x:p.x+4}
  const shape={a:{...p,x:p.x+2,z:p.z-1},b:{...p,x:p.x+2,z:p.z+1},radius:.1,base:p.y-1,top:p.y+1}
  const wall=a.surface('building','wall',shape,{kind:'glass'})
  near(gain(p,end),.25)
  wall.update(shape,{kind:'solid door'});near(gain(p,end),.1767766953)
  wall.update(shape,{kind:'wall'});near(gain(p,end),.125)
  const other=a.surface('building','duplicate',shape,{kind:'wall'})
  near(gain(p,end),.125);other.remove()
  wall.update(shape,{kind:'opening'});near(gain(p,end),.5)
  wall.update({...shape,base:p.y+.01},{kind:'wall'});near(gain(p,end),.5)
  near(gain(p,p),1)
  wall.update(shape,{kind:'wall'})
  near(a.geometry.trace({...p,z:p.z+1.1},{...end,z:p.z+1.1}),1)
  near(a.geometry.trace({...p,z:p.z+1.101},{...end,z:p.z+1.101}),0)
  wall.remove();wall.update(shape,{kind:'glass'});near(gain(p,end),.5)
})
test('profile priority, stable tie, removal and bounds',()=>{
  const a=new AudioService(),r={delay:.01,decay:.4,wet:.2}
  const clear=a.profile('b','room',()=>true,r)
  const first=a.profile('a','room',()=>true,{...r,wet:.1})
  near(a.response().wet,.1)
  const high=a.profile('z','roof',()=>true,{...r,wet:.3,priority:1})
  near(a.response().wet,.3);high();first();near(a.response().wet,.2)
  clear();near(a.response().wet,.08)
  assert.throws(()=>a.profile('a','bad',()=>true,{...r,decay:6}))
})

test('rotation reuses paths, movement and broken glass invalidate them',()=>{
  const a=new AudioService(),g=a.geometry,end={x:4,y:0,z:0}
  const shape={a:{x:2,y:0,z:-1},b:{x:2,y:0,z:1},radius:.1,base:-1,top:1}
  const pane=a.surface('building','glass',shape,{kind:'glass'})
  let count=0
  const trace=g.trace.bind(g)
  g.trace=(...args)=>{count++;return trace(...args)}
  near(g.paths(ear)(end),.5)
  near(g.paths({...ear})(end),.5);assert.equal(count,1)
  near(g.paths({...ear,x:.01})(end),.5);assert.equal(count,2)
  pane.update(shape,{kind:'opening'})
  near(g.paths({...ear,x:.01})(end),0);assert.equal(count,3)
})
test('a broken span does not erase a neighbouring wall or another shell',async()=>{
  const {Grid}=await import('../src/geo.ts')
  const a=new AudioService(),g=a.geometry,grid=new Grid(10)
  const wall={a:[2,-2],b:[2,2],base:-1,top:1,r:.1,owner:{b:{id:42},edges:[{a:[2,-2],b:[2,2],yaw:-Math.PI/2}]}}
  grid.addBox(wall,[2,-2,2,2],.1)
  g.world={physics:{walls:{grid},headers:{grid:new Grid()}},plan:{blocks:new Grid()},rooms:{live:new Map()},sound:{}}
  const end={x:4,y:0,z:0}
  near(g.trace(ear,end),1);near(g.trace(ear,{...end,shell:'42'}),0)
  const shape={a:{x:2,y:0,z:-1},b:{x:2,y:0,z:1},radius:.1,base:-1,top:1,replacement:{layout:'42',edge:0,level:1,interval:[1,3]}}
  const pane=a.surface('shop','glass',shape,{kind:'glass'})
  near(g.trace(ear,end),.5)
  pane.update(shape,{kind:'opening'});near(g.trace(ear,end),0)
  near(g.trace({...ear,z:1.5},{...end,z:1.5}),1)
  pane.update({...shape,replacement:{...shape.replacement,layout:'43'}},{kind:'opening'})
  near(g.trace(ear,end),1)
  pane.remove();near(g.trace(ear,end),1)
})

test('moving and removing barriers updates only their cells and preserves fresh ray results',()=>{
  const audio=new AudioService(),grid=audio.geometry.extra,reference=new AudioService().geometry
  const active=new Map()
  function move(id,shape,kind){
    const material={kind}
    const old=active.get(id)
    if(old)old.handle.update(shape,material)
    const handle=old?.handle??audio.surface('door-bank',String(id),shape,material)
    active.set(id,{shape,material,handle})
  }
  const box=(x,z,r=.2)=>({a:{x,y:0,z:z-5},b:{x,y:0,z:z+5},base:-1,top:2,radius:r})
  const plate={polygon:[[-12,-12],[12,-12],[12,12],[-12,12]].map(([x,z])=>({x,y:1,z}))}
  function compare(){
    reference.rebuild(active.values())
    assert.equal(audio.geometry.extra,grid)
    assert.deepEqual([...grid.cells.keys()].sort(),[...reference.extra.cells.keys()].sort())
    const paths=audio.geometry.paths(ear)
    for(let i=-31;i<=31;i++){
      const target={x:i,y:i%3,z:-i/4}
      assert.equal(paths(target),reference.trace(ear,target))
    }
  }
  for(let i=0;i<25;i++)move(i,box(i-12,0),i%2?'glass':'solid door')
  compare()
  for(let i=0;i<120;i++){
    const id=i%25,previous=active.get(id).shape
    if(i%4===0)move(id,plate,'floor')
    else if(i%3===0&&'a' in previous){
      previous.a.x+=18
      move(id,previous,'glass')
    }else move(id,box((i%9-4)*10,(i%7-3)*10,1.2),'opening')
    compare()
  }
  const first=active.get(1).handle
  first.remove()
  active.delete(1)
  move(1,box(-10,0),'glass')
  first.remove();first.update(plate,{kind:'floor'})
  compare()
  for(const [id,{handle}] of active){
    handle.remove();active.delete(id);compare()
  }
  assert.equal(grid.cells.size,0)
  audio.dispose()
})
