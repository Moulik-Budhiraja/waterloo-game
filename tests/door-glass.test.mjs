import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshLambertMaterial} from 'three'
import {aperture} from '../src/aperture.ts'
import {Architecture} from '../src/buildings.ts'
import {Envelope,exterior,windows} from '../src/things/audio-system/panes.ts'
import {plan,venues} from './world.mjs'

const architecture=()=>new Architecture(plan,{walls:new MeshLambertMaterial({side:DoubleSide}),poster:{sign(){}}})
const area=p=>Math.hypot(p.b[0]-p.a[0],p.b[1]-p.a[1])*(p.top-p.base)
// Does a pane cross the strip a 0.31 m body walks through an opening?
function crosses(p,d){
  if(p.top<d.y+.25||p.base>d.y+1.7)return false
  const s=Math.sin(d.yaw),c=Math.cos(d.yaw)
  const [a,b]=[p.a,p.b].map(([x,z])=>[(x-d.center[0])*c-(z-d.center[1])*s,(x-d.center[0])*s+(z-d.center[1])*c])
  let lo=0,hi=1
  for(const [k,half] of [[0,d.width/2-.31],[1,1.2]]){
    const run=b[k]-a[k]
    if(Math.abs(run)<1e-9){if(Math.abs(a[k])>half)return false;continue}
    const t=[-half,half].map(e=>(e-a[k])/run)
    lo=Math.max(lo,Math.min(...t));hi=Math.min(hi,Math.max(...t))
  }
  return lo<=hi
}

test('no window glass stands in any entrance, near or far',()=>{
  const arch=architecture()
  let doors=0,panes=0
  for(const l of venues)for(const near of [true,false]){
    const {group,panels}=arch.make(l,near),list=exterior.get(group)??[]
    panes+=list.length
    for(const [i,d] of panels.entries()){
      doors++
      assert.ok(!list.some(p=>crosses(p,d)),(l.b.ref||l.b.shop||l.b.id)+' door '+(i+1)+(near?'':' far'))
    }
  }
  assert.ok(doors>400&&panes>30000,doors+' doors, '+panes+' panes')
})
test('a doorway leaves the rest of its window, in pieces that keep the number it was drawn with',()=>{
  const panes=[],m=new Envelope(panes),glass=new Envelope(panes,true)
  // Three windows 3 m wide and one 5 m behind them. The door spans the first joint.
  const start=glass.indices.length
  for(const x of [-3,0,3])glass.face(x,1.5,0,3,3,0)
  glass.face(-1.5,1.5,-5,3,3,0)
  aperture(glass,start,{x:-1.5,z:0,y:0,yaw:0,w:2},.4,2.1)
  assert.deepEqual([...windows(panes)].map(([of,parts])=>[of,parts.length]),[[0,2],[1,2],[2,1],[3,1]])
  const whole=[...windows(panes).values()].map(parts=>parts.reduce((n,p)=>n+area(p),0))
  for(const [i,left] of [9-2.1,9-2.1,9,9].entries())assert.ok(Math.abs(whole[i]-left)<1e-9,'Window '+i+' keeps '+whole[i])
  // A window cut away entirely gives its number to nobody.
  const next=glass.indices.length
  glass.face(20,1,0,1,1,0)
  aperture(glass,next,{x:20,z:0,y:0,yaw:0,w:2},.4,2.1)
  m.face(30,1,0,1,1,0,2);glass.face(40,1,0,1,1,0)
  assert.deepEqual([...windows(panes).keys()],[0,1,2,3,5])
  // A later cut leaves the faces drawn before its own start alone.
  const count=panes.length,last=glass.indices.length
  aperture(glass,last,{x:3,z:0,y:0,yaw:0,w:1})
  assert.equal(panes.length,count)
})
