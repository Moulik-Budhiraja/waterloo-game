import {strict as assert} from 'node:assert'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {local} from '../../../src/geo.ts'

// Use the host resolver and movement controller, no QA reset or injected grip.
export async function e3({checked,page,dir},pane=false,sign=1){
  const yaw=-2.6785704025897945
  let at,impact
  const attempts=[]
  for(const [side,v,pitch] of [[-.315,.57,.37],[.07,.52,.37],[-.315,.48,.42],[-.125,.50,.38],[-.34,.61,.34]]){
    const u=side*sign
    const [x,z]=local(64.94919581627377,-237.34519372955268,yaw,u,v)
    at=await checked(async({x,z,yaw,pitch})=>{
      if(!await walk.go(x,z,yaw,pitch))throw Error('E3 travel')
      walk.chase.place(yaw,pitch)
      walk.update(0,true)
      for(let i=0;i<12;i++)walk.update(1/120)
      return walk.doorQA.pose()
    },{x,z,yaw,pitch})
    attempts.push(at)
    console.log('E3',u,v,at.offered,at.feet,at.leaves.map(l=>[l.key,l.q]))
    if(at.offered==='Pull')break
  }
  const save=extra=>writeFileSync(resolve(dir,pane?'E3-pane.json':'E3.json'),JSON.stringify({attempts,impact,...extra},null,2))
  save({})
  assert.equal(at.offered,'Pull')
  const step=n=>checked(n=>{for(let i=0;i<n;i++)walk.update(1/120);return walk.doorQA.pose()},n)
  if(pane){
    await page.keyboard.down('e')
    await step(24)
    impact=await checked(()=>walk.doorQA.removeDuringReach())
    await page.keyboard.up('e')
    const recovered=await step(47)
    save({recovered})
    console.log('Pane during reach',impact)
    assert.equal(impact.first.status,'accepted')
    assert.deepEqual(impact.first,impact.second)
    assert.deepEqual([impact.calls,impact.removals,impact.cancels],[1,1,1])
    assert(impact.before.length&&!impact.centre.length&&impact.stile.some(p=>p.startsWith('frame/')))
    assert(!impact.grip&&!impact.active&&!recovered.choice)
    assert.equal(recovered.leaves.find(q=>q.key===impact.key).q,0)
    return
  }
  await page.keyboard.down('e')
  await step(6)
  await page.keyboard.up('e')
  const contact=await step(30),open=await step(63)
  save({contact,open})
  console.log('E3 contact',contact.fit,contact.position,contact.angle,open.leaves.map(q=>[q.q,q.motion]))
  assert.equal(contact.fit,'fit')
  const leaf=open.leaves.find(l=>l.key===contact.choice.key)
  assert(leaf.q>0)
  assert(open.leaves.filter(l=>l.key!==leaf.key).every(l=>!l.q))
  return JSON.parse(leaf.key)[7]==='left'?-1:1
}
