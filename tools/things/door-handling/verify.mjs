import {strict as assert} from 'node:assert'

const events=(row,kind)=>row.trace.filter(e=>!e.channel&&e.event===kind)
const phases=row=>row.trace.filter(e=>e.channel==='resolver').map(e=>e.event)
const near=(a,b,tol=.001)=>assert(Math.abs(a-b)<=tol,a+' expected '+b+' ± '+tol)
const q=row=>row.leaves[0].q
function one(row,kind){
  const list=events(row,kind)
  assert.equal(list.length,1,kind+' count '+list.length)
  return list[0]
}
function fitted(row,time,kind){
  const e=one(row,'contact')
  near(e.time,time,1/120)
  assert.equal(e.socket,kind)
  assert.equal(e.status,'fit')
  assert(e.angle<=.05236&&e.position<=.005)
  assert.equal(e.weight,1)
  // Check the entire reach independently of the fitted palm/grip frame.
  assert(row.tipClearance>=.0125,'Fingertip at stile: '+row.tipClearance)
  near(Math.hypot(...row.socket.map((v,i)=>v-e.target[i+12])),0,.005)
  return e
}
export function verify(logs){
  const at=id=>{assert(logs[id],id+' missing');return logs[id]}
  for(const [id,row] of Object.entries(logs)){
    assert.equal(row.owners.leaves,2,id)
    const commits=events(row,'commit')
    assert.equal(new Set(commits.map(e=>e.serial)).size,commits.length,id)
    assert(!row.trace.some(e=>e.event==='failure'),id)
    for(const l of row.leaves){
      assert(l.q>=0&&l.q<=1&&l.matrix.every(Number.isFinite))
      assert(row.bodies.some(([name])=>name===l.key))
    }
    if(!id.startsWith('right-'))near(row.leaves[1].q,0)
  }
  for(const name of ['push','pull','touch']){
    const pull=name==='pull'
    const setup=at(name+'-setup'),contact=at(name+'-contact')
    assert.equal(setup.offered,pull?'Pull':'Push')
    near(q(setup),0);near(q(contact),0)
    fitted(contact,.80,pull?'grip':'palm')
    assert.deepEqual(phases(contact),['begin','contact','commit'])
    assert.equal(one(contact,'sound').sound,'release')
    near(one(contact,'sound').time,.8,1/120)
    if(name!=='touch'){
      near(q(at(name+'-idle')),0)
      near(q(at(name+'-reach')),0)
      near(at(name+'-reach').weight,.5)
      assert(q(at(name+'-swing'))>0)
    }
    const end=at(name+'-end')
    if(pull){
      const swing=at('pull-swing')
      assert.equal(swing.fit,'fit')
      const retreat=(swing.feet[0]-setup.feet[0])*Math.sin(.463022251)+(swing.feet[2]-setup.feet[2])*Math.cos(.463022251)
      assert(retreat<-.1&&retreat>=-.251)
      assert(q(end)>=q(swing))
    }else{
      near(end.leaves[0].angle,1.5,1.5/.48/120+.001)
      near(at(name+'-limit').leaves[0].angle,1.5)
    }
  }
  for(const prefix of ['lock','touch-lock']){
    const r=at(prefix+'-rattle'),retry=at(prefix+'-retry')
    near(q(r),0)
    assert.deepEqual(phases(r),['begin','contact','refusal'])
    assert.equal(one(r,'sound').sound,'rattle')
    near(one(r,'sound').time,.8,1/120)
    near(one(retry,'commit').time,1.5,1/120)
    assert.equal(events(retry,'contact').length,2)
  }
  for(const event of ['contact','swing','end']){
    const a=at('pull-'+event),b=at('touch-pull-'+event)
    near(q(a),q(b),1/.48/120)
    near(Math.hypot(...a.feet.map((x,i)=>x-b.feet[i])),0,.024)
    assert.deepEqual(phases(a),phases(b))
  }
  fitted(at('hold-1-fitted'),.4,'palm')
  const still=at('hold-1-still')
  near(q(still),0);assert.equal(still.fit,'fit');assert.equal(still.leaves[0].motion,'held')
  assert(q(at('hold-1-drive'))>0)
  const recovered=at('hold-1-recovery')
  for(const k of ['begin','held','commit','released','recovered'])one(recovered,k)
  assert(!recovered.action)
  assert(q(at('hold-0.399-recovery'))>0)
  near(q(at('hold-0.4-recovery')),0)
  assert.equal(one(at('hold-0.399-recovery'),'commit').tap,true)
  assert.equal(one(at('hold-0.4-recovery'),'commit').tap,false)
  const blur=at('blur-retry')
  one(blur,'cancel');near(one(blur,'contact').time,1.40,1/120)
  for(const k of ['glass','wall','slab']){
    const r=at(k+'-finish')
    assert.deepEqual(phases(r),['begin','miss','finish'])
    near(q(r),0);near(one(r,'miss').time,.80,1/120);near(one(r,'recovered').time,.98,1/120)
  }
  const b=at('impact-blocked'),away=at('impact-away')
  assert(q(b)>0&&q(b)<1)
  assert(one(b,'blocked').gap>=-.001)
  assert(one(b,'impact').impulse>0)
  assert.equal(one(away,'response').down,false)
  assert(Math.hypot(...away.feet.map((x,i)=>x-b.feet[i]))>.5)
  const crate=at('crate-blocked'),[x,y,z]=at('impact-setup').feet
  assert.deepEqual(crate.bodies.find(([id])=>id==='crate')[1],[x,y+1,z])
  assert.equal(one(crate,'blocked').subject,'crate')
  assert(one(crate,'impact').impulse>0)
  assert(q(crate)<q(at('crate-retry')))
  assert.deepEqual(events(at('threshold-fall'),'response').map(e=>e.down),[false,true])
  near(q(at('return-open')),1);near(q(at('return-waiting')),1)
  near(q(at('return-returning')),.5,.008);near(q(at('return-closed')),0)
  one(at('return-closed'),'seated')
  const stopped=at('closed-stop')
  near(q(stopped),0)
  const depth=([x,,z])=>(x+10.607905429112236)*Math.sin(.463022251)+(z+197.45402601795905)*Math.cos(.463022251)
  assert(depth(stopped.feet)>.30&&depth(stopped.feet)<.53)
  assert(depth(at('cross-pass').feet)<-.30)
  one(at('cross-pass'),'crossed')
  const resume=at('post-commit-resume')
  one(resume,'commit');one(resume,'cancel')
  assert(q(resume)>=q(at('post-commit-blur'))&&q(resume)>0&&!resume.action)
  fitted(at('right-contact'),.8,'palm')
  assert.equal(at('right-contact').choice.arm,'L')
  near(at('right-end').leaves[1].angle,-1.5)
  near(q(at('right-end')),0)
  fitted(at('right-pull-contact'),.8,'grip')
  assert.equal(at('right-pull-swing').fit,'fit')
  near(at('right-pull-end').leaves[1].angle,-1.5)
  near(q(at('right-pull-end')),0)
  const caught=at('catch-grip')
  assert(caught.fit==='fit'&&q(caught)>0&&q(caught)<1)
  near(q(caught),q(at('catch-still')))
  console.log('Door checks 1–3 passed, including touch parity, return, crossing, right hinge and catch')
}
