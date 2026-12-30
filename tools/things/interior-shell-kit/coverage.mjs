import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'

const cameras=['C','W','F1','F2','F3','R']
async function weather(page,rain){
 await page.evaluate(async rain=>{
  walk.waterloo.set({sky:rain?'Rain':'Clear',minute:rain?1260:780})
  await walk.go(57.8,58.1,0,.15);walk.update(0,true);walk.render()
  await walk.materialQA.settled()
 },rain)
}
function comparisons({page,out,log,errors}){
 const proofs=log.proofs=[]
 return async function compare(state,view,glass,reverse=false){
  const name=state+'-'+(reverse?'return-':'')+(glass?'window-':'')+view
  const result=await page.evaluate(async([view,reverse])=>{
   const q=walk.shellQA
   q.pose(view)
   try{
    const gl=walk.renderer.getContext()
    const pixels=()=>{const a=new Uint8Array(1440*900*4);gl.readPixels(0,0,1440,900,gl.RGBA,gl.UNSIGNED_BYTE,a);return a}
    const results=[],frames={}
    let base,mask
    const {revision,generation}=q.probe()
    for(const attempt of (reverse?[0,'auto']:[0,1,2,'auto'])){
     const {extent,level,draws,triangles}=attempt==='auto'?q.auto():await q.level(attempt)
     const n=attempt==='auto'?level:attempt
     walk.render()
     const data=pixels()
     if(gl.getError()!==gl.NO_ERROR||!data.some((v,i)=>!(i%4)&&v!==data[0]))throw Error('invalid colour read')
     let max=0,changed=0
     if(!base)base=data
     else for(let i=0;i<data.length;i++){
      const d=Math.abs(data[i]-base[i])
      max=Math.max(max,d)
      if(d>2)changed++
     }
     if(!attempt||max)frames[attempt]=walk.renderer.domElement.toDataURL()
     const binary=q.mask()
     if(!mask)mask=binary.mask
     const match=mask===binary.mask,accepted=match&&max<=2&&binary.count>0&&level===n
     if(attempt!=='auto'&&level&&level===n){
      const entry={level,extent,match,count:binary.count,max,generation,revision}
      if(q.qualify({...entry,max:3})||q.qualify({...entry,match:false})||q.qualify({...entry,count:0})||
        q.qualify({...entry,revision:revision+1})||q.qualify(entry)!==accepted)throw Error('invalid level proof')
     }
     const next=n&&level===n?(await q.level(n,extent-1)).level:0
     results.push({attempt,level,draws,triangles,extent,max,changed,match,count:binary.count,accepted,next})
    }
    const after=q.probe()
    if(after.generation!==generation||after.revision!==revision)throw Error('state changed during comparison')
    return {results,frames}
   }finally{await q.level(0);q.pose('C')}
  },[view,reverse])
  const hashes={}
  for(const [id,data] of Object.entries(result.frames)){
   const bytes=Buffer.from(data.split(',')[1],'base64')
   hashes[id]=createHash('sha256').update(bytes).digest('hex')
   writeFileSync(join(out,name+'-'+id+'.png'),bytes)
  }
  if(reverse)assert.equal(result.results.at(-1).level,proofs.find(p=>p.name===state+'-'+view).results.at(-1).level)
  proofs.push({name,hashes,results:result.results})
  console.log(name,result.results.map(r=>[r.level,r.extent,r.max,r.count,r.match,r.triangles]))
  writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
  assert.equal(errors.length,0)
  assert(result.results[0].count>0&&result.results.at(-1).accepted&&result.results.every(r=>r.next===0))
 }
}
export async function parity(context){
 const {page,call,log}=context
 const compare=comparisons(context),proofs=log.proofs
 for(const state of ['intact','open','breach']){
  if(state!=='intact'){
   await call('reset');await call('mount')
   if(state==='open')await call('poseDoor',45,'reach')
   else for(const [i,dp] of [13,25,12,50].entries())await call('contact',dp,'strike-'+i)
  }
  await call('settled')
  for(const v of cameras){
   if(v==='R'){
    for(const back of ['F3','F2','F1','W','C'])await compare(state,back,false,true)
    await weather(page,true)
   }
   await compare(state,v,false)
  }
  await weather(page,false)
  await call('windowBay',true)
  for(const v of ['C','W'])await compare(state,v,true)
  await call('windowBay',false)
 }
 assert(proofs.some(p=>/-F[123]$/.test(p.name)&&p.results.at(-1).triangles<p.results[0].triangles))
}

async function shop(page,out){
 const {data,...arrival}=await page.evaluate(async()=>{
  walk.shellQA.dispose()
  walk.waterloo.set({sky:'Clear',minute:780})
  await walk.go(422.8,-233.1,.46,.14)
  const room=walk.rooms.active
  await room.ready;walk.update(0,true);await walk.materialQA.settled();walk.render()
  return {info:walk.info(),count:[...walk.rooms.live.values()].filter(r=>r.l.b.id===room.l.b.id).length,
   level:room.level,shop:room.l.b.shop,camera:walk.chase.camera.position.toArray(),fov:walk.chase.camera.fov,
   data:walk.renderer.domElement.toDataURL(),legacyGuard:walk.shellQA.legacyGuard(),stats:walk.shellQA.stats()}
 })
 console.log('Zaika',arrival)
 writeFileSync(join(out,'S.png'),Buffer.from(data.split(',')[1],'base64'))
 assert(arrival.legacyGuard&&arrival.count===1&&arrival.level===1&&!arrival.info.blocked&&Math.abs(arrival.info.y-10.163)<.001)
 assert(/Zaika/.test(arrival.shop+' '+arrival.info.inside)&&!arrival.stats.nodes&&!arrival.stats.groups)
 return arrival
}

export async function catalogue({page,call,frame,log,out}){
 const {reconcile,distributions,extra}=await import('./audit.mjs')
 const data=await call('inventory')
 assert.deepEqual(data,await call('inventory',37,true))
 log.inventory=reconcile(data)
 assert.equal(data.rooms.length,1)
 log.automatic=distributions();log.extra=extra()
 const {rooms,candidates,...meta}=data
 console.log('4-inventory',meta.blocks,candidates.length,rooms.length,'5-distributions',log.automatic)
 for(const [city,year,use,n,finish] of [['Waterloo',1944,'home',0,'hardwood'],['Kitchener',2010,'shop',99,'concrete']]){
  const chosen=await call('automatic',city,year,use,n)
  assert.equal(chosen.hit,finish)
  assert.equal(chosen.selection.floor,finish)
  assert.equal(chosen.selection.era,year===1944?0:3)
  const mounted=await call('inventory')
  assert.equal(mounted.rooms.length,1)
  assert.equal(JSON.parse(mounted.rooms[0].key)[0],city)
  log[city]={chosen,room:mounted.rooms[0]}
  await frame('6-'+city)
  await frame('6-'+city,'detail')
  await frame('6-'+city,'door')
 }
 log.recovery=await recovery(call)
 log.shop=await shop(page,out)
 const empty=await call('inventory')
 assert.equal(empty.rooms.length,0)
 assert.deepEqual(empty.candidates,candidates)
}

export async function performanceCase(context){
 const {page,call,out,log}=context
 const compare=comparisons(context),results=log.paired={}
 for(const view of [...cameras,'S']){
  if(view==='R')await weather(page,true)
  if(view==='S')log.shop=await shop(page,out)
  // Never reuse proofs from another device, registration or view. Qualify
  // the actual timed bay before warming the two sides of the pair.
  else await compare('timed',view,false)
  const {data,...pair}=await page.evaluate(view=>{
   const q=walk.shellQA,gl=walk.renderer.getContext(),pixel=new Uint8Array(4)
   const shell=walk.scene.children.find(o=>o.name.startsWith('shell/'))
   if(!!shell!==(view!=='S'))throw Error('unexpected mount')
   if(shell)q.pose(view)
   const level=shell?q.auto().level:null
   const rows=[[],[]],counters=[]
   try{
    for(let i=-5;i<20;i++)for(const j of i%2?[1,0]:[0,1]){
     if(shell)shell.visible=!!j
     const start=performance.now()
     walk.render();gl.readPixels(720,450,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
     const elapsed=performance.now()-start
     const {calls,triangles,textures}=walk.info()
     if(i>=0)rows[j].push(elapsed)
     counters[j]={calls,triangles,textures}
    }
    if(shell)shell.visible=true
    walk.render()
    const [off,on]=rows.map((values,j)=>{
     const sorted=[...values].sort((a,b)=>a-b)
     return {...counters[j],median:sorted[9],p95:sorted[18],values}
    })
    return {off,on,level,data:walk.renderer.domElement.toDataURL()}
   }finally{if(shell){shell.visible=true;q.pose('C');q.auto()}}
  },view)
  const delta=Object.fromEntries(['median','p95','calls','triangles','textures'].map(k=>[k,pair.on[k]-pair.off[k]]))
  // S compares the stock shop with itself. It has no kit timing charge.
  const timing=view==='S'?null:delta.median<=2&&delta.p95<=4
  results[view]={...pair,delta,timing}
  if(view!=='S')assert.equal(pair.level,log.proofs.at(-1).results.at(-1).level)
  console.log(view,delta)
  writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
  writeFileSync(join(out,'timed-'+view+'.png'),Buffer.from(data.split(',')[1],'base64'))
  assert.equal(delta.textures,0)
  if(view==='S')assert(delta.calls===0&&delta.triangles===0)
  else assert(delta.calls>0&&delta.triangles>0)
 }
 await weather(page,false);await call('reset');await call('mount');await call('settled')
 await call('pose','W')
 for(const state of ['intact','breach']){
  if(state==='breach'){
   await call('contact',50,'punch')
   await call('contact',50,'through')
  }
  const stats=await call('stats')
  assert(stats.groups===1&&stats.nodes===1)
  const stress=await call('stress')
  const total=k=>stress.submitted.reduce((s,p)=>s+p[k],0)
  const calls=total('calls'),triangles=total('triangles')
  const combined=calls+total('shadowCalls'),all=triangles+total('shadowTriangles')
  log[state]={stress,calls,triangles,combined,all}
  console.log(state,log[state],stress.submitted)
  writeFileSync(join(out,'results.json'),JSON.stringify(log,null,2))
  assert(stress.submitted.every((r,i)=>r.calls>=stress.counts[i]&&r.calls<=stress.counts[i]*[16,8,4][i]&&
   r.triangles>0&&r.triangles<=stress.counts[i]*[32000,8000,2000][i]))
  assert(calls<=384&&triangles<=448000&&combined<=768&&all<=896000)
  const {compressed,arrays,bytes,peak}=stress.materials
  assert.equal(stress.textures,stress.before)
  assert(arrays===2&&bytes===(compressed?6991040:27962000)&&peak<=2*bytes)
 }
 await call('dispose')
 const released=await call('stats')
 assert.equal(released.ownersAfter+1,log.breach.stress.materials.owners)
}

// Alternate the same sweep after a cancelled refresh and a reload.
// Read the preserved activation, contacts and revision, not the proposed state.
export async function recovery(call){
 const pose=await call('poseDoor',45,'open')
 assert.equal(pose.opening.angle,45)
 await call('fail','cancel')
 const before=(await call('probe')).changes
 await call('mount')
 await call('fail','late')
 assert.deepEqual((await call('probe')).changes,before)
 const refusal=await call('poseDoor',0,'denied',{contact:'refused'})
 assert.equal(refusal.opening.angle,45)
 const restored=await call('restore',before)
 assert.equal(restored.opening.angle,45)
 assert.equal(restored.sounds.length,0)
 const closed=await call('poseDoor',0,'return')
 assert.equal(closed.opening.angle,0)
 return {cancel:pose.opening.angle,refusal:refusal.opening.angle,reload:restored.opening.angle,closed:closed.opening.angle}
}
