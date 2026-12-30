import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createClock} from '../../../src/things/game-clock/index.ts'
import {day} from '../../../src/things/game-clock/calendar.ts'
import {install} from '../../../src/things/seasonal-phenology/index.ts'
import {probes} from '../../../src/things/weather-system/sandbox.ts'
import {inventory} from '../../../src/things/seasonal-phenology/inventory.ts'
import {load} from '../../world/wishlist.mjs'
import {contracts} from './readers.mjs'
import {pairs,verify} from './survey.mjs'

const july=Date.UTC(2026,6,26,16),august=Date.UTC(2026,7,15,16),october=Date.UTC(2026,9,15,16)
function setup(t,epoch=august,options={}){
  const clock=createClock(epoch)
  const q=install(clock,options)
  q.setDepartures(0,0)
  t.after(()=>{q.stop();clock.stop()})
  return {...q,...q.service,clock}
}

test('the rolling fortnight is elapsed time and the fallback recovers symmetrically',t=>{
  const q=setup(t)
  for(const [offset,liquidMm,S] of [[0,0,1],[2.5,5,1],[6.25,12.5,.5],[10,20,0],[14,28,0]]){
    for(const direction of [1,-1]){
      const g=q.ground('turf',q.at(july+day*offset*direction))
      assert.equal(g.liquidMm,liquidMm)
      assert.equal(g.S,S)
      assert.equal(g.inferred,true)
      assert.equal(g.growth,1-S)
      assert.equal(g.state,S>=.5?'dry':'growing')
    }
  }
  assert.equal(q.ground('turf').liquidMm,28)
})

test('site history replaces the city, irrigation, saturation and inundation stay local',t=>{
  const q=setup(t),surface=(site,key='turf')=>q.ground(key,q.current(),site)
  for(const [mm,S] of [[0,1],[5,1],[12.5,.5],[20,0],[40,0]]){
    q.setWater(mm)
    assert.equal(surface().S,S)
    assert.equal(surface({liquidMm:12.5}).growth,.5)
    assert.equal(surface({irrigationMm:15}).S,mm===0?1/3:0)
    assert.equal(surface({inundated:true},'sedge').S,0)
    assert.equal(surface({inundated:true}).S,S)
    for(const key of ['soil','gravel','path','sealed']){
      assert.equal(surface({},key).S,S)
      assert.equal(surface({},key).growth,0)
    }
    assert.equal(surface({},'oak').growth,1)
    assert.equal(q.plant('oak').cover,1)
  }
  assert.equal(surface({irrigationMm:Number.MAX_VALUE,liquidMm:Number.MAX_VALUE}).waterMm,40)
  const before=q.current()
  for(const n of [-1,NaN,Infinity,null,'2']){
    assert.throws(()=>q.setWater(n),RangeError)
    assert.throws(()=>surface({liquidMm:n}),RangeError)
    assert.throws(()=>surface({irrigationMm:n}),RangeError)
  }
  assert.throws(()=>surface({inundated:1}),RangeError)
  assert.throws(()=>surface({rain:1}),RangeError)
  assert.throws(()=>surface({},'pavement-typo'),RangeError)
  assert.equal(before,q.current())
})

test('natural liquid includes freezing rain once, no recursion, off-season or per-site calls',t=>{
  const q=setup(t),calls=[],notices=[]
  q.subscribe('reader',s=>notices.push(s.revision))
  const remove=q.supplyHistory('weather-system',(a,b)=>{
    calls.push([a,b])
    assert(q.ground('turf',q.at(b)).inferred)
    return {waterMm:17,liquidMm:12.5,freezingLiquidMm:4,newSnowCm:4.5}
  })
  assert.throws(()=>q.supplyHistory('second',()=>({liquidMm:0})),RangeError)
  for(const [date,melt] of [['02-28',false],['03-01',true],['04-30',true],['05-01',false],['09-16',false]]){
    const s=q.at(q.clock.resolve('2026-'+date,0)[0])
    const g=q.ground('turf',s)
    assert.equal(g.melt,melt)
    assert.equal(g.U,0)
  }
  assert.equal(q.ground('turf',q.current(),{liquidMm:2}).S,1)
  assert.equal(calls.length,0)
  assert.equal(q.ground('turf').S,.5)
  assert.equal(q.ground('meadow').S,.5)
  assert.equal(q.ground('corn',q.at(july)).S,.5)
  assert.equal(q.ground('corn').S,.5)
  assert.deepEqual(calls,[[august-14*day,august],[july-14*day,july]])
  remove();remove()
  assert.equal(notices.length,2)
  assert.equal(q.ground('turf').inferred,true)
  for(const invalid of [()=>({liquidMm:-1}),()=>({liquidMm:Infinity}),()=>null,()=>{throw Error('offline')}]){
    const release=q.supplyHistory('weather-system',invalid)
    remove()
    assert(q.ground('turf').inferred)
    release()
  }
  q.stop()
  assert.throws(()=>q.ground('turf'),{name:'AbortError'})
  assert.throws(()=>q.setWater(1),{name:'AbortError'})
})

test('survey vocabulary, aliases, conflicts, type-only fallbacks and centre probes in either order',t=>{
  const q=setup(t,october)
  const {tiles,trees}=JSON.parse(readFileSync('public/assets/campus.json'))
  const input={pairs,tiles:[...new Set(tiles)].sort(),trees}
  const a=inventory(q.service,input)
  verify(a,input.trees,input.tiles)
  for(const k in input)input[k]=input[k].toReversed()
  const b=inventory(q.service,input)
  verify(b,input.trees,input.tiles)
  for(const k of ['rows','centres','identities'])b[k].reverse()
  assert.deepEqual(a,b)
  const names=new Set(q.keys().flatMap(key=>q.profile(key).aliases))
  for(const [,latin,common] of pairs)for(const label of [latin,common])
    if(label&&!['unknown','UNKNOWN','SPECIES NOT FOUND'].includes(label))assert(names.has(label),label)
  for(const r of a.identities){
    if(r.latin?.includes("'"))assert.equal(r.evidence,'latin',r.latin)
    if(r.key==='deciduous')assert(r.inferred)
    if(r.latin?.startsWith('Acer platanoides'))assert.equal(q.plant(r.key).K,0)
  }
  assert.equal(q.identify({latin:"  GINGKO biloba  'PRINCETON SENTRY' "}).key,'princeton-sentry')
  assert.equal(q.identify({common:'Ironwood'}).key,'ironwood')
  assert(!q.identify({latin:'Amelanchier canadensis',common:'Serviceberry'}).conflict)
  assert(q.identify({latin:'Tilia cordata',common:'Basswood'}).conflict)
  for(const latin of ['Larix','Larix decidua','Metasequoia','Metasequoia glyptostroboides']){
    const key=q.identify({latin,type:2}).key
    assert.equal(q.plant(key,q.at(Date.UTC(2026,11,1))).cover,0)
  }
})

test('each declared reader exercises its assigned channels and retires temporary registrations',t=>{
  const q=setup(t,october),keys=q.keys()
  const ids=load().filter(r=>r.deps.includes('seasonal-phenology')).map(r=>r.id)
  assert.deepEqual(Object.keys(contracts(ids,q.service)),ids)
  assert.deepEqual(q.keys(),keys)
})

test('normalized inventory keys take priority without dropping a cultivar or upgrading an uncertain group',t=>{
  const q=setup(t)
  const id=q.identify({id:'acer-saccharum',latin:'Acer platanoides',common:'Maple, norway'})
  assert.equal(id.key,'sugar-maple')
  assert(id.conflict)
  for(const [speciesKey,cultivarKey] of [['acer-saccharum','green-mountain'],['acer-x-freemanii','autumn-blaze'],
    ['ginkgo-biloba','princeton-sentry']]){
    const result=q.identify({speciesKey,cultivarKey})
    assert.equal(result.evidence,'inventory')
    assert.equal(result.key,cultivarKey)
  }
  assert(q.identify({id:'acer-soft-maple'}).inferred)
  assert(q.identify({speciesKey:'amelanchier'}).inferred)
  assert.equal(q.identify({latin:'Acer × freemanii ‘Autumn Blaze’'}).key,'autumn-blaze')
})

test('summer ramps and civil melt boundaries stay fixed through thermal changes and year rollover',t=>{
  const q=setup(t)
  const march=q.clock.resolve('2026-03-01',0)[0],may=q.clock.resolve('2026-05-01',0)[0]
  for(const departure of [-2,0,2]){
    q.setDepartures(departure,departure)
    q.setWater(0)
    for(const [time,melt] of [[march-1,false],[march,true],[may-1,true],[may,false]]){
      assert.equal(q.ground('gravel',q.at(time)).melt,melt)
    }
    for(const [month,first,last] of [[6,0,1],[9,1,0]]){
      const start=Date.UTC(2026,month-1,1,16)
      for(const [d,s] of [[0,first],[7,.5],[14,last]]){
        const g=q.ground('turf',q.at(start+d*day))
        assert.equal(g.U,s)
        assert.equal(g.S,s)
      }
    }
    assert.equal(q.ground('turf',q.at(Date.UTC(2026,3,25,16))).growth,(31+2*departure)/37)
    const year=q.clock.resolve('2027-01-01',0)[0]
    assert.equal(q.between('oak',year-1,year).leaf,0)
  }
})

test('history input revisions coalesce, do not evict live samples on pin-only changes and retire on stop',t=>{
  let trigger,mm=5,off=0
  const q=setup(t,august,{environment:{
    current:()=>({instant:august}),subscribe(_id,fn){trigger=fn;return ()=>off++}
  }})
  const remove=q.supplyHistory('history',()=>({liquidMm:mm}))
  const events=[]
  q.subscribe('audit',()=>events.push(q.ground('lawn').S))
  const before=q.current(),tree=q.plant('oak')
  assert.equal(q.ground('lawn').S,1)
  trigger({instant:august})
  assert.equal(q.current(),before)
  assert.equal(q.plant('oak'),tree)
  mm=20
  trigger({instant:august})
  assert.deepEqual(events,[0])
  q.setWater(0)
  trigger({instant:august})
  q.clearOverrides()
  assert.deepEqual(events,[0,1,0])
  q.stop();remove();trigger({instant:july})
  assert.equal(off,1)
  assert.deepEqual(events,[0,1,0])
})

test('fresh worlds can differ, but a restored weather seed gives identical natural history across travel dates',t=>{
  const qa=probes()
  t.after(()=>qa.stop())
  function history(weather,instants){
    const q=setup(t)
    const off=q.supplyHistory('weather-system',weather.totals)
    const rows=instants.map(time=>{
      const result=q.ground('turf',q.at(time))
      assert.equal(result.source,'weather-system')
      assert.equal(result.liquidMm,weather.totals(time-14*day,time).liquidMm)
      return result
    })
    off()
    return rows
  }
  const times=[july,august,july+1234567,august+day]
  const initial=qa.sandbox(17,august)
  const saved=initial.save(),before=history(initial,times)
  const fresh=qa.sandbox(42,august)
  assert.notDeepEqual(history(fresh,times),before)
  const restored=qa.sandbox(42,august,{bytes:JSON.stringify({version:1,data:saved})})
  assert.deepEqual(history(restored,times.toReversed()).reverse(),before)
})
