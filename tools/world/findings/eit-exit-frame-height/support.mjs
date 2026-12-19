import assert from 'node:assert/strict'

// Keep mesh clearance independent of the height returned by physics.
// An animated shoe can be airborne while the walker is grounded.
export function checkExit(frames){
  const i=frames.findIndex((r,i)=>i&&frames[i-1].room!=='outside'&&r.room==='outside')
  assert.ok(i>0,'Missing exit')
  for(const r of frames.slice(i)){
    assert.ok(Number.isFinite(r.support),'Missing support')
    if(r.grounded)assert.ok(r.y<=r.support+.001,
      'Grounded frame '+r.frame+' above support by '+(r.y-r.support)+' m')
  }
}
