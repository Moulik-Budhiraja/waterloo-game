// Independent arithmetic for the proposed test inputs. Run with Node from source.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {load} from '../../wishlist.mjs'
const spec=readFileSync('design/specs/sports-equipment-physics.md','utf8').toLowerCase()
const baseline=JSON.parse(readFileSync(new URL('baseline.json',import.meta.url)))
const ids=load().filter(x=>x.deps.includes('sports-equipment-physics')).map(x=>x.id)
assert.deepEqual([...ids].sort(),baseline.consumers.sort())
for(const id of ids)assert(spec.includes(id.replace(/^sport-/,'')),id)
assert.equal(ids.length,52)
const air=(r,m,cd,s)=>.6*Math.PI*r*r*s*s*cd/m/120
function check(name,value,expected,tolerance=0.00001){
  assert(Math.abs(value-expected)<=tolerance,name+' '+value)
  console.log(name,value)
}
check('tennis drag per step',air(.0335,.057,.55,10),.01701)
check('tennis lift per step',air(.0335,.057,.30,10),.009278)
check('shuttle drag per step',air(.033,.005,.80,10),.273696)
check('disc lift per step',air(.137,.175,.15,10),.02527)
check('peak puck area',Math.hypot(2*.0381*.0254,Math.PI*.0381**2),.004954)
check('shuttle at 125 m/s',air(.033,.005,.80,125),42.765,.001)
check('puck impulse',.165*12*1.55,3.069)
check('stone impulse',1.9*2*19.5/2,37.05)
check('time to glass',(2-.021335)/100,.019787)
for(const [scale,v] of [[.5,3.52625],[1,4.6],[2,6.7475]]){
  check('serve '+scale,1.50*scale+.50*v-4.905*.25,2.57375*scale)
}
let y=2.54,v=0,bounced=false
for(let step=0;step<240;step++){
  const a=-9.81-.6*Math.PI*.0335**2*.55/.057*v*Math.abs(v)
  let t=1/120
  if(y+v*t+a*t*t/2<0){
    const h=(-v-Math.sqrt(v*v-2*a*y))/a
    v=-.77*(v+a*h)
    y=0
    t-=h
    bounced=true
  }
  if(bounced&&v+a*t<0){
    y-=v*v/(2*a)
    break
  }
  y+=v*t+a*t*t/2
  v+=a*t
}
assert(bounced&&y>=1.35&&y<=1.47)
check('tennis rebound',y,1.396,.001)
