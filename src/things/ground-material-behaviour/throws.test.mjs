import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,dry,throwNames} from './feel.ts'
import {kinds} from './kinds.ts'
import {capacity,createPool,gravity,place,reserved} from './pool.ts'
import {createFootThrows,groundColour,rows,toss} from './throws.ts'
import {createSteps} from './steps.ts'
import {createResolver} from './resolve.ts'
import {shapePixels} from './dust.ts'

const WET={wetness:1},SNOW={snowDepthM:.05,celsius:-8},SLUSH={wetness:1,snowDepthM:.05},ICE={ice:1}
const on=(kind,more={},rest={})=>({kind,source:'row',part:null,ready:true,revision:0,code:5,normal:null,...combine(kind,{...dry,...more}),...rest})
const flat={at:[0,2,0],east:0,south:0}
const step=(feel,seed=1,more={})=>({feel,seed,run:1,landing:false,point:{x:.15,y:2,z:0},heading:0,support:flat,...more})
const count=(list,from,puff=false)=>list.filter(l=>l.from===from&&l.puff===puff).length
const tally=(feel,seed,more)=>{const o={};for(const l of toss(step(feel,seed,more),throwNames))o[l.from+(l.puff?'*':'')]=(o[l.from+(l.puff?'*':'')]??0)+1;return o}

test('every kind throws what the table says, dry, wet, in snow, in slush and on ice',()=>{
 const want={
  gravel:[{'dust*':1,grit:4},{grit:4,drops:6}],bed:[{grit:4},{grit:4,drops:6}],sand:[{'dust*':1,sand:6},{sand:6,drops:6}],
  stoneDust:[{'dust*':1,grit:2},{grit:2,drops:6}],mud:[{'dust*':1},{clods:5,drops:6}],dirt:[{'dust*':1},undefined],
  grass:[{blades:1},{blades:1,drops:6}],turf:[{blades:1},{blades:1,drops:6}],litter:[{blades:1},{blades:1,drops:6}]
 }
 for(const k of kinds)for(let seed=1;seed<60;seed++){
  if(k==='snow'||k==='ice')continue
  const [d,w]=want[k]??[{},{drops:6}]
  assert.deepEqual(tally(on(k),seed),d,k+' dry')
  if(w)assert.deepEqual(tally(on(k,WET),seed),w,k+' wet')
  assert.deepEqual(tally(on(k,SNOW),seed),{powder:5,'powder*':1},k+' snow')
  assert.deepEqual(tally(on(k,SLUSH),seed),{slush:6},k+' slush')
  assert.deepEqual(tally(on(k,ICE),seed),{},k+' ice')
 }
})
test('a share of a speck is a seeded draw: two or three clods from soaked dirt',()=>{
 const n={2:0,3:0}
 for(let seed=0;seed<2000;seed++)n[count(toss(step(on('dirt',WET),seed),throwNames),'clods')]++
 assert.equal(n[2]+n[3],2000);assert.ok(n[2]>900&&n[3]>900,JSON.stringify(n))
 const a=toss(step(on('dirt',WET),9),throwNames)
 assert.deepEqual(toss(step(on('dirt',WET),9),throwNames),a);assert.notDeepEqual(toss(step(on('dirt',WET),10),throwNames),a)
})
test('weather fades one material without moving another',()=>{
 const grit=w=>toss(step(on('gravel',{wetness:w}),5),throwNames).filter(l=>l.from==='grit').map(l=>[l.at,l.velocity,l.size])
 for(const w of [.05,.2,.6,1])assert.deepEqual(grit(w),grit(0))
})
test('sizes, lives, speeds and angles stay in the ranges of the spec, behind the foot',()=>{
 for(const k of kinds)for(const pins of [{},WET,SNOW,SLUSH])for(const run of [0,1])for(let seed=0;seed<40;seed++){
  for(const l of toss(step(on(k,pins),seed,{run}),throwNames)){
   const [u,v,w]=l.velocity,speed=Math.hypot(u,v,w),row=rows[l.from]
   assert.equal(l.life,row.life)
   assert.ok(w>0,'forward is south negative at heading 0')
   if(l.puff){assert.deepEqual(l.size,[.15,.8]);continue}
   assert.ok(l.size[0]>=row.size[0]&&l.size[0]<=row.size[1]&&l.size[0]===l.size[1])
   assert.ok(speed>=(run?1.2:.6)-1e-9&&speed<=(run?3:1.6)+1e-9,'speed '+speed)
   const up=Math.asin(v/speed)*180/Math.PI
   assert.ok(up>=25-1e-6&&up<=55+1e-6)
   assert.ok(Math.atan2(Math.abs(u),w)<=.6+1e-9)
  }
 }
 // A heading of a quarter turn faces west, so material leaves to the east.
 assert.ok(toss(step(on('gravel'),1,{heading:Math.PI/2}),throwNames).every(l=>l.velocity[0]>0))
 const around=[];for(let s=0;s<50;s++)around.push(...toss(step(on('gravel'),s,{landing:true}),throwNames).map(l=>l.velocity[2]))
 assert.ok(around.some(v=>v>.5)&&around.some(v=>v<-.5),'a landing throws on every side')
})
test('nothing rises above 0.35 m or goes below its support, on level ground or a slope',()=>{
 for(const [east,south] of [[0,0],[.2,-.1],[-.3,.3]])for(const k of ['gravel','sand','mud','grass'])for(const pins of [{},WET,SNOW,SLUSH])for(let seed=0;seed<30;seed++){
  const pool=createPool(),support={at:[0,2,0],east,south}
  pool.launch(toss(step(on(k,pins),seed,{support}),throwNames),0)
  for(let t=0;t<1.3;t+=1/60){
   pool.advance(t)
   for(const f of pool.flying()){
    if(f.puff){assert.ok(f.y>f.floor);continue}
    assert.ok(f.y>=f.floor+f.size/2-1e-9,'above ground');if(!east&&!south)assert.ok(f.y-2<.35,'height '+f.y)
   }
  }
 }
})
test('a speck falls under gravity, lies where it lands and is gone at the end of its life',()=>{
 const pool=createPool(),l={from:'grit',lane:'feet',puff:false,at:[0,1,0],velocity:[1,2,0],support:{at:[0,1,0],east:0,south:0},size:[.02,.02],life:.7,colour:[1,1,1],opacity:1,shape:0,turn:0}
 pool.launch([l],10)
 const at=t=>{pool.advance(10+t);return pool.flying()[0]}
 assert.ok(Math.abs(at(.2).y-(1+.4-gravity/2*.04))<1e-9)
 const fall=2*2/gravity,down=at(fall+.05)
 assert.ok(Math.abs(down.y-1.01)<1e-9&&Math.abs(down.x-fall)<.01)
 assert.equal(at(.6).x,down.x);assert.ok(at(.69).opacity<.1)
 assert.equal(at(.7),undefined);assert.equal(pool.busy,false)
})
test('drops last 0.27 s, grit 0.7 s and a puff 1.2 s, growing and thinning, carried by the wind',()=>{
 const pool=createPool()
 pool.launch(toss(step(on('gravel',WET),3),throwNames),0)
 pool.advance(.26);assert.equal(pool.flying().filter(f=>f.from==='drops').length,6)
 pool.advance(.271);assert.deepEqual([...new Set(pool.flying().map(f=>f.from))],['grit'])
 pool.advance(.71);assert.equal(pool.flying().length,0)
 const still=createPool(),windy=createPool()
 still.launch(toss(step(on('gravel'),3),throwNames),0);windy.launch(toss(step(on('gravel'),3,{wind:[5,0]}),throwNames),0)
 const puff=(p,t)=>{p.advance(t);return p.flying().find(f=>f.puff)}
 assert.equal(puff(still,0).opacity,.25);assert.equal(puff(still,0).size,.15)
 const a=puff(still,1),b=puff(windy,1)
 assert.ok(Math.abs(b.x-a.x-3)<1e-9,'0.6 of 5 m/s for 1 s');assert.ok(a.size>.7&&a.opacity<.05)
 assert.ok(puff(still,1.19).size<=.8);assert.equal(puff(still,1.2),undefined)
})
test('the pool never exceeds its size, reuses its oldest and keeps a place for the feet',()=>{
 const one=(lane,puff,n)=>({from:puff?'dust':'grit',lane,puff,at:[n,0,0],velocity:[0,0,0],support:{at:[0,0,0],east:0,south:0},size:[.02,.02],life:5,colour:[1,1,1],opacity:1,shape:0,turn:0})
 const pool=createPool()
 for(let i=0;i<2000;i++)pool.launch([one('tyres',false,i),one('tyres',true,i)],i/1000)
 let all=pool.flying()
 assert.equal(all.filter(f=>!f.puff).length,capacity.specks-reserved.specks)
 assert.equal(all.filter(f=>f.puff).length,capacity.puffs-reserved.puffs)
 assert.equal(Math.min(...all.filter(f=>!f.puff).map(f=>f.x)),2000-(capacity.specks-reserved.specks),'the oldest went first')
 pool.launch(Array.from({length:4},(_,i)=>one('feet',false,i)),2)
 assert.equal(pool.flying().filter(f=>f.lane==='feet').length,4)
 for(let i=0;i<500;i++)pool.launch([one('feet',false,i),one('feet',true,i)],2+i/1000)
 all=pool.flying()
 assert.equal(all.length,640);assert.equal(all.filter(f=>!f.puff).length,512)
 pool.clear();assert.equal(pool.flying().length,0);assert.equal(pool.busy,false)
})
test('a free place is used before any that is still flying',()=>{
 const pool=createPool(),l=life=>({from:'grit',lane:'feet',puff:false,at:[life,0,0],velocity:[0,0,0],support:{at:[0,0,0],east:0,south:0},size:[.02,.02],life,colour:[1,1,1],opacity:1,shape:0,turn:0})
 pool.launch(Array.from({length:48},(_,i)=>l(i%2?.1:9)),0)
 pool.launch(Array.from({length:24},()=>l(8)),1)
 assert.equal(pool.flying().filter(f=>f.x===9).length,24)
})
test('running on any ground in any weather fits the places kept for the feet',()=>{
 for(const k of kinds)for(const pins of [{},WET,SNOW,SLUSH,{wetness:.5,snowDepthM:.015}]){
  const pool=createPool()
  // Faster than the quickest gait, which steps about every 0.27 s.
  for(let i=0;i<40;i++){
   const list=toss(step(on(k,pins),i),throwNames),before=pool.flying().length
   pool.launch(list,i*.25)
   const now=pool.flying()
   assert.equal(now.filter(f=>f.born===i*.25).length,list.length)
   assert.ok(now.filter(f=>!f.puff).length<=reserved.specks&&now.filter(f=>f.puff).length<=reserved.puffs)
   assert.ok(before<=now.length||i>0)
  }
 }
})
test('time that runs back empties the pool, and a held clock holds everything still',()=>{
 const pool=createPool()
 pool.launch(toss(step(on('gravel'),1),throwNames),50)
 pool.advance(50.1);const a=pool.flying();pool.advance(50.1);assert.deepEqual(pool.flying(),a)
 pool.advance(3);assert.equal(pool.flying().length,0)
})
test('snow leaves the old foot when it lifts, and everything else on contact',()=>{
 let held=false,now={x:0,y:2,z:0,heading:0,grounded:true}
 const sent=[],t=createFootThrows({launch:l=>sent.push(l),held:()=>held,stance:()=>now,air:()=>[1,0]})
 const steps=createSteps({at:({x,y,z})=>({...feel}),held:()=>false,report:(m,e)=>{throw e}})
 steps.onStep('check',t.step)
 let feel=on('asphalt',SNOW)
 const walk=(z,more={})=>{now={...now,z};sent.length=0;steps.strike({x:.15,y:2,z,right:false,landing:false,weight:0,run:1,time:0,...more})}
 walk(0);assert.equal(sent.length,0,'none on contact')
 walk(-1.5);assert.equal(sent.length,1);assert.equal(sent[0].length,6)
 assert.ok(sent[0].every(l=>Math.abs(l.at[2]+.25)<.06),'at the old foot')
 now={...now,grounded:false};sent.length=0;t.update();assert.equal(sent.length,1,'a jump lifts it');t.update();assert.equal(sent.length,1)
 now={...now,grounded:true};walk(-4,{landing:true});assert.equal(sent.length,0)
 walk(-400);assert.equal(sent.length,0,'a ride leaves no snow behind')
 t.forget();walk(-401.5);assert.equal(sent.length,0)
 feel=on('gravel');walk(-403);assert.deepEqual(sent.map(l=>l[0].from),['powder','dust']);assert.equal(sent[1].length,5)
 held=true;walk(-404.5);assert.equal(sent.length,0);held=false;walk(-406);assert.equal(sent.length,1)
 feel=on('wood');walk(-407);assert.equal(sent.length,0,'a dry deck gives nothing')
})
test('colour follows the painted ground, or the kind where a test or an item names it',()=>{
 const road=groundColour({kind:'asphalt',source:'code',code:5})
 assert.deepEqual(groundColour({kind:'gravel',source:'row',code:5}),road)
 assert.notDeepEqual(groundColour({kind:'gravel',source:'row',code:2}),road)
 assert.deepEqual(groundColour({kind:'dirt',source:'forced',code:5}),groundColour({kind:'dirt',source:'row',code:2}))
 for(const kind of kinds)assert.ok(groundColour({kind,source:'forced',code:null}).every(v=>v>0&&v<=1),kind)
 // Wet ground is darker, by 0.6 when soaked. Drops take the sky instead.
 const [dryGrit,wetGrit]=[{},WET].map(w=>toss(step(on('gravel',w),4),throwNames).find(l=>l.from==='grit'))
 dryGrit.colour.forEach((c,i)=>assert.ok(Math.abs(wetGrit.colour[i]/c-.6)<1e-9))
 for(const l of toss(step(on('asphalt',WET),4),throwNames))assert.ok(l.sky&&l.opacity===.35)
})
test('the reading of a step carries the paint and the slope it was made with',()=>{
 const normal={x:.1,y:.99,z:0},face={x:0,y:0,z:0,part:'line-0',code:5,level:'ground',revision:1,normal}
 const r=createResolver({index:{revision:1,contactAt:()=>face,groundAt:()=>face,deck:()=>null},surface:()=>5,data:()=>({areas:[],streets:[{p:[[0,0],[1,0]],w:2,surface:'gravel'}]})})
 const f=r.at({x:0,y:0,z:0});assert.equal(f.code,5);assert.deepEqual(f.normal,normal);assert.ok(Object.isFrozen(f.normal))
 assert.deepEqual([r.at({x:NaN,z:0}).code,r.at({x:NaN,z:0}).normal],[null,null])
})
test('the four shapes are soft, separate and leave their edges clear',()=>{
 const px=shapePixels(),a=(k,i,j)=>px[4*((j+(k>1?128:0))*256+i+(k%2?128:0))+3]
 assert.equal(px.length,256*256*4)
 for(let k=0;k<4;k++){
  assert.ok(a(k,64,64)>120,'centre '+k)
  let mid=0
  for(let i=0;i<128;i++){assert.equal(a(k,i,0),0);assert.equal(a(k,0,i),0);assert.equal(a(k,127,i),0);for(let j=0;j<128;j++){const v=a(k,i,j);if(v>5&&v<250)mid++}}
  assert.ok(mid>100,'soft '+k)
 }
})
