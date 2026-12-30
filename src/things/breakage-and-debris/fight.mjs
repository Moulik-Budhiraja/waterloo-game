import assert from 'node:assert/strict'
export const trials=[
 ['capacity',{},[0,18,24,120,240,264,288,360]],
 ['chip',{grid:63},[0,120]],
 ['overflow',{extra:true},[0,12,120,240]],
 ['consumers',{blast:true},[0,120,132,156,240]],
 ['short',{repeat:true},[0,120,240]],
 ['long',{repeat:true},[0,120,14280,14400]]
].map(([name,opts,ticks])=>({name,options:{grid:64,...opts},commands:[],ticks}))
export function verifyDetail({rgb,alpha,residual}){
 assert.ok(rgb<=1&&alpha===0&&residual<=1,'detail mismatch')
}
export function verify(name,{states:s,audit,detail,events,buffers}){
 const first=s[0]
 assert.equal(first.active.length,64)
 assert.equal(first.pending,0)
 assert.equal(first.awake,name==='chip'?63:64)
 assert.equal(first.chips,name==='chip'?1:0)
 assert.equal(first.residue.filter(p=>p.kind==='dust').length,name==='chip'?62:64)
 assert.equal(first.residue.filter(p=>p.kind==='glass').length,first.awake)
 const end=s[Math.max(...Object.keys(s))]
 assert.equal(end.peak,64);assert.equal(end.pending,0)
 assert.equal(end.residue.length,name==='chip'?126:128)
 if(name==='capacity'){
  if(detail)for(const views of Object.values(detail))views.forEach(verifyDetail)
  assert.equal(s[120].sleeping,64);assert.equal(s[240].awake,64)
  assert.ok(s[264].pieces.every(p=>Math.abs(p.position[1]-.6962)<.005))
  assert.equal(s[288].landings,128)
  assert.equal(end.sleeping,64)
 }else if(name==='overflow'){
  assert.equal(s[12].awake,64);assert.equal(s[12].pending,1);assert.equal(s[120].pending,0);assert.equal(end.sleeping,65)
 }else if(name==='consumers'){
  assert.deepEqual(audit.counts,Array(8).fill(8))
  assert.deepEqual(audit.ok,{missing:[],duplicate:[],orphan:[]})
  assert.deepEqual(audit.removed.missing,['grid/00']);assert.deepEqual(audit.duplicate.duplicate,['grid/01'])
  assert.deepEqual(audit.level.orphan,['grid/02'])
  assert.equal(s[156].awake,1);assert.ok(s[156].duplicate)
  assert.ok(Math.abs(s[156].pieces[24].position[1]-.6962)<.005)
 }else if(name==='short'){
  assert.equal(end.wakes,128);assert.equal(end.landings,128)
 }else if(name==='long'){
  assert.deepEqual(events.colliders.sort(),['plate',...end.pieces.map(p=>p.id)].sort())
  assert.deepEqual(events.cursors,Array(64).fill(1))
  for(const bytes of buffers)assert.deepEqual(bytes,[65*16*4,64*16*4])
  assert.equal(end.wakes,7616);assert.equal(end.landings,7680);assert.equal(end.sleeping,64)
  assert.equal(end.receipts,0);assert.deepEqual(first.pieces.map(p=>p.id),end.pieces.map(p=>p.id))
 }
}
