// Detached train sweeps at the actual signal stations. Do not put a body
// through the observer or infer a tram speed from the GRT interstop time.
export const cases3={
 south:[1,8,12,14,15,25,27],north:[1,8,12,14,15,25,27],
 ordinary:[8,14,38],walk:[1,9,10,22,26,28,29],dwelling:[1,14,38],
 blocked:[1,8,12,13,14,22,26,28],cancel:[1,8,12,14,14.5,17,19],
 meet:[1,8,12,14,15,25,27,57,61,63],handoff:[1,8,12,14,15,20,24,25,27]
}
export function prepare3({kind,when}){
 const j=walk.junctionQA.caroline,c=j.service
 j.pin(when);j.setPlan(0,{mode:'fixed'})
 const crossing=c.plan.walks[0],walkCase=kind==='walk',meet=kind==='meet'
 if(walkCase){
  c.phase.walkTimes[crossing]=Math.ceil(22.124613/1.25-6)*1000
  j.request(crossing,'detached')
 }
 if(meet)j.injectDetector(c.plan.roads[2],'waiting',{length:4.736,nose:2})
 const sides=meet?[-1,1]:kind==='north'?[-1]:[1]
 // 56.12 m of conflict and 33.6 m of LRV. The fixture moves along
 // the local track tangent, clearing by 1 mm at the 25 s report.
 const span=56.12+33.6
 const tracks=sides.map(dir=>{
  const lrv=walk.transit.trains.find(l=>l.dir===dir)
  const d=lrv.signals[11],{x,z,a}=lrv.path.sample(d)
  if(!Number.isFinite(a)||Math.abs(d-(dir===1?2797.892232:2791.766324))>.000001)throw Error('Bad station')
  return {dir,d,x,z,a}
 })
 let next=1000
 function issue(ms,dir){
  const other=meet&&dir===-1
  if(kind==='ordinary'||ms>=26000&&!other&&!walkCase&&kind!=='blocked'||kind==='cancel'&&ms>17000)return
  let entry=walkCase&&ms>=9000||kind==='blocked'&&ms>=13000?29000:15000
  if(other&&ms>14000)entry=ms+1000
  const cancel=kind==='cancel'&&ms>=14500,hold=kind==='handoff'
  const nose=kind==='dwelling'||cancel||other?5:(entry-ms)*(span+.001)/10000
  const track=tracks.find(q=>q.dir===dir)
  const progress=-dir*(nose+span/2)
  track.body={at:ms,nose,rear:nose+span,x:track.x+progress*Math.cos(track.a),z:track.z-progress*Math.sin(track.a)}
  const t={owner:hold&&ms>20000&&ms<=24000?'remote':'live',kind:'ION',day:20804,
   support:'track:'+dir,run:dir===1?'115':'206',visit:1,crossing:11,direction:dir,
   generation:c.generation,revision:c.plan.revision,sequence:ms,at:when+ms,
   nose,rear:nose+span,braking:2,
   released:kind!=='dwelling',clear:kind!=='blocked'||ms!==13000,alarm:true,eta:when+entry}
  if(cancel)t.action=ms===17000?'stopped':'cancel'
  if(j.train(t)===(kind==='dwelling'))throw Error('Unexpected request '+kind+'/'+ms)
  if(hold&&(ms===20000||ms===24000)&&!j.handoff(t,ms===20000?'remote':'live'))throw Error('Lost lock')
 }
 window.sample=ms=>{
  while(next<=ms){
   j.advanceTo(next)
   for(const dir of sides)issue(next,dir)
   next+=kind==='cancel'&&(next===14000||next===14500)?500:1000
  }
  j.advanceTo(ms)
  return {...frame(),state:j.inspect(),tracks,ms}
 }
}
export function verify3(assert,kind,{ms,state,tracks}){
 for(const {body:b,x,z,a} of tracks)if(b){
  assert(Math.abs((b.x-x)*Math.sin(a)+(b.z-z)*Math.cos(a))<1e-9)
  assert(Math.abs(b.rear-b.nose-89.72)<1e-9)
  if(kind==='south'||kind==='north'){
   if(ms===15000)assert.equal(b.nose,0)
   if(ms===25000)assert(b.rear<0&&b.rear>-.002)
  }
 }
 const {A,B,rail}=state.view
 const ordinary=kind==='ordinary'||kind==='dwelling',walk=kind==='walk'
 const end=ordinary?38000:walk?22000:8000
 assert.equal(A,ms<end?'green':ms<end+4000?'amber':'red')
 const begin=kind==='cancel'?19000:kind==='blocked'?14000:27000
 const stop=kind==='meet'?57000:kind==='blocked'?22000:Infinity
 const served=!ordinary&&!walk&&ms>=begin
 assert.equal(B,!served?'red':ms<stop?'green':ms<stop+4000?'amber':'red')
 const proceed=!ordinary&&(walk||kind==='blocked'?ms>=28000&&ms<29000:
  ms>=14000&&ms<(kind==='cancel'?14500:15000)||kind==='meet'&&ms>=63000)
 assert.equal(rail.proceed,proceed)
 if(kind==='meet'&&ms===14000)assert.match(rail.key,/115/)
 if(kind==='meet'&&ms===63000)assert.match(rail.key,/206/)
 if(['south','north','handoff','meet'].includes(kind)&&ms>=15000&&ms<25000){
  assert(rail.entered);assert.equal(rail.reservation,1)
 }
 if(walk&&ms>=10000&&ms<22000)assert.equal(state.walks[0].digits,Math.ceil((22000-ms)/1000))
}
