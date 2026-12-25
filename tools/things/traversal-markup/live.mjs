import assert from 'node:assert/strict'
export function operations(n){
  const names={5:['intact','strip','absent','restore'],6:['profiles','clearance'],7:['readers','restart','retry'],8:['rail'],9:['inventory'],10:['locality'],11:['full','selected','strip','restore']}[n]
  return names.map(operation=>({operation}))
}
export function verifyLive(n,r,first){
  if(n===8){
    assert.deepEqual(r.anchor,[442.25,-739.09])
    assert.equal(r.rails,0)
    assert.deepEqual(r.trial,{fixture:'inferred, not installed',sides:[-1,1],crown:1.067,gap:'unsupported',
      clear:'clear',blocked:'blocked',exit:null,old:0,moved:1,east:1,selected:'clear',stale:'stale',remaining:0})
  }
  if(n===9){
    assert.equal(r.consumers.length,8)
    assert(r.surveyed.every(q=>q[3]===false))
    assert.equal(new Set(r.inventory.map(a=>a.id)).size,r.inventory.length)
    assert.equal(r.inventory.filter(a=>a.id.startsWith('court/')).length,36)
    assert(r.registered.length&&r.inventory.some(a=>a.id==='porter/approach'))
  }
  if(n===10){
    for(const [key,level] of [['first',0],['distant',0],['upper',1]])
      assert.deepEqual(r[key],{cells:1,tests:1,decodes:0,ids:[level+'/0']})
    assert.equal(r.remaining,0)
  }
  if(n===11&&Array.isArray(r))assert.deepEqual(r,first)
  if(n===5){
    assert.equal(r.court,r.sockets+78)
    assert.deepEqual(r.other,first.other)
    assert.deepEqual(r.player,first.player)
  }
  if(n===6){
    assert.equal(r.rows.length,8)
    const c=r.clearance
    assert.deepEqual([c.start,c.short,c.away,c.open,c.above,c.busy,c.free,c.stale],
      ['clear','out-of-reach','wrong-side','clear','blocked','occupied','clear','stale'])
    for(const [,status,d] of c.panes){
      assert.equal(status,'blocked')
      assert(Math.abs(d-.495)<1e-6)
    }
    assert.deepEqual(c.moved,[1,1,0])
    assert.deepEqual(c.feet,[0,0,1])
    assert.equal(c.impulses,0)
  }
  if(n===7){
    assert.match(r.first[0],/Abort/)
    assert.equal(r.first[1],'ok')
    assert.deepEqual([r.single,r.double,r.live,r.added,r.cells,r.pendingCount],[0,1,1,1,0,0])
    assert.deepEqual(r.reload,[1,1,0])
    assert.equal(r.failures.length,5)
  }
}
