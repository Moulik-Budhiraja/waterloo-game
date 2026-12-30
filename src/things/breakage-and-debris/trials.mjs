import assert from 'node:assert/strict'
const cut={tick:0,dose:100}
const glass={profile:'glass',cube:true}
export const trials=[
 {name:'bands',commands:[1,24,1,49,1,23,1,100].map((dose,i)=>({tick:i*12,dose})),ticks:[0,12,24,36,48,60,71,72,84,132]},
 {name:'retry',commands:[cut,{tick:12,replay:true}],ticks:[0,12]},
 ...['missing','duplicate'].map(fault=>({name:fault,fault,commands:[],ticks:[0]})),
 {name:'fall',commands:[cut,{tick:240,remove:true}],ticks:[0,24,53,54,113,120,240,252]},
 {name:'rest',commands:[cut],ticks:[0,120,720]},
 ...['spin','speed'].map(threshold=>({name:threshold,commands:[cut,{tick:112,threshold}],ticks:[0,112,113]})),
 ...Object.entries({glass,laminated:{...glass,profile:'laminated'},miss:{...glass,miss:true},turn:{...glass,offset:.2}})
 .map(([name,options])=>({name,options,commands:[],ticks:name==='miss'?[0,12]:[0,5,6,30]}))
]
const near=(a,b,t=.005)=>assert.ok(Math.abs(a-b)<=t,a+' != '+b)
export function verify(name,{states:s,events,error}){
 const all=k=>events.filter(e=>e.kind===k)
 const piece=t=>s[t].pieces[0]
 assert.equal(all('fault').length,0)
 assert.equal(all('released').length,['missing','duplicate','laminated','miss'].includes(name)?0:1)
 if(name==='bands'){
  for(const [i,cp] of [99,75,74,25,24,1,0,0].entries()){
   assert.equal(s[i*12].cp,cp)
   assert.equal(s[i*12].stage,['marked','damaged','failing','broken'][i>>1])
   near(s[i*12].finish,.8-.2*(i>>1))
  }
  near(s[71].ray[0][1],-3.75);assert.equal(s[72].ray[0][0],piece(72).id)
  assert.equal(s[132].ray.length,0);near(all('released')[0].time,.6)
 }else if(name==='retry'){
  assert.equal(all('stageChanged').length,1)
  assert.deepEqual(all('stageChanged')[0].change.crossed,['marked','damaged','failing','broken'])
  assert.equal(s[12].pieces.length,1)
 }else if(['missing','duplicate'].includes(name)){
  assert.ok(error);near(s[0].ray[0][1],-3.75)
 }else if(name==='fall'||name==='rest'){
  assert.equal(all('impact').length,1);near(all('impact')[0].time,.446986,1/120)
  near(all('impact')[0].event.closing,4.38493,.01)
  assert.equal(piece(120).mode,'sleeping');near(piece(120).position[1],.5)
  assert.equal(s[120].plate.position[1],.35)
  if(name==='rest')assert.deepEqual(piece(120),piece(720))
  else{
   near(piece(24).position[1],1.2838);near(piece(24).velocity[1],-1.962)
   assert.equal(all('woke').length,1);near(all('woke')[0].time,2)
   near(piece(252).position[1],.45095)
  }
 }else if(name==='spin'||name==='speed'){
  near(Math.hypot(...piece(112)[name==='spin'?'spin':'velocity']),name==='spin'?.05:.03,1e-6)
  assert.equal(piece(113).mode,'awake')
 }else if(name==='miss'){
  assert.equal(all('receipt').length,0);near(s[12].cube.velocity[2],-23)
 }else{
  assert.equal(all('receipt').length,1);assert.equal(all('receipt')[0].dose,23)
  assert.equal(s[6].cp,name==='laminated'?43:0)
  near(all('strike')[0].event.impulse,1380,.01);near(all('strike')[0].event.time,.05)
  if(name==='laminated')assert.ok(s[30].ray.some(([id])=>id==='anchor'))
  else{
   near(all('released')[0].absorbed[2],-1376,.01);near(piece(30).position[2],-4.4)
   if(name==='turn')near(2*Math.asin(piece(30).orientation[1]),.568,.01)
   else near(s[6].cube.velocity[2],0)
  }
 }
}
