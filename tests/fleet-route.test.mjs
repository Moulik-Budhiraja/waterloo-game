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

import {curb,drivewayCurb} from '../src/streets.ts'
import {local,wrap} from '../src/geo.ts'

// Sample the actual top edges emitted by the street renderer. Bucket by metre
// so all four swept treads can be checked against the whole corridor.
function curbGrid(original=false){
  const grid=new Map()
  const site={plan:{terrain:ground},add(x,z,build){
    if(x<130||x>430||z< -850||z> -215)return
    let face=0
    build({quad(a,b,c,d){
      if(face++%5!==3)return
      for(let j=0;j<=30;j++){
        const u=j/30
        const x=c[0]+u*(d[0]-c[0]),z=c[2]+u*(d[2]-c[2])
        const h=c[1]+u*(d[1]-c[1])-ground.at(x,z)
        if(h<.03)continue
        const id=Math.floor(x)*10000+Math.floor(z)
        if(!grid.has(id))grid.set(id,[])
        grid.get(id).push([x,z,h])
      }
    }})
  }}
  for(const line of data.streetPlan.curbs){
    const parts=!original&&drivewayCurb(line)
    if(!parts)curb(site,line)
    else{
      if(parts.before.length)curb(site,parts.before)
      curb(site,parts.flush,0)
      curb(site,parts.after)
    }
  }
  return grid
}
test('four tire paths clear raised curbs at both entrances and the neighbouring bay',()=>{
  const old=curbGrid(true),current=curbGrid()
  for(const [from,to] of [['plaza','shell'],['return','shell'],['shell','return'],['plaza','petro'],['petro','plaza']]){
    let yaw=stops[from][3]
    const hits=new Map(),control=[0,0,0,0]
    for(const {curve,length,reverse} of route(data.drives,from,to)){
      const n=Math.ceil(length/.05)
      for(let i=0;i<=n;i++){
        const {x,z}=curve.getPointAt(i/n),t=curve.getTangentAt(i/n)
        const target=Math.atan2(-t.x,-t.z)+(reverse?Math.PI:0)
        const speed=i*.05<155||length-i*.05<70?5:13
        const turn=1.4*.05/speed
        yaw+=Math.max(-turn,Math.min(turn,wrap(target-yaw)))
        for(let k=0;k<4;k++){
          const [u,v]=local(x,z,yaw,(k%2?1:-1)*(k<2?.7735:.7815),k<2?-1.35:1.35)
          for(let a=Math.floor(u-.29);a<=Math.floor(u+.29);a++)
          for(let b=Math.floor(v-.29);b<=Math.floor(v+.29);b++){
            const id=a*10000+b
            for(const [X,Z,h] of current.get(id)??[]){
              if(Math.hypot(X-u,Z-v)<.29)hits.set([Math.round(X),Math.round(Z),k].join(','),Math.round(h*1000))
            }
            if(to==='shell')for(const [X,Z,h] of old.get(id)??[]){
              if(Math.hypot(X-u,Z-v)<.11)control[k]=Math.max(control[k],h)
            }
          }
        }
      }
    }
    console.log(from,to,'raised crossings',Object.fromEntries(hits),'control mm',control.map(v=>Math.round(v*1000)))
    if(to==='shell')assert.ok(control.every(v=>v>.14))
    assert.equal(hits.size,0)
  }
})
