import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Path2D,createCanvas} from '@napi-rs/canvas'
import {gzipSync} from 'node:zlib'
import {list,lookup} from '../src/things/map-icon-set/index.ts'
import {validate} from '../src/things/map-icon-set/catalogue.ts'
import descriptor from '../src/things/map-icon-set/thing.ts'
import {tokens} from '../src/things/ui-framework/index.ts'
import {providers} from '../src/things/ui-framework/panels.ts'
import {compare,mask} from '../tools/things/map-icon-set/masks.mjs'

test('immutable catalogue in legend order, exact keys and intersecting filters',()=>{
  validate()
  assert.equal(list().length,80)
  assert(Object.isFrozen(list()))
  assert(gzipSync(JSON.stringify(list()),{level:9}).length<=32768)
  for(const i of list()){
    assert(Object.isFrozen(i)&&Object.isFrozen(i.tags))
    assert.equal(lookup(i.key),i)
    assert.equal(new Set(i.tags).size,i.tags.length)
    assert(i.tags.includes(i.group))
  }
  for(const k of ['Cafe',' café','map:meal','missing','toString','__proto__','',null])assert.equal(lookup(k),undefined)
  const keys=tag=>list(tag).map(i=>i.key)
  assert.deepEqual(['food','shopping','services','transport','personal','phone'].map(k=>list().filter(i=>i.group===k).length),[16,16,16,16,10,6])
  assert.deepEqual(keys('parking'),['parking','garage','bike-rack','ev'])
  assert.deepEqual(keys('services').slice(16),['gas','ev','repair'])
  assert.deepEqual(keys('transit'),['bus-stop','ion-station','train-station','bus','tram'])
  for(const [tag,expected] of Object.entries({atms:['atm'],hospitals:['hospital'],washrooms:['washroom'],
    commitments:['commitment'],properties:['home','property'],unknown:[]}))assert.deepEqual(keys(tag),expected)
  assert.deepEqual(list('phone').map(i=>i.label),['Find work','Wallet','Local listings','Map','Weather','Activity'])
  assert.equal(lookup('cafe').label,'Café')
  assert.equal(lookup('ion-station').label,'ION station')
})

test('uncropped translations include both edges, and threshold is inclusive',()=>{
  const p=Array(256).fill(0)
  p[0]=127;p[15]=128
  assert.deepEqual(mask(p),{block:false,on:[15]})
  assert.equal(compare([{on:[0,15]},{on:[1]}]).closest.score,1)
  assert.equal(compare([{on:[0]},{on:[15]}]).closest.score,2)
})

test('tight outline bounds, useful ink and 28,440 distinct monochrome masks',()=>{
  const masks=list().map(({key,path})=>{
    const outline=new Path2D(path)
    const [x,y,r,b]=outline.computeTightBounds()
    assert(x>=1&&y>=1&&r<=15&&b<=15,key)
    assert(Math.max(r-x,b-y)>=10&&Math.min(r-x,b-y)>=6,key)
    const g=createCanvas(16,16).getContext('2d')
    g.fill(outline,'evenodd')
    const m=mask(g.getImageData(0,0,16,16).data.filter((_,i)=>i%4===3))
    assert(m.block&&m.on.length>=24&&m.on.length<=150,key+' '+m.on.length)
    return m
  })
  const {comparisons,closest}=compare(masks)
  assert.equal(comparisons,28440)
  assert(closest.score>=16,JSON.stringify(closest))
})

test('one provider, safe setup failure, abort, idempotent teardown and restart',()=>{
  const p=providers(),calls=[]
  let renderer
  const city={bindHandsetIcons(fn){
    assert.equal(renderer,undefined)
    renderer=fn
    calls.push('phone')
    return {refresh(){calls.push('refresh')},remove(){renderer=undefined;calls.push('remove phone')}}
  }}
  const start=(fail=false)=>{
    const ctrl=new AbortController(),cleanup=[]
    const instance=descriptor.setup({city,signal:ctrl.signal,get(id){
      assert.equal(id,'ui-framework')
      return {tokens,bind(kind,fn){
        const off=p.bind(kind,fn)
        calls.push(kind)
        return ()=>{calls.push('remove '+kind);off()}
      }}
    },onCleanup(fn){if(fail)throw Error('after bind');cleanup.push(fn)}})
    return {...instance,stop(){ctrl.abort();instance.teardown();cleanup.reverse().forEach(fn=>fn())}}
  }
  const off=p.bind('icon',()=>'existing')
  const failed=start()
  assert(!failed.service.available)
  assert.match(failed.service.diagnostic,/map-icon-set/)
  assert.deepEqual(failed.service.list(),[])
  assert.equal(failed.service.lookup('bank'),undefined)
  assert.equal(failed.service.render('bank',16,'standard',false),undefined)
  failed.stop()
  assert.equal(p.get('icon','map:bank'),'existing')
  off()
  assert.deepEqual(calls,[])
  const fault=start(true)
  assert.match(fault.service.diagnostic,/after bind/)
  assert.deepEqual(calls.splice(0),['icon','phone','remove phone','remove icon'])
  assert.equal(renderer,undefined)
  const a=start()
  assert.deepEqual(calls.splice(0),['icon','phone','refresh'])
  const first=renderer
  assert(a.service.available)
  assert.throws(()=>p.bind('icon',()=>{}))
  assert.equal(p.get('icon','map:bogus'),'map:bogus')
  assert.equal(p.get('icon','x:cafe'),'x:cafe')
  for(const args of [['cafe',14,'standard',false],['cafe',16,'sepia',false],['cafe',16,'contrast',1],['missing',32,'contrast',false]]){
    assert.equal(a.service.render(...args),undefined)
  }
  assert(!a.service.setStyle('standard'))
  assert(!a.service.setStyle('sepia'))
  assert(a.service.setStyle('contrast'))
  a.stop()
  assert.deepEqual(calls.splice(0),['refresh','remove phone','remove icon'])
  assert.equal(first(1),undefined)
  const b=start()
  a.stop()
  assert(!a.service.available&&b.service.available)
  assert.throws(()=>p.bind('icon',()=>{}))
  assert.notEqual(renderer,first)
  assert.equal(first(0),undefined)
  b.stop()
  assert.deepEqual(calls,['icon','phone','refresh','remove phone','remove icon'])
  assert.equal(renderer,undefined)
  p.bind('icon',()=>{})()
})

import {readFileSync} from 'node:fs'
import {entrances} from '../src/things/map-icon-set/campus.ts'
import {authorized,place,validView} from '../src/things/map-icon-set/placement.ts'
import {radar} from '../src/things/map-icon-set/views.ts'

test('survey join uses one first entrance and never transfers a classification on an ID alone',()=>{
  const c=JSON.parse(readFileSync('public/assets/campus.json'))
  const {records,skipped}=entrances(c.blocks)
  assert.deepEqual(skipped,[])
  assert.equal(records.length,119)
  assert.equal(new Set(records.map(r=>r.id)).size,119)
  assert.equal(records.filter(r=>Math.hypot(r.x-268.4,r.z+239.2)<104).length,35)
  for(const {id,x,z,key,name} of records){
    const b=c.blocks.find(v=>v.id===id)
    assert(lookup(key))
    assert.deepEqual([x,z],b.entries[0])
    assert.equal(b.name,name)
  }
  const b=c.blocks.find(b=>b.id===39606061)
  b.shop='A new tenant'
  c.blocks.find(b=>b.id===43250626).entries=[]
  assert.deepEqual(entrances(c.blocks).skipped,[39606061,43250626])
  assert.deepEqual(entrances().records,[])
})

const view={width:256,height:256,player:{x:0,z:0},clip:'rect',project:(x,y)=>({x,y}),exclusions:[]}
const row=(id,x,z,role)=>({id,x,z,role,key:'bank',name:String(id),permitted:true})
const ids=(records,v=view,surface='chart')=>place(surface,authorized(records),v).map(m=>m.record.id)

test('rank beats distance, ties use stable numeric or ASCII order, suppressed records stay in the list',()=>{
  const rows=[row('A',55,55),row('B',55,55),row(11,210,50),row(9,50,210),
    row('car',150,150,'owned-vehicle'),row('home',110,110,'home'),row('meeting',190,190,'commitment'),
    row('pin',230,230,'waypoint'),row('mine',55,55)]
  assert.deepEqual(ids(rows,{...view,selected:'mine'}),['mine','pin','meeting','home','car',9,11])
  assert.deepEqual(ids(rows.reverse()),['pin','meeting','home','car','A',9,11])
  const many=Array.from({length:10},(_,i)=>row(i,12+i*22,12))
  assert.equal(ids(many).length,8)
  assert.equal(ids(many,view,'phone-map').length,8)
  assert.equal(ids(many,view,'mini').length,4)
  const last=authorized([row('A',30,30),{...row('A',50,50),permitted:false},row(4,0,NaN),
    {...row(1,80,80),key:'unknown'},row(2,80,80),row(3,80,80)])
  assert(Object.isFrozen(last)&&last.every(Object.isFrozen))
  assert.deepEqual(last.map(r=>r.id),[1,2,3])
  assert.deepEqual(ids(last),[2])
})

test('CSS centres round once, full corners fit and two pixels of clearance are inclusive',()=>{
  const marks=place('mini',[row(1,43.49,43.5)],view)
  assert.deepEqual([marks[0].x,marks[0].y],[43,44])
  assert.deepEqual(ids([row(1,18,18),row(2,35,35),row(3,36,18)],view,'mini'),[1,3])
  assert.deepEqual(ids([row(1,11,12),row(2,12,12),row(3,33,12),row(4,34,12)]),[2,4])
  const circle={...view,width:76,height:76,clip:'circle'}
  assert.deepEqual(ids([row(1,38,38),row(2,65,38),row(3,66,38)],circle,'mini'),[1,2])
  for(const width of [0,Infinity,NaN,-10])assert.deepEqual(ids([row(1,80,90)],{...view,width}),[])
  assert(!validView({...view,project:null}))
  assert(!validView({...view,exclusions:[{x:NaN}]}))
  assert(validView(view))
})

test('radar rotates anchors only, reserving the inclusive label band and measured stroke',()=>{
  const g=createCanvas(384,384).getContext('2d')
  const hud={mini:{getContext:()=>g},mapProjection:{radarWidth:208},
    labels:[15,16,97,98].map(x=>({p:[x,0],text:'WWWW'}))}
  for(const side of [76,132,198]){
    const pose={x:0,z:0,yaw:Math.PI/2}
    const v=radar(hud,pose,side)
    assert.equal(v.exclusions.length,4)
    assert(v.exclusions[2].width>=32)
    if(side===198)assert(v.exclusions[2].width>32)
    assert.equal(v.project(104,0).y,side)
    assert.equal(radar(hud,{...pose,yaw:0},side).project(-104,0).x,0)
    assert.deepEqual(ids([row(1,0,0),row(2,-104,0),row(3,104,0)],v,'mini'),[])
  }
})
