import assert from 'node:assert/strict'

const close=(a,b,tolerance=.001)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
const socket=(p,id)=>p.sockets.find(s=>s.id.endsWith('/'+id)).at
const near='1/2/2/face',far='-1/2/2/face'

export async function motion({id,opening,call,frame,log,returnTrip}){
 const sample=async(...args)=>{
  const p=await call('poseDoor',...args)
  await call('settled')
  return p
 }
 const strike=async(dp,receipt,cp,part=near,options)=>{
  const hit=await call('contact',dp,receipt,options)
  assert.equal(hit?.cp,cp);assert.equal(hit.id,part)
  await call('settled')
  return hit
 }
 const restore=async p=>{
  const snapshot=JSON.parse(JSON.stringify(p.changes))
  await call('dispose')
  assert.equal((await call('stats')).shapes,0)
  const read=await call('restore',snapshot)
  assert.deepEqual(read.changes,snapshot)
  assert(!read.sounds.length&&!read.released.length)
  return read
 }
 if(id===4){
  log.variants=[]
  for(const leaf of ['panelled','flush'])for(const type of ['large','compact'])for(const hand of ['left','right'])for(const swing of ['in','out']){
   const first=!log.variants.length
   if(!first)await call('mount',{openings:[{...opening,leaf,type,hand,swing}]})
   await call('clearLog')
   const w=type==='large'?812.8:762,u=hand==='left'?1:-1,v=swing==='in'?1:-1,base=v===1?0:-114.4
   const point=(x,y,z,a)=>[812.8+u*(x*Math.cos(a)-z*Math.sin(a)-w/2),y,base+v*(x*Math.sin(a)+z*Math.cos(a))]
   const closed=await sample(0,'unlatch',{marker:'release'})
   assert(closed.centre.length&&closed.ray&&!closed.opening.latched)
   if(first){await frame(4);await frame(4,'door');await frame(4,'lever')}
   const half=await sample(45,'open',{marker:'open',velocity:1.25})
   for(const [name,d] of [['grip',46],['reverse',-80.925]]){
    const expected=point(w-115,965,d,Math.PI/4)
    socket(half,name).forEach((x,i)=>close(x,expected[i]))
   }
   assert.equal(half.sounds.at(-1).velocity,1.25)
   if(first){await frame(5);await frame(5,'W');await frame(5,'door');await frame(5,'swing');await frame(5,'back')}
   const open=await sample(90,'finish')
   assert.equal(open.opening.angle,90)
   assert(!open.centre.length&&!open.ray)
   if(first){await frame(6);await frame(6,'W');await frame(6,'door')}
   const shut=await sample(0,'shut',{marker:'latch',latch:true})
   assert(shut.opening.latched&&shut.sounds.filter(s=>s.marker==='latch').length===1)
   if(first)await frame(7)
   const cube={centre:point(w/2,1000,-34.925/2,Math.PI/4),size:[100,100,100]}
   const block=await sample(90,'obstacle',{obstacles:[cube],marker:'open'})
   assert(block.result.obstructed&&block.opening.angle>0&&block.opening.angle<45&&!block.penetrating)
   assert.equal(block.sounds.at(-1).marker,'obstruction')
   const interrupted=await sample(90,'interrupt',{contact:'cancelled'})
   assert.deepEqual(interrupted.pose,block.pose)
   if(first)await frame(8,'door')
   const resumed=await sample(90,'resume')
   assert.equal(resumed.opening.angle,90)
   await sample(0,'relatch',{latch:true})
   await call('clearLog')
   for(const contact of ['refused','missed','cancelled']){
    const still=await sample(90,contact,{contact,marker:'open'})
    assert(still.opening.latched&&!still.opening.angle&&!still.sounds.length&&!still.events.length)
   }
   log.variants.push({leaf,type,hand,swing,stop:block.opening.angle,grip:socket(half,'grip'),closed:closed.centre,open:open.centre})
   console.log('Hinge',leaf,type,hand,swing,block.opening.angle)
   if(leaf==='flush'&&type==='compact'&&hand==='right'&&swing==='out')await frame(9,'door')
  }
  // The same ray from the far room strikes the moving hardboard skin; the
  // 24 CP door is still solid. Revisit this damaged leaf at another angle.
  const extra=await strike(76,'skin',24,'door/0.8128/leaf',{x:812.8,y:1016,reverse:true})
  log.skin=extra
  await frame(10,'core')
  await sample(32,'rotate')
  const moved=await frame(11,'back')
  await restore(moved)
  await frame(12,'back')
  await sample(0,'shut-again',{latch:true})
  const final=await strike(24,'break-leaf',0,'door/0.8128/leaf',{x:812.8,y:1016,reverse:true})
  const clear=await frame(13,'door')
  assert(final.accepted&&!clear.ray&&!clear.centre.length&&!clear.sockets.some(s=>s.id.endsWith('/grip')))

 }
 if(id===5){
  await call('mount',{openings:[{...opening,type:'fold',leaf:'bifold'}]})
  const poses=[]
  for(const [i,angle] of [0,45,80].entries()){
   const p=await sample(angle,'pose-'+i)
   const [x,,z]=socket(p,'joint'),guide=socket(p,'guide')
   const expected=[[406.4,0,772.8],[299.084,259.084,558.168],[103.625,360.834,167.249]][i]
   close(x-406.4,expected[0],.01);close(z+34.925,expected[1],.01)
   close(guide[0]-406.4,expected[2],.01);close(guide[2],-34.925)
   poses.push(p.pose)
   await frame(4+i,'door');await frame(4+i,'W')
  }
  const clamped=await sample(81,'over')
  assert.equal(clamped.opening.angle,80)
  const invalid=await sample(NaN,'nan')
  assert(!invalid.result);assert.deepEqual(invalid.pose,clamped.pose)
  await frame(7)
  const middle=await sample(45,'save',{marker:'close'})
  await frame(8,'door')
  const restored=await restore(middle)
  assert.deepEqual(restored.pose,poses[1])
  await frame(9,'door')
  assert(await call('change',{id:middle.id+'/middle',receipt:'centre',cause:'strike',cp:0,revision:restored.revision+1,point:socket(restored,'joint')}))
  const broken=await frame(10,'door')
  assert(broken.parts.includes(middle.id+'/leaf')&&!broken.parts.includes(middle.id+'/guide'))
  assert.equal(broken.released.filter(r=>r.id.endsWith('/guide')).length,1)
 }
 if(id===6){
  await strike(13,'dent',74);await frame(4,'damage')
  await strike(25,'crease',24);await frame(5,'damage')
  await strike(12,'punch',0)
  assert.equal(await call('contact',12,'punch'),null)
  const hole=await frame(6,'damage')
  assert.deepEqual(hole.wall,[far]);assert(!hole.through.length)
  assert.equal(hole.released.length,1);close(hole.released[0].mass,1.48644864)
  assert(!hole.changes.conditions[far])
  assert.equal(await call('contact',50,'cancel',{cancel:true}),null)
  await strike(50,'back',0,far)
  const through=await frame(7,'damage')
  assert(!through.wall.length&&through.west.length&&through.wide.length&&through.through.length)
  await frame(7,'back');await frame(7,'C')
  const restored=await restore(through)
  assert.deepEqual(restored.wall,[])
  await frame(8,'damage')
  assert(!await call('repair',near,'blocked',[{centre:[-812.8,1016,0],size:[100,100,100]}]))
  const blocked=await frame(9,'damage')
  assert.deepEqual(blocked.changes,restored.changes)
  assert(await call('repair',near,'patched'))
  const fixed=await frame(10,'damage')
  assert.deepEqual(fixed.wall,[near]);assert(!fixed.through.length)
  assert(fixed.changes.conditions[near].clean&&fixed.changes.conditions[near].cp===100&&fixed.changes.conditions[far].cp===0)
  assert.equal(await call('contact',12,'punch'),null)
  await call('dispose')
  await returnTrip()
  const revisited=await call('restore',JSON.parse(JSON.stringify(fixed.changes)))
  assert.deepEqual(revisited.wall,[near]);assert.deepEqual(revisited.changes,fixed.changes)
  assert(!revisited.sounds.length&&!revisited.released.length)
  await frame(11,'R')
  // Repeat the first blow on the replacement after leaving and returning in rain.
  await strike(13,'rain-dent',74)
  const again=await frame(12,'damage')
  assert.deepEqual(again.wall,[near])
  assert.equal(again.changes.conditions[far].cp,0)
  assert.equal(again.sounds.length,1)
  assert.equal(again.sounds[0].marker,'impact')
  assert.equal(again.released.length,0)
 }
 if(id===7){
  await call('mount',{substrate:'plaster'})
  for(const [i,[dose,cp,count]] of [[4,99,1],[100,74,3],[200,24,5]].entries()){
   await strike(dose,'crack'+i,cp)
   const p=await frame(4+i,'damage')
   assert.equal(p.mark.count,count);assert.equal(p.wall[0],near)
  }
  await strike(96,'coat',0)
  const exposed=await frame(7,'damage')
  assert.equal(exposed.wall[0],'1/2/2/lath')
  await strike(100,'lath',0,'1/2/2/lath')
  const stripped=await frame(8,'damage')
  assert.equal(stripped.wall[0],'-1/2/2/lath')
  log.boundaries=[]
  const vectors=[
   ['drywall',[[0,100],[1,98],[12,76],[13,74],[37,26],[38,24],[49,2],[50,0],[200,0]]],
   ['plaster',[[0,100],[3,100],[4,99],[103,75],[104,74],[200,50],[103,25,200],[104,24,200],[199,1,200],[200,0,200]]]
  ]
  for(const [substrate,cases] of vectors){
   await call('dispose');await call('mount',{substrate})
   for(const [i,[dose,cp,prior]] of cases.entries()){
    const x=-1625.6+(i%5)*406.4,y=609.6+Math.floor(i/5)*406.4
    const part='1/'+(i%5)+'/'+(1+Math.floor(i/5))+'/face'
    if(prior)await strike(prior,'first'+i,50,part,{x,y})
    const p=await strike(dose,substrate+i,cp,part,{x,y})
    log.boundaries.push({substrate,dose,prior:prior??0,cp:p.cp})
   }
   await frame(substrate==='plaster'?10:9,'C')
  }
  log.intervening=[]
  const saved=(await call('probe')).changes
  for(const insert of ['pane','door','slab']){
   const hit=await call('contact',50,insert,{insert})
   assert.equal(hit.id,insert);assert.equal(hit.contacts,1)
   if(insert==='slab')assert(hit.from[1]>hit.to[1])
   log.intervening.push(hit)
  }
  assert.equal(await call('contact',50,'miss',{x:-2500}),null)
  assert.deepEqual((await call('probe')).changes,saved)
  await frame(11,'W')
 }
}
