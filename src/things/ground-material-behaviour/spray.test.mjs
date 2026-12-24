import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,dry} from './feel.ts'
import {capacity,createPool,reserved} from './pool.ts'
import {rows} from './throws.ts'
import {createSpray,effort} from './spray.ts'

const WET={wetness:1},SNOW={snowDepthM:.05},SLUSH={wetness:1,snowDepthM:.05}
const on=(kind,more={})=>({kind,source:'forced',part:null,ready:true,revision:0,code:null,normal:null,...combine(kind,{...dry,...more})})
const near=(a,b,e,note='')=>assert(Math.abs(a-b)<=e,note+' '+a+' is not '+b)
const dt=1/60
// One car that goes north at `v`, with every launch kept.
function car(feel,{v=13.89,slipSpeed=0,x=0,east=0,south=0,down=true}={}){
  const key={},tyres=[0,1,2,3].map(i=>({feel,down,slipSpeed,spot:{x:x+(i%2?.75:-.75),y:2,z:i<2?-1.36:1.36,east,south,u:0,w:-v}}))
  return {key,tyres,rear:2}
}
function yard({seen=()=>true,held=()=>false,air=()=>undefined}={}){
  const pool=createPool(),sent=[]
  let now=0
  const spray=createSpray({launch(l){sent.push(...l.map(e=>({...e,born:now})));pool.launch(l,now)},held,seen,air})
  return {spray,pool,sent,get now(){return now},run(seconds,cars,first,forced,each){
    for(let n=Math.round(seconds/dt);n>0;n--){
      now+=dt;pool.advance(now)
      const busy=spray.step(typeof cars==='function'?cars(now):cars,dt,first,forced)
      each?.(busy)
    }
  }}
}
const tally=list=>list.reduce((o,l)=>{const k=l.from+(l.puff?'*':'');o[k]=(o[k]??0)+1;return o},{})

test('effort follows speed and sliding as the spec has it',()=>{
  for(const [v,slip,q] of [[0,0,0],[4,0,0],[9,0,.15],[14,0,.3],[40,0,.3],[0,1,0],[0,4,.35],[14,7,1],[7,7,.79],[30,30,1]])
    near(effort(v,slip),q,1e-9,v+' '+slip)
})
test('each tyre throws at the rate of the table, clouds from the rear alone',()=>{
  const want={gravel:[{grit:40},{'dust*':12}],bed:[{grit:40},{}],stoneDust:[{grit:20},{'dust*':12}],sand:[{sand:40},{'dust*':12}],
    dirt:[{},{'dust*':12}],grass:[{blades:15},{}],asphalt:[{},{}]}
  for(const [kind,[all,rear]] of Object.entries(want)){
    const y=yard();y.run(10,[car(on(kind))],undefined,1)
    const got=tally(y.sent)
    assert.deepEqual(Object.keys(got).sort(),Object.keys({...all,...rear}).sort(),kind)
    for(const [k,n] of Object.entries(all))near(got[k],n*40,5,kind+k)
    for(const [k,n] of Object.entries(rear))near(got[k],n*20,3,kind+k)
  }
  const wet=yard();wet.run(10,[car(on('gravel',WET))],undefined,1)
  const t=tally(wet.sent);near(t.grit,1600,5);near(t.drops,1600,5);near(t['mist*'],240,3);assert.equal(t['dust*'],undefined)
  const mud=yard();mud.run(10,[car(on('mud',WET))],undefined,1);near(tally(mud.sent).clods,1200,5)
  const snow=yard();snow.run(10,[car(on('asphalt',SNOW))],undefined,1)
  near(tally(snow.sent).powder,1200,5);near(tally(snow.sent)['powder*'],120,3)
  const slush=yard();slush.run(10,[car(on('asphalt',SLUSH))],undefined,1);assert.deepEqual(Object.keys(tally(slush.sent)),['slush'])
})
test('cruising throws three tenths and a car below 4 m/s nothing',()=>{
  const y=yard();y.run(10,[car(on('gravel'),{v:14})]);near(tally(y.sent).grit,480,5);near(tally(y.sent)['dust*'],72,3)
  const slow=yard();slow.run(5,[car(on('gravel'),{v:4})]);assert.equal(slow.sent.length,0)
})
test('it leaves backward, 15 to 45 degrees up, at 0.35 of the speed and never above 7 m/s or 1.3 m',()=>{
  for(const [v,slipSpeed,fast] of [[13.89,0,4.8615],[13.89,13.89,4.8615],[30,0,7],[.1,10,3.5]])for(const pins of [{},WET,SNOW,SLUSH]){
    const y=yard()
    let top=0
    y.run(3,[car(on('gravel',pins),{v,slipSpeed})],undefined,1,()=>{for(const f of y.pool.flying())top=Math.max(top,f.y-2+(f.puff?f.size/2:0))})
    for(const l of y.sent){
      const [a,b,c]=l.velocity
      assert(c>0&&Math.abs(Math.atan2(a,c))<=.6+1e-9,'behind')
      if(l.puff){assert.equal(b,0);continue}
      near(Math.hypot(a,b,c),fast,1e-9)
      const up=Math.asin(b/fast)*180/Math.PI;assert(up>=15-1e-9&&up<=45+1e-9)
      assert(l.size[0]>=rows[l.from].size[0]&&l.size[0]<=rows[l.from].size[1]&&l.life===rows[l.from].life&&l.lane==='tyres')
    }
    assert(top<1.4,'height '+top)
  }
})
test('a spinning tyre on a car that stands throws behind the car, and a reversing one ahead of it',()=>{
  const still=yard();still.run(1,[car(on('gravel'),{v:0,slipSpeed:8})]);assert(still.sent.length>50&&still.sent.every(l=>l.velocity[2]>0))
  const back=yard();back.run(1,[car(on('gravel'),{v:-8})]);assert(back.sent.length&&back.sent.every(l=>l.velocity[2]<0))
})
test('throwing falls to nothing over 0.2 s past the edge, and at once in the air',()=>{
  const at=1,own=car(on('gravel')),road=on('asphalt')
  const y=yard();y.run(2,now=>[{...own,tyres:own.tyres.map(t=>({...t,feel:now>at?road:t.feel}))}],undefined,1)
  const count=(a,b)=>y.sent.filter(l=>l.from==='grit'&&l.born>a&&l.born<=b+1e-9).length
  near(count(at-.1,at),16,2);near(count(at,at+.1),12,2);near(count(at+.1,at+.2),4,2);assert.equal(count(at+.2+dt,9),0)
  const last=Math.max(...y.sent.filter(l=>l.puff).map(l=>l.born));assert(last<=at+.2+dt&&!y.pool.busy===(y.now-last>=1.2))
  const jump=yard();jump.run(2,now=>[{...own,tyres:own.tyres.map(t=>now>at?{...t,feel:null,down:false}:t)}],undefined,1)
  assert(jump.sent.every(l=>l.born<=at+1e-9))
  // The edge the other way starts at once.
  const onto=yard();onto.run(2,now=>[{...own,tyres:own.tyres.map(t=>({...t,feel:now>at?t.feel:road}))}],undefined,1)
  assert(onto.sent.length>100&&onto.sent.every(l=>l.born>at))
})
test('six vehicles at full rate fit the pool, each at four sixths, and the feet keep their places',()=>{
  const y=yard(),cars=Array.from({length:6},(_,i)=>car(on('gravel'),{x:6*i})),most=[0,0]
  y.run(3,cars,undefined,1,busy=>{
    assert.equal(busy,6)
    const all=y.pool.flying();for(const p of [0,1])most[p]=Math.max(most[p],all.filter(f=>+f.puff===p).length)
  })
  assert(most[0]<=capacity.specks-reserved.specks&&most[1]<=capacity.puffs-reserved.puffs,String(most))
  for(let i=0;i<6;i++){
    const mine=tally(y.sent.filter(l=>Math.abs(l.support.at[0]-6*i)<1))
    near(mine.grit,3*160*4/6,4);near(mine['dust*'],3*24*4/6,3)
  }
  // None was cut off to make room for another.
  const at=y.now;assert.equal(y.pool.flying().filter(f=>f.from==='grit').length,y.sent.filter(l=>l.from==='grit'&&at-l.born<.7).length)
})
test('a street of cruising cars counts by what it throws, and still fits the pool',()=>{
  const y=yard(),cars=[car(on('gravel'),{v:14,slipSpeed:14}),...Array.from({length:20},(_,i)=>car(on('gravel'),{v:14,x:20+6*i}))]
  let most=0
  y.run(3,cars,undefined,undefined,()=>{most=Math.max(most,y.pool.flying().filter(f=>!f.puff).length)})
  // One slides at full rate and twenty cruise at three tenths: seven in all.
  near(tally(y.sent.filter(l=>Math.abs(l.support.at[0])<1)).grit,3*160*4/7,5);assert(most<=464&&most>400,most)
})
test('a car out of sight neither throws nor counts, unless the player drives it',()=>{
  const cars=[0,1,2,3,4,5].map(i=>car(on('gravel'),{x:20*i})),y=yard({seen:x=>x<10})
  y.run(1,cars,cars[5].key,1,busy=>assert.equal(busy,2))
  assert.deepEqual([...new Set(y.sent.map(l=>Math.round(l.support.at[0]/20)))].sort(),[0,5])
  near(tally(y.sent).grit,320,8)
})
test('another owner of the layer silences it, a held clock throws nothing, and gone cars are forgotten',()=>{
  let held=true
  const y=yard({held:()=>held}),c=[car(on('gravel'))]
  y.run(1,c,undefined,1);assert.equal(y.sent.length,0);held=false;y.run(1,c,undefined,1);const n=y.sent.length;assert(n>100)
  assert.equal(y.spray.step(c,0),undefined);assert.equal(y.sent.length,n)
  y.run(1,[],undefined,1);assert.equal(y.sent.length,n)
})
test('clouds take the wind once for each car and frame, and lie on the slope',()=>{
  let asked=0
  const y=yard({air:()=>{asked++;return [5,0]}})
  y.run(1,[car(on('gravel'),{east:.1,south:.2})],undefined,1,()=>{for(const f of y.pool.flying())assert(f.y>=f.floor)})
  const puffs=y.sent.filter(l=>l.puff);assert(asked<=puffs.length&&puffs.every(l=>l.wind[0]===3))
  assert(y.sent.every(l=>l.support.east===.1&&l.support.south===.2))
})
