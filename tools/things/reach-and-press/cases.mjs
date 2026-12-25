import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'

const boundaries={gap:[-.001,-.0011,.002,.0021],angle:[.05236,.05237],position:[.005,.0051]}
export const cases=['hold','double','early','tie','late','wall','glass','door','slab','close',
  ...Object.entries(boundaries).flatMap(([key,values])=>values.map((_,i)=>key+i)),
  'stale','replace','restart','large','blur']
export async function variation(page,name,out){
  const sample=ms=>page.evaluate(t=>walk.reachQA.advanceTo(t),ms)
  const qa=(method,...args)=>page.evaluate(([k,...a])=>walk.reachQA[k](...a),[method,...args])
  const tap=async t=>{await sample(t);await page.keyboard.down('e');await sample(t+50);await page.keyboard.up('e')}
  const obstacle=['wall','glass','door','slab'].includes(name)
  const at={early:250,tie:700,late:701}[name]
  const boundary=Object.keys(boundaries).find(k=>name.startsWith(k))
  const initial=await sample(50)
  if(obstacle)await qa('obstacle',name)
  const start=await sample(100)
  if(obstacle)assert.notEqual(start.offer?.label,'Start the microwave')
  if(name==='stale')await qa('invalidate')
  if(name==='hold'){
    await page.keyboard.down('e');await sample(250);await page.keyboard.down('e')
    await sample(1100);await page.keyboard.up('e')
  }else await tap(100)
  if(name==='double')await tap(300)
  if(at){
    const before=await sample(at-1)
    await page.keyboard.down('s')
    await sample(at)
    const reverse=await sample(at+100)
    await page.keyboard.up('s')
    assert(reverse.feet[2]<before.feet[2],name+' reverse')
  }
  if(obstacle){
    const blocked=await sample(200)
    assert.deepEqual(blocked.feet,initial.feet)
    assert.equal(blocked.events.length,0)
    await qa('obstacle','');await tap(300)
  }
  if(name==='close'){await sample(500);await qa('obstacle','door')}
  if(name==='blur'){await sample(350);await page.evaluate(()=>window.dispatchEvent(new Event('blur')))}
  if(name==='replace'){
    await sample(450);await qa('invalidate','remove')
    await sample(500);await qa('invalidate','restore')
  }
  if(name==='restart'){
    await sample(450);await qa('stop');await qa('stop');await qa('restart')
    await qa('reset','A',true,true);await tap(100)
  }
  if(boundary){
    await sample(699)
    await qa('probe',{position:0,angle:0,gap:0,[boundary]:boundaries[boundary][Number(name.at(-1))]})
  }
  if(name==='large'){await sample(490);await page.evaluate(()=>walk.update(.35))}
  const s=await sample(1300)
  if(name==='blur')await page.evaluate(()=>window.dispatchEvent(new Event('focus')))
  writeFileSync(join(out,name+'.json'),JSON.stringify(s))
  const types=s.events.map(e=>e.type)
  console.log(name,types.join(','),s.lamps)
  const fail=boundary&&Number(name.at(-1))%2===1
  const success=!fail&&!['close','early','tie','stale','replace','blur'].includes(name)
  assert.equal(types.filter(t=>t==='commit').length,+success,name)
  assert.equal(types.filter(t=>t==='begin').length,name==='restart'?2:name==='stale'?0:1,name)
  assert.equal(s.notes.length,success?4:0,name)
  assert.deepEqual(s.lamps,[success,false],name)
  assert.equal(s.bowls[0]>0,success,name)
  assert.equal(s.bowls[1],0)
  if(success)assert.equal(s.events.find(e=>e.type==='contact').ms,obstacle?900:700)
  if(name==='close'||fail){
    assert.equal(types.at(-2),'miss')
    assert.equal(s.events.at(-1).ms-s.events.at(-2).ms,100)
  }
  if(at&&at<=700||name==='replace'||name==='blur')assert.equal(types.at(-1),'cancel')
  assert(!s.action&&!s.state)
}
