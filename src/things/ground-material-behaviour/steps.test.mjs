import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,dry} from './feel.ts'
import {kinds} from './kinds.ts'
import {share} from '../../../tools/things/ground-material-behaviour/spectrum.mjs'
import {createSteps,layer,plan,strike} from './steps.ts'

const on=(kind,more={})=>({kind,source:'forced',part:null,ready:true,revision:0,...combine(kind,{...dry,...more})})
const near=(a,b,note,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,note+': '+a+' is not '+b)
const rms=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
const played=(feel,seed)=>layer(plan(feel,seed).sounds,seed,48000)

test('the shoe is filtered as the table says and the three plain floors stay as they were',()=>{
 const rows={asphalt:[3843,1],concrete:[4300,1],pavers:[4000,1],gravel:[3200,.6],stoneDust:[2600,.6],dirt:[1500,.8],mud:[1500,.8],
  grass:[5570,1],litter:[4000,.8],sand:[1100,.5],wood:[2400,.7],steel:[5000,.8],turf:[3000,.8],tile:[5678,1],carpet:[1212,.62],
  bed:[3000,.5],snow:[1400,.35],ice:[5200,.7]}
 assert.deepEqual(Object.keys(rows).sort(),[...kinds].sort())
 for(const [k,[low,gain]] of Object.entries(rows)){const p=plan(on(k),1);near(p.low,low,k);near(p.gain,gain,k)}
 const soaked=plan(on('mud',{wetness:1}),1);near(soaked.low,900,'mud');near(soaked.gain,.5,'mud')
 for(const k of ['asphalt','concrete','tile','carpet']){
  assert.deepEqual(plan(on(k),1).sounds,[]);assert.equal(played(on(k),1),undefined)
 }
 assert.deepEqual(plan(on('carpet',{wetness:1}),1).sounds,[])
 for(const k of kinds)for(const [more,low,gain] of [[{snowDepthM:.05},1400,.35],[{ice:1},5200,.7]]){
  if(k==='ice')continue
  const p=plan(on(k,more),1);near(p.low,low,k);near(p.gain,gain,k)
 }
})
test('grain counts, spreads, centres and gains follow the table, with half as many again on landing',()=>{
 const rows={pavers:[1,2200,.02,.2],gravel:[14,2600,.13,.9],stoneDust:[9,3400,.11,.45],dirt:[4,900,.07,.25],mud:[4,900,.07,.25],
  grass:[6,4200,.12,.2],litter:[10,3600,.15,.5],sand:[10,5200,.14,.35],turf:[4,3000,.09,.15],bed:[8,1800,.12,.5],snow:[18,1500,.19,.75],ice:[3,3800,.06,.3]}
 for(const [k,[n,hz,spread,gain]] of Object.entries(rows))for(let seed=0;seed<40;seed++){
  const {sounds}=plan(on(k),seed)
  assert.equal(sounds.length,n,k)
  assert.equal(plan(on(k),seed,true).sounds.length,Math.ceil(1.5*n),k)
  for(const [i,s] of sounds.entries()){
   assert.ok(s.at>=i/n*spread&&s.at<(i+1)/n*spread,k+' '+s.at)
   assert.ok(Math.abs(s.hz/hz-1)<=.2&&Math.abs(s.gain/gain-1)<=.15+1e-12,k)
  }
 }
 for(const [k,tones,gain] of [['wood',[118,236],.9],['steel',[410,905,1580],.35]]){
  const {sounds}=plan(on(k),3),shift=sounds[0].hz/tones[0]
  assert.ok(Math.abs(shift-1)<=.2&&Math.abs(sounds[0].gain/gain-1)<=.15)
  sounds.forEach((s,i)=>{assert.equal(s.at,0);near(s.hz,tones[i]*shift,k);near(s.gain,sounds[0].gain*[1,.3,.15][i],k)})
 }
 assert.deepEqual(plan(on('asphalt',{wetness:1}),1).sounds.length,5)
 assert.deepEqual(plan(on('asphalt',{wetness:1,snowDepthM:.05}),1).sounds.length,8)
})
test('cold snow is brighter, from -2 to -10 degrees',()=>{
 const centre=c=>{let s=0;for(let i=0;i<300;i++)for(const g of plan(on('asphalt',{snowDepthM:.05,celsius:c}),i).sounds)s+=g.hz/18/300;return s}
 for(const [c,hz] of [[5,1500],[-2,1500],[-6,1850],[-10,2200],[-25,2200]])near(centre(c),hz,c+' degrees',25)
})
test('weather fades layers without moving a grain, and never jumps',()=>{
 for(const k of kinds)for(const field of ['wetness','snowDepthM','ice']){
  let prior
  for(let i=0;i<=50;i++){
   const {sounds,low,gain}=plan(on(k,{[field]:i/50*(field==='snowDepthM'?.05:1)}),7)
   const now=new Map(sounds.map(s=>[s.at+'/'+s.decay+'/'+s.hz,s.gain]))
   if(prior){
    for(const key of new Set([...now.keys(),...prior.now.keys()]))
     assert.ok(Math.abs((now.get(key)??0)-(prior.now.get(key)??0))<.09,k+' '+field+' '+i+' '+key)
    assert.ok(Math.abs(low-prior.low)<200&&Math.abs(gain-prior.gain)<.03)
   }
   prior={now,low,gain}
  }
 }
})
test('each layer keeps its energy where its character is',()=>{
 const mean=(k,more,from,to)=>{let s=0;for(let i=0;i<12;i++)s+=share(played(on(k,more),i),48000,from,to)/12;return s}
 assert.ok(mean('wood',{},0,400)>.9)
 assert.ok(mean('gravel',{},1300,5200)>.65)
 assert.ok(mean('asphalt',{snowDepthM:.05,celsius:-2},750,3000)>.75)
 // The splash that wet ground adds sits above the squelch of the mud itself.
 assert.ok(mean('mud',{wetness:1},200,1300)>2*mean('asphalt',{wetness:1},200,1300))
})
test('grains are as loud as tones of the same gain, whatever their filter or the sample rate',()=>{
 for(const rate of [44100,48000])for(const [hz,q] of [[600,2],[1500,2.5],[5200,1.2]]){
  // No decay to speak of, so the level can be read off directly.
  const flat=layer([{at:0,hz,q,decay:4,gain:1}],5,rate)
  const head=rms(flat.subarray(0,rate/10))/Math.sqrt((1-10**(-6*.1/4))/(6*.1/4*Math.LN10))
  near(20*Math.log10(head/Math.SQRT1_2),0,hz+' Hz at '+rate,1.5)
 }
 const knock=layer([{at:0,hz:118,decay:.14,gain:.9}],1,48000)
 assert.equal(knock[0],0);assert.ok(Math.max(...knock)<.9)
 assert.ok(rms(knock.subarray(-300))<.9*.0015,'60 dB down at the end')
 for(const k of kinds)for(let i=0;i<20;i++){
  const x=played(on(k,{wetness:1}),i)
  if(x)assert.ok(x.every(Number.isFinite)&&x.length<24000,k)
 }
})
test('steps differ from their neighbours and a restart replays them',()=>{
 const feel=on('gravel'),reports=[]
 let held=false
 const steps=createSteps({at:()=>feel,held:()=>held,report:(m,e)=>reports.push([m,String(e)])})
 const fall={x:1,y:2,z:3,right:true,run:.8,landing:false,weight:0,time:4}
 const seen=[]
 const off=steps.onStep('a',s=>seen.push(s))
 steps.onStep('bad',()=>{throw Error('no')})
 const run=()=>Array.from({length:30},()=>steps.strike(fall))
 const first=run()
 assert.equal(new Set(seen.map(s=>s.seed)).size,30)
 const times=seen.map(s=>plan(s.feel,s.seed).sounds.map(g=>g.at))
 for(let i=1;i<30;i++)times[i].forEach((t,k)=>assert.notEqual(t,times[i-1][k]))
 assert.deepEqual(reports,[['Removed step listener bad','Error: no']])
 const {feel:_,...event}=seen[0]
 assert.deepEqual(event,{actor:'player',foot:'right',point:{x:1,y:2,z:3},gait:'run',run:.8,landing:false,weight:0,time:4,seed:first[0].seed})
 assert.ok(Object.isFrozen(seen[0])&&Object.isFrozen(seen[0].point))
 steps.restart();const again=run()
 assert.deepEqual(again.map(s=>s.seed),first.map(s=>s.seed))
 assert.deepEqual(again[4].layer(48000),first[4].layer(48000))
 steps.restart(9);assert.notEqual(run()[0].seed,first[0].seed)
 // Another item's layer silences ours but its listeners still hear.
 held=true;const n=seen.length
 assert.equal(steps.strike(fall),undefined);assert.equal(seen.length,n+1)
 held=false;off();assert.ok(steps.strike(fall));assert.equal(seen.length,n+1)
 assert.throws(()=>steps.onStep('',()=>{}));assert.throws(()=>steps.onStep('x'))
 assert.equal(strike({feel,seed:3,landing:true}).seed,3)
})
test('the sound reports every step with the sound off, and hands the strike to the stage when it is on',async()=>{
 const {Sound}=await import('../../sound.ts')
 const heard=[],played=[],strikes={}
 const sound=Object.assign(Object.create(Sound.prototype),{grounded:true,lastStep:0,nextMix:9,ground:s=>{heard.push(s);return strikes}})
 const p={x:10,y:2,z:20,heading:0,phase:Math.PI,speed:1,running:0,grounded:true,elapsed:1,land:0},ground={surface:()=>1}
 sound.tick(p,ground,undefined,0,false)
 assert.deepEqual(heard,[{x:10.15,y:2,z:20,room:undefined,right:true,run:0,landing:false,weight:0,time:1}])
 sound.tick(p,ground,undefined,0,false);assert.equal(heard.length,1)
 p.phase=2*Math.PI;sound.tick(p,ground,undefined,0,true);assert.equal(heard.length,1,'an arrival is no step')
 sound.engine={active:true,foot:(...a)=>played.push(a),tone(){}}
 p.grounded=false;sound.tick(p,ground,undefined,0,false)
 p.grounded=true;p.land=.6;sound.landing(p,.4,ground);sound.tick(p,ground,undefined,0,false)
 assert.deepEqual(heard.slice(1).map(s=>[s.landing,s.weight,s.right]),[[true,.4,false]])
 assert.equal(played.length,1);assert.deepEqual([played[0][1],played[0][3]],['grass',.4]);assert.equal(played[0][6],strikes)
 sound.ground=undefined;p.phase=3*Math.PI;sound.tick(p,ground,undefined,0,false)
 assert.equal(played.length,2);assert.equal(played[1][6],undefined)
})
