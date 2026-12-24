import test from 'node:test'
import assert from 'node:assert/strict'
import {combine,dry} from './feel.ts'
import {kinds} from './kinds.ts'
import {createRolling,grain,roll,rows,shares,squeal} from './rolling.ts'
import {share} from '../../../tools/things/ground-material-behaviour/spectrum.mjs'
import {tyreVoice} from '../../sound.ts'

const near=(a,b,note,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,note+': '+a+' is not '+b)
const on=(kind,pins={},own)=>({kind,...combine(kind,{...dry,...pins},own)})
const four=(feel,more={})=>Array.from({length:4},()=>({feel,down:true,slip:0,skidding:false,...more}))
const table={asphalt:[1,731,0,'tone',900],concrete:[1.15,900,0,'tone',1050],pavers:[1.3,650,5,'tone',800],gravel:[1.4,520,12,'noise',1800],
  bed:[1.4,520,12,'noise',1800],stoneDust:[1.1,600,6,'noise',2200],dirt:[.9,420,2,'noise',700],litter:[.9,420,2,'noise',700],
  mud:[.8,300,3,'noise',500],grass:[.6,350,1,'noise',1200],turf:[.6,350,1,'noise',1200],sand:[.7,300,1,'noise',2500],
  wood:[1.3,480,7,'tone',600],steel:[1.4,1100,0,'tone',1300],tile:[.8,700,0,'tone',1000],carpet:[.8,700,0,'tone',1000],
  snow:[.7,380,4,'noise',1400],slush:[1.1,1500,0,'noise',2000],ice:[.5,600,0,'noise',3200]}

test('every ground plays its row of the table',()=>{
  assert.deepEqual(Object.keys(rows).sort(),[...kinds,'slush'].sort())
  for(const [name,[gain,low,perMetre,voice,hz]] of Object.entries(table)){
    const feel=name==='slush'?on('asphalt',{wetness:1,snowDepthM:.05}):on(name,{},name==='mud'?{soft:1}:{})
    const r=roll(four(feel,{slip:3,skidding:true}),4)
    near(r.gain,gain,name);near(r.low,low,name);near(r.grit.rate,4*perMetre,name);near(r.skid[voice],1,name)
    near(r.skid[voice==='tone'?'hz':'band'],hz,name);near(r.skid.gain,name==='ice'?.5:1,name)
  }
})
test('weather brings its own rows in by share and mud comes with softness',()=>{
  const feel=on('gravel',{snowDepthM:.015,wetness:.5,ice:.5}),r=roll(four(feel),5)
  const parts=Object.fromEntries(shares(feel))
  near(parts.gravel,.25,'gravel');near(parts.snow,.125,'snow');near(parts.slush,.125,'slush');near(parts.ice,.5,'ice')
  near(r.low,.25*520+.125*380+.125*1500+.5*600,'low');near(r.grit.rate,5*(.25*12+.125*4),'rate')
  near(r.grit.kinds.reduce((s,k)=>s+k.share,0),1,'shares')
  near(roll(four(on('mud')),5).low,420,'dry mud');near(roll(four(on('mud',{wetness:1})),5).low,300,'wet mud')
  for(const kind of kinds)for(const w of [0,.3,1])for(const s of [0,.01,.05])for(const ice of [0,.4,1])
    near(shares(on(kind,{wetness:w,snowDepthM:s,ice})).reduce((n,[,v])=>n+v,0),1,kind)
})
test('grit is capped and hiss grows with the square of speed',()=>{
  const g=roll(four(on('gravel')),14)
  assert.equal(g.grit.rate,60);near(g.grit.gain,Math.sqrt(168/60),'gain')
  assert.equal(roll(four(on('gravel')),40).grit.gain,2.5)
  near(roll(four(on('pavers')),10).grit.rate,50,'pavers')
  const wet=on('asphalt',{wetness:1})
  near(roll(four(wet),8).hiss,.8*(8/14)**2,'hiss');near(roll(four(wet),30).hiss,.8,'most')
  assert.equal(roll(four(on('asphalt')),8).hiss,0)
  assert.equal(roll(four(on('asphalt',{wetness:1,snowDepthM:.05})),8).hiss,0)
})
test('standing still, wheels in the air and ground we cannot name',()=>{
  const still=roll(four(on('gravel',{wetness:1})),0)
  assert.deepEqual([still.gain,still.hiss,still.grit.rate,still.skid],[0,0,0,undefined])
  const air=roll(four(null,{down:false}),14)
  assert.deepEqual([air.gain,air.hiss,air.grit.rate,air.skid],[0,0,0,undefined])
  const odd=roll(four(null),14);assert.deepEqual([odd.gain,odd.low],[1,731])
  assert.equal(roll([],14).gain,0)
  const half=four(on('asphalt'));half[0]=half[2]={...half[0],feel:on('grass')}
  near(roll(half,10).low,(731+350)/2,'verge')
  for(const v of Object.values({...air,...still.grit}))assert(typeof v!=='number'||Number.isFinite(v))
})
test('a skid sounds only while it lasts, by the wheel that slides most',()=>{
  const feel=on('asphalt'),t=(slip,skidding=true)=>roll(four(feel).map((w,i)=>i?w:{...w,slip,skidding}),10).skid
  assert.equal(t(3,false),undefined)
  near(t(1.2).gain,0,'start');near(t(2.1).gain,.5,'half');near(t(9).gain,1,'full')
  assert.equal(t(1.05).gain,0);assert(Number.isFinite(t(1.05).hz))
})
test('grains and squeal have the pitch and level they should',()=>{
  for(const [name,row] of Object.entries(rows))assert.equal(!!grain(name,0,48000),row.perMetre>0,name)
  const pad=x=>{const y=new Float32Array(16384);y.set(x);return y}
  assert(share(pad(grain('gravel',1,48000)),48000,1300,5200)>.6);assert(share(pad(grain('wood',1,48000)),48000,0,400)>.9)
  assert.deepEqual(grain('gravel',2,48000),grain('gravel',2,48000));assert.notDeepEqual(grain('gravel',2,48000),grain('gravel',3,48000))
  const s=squeal(48000)
  near(Math.sqrt(s.reduce((n,v)=>n+v*v,0)/s.length),.5,'level',1e-4)
  assert(share(s,48000,900,1100)>.7)
  // The loop closes without a step larger than those inside it.
  let step=0;for(let i=1;i<s.length;i++)step=Math.max(step,Math.abs(s[i]-s[i-1]))
  assert(Math.abs(s[0]-s.at(-1))<=step)
})
test('a held layer, a car nobody rolls and a sleeping car',()=>{
  let held=false,tyres=four(on('gravel'))
  const car={},r=createRolling({held:()=>held,wheels:c=>c===car?{tyres}:undefined})
  assert.equal(r.sounds.read({},9),undefined);assert.equal(r.sounds.read(car,9).low,520)
  held=true;assert.equal(r.sounds.read(car,9),undefined);held=false
  tyres=undefined;assert.equal(r.sounds.read(car,9).gain,0)
  r.drive(car,four(on('sand')),5);assert.equal(r.sounds.read(car,9).low,300)
  r.drive();tyres=four(on('gravel'));assert.equal(r.sounds.read(car,9).low,520)
})
// Enough of an audio context to see when things are played.
function audio(){
  const param=v=>({value:v,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(v){this.value=v},setTargetAtTime(){}})
  const node=()=>({connect:n=>n,disconnect(){},start(){},stop(){},gain:param(1),frequency:param(0),Q:param(1),playbackRate:param(1)})
  return {sampleRate:8000,createGain:node,createBiquadFilter:node,createBufferSource:node,createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)})}
}
test('grains keep their count at any frame rate and never bunch after a pause',()=>{
  const r=createRolling({held:()=>false,wheels(){}}).sounds
  for(const [kind,speed,count] of [['pavers',10,50],['gravel',10,60],['sand',4,4]])for(const fps of [12,60,144]){
    const c=audio(),times=[],v=tyreVoice(c,{volume:c.createGain(),filter:c.createBiquadFilter(),tread:c.createGain()},r,7,t=>times.push(t))
    for(let i=0;i<fps;i++)v.set(roll(four(on(kind)),speed),i/fps)
    near(times.filter(t=>t<1).length,count,kind+' '+fps,3)
    const before=times.length
    v.set(roll(four(on(kind)),speed),9);assert(times.length-before<=7);assert(times.slice(before).every(t=>t>=9))
  }
})
