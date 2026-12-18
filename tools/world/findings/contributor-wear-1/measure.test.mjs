// Offline audit of the inspected version, not an acceptance test for future art.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {busway as b} from '../../../../src/rail-line.ts'
import {point} from '../../../elevation.mjs'
import {Batch} from '../../../../src/mesh.ts'
import {surface} from '../../../../src/terminal.ts'
import {renderedTop} from '../../../city-geometry.mjs'
import {Ground} from '../../../../src/height.ts'

const read=path=>readFileSync(new URL('../../../../'+path,import.meta.url))
const ground=new Ground(new Uint8Array(read('public/assets/ground.bin')).buffer)
const h=(u,v)=>ground.at(...b.world(u,v))
const round=x=>+x.toFixed(3)
const mesh=new Batch()
for(const [a,z] of [[3.658,33],[33,68.4],[68.4,101.86],[101.86,143.446],[143.446,198.56]])surface(mesh,a,z)
const top=renderedTop(mesh)
const y=(u,v)=>top(...b.world(u,v))

// City 2019-09-01 installations. ID, longitude, latitude, top elevation.
// L61L-20 is a plain maintenance hole and stays out of the inlet count.
const assets=[
  ['CB-1169681',-80.5413791139013,43.4738408270073,336.01],
  ['L61L-16',-80.5410427069913,43.4738234720571,336.19],
  ['L61L-17',-80.5404062863749,43.474068866167,336.51],
  ['L61L-18',-80.5405028596036,43.4741779509015,336.51],
  ['L61L-19',-80.5400037807494,43.474372346616,336.76],
  ['CB-1169674',-80.5399213542925,43.4742606116852,336.76],
  ['CB-1169676',-80.539054864661,43.474725761114,337.23],
  ['CB-1169677',-80.5389838242719,43.4746308059505,337.23],
  ['L61L-20',-80.5390219440422,43.4746832423446,337.38]
]
test('City matches and independent outside drain control',()=>{
  const cache=JSON.parse(read('tools/streets-city.json')).drains
  const posts=JSON.parse(read('public/assets/campus.json')).streetPlan.posts.filter(p=>p[3]==='drain')
  assert.ok(posts.some(([x,z])=>Math.hypot(x+60.12,z+654.45)<.1))
  assert.equal(posts.filter(([x,z])=>{
    const [u,v]=b.uv(x,z)
    return u>=-42&&u<=202&&v>=-5&&v<=28
  }).length,0)
  for(const [id,lon,lat,rim] of assets){
    const [x,z]=point(lon,lat),[u,v]=b.uv(x,z)
    if(id.startsWith('CB'))assert.ok(cache.some(([a,c])=>Math.hypot(a-x,c-z)<.02))
    if(['L61L-16','L61L-17'].includes(id)){
      const d=Math.hypot(u-(id==='L61L-16'?4.1:61.8),v-19.2)
      assert.ok(d<2)
      console.log(id,'lid offset',round(d))
    }
    console.log(id,'xz',x,z,'uv',round(u),round(v),'top',rim,'grid + 330',round(h(u,v)+330))
  }
})
test('grid, rendered apron, actual panel and control',()=>{
  for(const u of [-42,-36,-25,4.1,20,61.8,72.9,107.2,198])
    console.log(u,'centre grid',round(h(u,10.5)))
  assert.ok(h(-25,10.5)-h(-36,10.5)>.36)
  for(const [u,n,s] of [[20,4,18.7],[107.2,3.8,19.3]]){
    console.log(u,'grid drop',round(h(u,n)-h(u,s)),'mesh drop',round(y(u,n)-y(u,s)))
    assert.ok(h(u,n)-h(u,s)>.17)
    assert.ok(Math.abs(y(u,n)-y(u,s)-.01217*(s-n))<1e-5)
  }
  assert.ok(y(61.8,18.7)-y(4.1,18.7)>.11)
  for(const u of [4.1,20,61.8]){
    const rise=y(u,19.3)-b.y(u,19.3)
    console.log(u,'cover sample above reference plane',round(rise))
    assert.equal(round(rise),u===4.1?.168:.16)
  }
})
