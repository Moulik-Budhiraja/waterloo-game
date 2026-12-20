// One live, unequal-width pair. Alternate identical solver passes, with
// or without lookup, sensing, the drive, collision grid and sound surfaces.
import assert from 'node:assert/strict'
import {fixture} from '../../../src/things/door-handling/district-fixture.mjs'
import {AudioService} from '../../../src/things/audio-system/index.ts'

function trial(run){
  let enabled=false
  const f=fixture({leftSwingWidth:.798},undefined,()=>enabled)
  const audio=f.ctx.sound.service=new AudioService()
  f.enter()
  const [l]=f.world.audit('Waterloo')
  assert.equal(f.world.request(l.key,l.revision,'visitor',1,'open').status,'accepted')
  const off=[],on=[],delta=[]
  function time(active){
    enabled=active
    const start=performance.now()
    if(active)f.world.district.prepare()
    f.run(2)
    return performance.now()-start
  }
  for(let i=-5;i<20;i++){
    const reverse=!!(i%2)
    const a=time(reverse),b=time(!reverse)
    if(i<0)continue
    off.push(reverse?b:a);on.push(reverse?a:b);delta.push(reverse?a-b:b-a)
  }
  assert(Math.abs(f.world.read(l.key).q-50/120/.48)<1e-7)
  f.close();audio.dispose()
  const p95=list=>[...list].sort((a,b)=>a-b)[18]
  if(run)console.log(JSON.stringify({site:'unequal pair',run,off:p95(off),on:p95(on),
    difference:p95(on)-p95(off),pairedDelta:p95(delta),samples:{off,on}}))
}
for(let i=0;i<=3;i++)trial(i)
