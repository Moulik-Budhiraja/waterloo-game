import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Ground} from '../src/height.ts'
import {Track} from '../src/rail-line.ts'
import {layovers} from '../src/terminal-plan.ts'
import {route} from '../src/fleet-route.ts'
import {stops} from '../src/fleet.ts'
const data=JSON.parse(readFileSync('public/assets/campus.json'))
const ground=new Ground(Uint8Array.from(readFileSync('public/assets/ground.bin')).buffer)
const tracks=[false,true].map(side=>new Track(data,ground,side))
for(const [from,to] of [['plaza','shell'],['shell','return'],['plaza','petro'],['petro','plaza']]){
  test(from+' to '+to+' follows Phillip without crossing rail or bus envelopes',()=>{
    let [x,,z]=stops[from],rail=Infinity,bus=Infinity,grade=0,n=0,profile
    for(const {curve,length} of route(data.drives,from,to)){
      const count=Math.ceil(length*4)
      for(let i=0;i<=count;i++){
        const q=curve.getPointAt(i/count)
        const ds=Math.hypot(q.x-x,q.z-z)
        assert.ok(ds<.32)
        if(ds>.01)grade=Math.max(grade,Math.abs(ground.at(x,z)-ground.at(q.x,q.z))/ds)
        ;({x,z}=q)
        if(z< -350&&z> -730)n++
        if(i%4)continue
        for(const track of tracks){
          const r=track.sample(track.nearest(x,z))
          const clearance=Math.hypot(x-r.x,z-r.z)-2.55-1.6
          if(clearance<rail){rail=clearance;profile=r.y}
        }
        for(const b of layovers)bus=Math.min(bus,Math.hypot(x-b.x,z-b.z)-2.55-Math.hypot(b.w,1.5))
      }
    }
    console.log({from,to,rail,profile,bus,grade})
    assert.ok(rail>0&&bus>0&&grade<.16&&n>1600)
    assert.ok(Math.hypot(x-stops[to][0],z-stops[to][2])<.001)
  })
}

test('cycle berths leave both Civic bays open',async()=>{
  const {paths}=await import('../src/cycle-paths.ts')
  for(const path of [paths[0],paths[2]]){
    for(const [x,,z] of [stops.plaza,stops.return]){
      assert.ok(Math.hypot(path[0][0]-x,path[0][1]-z)>4)
    }
  }
})
