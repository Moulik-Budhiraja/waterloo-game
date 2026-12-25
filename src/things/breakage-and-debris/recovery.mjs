import assert from 'node:assert/strict'
const water=(tick,mm,flow='runoff',blocked=false)=>({tick,water:{source:'drain',flow,mm,connected:true,blocked}})
const trial=(name,steps,ticks=[],extra={})=>{
 const commands=[{tick:0,dose:100},...steps.map(s=>Array.isArray(s)?{tick:s[0],action:s[1]}:s)]
 return {name,options:{residue:true,...extra},commands,ticks:[...new Set([...commands.map(c=>c.tick),...ticks])].sort((a,b)=>a-b)}
}
export const trials=[
 trial('runoff',[1.999,2,19.999,20].map((n,i)=>water(120*(i+1),n)),[9,18,24,30,119,600]),
 trial('shelter',[water(480,20,'rain',true),[600,'glass'],[612,'glass']],[120]),
 trial('rain',[water(120,20,'rain'),water(240,0,'rain'),water(360,20,'rain')]),
 trial('ownership',[[120,'reserve'],[132,'sweep'],[144,'cancel'],[156,'reserve'],[168,'transfer'],[180,'repeat'],
  [240,'book'],[252,'working'],[264,'blocked'],[276,'finish'],{tick:360,dose:100},[372,'old']]),
 trial('flight',[[24,'reload']],[120]),
 trial('denied',[[120,'deny'],[126,'retry'],[132,'restart']],[134]),
 trial('exchange',[],[1,120],{failSwap:true}),
 trial('conflict',[[120,'retry'],[132,'conflict']]),
 trial('partial', [water(120,1.999),[132,'reload'],water(144,2)])
]
const near=(a,b)=>assert.ok(Math.abs(a-b)<.005,a+' vs '+b)
export function verify(name,{states:s,events}){
 const all=k=>events.filter(e=>e.kind===k)
 const n=t=>s[t].residue.length
 assert.equal(all('released').length,name==='ownership'?2:1)
 assert.equal(all('fault').length,name==='exchange'?1:0)
 if(name==='runoff'){
  assert.deepEqual(s[0].residue.map(p=>p.kind),['dust','glass'])
  for(const p of s[0].residue){near(p.position[1],.4);assert.equal(p.support.id,'plate')}
  for(const [t,w] of [[0,0],[9,.5],[18,1],[24,.5],[30,0]])near(s[t].clouds[0]?.weight??0,w)
  assert.deepEqual([119,120,240,360,480].map(n),[2,2,1,1,0])
  near(s[600].pieces[0].position[1],.5);assert.equal(s[600].cp,0)
 }else if(name==='shelter'){
  assert.deepEqual([480,600,612].map(n),[2,1,1]);assert.equal(s[612].residue[0].kind,'dust')
  assert.equal(all('cleared').length,1);assert.equal(s[612].cp,0)
 }else if(name==='rain'){
  for(const t of [120,240,360]){assert.equal(n(t),1);assert.equal(s[t].residue[0].progress,0);assert.equal(s[t].residue[0].kind,'glass')}
 }else if(name==='ownership'){
  assert.equal(all('work')[0].result.skipped[0],s[120].pieces[0].id)
  assert.equal(all('transferred').length,1);assert.deepEqual(...all('inventory'))
  assert.equal(s[180].mass,2);assert.equal(s[180].pieces.length,0);assert.equal(n(180),2)
  assert.equal(s[264].charges,0);assert.equal(s[264].cp,0);assert.equal(all('blocked')[0].result.reason,'occupied')
  assert.equal(s[276].cp,100);assert.equal(s[276].charges,1);near(s[276].ray[0][1],-3.75)
  assert.equal(s[360].generation,2);assert.equal(s[360].pieces.length,1)
  assert.deepEqual(s[360].residue.slice(2),s[372].residue);assert.equal(n(372),2)
 }else if(name==='flight'){
  near(s[24].pieces[0].position[1],1.2838);near(s[24].pieces[0].velocity[1],-1.962)
  assert.equal(s[24].clouds.length,0);assert.equal(s[120].pieces[0].mode,'sleeping')
  near(s[120].pieces[0].position[1],.5);assert.equal(n(120),2);assert.equal(all('impact').length,1)
 }else if(name==='denied'){
  assert.equal(s[120].storage,'pending');assert.equal(s[126].storage,'durable')
  assert.equal(s[134].stale,0);assert.equal(s[134].pieces.length,1);assert.equal(all('impact').length,1)
 }else if(name==='exchange'){
  assert.equal(s[0].ray.length,0);assert.equal(s[0].pieces.length,0);assert.equal(s[1].pieces.length,1)
 }else if(name==='conflict'){
  assert.equal(s[132].storage,'conflict');assert.ok(s[132].protected&&s[132].plate);assert.equal(s[132].pieces.length,1)
 }else{assert.equal(n(132),2);assert.equal(n(144),1)}
}
