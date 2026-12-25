import assert from 'node:assert/strict'
export function operations(n){
  const names={5:['intact','strip','absent','restore'],6:['profiles','clearance'],7:['readers','restart','retry']}[n]
  return names.map(operation=>({operation}))
}
export function verifyLive(n,r,first){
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
