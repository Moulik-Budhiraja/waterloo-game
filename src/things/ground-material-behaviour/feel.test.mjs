import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,dry,table,throwNames} from './feel.ts'
import {kinds} from './kinds.ts'
import {createHolds,layers} from './replace.ts'

const on=(kind,more={},own)=>combine(kind,{...dry,...more},own)
const near=(a,b,note,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,note+': '+a+' is not '+b)
// The spec's table, typed again so a slip in either copy shows.
const spec=`asphalt 1.00 0.75 0.90 0.75 0 0|concrete 0.95 0.70 0.85 0.65 0 0|pavers 0.95 0.70 0.80 0.60 0 0|gravel 0.65 0.58 0.60 0.55 0.018 1
stoneDust 0.75 0.62 0.65 0.55 0.008 0.5|dirt 0.80 0.60 0.65 0.40 0.018 0.4|mud 0.80 0.35 0.65 0.30 0.018 0.6|grass 0.55 0.38 0.60 0.35 0.038 0.2
litter 0.55 0.38 0.55 0.40 0.038 0.4|sand 0.45 0.50 0.50 0.55 0.138 1|wood 0.80 0.45 0.70 0.35 0.003 0|steel 0.75 0.40 0.60 0.30 0 0
turf 0.80 0.60 0.85 0.65 0.008 0|tile 0.80 0.60 0.60 0.30 0 0|carpet 0.80 0.60 0.90 0.70 0.008 0|bed 0.65 0.58 0.50 0.40 0.018 1`
 .split(/[|\n]/).map(l=>l.trim().split(' ')).map(([k,...n])=>[k,...n.map(Number)])
const loud={asphalt:1,concrete:1,pavers:1,gravel:1.5,stoneDust:1.1,dirt:.8,mud:.8,grass:.7,litter:1.1,sand:.5,wood:1.3,steel:1.5,
 turf:.7,tile:1,carpet:.4,bed:1.2,snow:1.1,ice:.9}

test('every kind gives the table at dry and at soaking wet',()=>{
 assert.deepEqual([...spec.map(r=>r[0]),'ice','snow'].sort(),[...kinds].sort())
 for(const [kind,tyre,wetTyre,foot,wetFoot,drag,loose] of spec){
  const a=on(kind),b=on(kind,{wetness:1})
  near(a.tyre,tyre,kind);near(a.foot,foot,kind);near(a.drag,drag,kind);near(a.loose,loose,kind)
  near(b.tyre,wetTyre,kind);near(b.foot,wetFoot,kind)
  near(b.drag,drag+(kind==='dirt'?.025:kind==='mud'?.09:0),kind+' wet drag')
 }
 for(const k of kinds)near(on(k).loudness,loud[k],k)
 near(on('mud',{wetness:1}).loudness,1,'wet mud');near(on('dirt',{wetness:1}).loudness,.9,'soaked dirt')
 assert.ok(Object.isFrozen(table)&&Object.values(table).every(r=>[r,r.tyre,r.foot,r.throws].every(Object.isFrozen)))
})
test('snow, slush and ice reach the stated extremes',()=>{
 for(const [more,tyre,foot] of [[{},1,.9],[{wetness:1},.75,.75],[{snowDepthM:.015},.65,.625],[{snowDepthM:.05},.3,.35],
  [{snowDepthM:.05,wetness:1},.38,.25],[{ice:1},.12,.1],[{ice:1,wetness:1},.08,.05],[{wetness:.5,snowDepthM:.015,ice:.5},.34875,undefined]]){
  const f=on('asphalt',more)
  near(f.tyre,tyre,JSON.stringify(more));if(foot)near(f.foot,foot,JSON.stringify(more))
 }
 // Buried or glazed ground is the same whatever lies under it.
 for(const k of kinds)for(const [more,tyre,foot] of [[{ice:1},.12,.1],[{ice:1,wetness:1},.08,.05]]){
  near(on(k,more).tyre,tyre,k);near(on(k,more).foot,foot,k);near(on(k,more).loudness,.9,k)
 }
 for(const k of kinds)if(k!=='ice'){
  const f=on(k,{snowDepthM:.05})
  near(f.tyre,.3,k);near(f.foot,.35,k);near(f.drag,.028,k);near(f.loudness,1.1,k)
  near(on(k,{snowDepthM:.05,wetness:1}).loudness,1.2,k)
 }
 near(on('grass',{snowDepthM:.15}).drag,.108,'deep snow');near(on('grass',{snowDepthM:20}).drag,.108,'drift')
 near(on('snow').tyre,.3,'pile');near(on('snow',{wetness:1}).foot,.25,'wet pile');assert.equal(on('snow').cover,1)
 near(on('ice').tyre,.12,'rink');near(on('ice',{wetness:1}).foot,.05,'wet rink');assert.equal(on('ice',{snowDepthM:.05}).ice,1)
})
test('nothing jumps as any one condition moves, for every kind and backdrop',()=>{
 const steps={wetness:[0,1,.01],ice:[0,1,.01],snowDepthM:[0,.05,.0005]}
 const most={}
 for(const kind of kinds)for(const [field,[from,to,by]] of Object.entries(steps))
  for(const back of [{},{wetness:.5},{ice:.5},{snowDepthM:.015},{wetness:1,snowDepthM:.05,ice:1}]){
   let prior
   for(let i=0;i<=Math.round((to-from)/by);i++){
    const f=on(kind,{...back,[field]:from+i*by})
    assert.ok(f.tyre>=.05&&f.tyre<=1.2&&f.foot>=.05&&f.foot<=1.2&&f.response>=.15&&f.response<=1)
    for(const k of throwNames)assert.ok(f.throws[k]>=0&&f.throws[k]<=1,kind+' '+k)
    const flat={...f,...f.throws,cap:f.cap??0}
    if(prior)for(const [k,v] of Object.entries(flat))if(typeof v==='number'){
     const id=field+' '+k;most[id]=Math.max(most[id]??0,Math.abs(v-prior[k]))
    }
    prior=flat
   }
  }
 for(const [id,limit] of [['wetness tyre',.02],['wetness foot',.02],['wetness soft',.04],['wetness dust',.055],['snowDepthM tyre',.0117],
  ['wetness clods',.04],['wetness loudness',.02],['wetness drag',.004],['wetness cap',.061],['wetness response',.03]])
  assert.ok(most[id]<=limit+1e-9,id+' '+most[id])
 near(most['wetness tyre'],.0169,'mud is the steepest',.0002)
})
test('softness, response, pace and throwing follow the contact',()=>{
 for(const [k,w,soft] of [['dirt',.5,0],['dirt',.7,.25],['dirt',1,.5],['mud',.2,0],['mud',.4,.5],['mud',.6,1],['grass',1,0]])
  near(on(k,{wetness:w}).soft,soft,k+w)
 for(const [k,more,r] of [['asphalt',{wetness:1},1],['sand',{},1],['asphalt',{snowDepthM:.05},.7],['mud',{wetness:1},.6],
  ['asphalt',{snowDepthM:.05,wetness:1},.5],['asphalt',{ice:1},.2],['asphalt',{ice:1,wetness:1},.15]])near(on(k,more).response,r,k)
 assert.equal(on('asphalt').cap,null);near(on('sand').cap,4.8,'sand')
 near(on('dirt').cap,5.8,'dry dirt');near(on('dirt',{wetness:1}).cap,5,'soaked');near(on('mud',{wetness:1}).cap,4.2,'mud')
 const thrown=(k,more)=>Object.fromEntries(Object.entries(on(k,more).throws).filter(([,v])=>v>0))
 assert.deepEqual(thrown('wood'),{})
 assert.deepEqual(thrown('gravel'),{dust:1,grit:1})
 assert.deepEqual(thrown('gravel',{wetness:1}),{grit:1,drops:1,mist:1})
 assert.deepEqual(thrown('dirt',{wetness:1}),{clods:.5,drops:1,mist:1})
 assert.deepEqual(thrown('stoneDust'),{dust:1,grit:.5})
 assert.deepEqual(thrown('grass',{snowDepthM:.05}),{powder:1})
 assert.deepEqual(thrown('asphalt',{snowDepthM:.05,wetness:1}),{slush:1})
 assert.deepEqual(thrown('gravel',{ice:1}),{})
 near(on('gravel',{},{drag:.2}).drag,.2,'own drag');near(on('mud',{},{soft:1}).tyre,.35,'own softness')
 near(on('mud',{snowDepthM:.05},{drag:.2}).drag,.028,'snow lies on top')
})
test('one holder per layer, and a stale release frees nobody else',()=>{
 const h=createHolds(),a=h.replace('foot-layer','surface-footstep-foley')
 assert.equal(a.ok,true);assert.equal(h.holder('foot-layer'),'surface-footstep-foley')
 assert.deepEqual(h.replace('foot-layer','other'),{ok:false,reason:'held by surface-footstep-foley'})
 assert.equal(h.replace('foot-layer','surface-footstep-foley').ok,false,'not even the same owner twice')
 for(const l of layers.slice(1))assert.equal(h.replace(l,'other').ok,true)
 a.release();assert.equal(h.holder('foot-layer'),undefined)
 assert.equal(h.replace('foot-layer','other').ok,true)
 a.release();assert.equal(h.holder('foot-layer'),'other')
 assert.throws(()=>h.replace('horn','x'));assert.throws(()=>h.replace('foot-layer',' '))
 h.stop();assert.equal(h.holder('foot-layer'),undefined);assert.equal(h.replace('foot-layer','late').ok,false)
})
