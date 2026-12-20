import assert from 'node:assert/strict'
import {local} from '../../../src/geo.ts'

const near=(a,b,e=1e-6)=>assert(Math.abs(a-b)<=e,a+' vs '+b)
const events=(row,event)=>row.trace.filter(e=>!e.channel&&e.event===event)
const sounds=row=>events(row,'sound').map(e=>e.sound)
const once=(row,event)=>assert.equal(events(row,event).length,1,event)
const travel=(row,angle)=>{
  near(row.leaves[0].angle,angle,.001)
  near(row.leaves[1].angle,-angle,.001)
  // Endpoints of the upper and lower 300 mm links, from rendered
  // matrices rather than the requested motor phase.
  const tip=m=>[m[12]+.3*m[0],m[14]+.3*m[2]]
  for(const i of [0,1]){
    const upper=row.arms[i*2],lower=row.arms[i*2+1]
    const [x,z]=tip(upper)
    near(x,lower[12]);near(z,lower[14])
    const leaf=row.leaves[i].matrix
    const [u,v]=tip(lower),s=i?-.38:.38
    near(u,leaf[12]+s*leaf[0]+.048*leaf[8])
    near(v,leaf[14]+s*leaf[2]+.048*leaf[10])
  }
}
function rails(row,q){
  const d=row.leaves[0],{x,z,yaw}=d.at
  near(d.q,q,1/96+1e-8)
  for(const [i,m] of d.parts.entries()){
    const [u,v]=local(0,0,-yaw,m[12]-x,m[14]-z)
    const initial=i<2?.547625:1.618875
    near(u,(i%2?1:-1)*(initial+(2.726125-initial)*d.q))
    near(v,i<2?-.170:-.136)
    const solved=row.bodies.find(b=>b[0]===d.key+'/'+i)
    near(m[12],solved[1][0]);near(m[14],solved[1][2])
  }
}

export async function powered(replay){
  if(!process.env.DOOR_SLIDE_ONLY)await plateCases(replay)
  await slideCases(replay)
}
async function plateCases({reset,advance,tap,checked,sample,page}){
  const plate=(name,extra={})=>reset(name,'plate',{leaf:'both',...extra})
  const start=await plate('plate')
  assert.equal(start.offered,'Press')
  assert(start.station)
  travel(start,0)
  await tap(.1)
  const touch=await sample('touch',.35)
  near(touch.depth,0);travel(touch,0)
  assert.equal(touch.fit,'fit')
  const contact=await sample('contact',.40)
  near(contact.depth,.002);travel(contact,0)
  once(contact,'contact');once(contact,'commit')
  assert.equal(contact.fit,'fit')
  assert(contact.position<=.005&&contact.angle<=.05236)
  assert.deepEqual(sounds(contact),['press'])
  const back=await sample('spring',.52)
  near(back.depth,0)
  for(const [name,t,q] of [['half',1.9,.75],['open',3.4,1.5],['hold',8.4,1.5],['seated',11.8,0]]){
    const row=await sample(name,t)
    travel(row,q);assert.deepEqual(row.station,start.station)
    if(name==='seated'){
      once(row,'commit');once(row,'seated')
      assert.deepEqual(sounds(row),['press','operator-start','operator-stop','operator-start','operator-stop','click'])
    }
  }
  await plate('restart')
  await tap(.1);await tap(5)
  const second=await sample('second',5.30)
  assert.equal(events(second,'commit').length,2);travel(second,1.5)
  travel(await sample('hold',10.30),1.5)
  travel(await sample('closing',12),.75)
  for(const reason of ['locked','offline']){
    await plate(reason,reason==='locked'?{locked:true}:{power:false})
    await tap(.1)
    const denied=await sample('denied',.4)
    near(denied.depth,.002)
    assert.equal(events(denied,'refusal')[0]?.reason,reason)
    assert.deepEqual(sounds(denied),['dry'])
    travel(await sample('closed',1),0)
    await checked(()=>{walk.doorQA.policy(false);walk.doorQA.power(true)})
    await tap(1.1)
    const retry=await sample('retry',1.9)
    once(retry,'commit');assert(retry.leaves.every(l=>l.q>0))
  }
  await plate('phone')
  await page.keyboard.press('p')
  await tap(.1)
  const ignored=await sample('ignored',.49)
  assert.equal(events(ignored,'begin').length,0);travel(ignored,0)
  await advance(.50);await page.keyboard.press('Escape')
  await tap(.60)
  const fresh=await sample('retry',.90)
  once(fresh,'commit');near(fresh.depth,.002)
  await plate('partial')
  await tap(.1)
  const partial=await sample('down',.375)
  near(partial.depth,.001)
  await checked(()=>dispatchEvent(new Event('blur')))
  const cancelled=await sample('cancel',.5)
  once(cancelled,'cancel');travel(cancelled,0);near(cancelled.depth,0)
  assert.deepEqual(sounds(cancelled),[])
  await checked(()=>dispatchEvent(new Event('focus')))
  await tap(.7)
  const resumed=await sample('retry',1.6)
  once(resumed,'commit');assert(resumed.leaves[0].q>0)
  await checked(()=>walk.doorQA.power(false))
  const braked=await sample('brake',2)
  await checked(()=>walk.doorQA.power(true))
  const stopped=await sample('restored',2.25)
  travel(braked,resumed.leaves[0].angle)
  travel(stopped,resumed.leaves[0].angle)
  await tap(2.3)
  const again=await sample('drive',3)
  assert(again.leaves[0].q>stopped.leaves[0].q)
  assert.equal(events(again,'commit').length,2)

}
async function slideCases({reset,advance,edge,checked,sample}){
  const slide=async(name,stop=false)=>{
    const setup=await reset(name,'slide')
    rails(setup,0)
    await edge(0,'w',true)
    const t=await checked(()=>walk.doorQA.untilSensor())
    if(stop)await edge(t,'w',false)
    const request=await sample('sensor',t)
    once(request,'sensor')
    assert.equal(events(request,'sensor')[0].side,1)
    rails(await sample('half',t+.4),.5)
    rails(await sample('parked',t+.8),1)
    return {t,at:setup.leaves[0].at}
  }
  await slide('walk')
  await edge(3.4,'w',false)
  const inside=await sample('inside',3.4)
  assert.equal(inside.inside,'AL');assert.equal(inside.level,1)
  await edge(4.9,'s',true)
  await edge(8.4,'s',false)
  const out=await sample('outside',8.4)
  assert(!out.inside)
  assert.deepEqual(events(out,'sensor').map(e=>e.side),[1,-1])
  assert.deepEqual(events(out,'crossed').map(e=>e.side),[1,-1])
  assert.equal(events(out,'begin').length,0)
  const {t,at}=await slide('safe',true)
  const occupy=async v=>{
    const [x,z]=local(at.x,at.z,at.yaw,0,v)
    await checked(p=>walk.doorQA.actors([p]),{id:'visitor',x,y:at.y,z,r:.30,h:1.74,eligible:false})
  }
  await advance(t+1);await occupy(0)
  rails(await sample('occupied',t+4),1)
  await checked(()=>walk.doorQA.actors([]))
  const close=await sample('closing',t+6)
  rails(close,1);assert.equal(close.leaves[0].motion,'closing')
  rails(await sample('return',t+6.6),.5)
  await occupy(.4)
  const reverse=await sample('reverse',t+6.6+1/120)
  once(reverse,'reverse');assert(reverse.leaves[0].q>.5)
  const opened=await sample('clear',t+7)
  rails(opened,1);once(opened,'sensor')
  await checked(()=>walk.doorQA.actors([]))
  const shut=await sample('shut',t+10.21)
  rails(shut,0);once(shut,'seated')
  assert.deepEqual(sounds(shut),['belt-start','belt-stop','belt-start','belt-stop','belt-start','belt-stop','click'])
  await reset('isolated','slide')
  await checked(()=>walk.doorQA.obstruction('slab'))
  await edge(0,'w',true);await edge(3.4,'w',false)
  const blocked=await sample('stop',3.4)
  assert(!blocked.inside);rails(blocked,0);assert.equal(events(blocked,'sensor').length,0)
  await checked(()=>walk.doorQA.obstruction('none'))
  await edge(3.5,'w',true);await edge(5,'w',false)
  const pass=await sample('pass',5)
  assert.equal(pass.inside,'AL');once(pass,'sensor')
}
