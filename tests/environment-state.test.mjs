import test from 'node:test'
import assert from 'node:assert/strict'
import {current} from '../tools/conditions.mjs'
import {Waterloo,outlook,waterlooSun} from '../src/weather.ts'
import {resolve,validate} from '../src/things/environment-state/index.ts'
import {createEnvironment} from '../src/things/environment-state/service.ts'
import {createClock} from '../src/things/game-clock/index.ts'
const t=1791306000000,clock=createClock(t),sun=waterlooSun(t)
const packet={time:t/1000,interval:900,precipitation:.5,temperature_2m:6,relative_humidity_2m:82,
  visibility:1250,cloud_cover:90,weather_code:63,wind_speed_10m:18,wind_direction_10m:270}
const feed=current(packet,t)
const read=(pins={},r=null)=>resolve(outlook(sun,r,r?undefined:'Clear'),clock.at(t),r,!r,false,validate(pins)).reading
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' vs '+b)
test('interval conversion, saturation, individual defaults and types',()=>{
  for(const [precipitation,rate] of [[0,0],[.5,2],[250,1000],[251,1000]]){
    const f=current({...packet,precipitation},t)
    assert.equal(f.rate,rate);assert.equal(!!f.saturated,precipitation>250)
  }
  for(const interval of [0,-1,NaN])assert.throws(()=>current({...packet,interval},t))
  assert.throws(()=>current({...packet,wind_speed_10m:-1},t))
  const s=read({},feed)
  assert.deepEqual([s.rateMmH,s.humidityPct,s.visibilityM,s.celsius,s.cloud],[2,82,1250,6,.9])
  near(s.rain,.687661);near(s.wetness,.927661);near(s.wind[0],5);near(s.wind[1],0)
  for(const [type,codes] of Object.entries({drizzle:[51,53,55],freezingRain:[56,57,66,67],snow:[71,73,75,77,85,86],hail:[96,99],rain:[0,63,95]}))
    for(const code of codes){
      const x=read({},{...feed,code,humidityPct:101,snowDepthM:.02})
      assert.equal(x.precipitation,type);assert.equal(x.storm,code>=95);assert.equal(x.snowDepthM,.02)
      assert.equal(x.visibilityM,1250);assert.notEqual(x.humidityPct,101)
    }
  for(const cloud of [0,50,100])assert.equal(read({},{...feed,cloud,rate:0,code:0}).cloud,cloud/100)
  for(const [direction,x,z] of [[0,0,5],[90,-5,0],[180,0,-5],[270,5,0],[360,0,5]]){
    const w=read({},{...feed,direction}).wind
    near(w[0],x);near(w[1],z)
  }
  for(const wind of [0,90,400])near(Math.hypot(...read({},{...feed,wind}).wind),wind?25:0)
})
test('bounds, intensity, independent deposits and daylight',()=>{
  for(const [k,min,max] of [['celsius',-70,70],['humidityPct',0,100],['cloud',0,1],['light',0,1],['wetness',0,1],['ice',0,1],['visibilityM',0,200000],['rateMmH',0,1000],['snowDepthM',0,20],['moonPhase',0,.999999]]){
    for(const n of [min,max])assert.equal(read({[k]:n})[k],n)
    for(const n of [min-1,max+1,NaN,Infinity])assert.throws(()=>read({[k]:n}),RangeError)
  }
  for(const [rateMmH,S] of [[0,.27],[.03724223,.27],[1,.546],[5.4171882,1],[1000,1]]){
    for(const precipitation of ['rain','snow','mixed','icePellets','hail','freezingRain']){
      const s=read({precipitation,rateMmH}),snow=['snow','icePellets'].includes(precipitation)
      near(snow?s.snow:s.rain,S)
      near(s.wetness,snow||precipitation==='hail'?0:Math.min(1,.24+S))
      near(s.snowDepthM,snow?.05*Math.min(1,.14+S):0)
      assert.equal(s.ice,+(precipitation==='freezingRain'))
    }
  }
  for(const [alt,light] of [[-90,0],[-6,0],[0,.375],[2,.5],[10,1],[90,1]]){
    const a=alt*Math.PI/180,s=read({sun:[Math.cos(a),Math.sin(a),0]})
    near(s.altitude,alt);near(s.light,light)
  }
  assert.equal(read({rateMmH:1}).precipitation,'rain')
  assert.equal(read({precipitation:'none'},feed).rateMmH,0)
  assert.equal(read({precipitation:'snow',cloud:0}).cloud,0)
  assert.equal(read({precipitation:'snow'}).cloud,.83)
  assert.equal(read({windEast:25,windSouth:0}).wind[0],25)
})
test('wall expiry, replacement atomicity, stable revisions and disposal',()=>{
  class Detached extends Waterloo{async refresh(){}}
  const w=new Detached()
  w.projection=()=>t
  const q=createEnvironment(clock,()=>w.value,w)
  let count=0
  q.subscribe('test',()=>count++)
  for(const [source,age] of [['Open-Meteo',55],['CYKF',92]]){
    w.report={...feed,source};w.status='live'
    for(const [elapsed,status] of [[age*60000,'live'],[age*60000+1,'cached'],[10800000,'cached'],[10800001,'offline']]){
      w.wall=()=>t+elapsed
      w.tick(true)
      assert.equal(w.status,status);assert.equal(q.current().instant,t)
      assert.equal(q.current().sky,status==='offline'?'Partly cloudy':'Rain')
    }
  }
  q.replacePins('debug',{wetness:.4})
  const before=q.current(),events=count
  for(const bad of [{humidityPct:101},{snowDepthM:-1},{wind:[25,1]},{sun:[0,0,0]},{rateMmH:Infinity},
    {precipitation:'none',rateMmH:1},{windEast:25},{moonPhase:1},{wind:[0,1],windSouth:0},{unknown:0}]){
    assert.throws(()=>q.replacePins('debug',{wetness:1,...bad}),RangeError)
    assert.equal(q.current(),before);assert.equal(count,events)
  }
  q.clearPins('debug')
  assert.equal(q.current().wetness,0)
  q.stop();q.stop()
  assert.throws(q.current,{name:'AbortError'})
  assert.equal(w.environment,undefined)
})
test('fold, observer ordering, queued edits, lower pin recovery and frozen feed',()=>{
  const w=new Waterloo(true)
  let now=Date.parse('2026-11-01T05:30:00Z')
  w.projection=()=>now
  w.report=feed;w.status='live'
  const q=createEnvironment(clock,()=>w.value,w)
  const old=q.current()
  assert.equal(old.offset,-240)
  const seen=[]
  const off=q.subscribe('first',e=>{
    seen.push(e.revision)
    if(e.revision===2){remove();q.replacePins('debug',{wetness:.3})}
  })
  const remove=q.subscribe('removed',()=>assert.fail())
  q.subscribe('throw',()=>{throw Error()})
  q.subscribe('last',e=>seen.push(-e.revision))
  now+=3600000
  q.refresh()
  assert.deepEqual(seen,[2,-2,3,-3])
  assert.equal(q.current().offset,-300)
  assert.equal(q.current().instant,now)
  assert.equal(w.value.wetness,.3)
  off();off()
  q.capture({wetness:0,precipitation:'none'})
  q.refresh()
  const frozen=q.current()
  assert.equal(frozen.wetness,0)
  w.report={...feed,celsius:20}
  q.refresh()
  assert.equal(q.current(),frozen)
  q.release()
  assert.equal(q.current().wetness,.3)
  assert.equal(q.current().celsius,20)
  q.stop()
})

import {sandbox} from '../src/things/environment-state/sandbox.ts'
import {ground,accepts} from '../src/things/environment-state/local.ts'
import {roofs,geometry} from '../src/things/environment-state/geometry.ts'
import {sampleRoomLight} from '../src/lighting.ts'
import {LocalGround,grid} from '../src/things/world-streaming/ground.ts'
import {Mesh,MeshBasicMaterial,PlaneGeometry,Group,InstancedMesh,Matrix4} from 'three'
import {Driving} from '../src/driving.ts'
import {YardLife,yards,choreTime} from '../src/yard-life.ts'
import {Sound} from '../src/sound.ts'

test('height tolerance, continuity, glass, transform and unload',()=>{
  const root=new Group(),roof=roofs(new Set([root]))
  const panel=new Mesh(new PlaneGeometry(2,2),new MeshBasicMaterial({transparent:true}))
  root.add(panel);panel.rotation.x=-Math.PI/2
  const p={x:0,y:0,z:0}
  for(const h of [0,.35,.351]){
    panel.position.y=h;roof.sync()
    assert.equal(roof.sample(p).exposure,h>.35?'covered':'open')
    assert.equal(roof.sample(p).clearSky,true)
  }
  panel.scale.x=.03;roof.sync();assert.equal(roof.sample(p).exposure,'open')
  panel.scale.x=1;panel.rotation.x=0;roof.sync();assert.equal(roof.sample(p).exposure,'open')
  root.remove(panel);roof.sync();assert.equal(roof.sample(p).exposure,'open')
  roof.stop()
})
test('overlapping shelter roots can replace one equal-sized group without leaving stale cover',()=>{
  const root=new Group(),nested=new Group()
  const groups=new Set([root,nested]),roof=roofs(groups)
  const spot=x=>roof.sample({x,y:0,z:0}).exposure
  const panel=x=>{
    const m=new Mesh(new PlaneGeometry(3,3).rotateX(-Math.PI/2),new MeshBasicMaterial())
    m.position.set(x,4,0)
    return m
  }
  const west=panel(-8),centre=panel(0),east=panel(8)
  nested.add(centre);root.add(nested,west)
  const before=roof.sync()
  assert.equal(roof.sync(),before)
  assert.deepEqual([-8,0,8].map(spot),['covered','covered','open'])
  root.remove(west);root.add(east)
  assert.equal(roof.sync(),before+2)
  assert.deepEqual([-8,0,8].map(spot),['open','covered','covered'])
  groups.delete(root)
  assert.equal(roof.sync(),before+3)
  assert.deepEqual([-8,0,8].map(spot),['open','covered','open'])
  groups.clear()
  assert.equal(roof.sync(),before+4)
  assert.equal(spot(0),'open')
  assert.equal(roof.sync(),before+4)
  roof.stop()
})
test('cover cells handle transformed instances, partial triangle runs and eviction',()=>{
  const root=new Group(),roof=roofs(new Set([root]))
  const panel=new InstancedMesh(new PlaneGeometry(4,4,9,7).rotateX(-Math.PI/2),new MeshBasicMaterial(),2)
  root.position.set(-12,3,0)
  root.add(panel)
  panel.setMatrixAt(0,new Matrix4().makeTranslation(-8,0,-4))
  panel.setMatrixAt(1,new Matrix4().makeTranslation(12,0,4))
  const version=roof.sync()
  assert.equal(roof.sync(),version)
  const sample=(x,z)=>roof.sample({x,y:1,z}).exposure
  assert.equal(sample(-20,-4),'covered')
  assert.equal(sample(0,4),'covered')
  assert.equal(sample(-10,0),'open')
  roof.evict()
  assert.equal(sample(-20,-4),'covered')
  panel.setMatrixAt(1,new Matrix4().makeTranslation(20,0,8))
  panel.instanceMatrix.needsUpdate=true
  assert(roof.sync()>version)
  assert.equal(sample(0,4),'open')
  assert.equal(sample(8,8),'covered')
  panel.count=1
  roof.sync()
  assert.equal(sample(8,8),'open')
  roof.stop()
})
test('shelter checks only index triangles under nearby instances and reuse unmoved covers',()=>{
  // Replacing a component reader intentionally disables the snapshot path.
  // Count the faces actually indexed, independent of buffer access style.
  const root=new Group(),work={triangles:0},roof=roofs(new Set([root]),undefined,work)
  const geometry=new PlaneGeometry(2,2,9,8).rotateX(-Math.PI/2)
  const panels=new InstancedMesh(geometry,new MeshBasicMaterial({transparent:true}),3)
  const move=(n,x)=>panels.setMatrixAt(n,new Matrix4().makeTranslation(x,3,0))
  root.add(panels)
  move(0,-20);move(1,12);move(2,22)
  roof.sync()
  const faces=geometry.index.count/3
  const sample=x=>roof.sample({x,y:1,z:0})
  assert.deepEqual(sample(0),{exposure:'open',clearSky:true})
  assert.equal(work.triangles,0)
  assert.deepEqual(sample(-20),{exposure:'covered',clearSky:true})
  assert.equal(work.triangles,faces)
  move(2,1);panels.instanceMatrix.needsUpdate=true;roof.sync()
  assert.equal(sample(-20).exposure,'covered')
  assert.equal(sample(22).exposure,'open')
  assert.equal(work.triangles,faces)
  assert.equal(sample(1).exposure,'covered')
  assert.equal(work.triangles,2*faces)
  const position=geometry.attributes.position,get=position.getX
  let reads=0
  position.getX=function(i){reads++;return get.call(this,i)+8}
  assert.equal(sample(1).exposure,'open')
  assert(reads>0)
  delete position.getX
  assert.equal(sample(1).exposure,'covered')
  assert.equal(work.triangles,2*faces)
  root.position.x+=10;roof.sync()
  assert.equal(sample(-20).exposure,'open')
  assert.equal(sample(-10).exposure,'covered')
  geometry.translate(0,-3,0);roof.sync()
  assert.equal(sample(-10).exposure,'open')
  geometry.translate(0,4,0);roof.sync()
  assert.equal(sample(-10).exposure,'covered')
  roof.stop()
})
test('room and fixture samples share the baked red channel until a different image loads',t=>{
  class Image {
    width=3
    height=2
    constructor(values){this.values=values}
  }
  let reads=0
  globalThis.HTMLImageElement=Image
  globalThis.document={createElement(type){
    assert.equal(type,'canvas')
    let image
    return {getContext(kind,options){
      assert.equal(kind,'2d')
      assert.equal(options.willReadFrequently,true)
      return {
        drawImage(source,x,y){assert.deepEqual([x,y],[0,0]);image=source},
        getImageData(x,y,w,h){
          reads++
          assert.deepEqual([x,y,w,h],[0,0,image.width,image.height])
          return {width:w,height:h,data:Uint8ClampedArray.from(image.values.flatMap(v=>[v,23,45,255]))}
        }
      }
    }}
  }}
  t.after(()=>{delete globalThis.document;delete globalThis.HTMLImageElement})
  const room={y:0,h:3,level:2,l:{b:{id:'b'}},toRoom:point=>point,inside:()=>true,bounds:[2,5,8,9]}
  const value={image:null}
  const ctx={ground:{},rooms:{live:new Map([['b',room]])},gfx:{lights:{maps:new Map([['b_2',{sampler:{value}}]])}}}
  const geo=geometry(ctx,{groups:new Set()})
  const light=(x,z)=>geo.site({x,y:1,z}).light
  assert.equal(light(3,6),0)
  assert.equal(reads,0)
  value.image=new Image([0,17,128,238,250,255])
  assert.equal(light(4,6),17/255)
  assert.equal(light(7.99,7),1)
  assert.equal(sampleRoomLight(value.image,0,.99),238/255)
  assert.equal(sampleRoomLight(value.image,.999,0),128/255)
  assert.equal(light(3,9),0)
  assert.equal(reads,1)
  value.image=new Image([9,8,7,6,5,4])
  assert.equal(sampleRoomLight(value.image,0,0),9/255)
  assert.equal(light(4,6),8/255)
  assert.equal(reads,2)
  geo.stop()
})
test('ground weather follows rooms, roofs and live tiles without tracing light or sampling elevation',()=>{
  const root=new Group(),panel=new Mesh(new PlaneGeometry(4,4),new MeshBasicMaterial({transparent:true}))
  panel.position.set(4,2,4);panel.rotation.x=-Math.PI/2
  const calls=[],tiles=new Set(['0_0']),rooms=new Map()
  let known=true
  const ctx={rooms:{live:rooms},ground:{known:()=>known,at(){calls.push('elevation');return 0}},
    gfx:{air:{twilight:{value:.5},illumination(){calls.push('light');return .4}},
      lights:{maps:{get(){throw Error('unexpected lightmap read')}}}}}
  const geo=geometry(ctx,{groups:new Set([root]),terrain:{tiles}}),p={x:4,y:0,z:4,surface:'ground/8/8'}
  const env=createEnvironment(clock,()=>outlook(sun,null,'Rain'),undefined,geo)
  const read=(arg=p)=>env.readGround(arg,(_s,exposure)=>exposure)
  assert.equal(read(),'open')
  root.add(panel);env.refresh()
  assert.equal(read(),'covered')
  assert.equal(read({...p,y:1.65}),'open')
  assert.equal(read({...p,enclosure:{exposure:'inside'}}),'inside')
  panel.position.x=8;env.refresh()
  assert.equal(read(),'open')
  assert.equal(read({...p,x:8}),'covered')
  known=false
  assert.equal(read(),'unknown')
  known=true;tiles.clear()
  assert.equal(read(),'unknown')
  const r={y:0,h:3,level:2,l:{b:{id:'a'}},toRoom:point=>point,inside:()=>true}
  rooms.set(1,{layers:[{...r,y:10},r]})
  assert.equal(read(),'inside')
  r.inside=()=>false
  assert.equal(read(),'unknown')
  assert.equal(read({...p,surface:'room/a/2/8/8'}),'inside')
  rooms.clear()
  env.supply(p.surface,{exposure:'covered'})
  assert.equal(read(),'covered')
  env.supply(p.surface);tiles.add('0_0')
  assert.deepEqual(calls,[])
  assert.deepEqual(geo.site(p),{exposure:'open',clearSky:true,surface:p.surface,light:.2})
  assert.deepEqual(calls,['elevation','light'])
  env.stop();geo.stop()
})
test('land that is not loaded casts no shadow until it arrives',()=>{
  const queries=new ArrayBuffer(8+Math.ceil(1825**2/32)*8+16),view=new DataView(queries)
  // One square, at x 800 and z 800, has its corners in the start file.
  const corner=(800/2+912)*1825+800/2+912
  for(const k of [corner,corner+1,corner+1825,corner+1826]){
    const at=8+(k>>>5)*8
    view.setUint32(at,view.getUint32(at,true)|1<<(k&31),true);view.setUint32(at+4,queries.byteLength-16,true)
  }
  const land=new LocalGround(queries),page=height=>{
    const g=grid(new ArrayBuffer(133*266+512*256))
    g.height.fill(height)
    return g
  }
  land.pages.set('0_0',page(0))
  for(const [x,z,known] of [[0,0,true],[-3.9,10,true],[-4.1,10,false],[259.9,100,true],[260,100,false],[801,801,true],[803,801,false],[9000,9000,false]]){
    assert.equal(land.known(x,z),known,x+' '+z)
    if(known)assert.equal(land.at(x,z),0)
    else assert.throws(()=>land.at(x,z),/Missing height query/)
  }
  const ctx={city:{},ground:land,physics:{},rooms:{live:new Map()},clock:{current:()=>({})}}
  const {shadow,site}=geometry(ctx,{groups:new Set(),terrain:{tiles:new Set(['0_0','2_0'])}}),p={x:250,y:0,z:100},low=[.96,.28,0]
  // A teleport can publish new collision pages before the outgoing
  // terrain tile disappears. The sky can still sample that observer.
  assert.deepEqual(site({x:600,y:0,z:100}),{exposure:'unknown'})
  assert.equal(shadow(p,low),false)
  land.pages.set('1_0',page(1000))
  assert.equal(shadow(p,low),true)
  assert.equal(shadow(p,[-.96,.28,0]),false)
  // A point on land that is not there is still an error.
  assert.throws(()=>shadow({x:600,y:0,z:100},low),/Missing height query/)
})
test('lasting changes are atomic, validated and independent of pins and loaded layers',()=>{
  for(const [x,i] of [[-.5,-1],[-.001,-1],[0,0],[.499,0],[.5,1]])assert.equal(ground(x,x),'ground/'+i+'/'+i)
  assert.throws(()=>ground(Number.MAX_VALUE,1))
  const s=sandbox(t,{sky:'Clear'}),surface=ground(46.24,44.16),p={x:46.24,y:5,z:44.16,surface}
  const row={surface,values:{wetness:0,ice:.5,snowDepthM:.01}}
  const off=s.register('layer','surface-weather-layer',()=>({wetness:.8}))
  s.change('layer',[row])
  const original=s.current()
  s.change('layer',[row]);assert.equal(s.current(),original)
  assert.equal(s.bytes().writes,1)
  assert.equal(s.at(p).wetness,0)
  assert.equal(s.at({...p,surface:'deck'}).wetness,.8)
  for(const values of [{},{wind:[1,1]},{ice:-1},{wetness:Infinity},{snowDepthM:21}]){
    assert.throws(()=>s.change('layer',[{surface,values}]))
    assert.equal(accepts({changes:[{surface,owner:'layer',values}]}),false)
  }
  assert.throws(()=>s.change('layer',[row,row]))
  off();off()
  s.register('other','surface-weather-layer',()=>undefined)
  assert.throws(()=>s.change('other',[row]))
  assert.equal(s.at(p).ice,.5)
  s.replacePins('debug',{global:{ice:.6},local:[{surface,values:{ice:.7}}]})
  assert.equal(s.at(p).ice,.7)
  assert.throws(()=>s.replacePins('debug',{local:[row,row]}))
  assert.equal(s.at(p).ice,.7)
  s.capture({ice:.8});s.refresh()
  assert.equal(s.at(p).ice,.8)
  s.release();assert.equal(s.at(p).ice,.7)
  const next=s.restart()
  assert.equal(next.at(p).ice,.5)
  assert.throws(()=>s.at(p),{name:'AbortError'})
  next.stop()
})
test('ordered producers, invalid patches, recursion, pin priority and enclosed wind',()=>{
  const q=sandbox(t),p={x:0,y:0,z:0,enclosure:{exposure:'inside'}}
  q.register('front','weather-system',()=>({precipitation:'rain',rateMmH:1,celsius:11}))
  q.register('temp','temperature-and-comfort',s=>({celsius:s.celsius-2}))
  assert.equal(q.current().celsius,9)
  assert.equal(q.at(p).rain,0)
  assert.deepEqual(q.at(p).wind,[0,0])
  q.register('fan','wind-field',()=>({wind:[1,2]}))
  assert.deepEqual(q.at(p).wind,[1,2])
  q.register('bad','surface-weather-layer',()=>({wetness:.5,ice:-1}))
  q.register('recursive','light',()=>({light:q.current().light}))
  assert.equal(q.at(p).wetness,0)
  assert.deepEqual(q.trace().failures,['bad','recursive'])
  assert.throws(()=>q.register('new','light',()=>({light:1})))
  q.replacePins('debug',{light:.2,wind:[4,3],rateMmH:1})
  assert.equal(q.at(p).light,.2)
  assert.deepEqual(q.at(p).wind,[4,3])
  near(q.at(p).rain,.546)
  q.stop()
})
test('production yard, stationary car, grounded foot and active listener read exactly once',()=>{
  const q=sandbox(t,{sky:'Clear'}),calls=[]
  const sample=(k,p)=>{const r=q.probe(k,p);calls.push(r);return r}
  const yard=yards[0],life=new YardLife({}, {plan:{terrain:{at:()=>2}}},[],{cars:[]})
  const local=outlook(waterlooSun(Date.UTC(2026,6,4,16),720),null,'Clear')
  for(let day=1;day<=31;day++)for(let minute=570;minute<1200;minute++){
    if(choreTime(yard,{...local,day,minute})){Object.assign(local,{day,minute});break}
  }
  assert(choreTime(yard,local))
  life.loading.add(yard)
  life.update({...yard,elapsed:0},local,false,sample)
  const d=new Driving({},{}),p={x:0,y:0,z:0,elapsed:0,grounded:true,heading:0,phase:Math.PI,speed:1}
  d.car={x:1,y:2,z:3,parking:{}}
  d.moving={}
  d.step(.01,p,{forward:0},{},[],[],sample)
  assert.equal(d.road,calls[1])
  const steps=[],rain=[]
  const sound=Object.assign(Object.create(Sound.prototype),{grounded:true,lastStep:0,nextMix:1,field:{sample(){}},
    engine:{active:true,foot(...args){steps.push(args)},mix(){},weather(...args){rain.push(args)}}})
  for(const snap of [false,true])sound.tick(p,{surface:()=>1},undefined,0,snap,sample)
  sound.listener(p,undefined,1,sample)
  assert.deepEqual(calls.map(r=>r.kind),['yard','driver','foot','listener'])
  assert.deepEqual(calls[1].point,{x:1,y:2,z:3})
  assert.equal(steps.length,1);assert.equal(steps[0][5],calls[2])
  assert.equal(calls[2].point.x,.15);assert.deepEqual(rain,[[0,false]])
  q.stop()
})

test('glass, opaque shade, room, lamp falloff and open and closed paths',()=>{
  const w=new Waterloo(true)
  w.projection=()=>t
  let kind='open'
  const q=createEnvironment(clock,()=>w.value,w,{hits:()=>[{id:'path',kind}]})
  const p={x:0,y:0,z:0}
  for(const [exposure,clearSky,expected] of [['covered',true,1],['covered',false,.5],['inside',false,0],['open',true,1]])
    near(q.at({...p,enclosure:{exposure,clearSky}}).light,expected)
  q.replacePins('debug',{sun:[0,-1,0]})
  q.register('lights','light',()=>({lamps:[{...p,radius:10}]}))
  for(const x of [0,5,10,11])near(q.at({...p,x}).light,Math.max(0,1-x/10))
  for(kind of ['clear','wall','floor','door','open']){
    q.invalidate('lights')
    near(q.at({...p,x:5}).light,['clear','open'].includes(kind)?.5:0)
  }
  q.stop()
})

test('take freezes provider output, rejects invalid local batches and returns to latest live version',()=>{
  const q=sandbox(t,{sky:'Rain'}),p={x:1,y:2,z:3,surface:'deck'}
  let wetness=.2
  q.register('deck','surface-weather-layer',()=>({wetness}))
  q.supply('deck',{exposure:'covered',clearSky:true})
  q.capture({cloud:.1},[{surface:'deck',values:{ice:.4}}]);q.refresh()
  const snapshot=q.at(p)
  assert.equal(snapshot.cloud,.1)
  assert.equal(snapshot.ice,.4)
  assert.equal(snapshot.wetness,.2)
  wetness=.9;q.invalidate('deck')
  q.supply('deck',{exposure:'open'})
  assert.deepEqual(q.at(p),snapshot)
  for(const local of [[{surface:'deck',values:{ice:2}}],[{surface:'',values:{}}],[{surface:'deck',values:{windEast:25,windSouth:2}}]]){
    assert.throws(()=>q.replacePins('debug',{local}))
    assert.deepEqual(q.at(p),snapshot)
  }
  q.release()
  assert.equal(q.at(p).exposure,'open')
  assert.equal(q.at(p).wetness,.9)
  q.stop()
})
test('uncommitted projected instant cannot persist surface edits',()=>{
  const w=new Waterloo(true)
  w.projection=()=>t+1000
  let writes=0
  const q=createEnvironment(clock,()=>w.value,w,{checkpoint(){writes++}})
  q.register('road','surface-weather-layer',()=>undefined)
  const change=()=>q.change('road',[{surface:'lane',values:{wetness:.2}}])
  assert.throws(change,RangeError)
  assert.equal(writes,0)
  w.projection=()=>t;q.refresh();change()
  assert.equal(writes,1)
  q.stop()
})
