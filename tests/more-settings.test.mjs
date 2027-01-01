import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Chase} from '../src/camera.ts'
import {FrameBudget,Pace} from '../src/frame-budget.ts'
import {detailKeys,details,graphicsDetail,qualities,resetDetails,setDetail,setQuality} from '../src/graphics-quality.ts'
import {allows,validId} from '../src/map-settings.ts'
import {correction,detailOptions,limitOption,pictureStyle} from '../src/things/settings-menu/detail.ts'
import {cityOptions,playOptions} from '../src/things/settings-menu/play.ts'
import {settingsMessages} from '../src/things/settings-menu/messages.ts'
import {Look} from '../src/things/third-person-camera/look.ts'

const text={format:(_,n)=>n*100+'%',resolve:m=>({text:m.key})}
const known=new Set(settingsMessages.map(m=>m.id))
const host=(calls,coarse=false)=>new Proxy({coarse},{get:(o,key)=>key in o?o[key]:(...a)=>calls.push([key,...a])})
const clean=t=>t.after(()=>{resetDetails();setQuality('full')})

test('a chosen detail stays while the quality moves everything still on Auto',t=>{
  clean(t)
  const full=graphicsDetail()
  setDetail('rain','25');setDetail('grass','sparse');setQuality('performance')
  let now=graphicsDetail()
  assert.deepEqual([now.rain,now.grass,now.snow,now.level],[.25,'sparse',.5,6])
  setDetail('rain','auto');assert.equal(graphicsDetail().rain,.5)
  now=graphicsDetail();setDetail('grass','sparse');setQuality('performance')
  assert.equal(graphicsDetail(),now,'The same choice again changes nothing')
  setDetail('grass','auto');setQuality('full');assert.equal(graphicsDetail(),full)
  for(const bad of [['rain','30'],['rain','toString'],['constructor','auto']])assert.throws(()=>setDetail(...bad),RangeError)
  assert.equal(graphicsDetail(),full)
})

test('every new row is valid, bilingual, and starts at its default',t=>{
  clean(t)
  const calls=[],chase=new Chase(new T.PerspectiveCamera()),player={chase,controls:{},sound:{sync(){}},mouse:true,touch:true}
  for(const coarse of [false,true]){
    const h=host(calls,coarse),rows=[...detailOptions(text,h),limitOption(h),...cityOptions(h),...playOptions(text,player,()=>{})]
    assert.equal(new Set(rows.map(o=>o.id)).size,rows.length)
    for(const o of rows){
      assert(validId(o.id)&&allows(o,o.default),o.id)
      const words=[o.label,o.note?.(),...(o.choices??[]).map(c=>c.label)].filter(l=>l?.key)
      for(const {key} of words)assert(known.has(key),key)
      assert(!o.choices||o.choices.length>=2&&o.choices.length<=6,o.id)
    }
    const shown=detailOptions(text,h).map(o=>o.id.split('.')[1])
    assert.deepEqual(shown.toSorted(),detailKeys.filter(k=>!coarse||k!=='shadows').toSorted())
  }
  // Each choice on screen is one the engine accepts.
  calls.length=0
  for(const o of detailOptions(text,host(calls)))for(const c of o.choices)o.apply(c.value)
  for(const [,key,value] of calls)setDetail(key,value)
  assert.equal(calls.length,detailKeys.reduce((n,k)=>n+Object.keys(details[k]).length,detailKeys.length-5))
  // Every row at its default is the plain quality, whichever that is.
  for(const mode of qualities){
    resetDetails();setQuality(mode)
    const plain={...graphicsDetail()}
    for(const o of detailOptions(text,{setDetail}))o.apply(o.default)
    assert.deepEqual({...graphicsDetail()},plain,mode)
  }
  for(const m of settingsMessages)assert(m['fr-CA'],m.id)
})

test('a frame limit averages the chosen rate on any screen and does not look like a slow machine',()=>{
  const drawn=(hz,limit)=>{
    const pace=new Pace();pace.limit=limit
    let n=0
    for(let i=0;i<hz*10;i++)if(pace.ready(5000+i*1000/hz))n++
    return n/10
  }
  for(const [hz,limit,want] of [[60,0,60],[60,60,60],[60,30,30],[60,20,20],[120,60,60],[144,60,60],[75,30,30],[50,60,50]])
    assert(Math.abs(drawn(hz,limit)-want)<=want*.03,[hz,limit,drawn(hz,limit)].join())
  const pace=new Pace(),budget=new FrameBudget(1280,720)
  pace.limit=30
  for(let i=0;i<2000;i++)budget.sample(pace.cost(1000/30))
  assert.equal(budget.level,0)
  for(let i=0;i<2000;i++)budget.sample(pace.cost(1000/12))
  assert.equal(budget.level,5)
  assert.equal(new Pace().cost(20),20)
})

test('shadows can be refreshed every frame even where the ladder would reuse them',()=>{
  const budget=new FrameBudget(1280,720,1,false,2)
  budget.refreshShadow(100,true)
  assert.equal(budget.refreshShadow(116,true),false)
  budget.fresh=true;assert.equal(budget.refreshShadow(117,true),true)
  // A chosen interval is counted in frames on a fast screen too.
  for(const [choice,every] of [['every',1],['second',2],['fourth',4]]){
    const own=details['shadow-rate'][choice],at=[]
    budget.fresh=own.fresh;budget.every=own.shadowEvery;budget.reset()
    for(let i=0;i<24;i++){budget.frame=i;if(budget.refreshShadow(1000+i*1000/144,true))at.push(i)}
    const gaps=at.slice(1).map((f,i)=>f-at[i]).slice(1)
    assert(gaps.length&&gaps.every(g=>g===every),choice+' '+at)
  }
  budget.fresh=false;budget.level=0;budget.every=4;budget.reset()
  assert.deepEqual([3,4,5,6,7].map((f,i)=>{budget.frame=f;return budget.refreshShadow(300+i*16,true)}),[true,false,false,false,true])
})

test('look speeds, inversion and smoothing each change only their own part, and leaving restores them',()=>{
  const chase=new Chase(new T.PerspectiveCamera(55,1)),look=new Look(),undo=[],controls={},sound={sync(){}}
  chase.follow={look,emit(){}}
  const rows=new Map(playOptions(text,{chase,controls,sound,mouse:true,touch:true},fn=>undo.push(fn)).map(o=>[o.id.split('.')[1],o]))
  const turn=(...a)=>{chase.place(0,.3);chase.rotate(...a);return [chase.yaw,chase.pitch-.3]}
  const near=(a,b)=>a.forEach((v,i)=>assert(Math.abs(v-b[i])<1e-9,a+' '+b))
  const first={...chase.options},plain=turn(10,10)
  rows.get('mouse-speed').apply(2);near(turn(10,10),plain.map(v=>v*2))
  near(turn(10,10,chase.options.touch),plain)
  rows.get('mouse-speed').apply(1);rows.get('invert').apply(true);near(turn(10,10),[plain[0],-plain[1]])
  rows.get('sideways').apply(true);near(turn(10,10),plain.map(v=>-v))
  rows.get('smooth').apply(false);turn(10,10);assert.equal(look.a,look.yaw.command)
  rows.get('smooth').apply(true);turn(10,10);assert.notEqual(look.a,look.yaw.command)
  const fov=chase.camera.fov
  rows.get('field').apply(70);assert.equal(chase.camera.fov,fov+15)
  rows.get('distance').apply('far');rows.get('side').apply('left')
  assert.deepEqual([chase.framing.zoom.target,chase.framing.side.target],[7.2,-.42])
  rows.get('sprint').apply('toggle');rows.get('wheel').apply('reverse');rows.get('grab').apply(false);rows.get('background').apply(true)
  assert.deepEqual([controls.sprintToggle,controls.wheel,controls.grab,sound.background],[true,-1,false,true])
  while(undo.length)undo.pop()()
  assert.deepEqual(chase.options,first);assert.equal(chase.camera.fov,fov)
  assert.deepEqual([controls.sprintToggle,controls.wheel,controls.grab,sound.background],[false,1,true,false])
})

test('the picture has no filter by default and colour correction leaves white and grey alone',()=>{
  const plain={brightness:1,contrast:1,colour:1,filter:'none'}
  assert.equal(pictureStyle(plain),'')
  assert.equal(pictureStyle({...plain,brightness:1.2,filter:'grey'}),'#scene,#settings-world-view{filter:brightness(1.2) grayscale(1)}')
  for(const kind of ['protan','deutan','tritan']){
    const m=correction(kind)
    for(let row=0;row<3;row++)assert(Math.abs(m[row*3]+m[row*3+1]+m[row*3+2]-1)<1e-5,kind)
    assert(m.some((v,i)=>Math.abs(v-+(i%4===0))>.3),kind)
  }
})
