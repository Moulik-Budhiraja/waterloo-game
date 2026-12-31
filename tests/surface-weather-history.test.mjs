import test from 'node:test'
import assert from 'node:assert/strict'
import {Film,approach} from '../src/things/surface-weather-layer/film.ts'
import {Winter,equilibrium,settle} from '../src/things/surface-weather-layer/winter.ts'

const bare={depth:0,freeze:false,thaw:false,measured:false}
function storm(seconds){
  const film=new Film(0,0,.71),winter=new Winter(0,bare)
  let seed=0xbba157
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=1;i<=seconds;i++){
    film.set(i*1000,i%2?.05+.28*random():.7+.28*random())
    winter.set(i*1000,{depth:.02+.15*random(),freeze:i%600<40,thaw:i%600>=500,measured:false})
  }
  return {film,winter}
}

// Integrate every interval from the initial deposit, even those the
// sampler can prove irrelevant after a complete soak, thaw or reset.
function compare(film,winter,A,B,T){
  let wet=film.initial*(film.absolute?1:A)
  const solid=equilibrium(winter.initial,A,B)
  for(const [i,row] of film.rows.entries())wet=approach(wet,row.supply*A,film.duration(i),T)
  for(const [i,row] of winter.rows.entries())settle(solid,row,A,B,winter.duration(i))
  assert.equal(film.sample(A,T),wet)
  const snow=winter.sample(A,B)
  assert.deepEqual(snow,solid)
  snow.snowDepthM=99
  snow.ice=99
  assert.deepEqual(winter.sample(A,B),solid)
}

test('an hour of changing rain and snow agrees with full integration after clock edits and previews',()=>{
  const {film,winter}=storm(3600)
  function check(f=film,w=winter){
    // The middle pairs have identical sums but different exposure and slope.
    for(const [a,b,t] of [[0,0,600],[.25,.75,300.25],[.5,.5,300],[.25,.75,300.25],[1,1,120]]){
      compare(f,w,a,b,t)
    }
  }
  check()
  const savedFilm=film.copy(),savedWinter=winter.copy()
  for(const instant of [3600016,3600831,3600683]){
    film.set(instant,film.rows.at(-1).supply)
    winter.set(instant,winter.rows.at(-1))
    check()
  }
  for(const [t,rain,front] of [
    [3601000,.91,{...bare,freeze:true}],[3601000,.04,{...bare,thaw:true}],
    [3599500,.18,{...bare,depth:.19}],[3601000,.1,{...bare,freeze:true}],
    [1800777,0,{...bare,measured:true,depth:.1}],[1800777,1,{...bare,thaw:true}],
    [2000000,0,bare],[-100,1,bare],
  ]){
    film.set(t,rain)
    winter.set(t,front)
    check()
  }
  check(savedFilm,savedWinter)
})

test('revisiting a sheltered surface replays only the new intervals, without rounding the open one twice',t=>{
  const {film,winter}=storm(3600)
  const wet=t.mock.method(film,'duration'),snow=t.mock.method(winter,'duration')
  const read=()=>[film.sample(.37,217),winter.sample(.37,.56)]
  const first=read()
  wet.mock.resetCalls()
  snow.mock.resetCalls()
  assert.deepEqual(read(),first)
  film.set(3600103,.29)
  winter.set(3600103,{...bare,depth:.13})
  read()
  assert.ok(wet.mock.callCount()<10&&snow.mock.callCount()<10)
  compare(film,winter,.37,.56,217)
})

test('a long sweep over distinct surface normals cannot change a revisited deposit',()=>{
  const {film,winter}=storm(80)
  compare(film,winter,.31,.59,417)
  for(let i=1;i<=4096;i++){
    const a=i/4096
    film.sample(a,120+a*480)
    winter.sample(a,a/2)
  }
  compare(film,winter,.31,.59,417)
  compare(film,winter,1,.5,600)
})
