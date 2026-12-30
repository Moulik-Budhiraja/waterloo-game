import test from 'node:test'
import assert from 'node:assert/strict'
import {stage} from '../src/things/surface-weather-layer/shader.ts'
import {centre,distance} from '../src/things/surface-weather-layer/film.ts'

test('the local test patch and the scene share one drying history loop',()=>{
  const layer=stage.slice(stage.indexOf('vec4 swLayer('),stage.indexOf('float swFilm('))
  assert.equal(layer.match(/\bswIntegrate\s*\(/g)?.length,1)
  assert.match(layer,/\bswTest\b/)
  assert.match(layer,/\bswStart\b/)
})

test('drying keeps every cell that can reduce the one-metre cutoff',()=>{
  const f=Math.fround
  const offsets=[0,.4,.49999,.5,.50001,1,1.49999,1.5,1.50001,1.6,1.99999]
  for(const base of [-65536,-65534,-184,-2,0,962,65534,65536]){
    for(const u of offsets)for(const v of offsets){
      const x=f(base+u),z=f(base+v),a=Math.floor(.5*x),b=Math.floor(.5*z)
      const local=Math.max(Math.abs(x),Math.abs(z))<65536
      const seed=(Math.imul(a,3881)^Math.imul(b,1709))>>>0
      let best=1
      for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){
        const excluded=local&&(i<a&&x-2*a>=.5||i>a&&x-2*a<=1.5||
          j<b&&z-2*b>=.5||j>b&&z-2*b<=1.5)
        if(excluded){
          // Even the closest possible rounded centre is outside the cutoff.
          const dx=Math.max(0,f(2*i+.6)-x,x-f(f(2*i+.6)+f(.8)))
          const dz=Math.max(0,f(2*j+.6)-z,z-f(f(2*j+.6)+f(.8)))
          assert.ok(Math.max(dx,dz)>1)
          continue
        }
        const [cx,cz]=centre(i,j,seed)
        best=Math.min(best,(cx-x)**2+(cz-z)**2)
      }
      assert.equal(Math.sqrt(best),Math.min(1,distance(x,z,seed)))
    }
  }
})
