import test from 'node:test'
import assert from 'node:assert/strict'
import {seed} from '../tools/early-programs.mjs'
import {randomSeed} from '../src/things/weather-system/climate.ts'
import {probes} from '../src/things/weather-system/sandbox.ts'
import {condensation} from '../src/vapour.ts'

test('the recorder starts a game with sun, some cloud and steam',t=>{
  t.mock.method(crypto,'getRandomValues',a=>{
    assert(a instanceof Uint32Array&&a.length===1,'The recorder no longer finds the weather seed')
    return a.fill(seed)
  })
  const start=Date.parse('2026-10-06T13:00:00-04:00'),weather=probes().sandbox(randomSeed(),start)
  for(const minutes of [0,10,60]){
    const now=weather.at(start+minutes*60000)
    assert.equal(now.sky,'Partly cloudy')
    assert(now.cloud>.1&&now.cloud<.5)
    assert(condensation(now)>0)
  }
})
