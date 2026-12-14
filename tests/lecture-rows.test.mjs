import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Mesh,MeshBasicMaterial,PlaneGeometry,Texture} from 'three'
import {where} from './world.mjs'
import {floor,walk} from './routes.mjs'
import {deskClearance} from '../tools/survey/desk-clearance.mjs'
import {couttsAudit} from '../tools/survey/desk-rows.mjs'
import {pathClearance} from '../tools/survey/path-clearance.mjs'
import {deckSteps} from '../tools/survey/deck-steps.mjs'
import {doorSteps} from '../tools/survey/door-steps.mjs'
import {Furnishings} from '../src/furniture.ts'
import {Batch,WOOD} from '../src/mesh.ts'
import {roller} from '../src/lecture-screen.ts'
import {onStair,stairLength} from '../src/physics.ts'

const l=where('RCH')
test('All 125 straight desk rows follow the Coutts classroom photographs',()=>{
  const rows=couttsAudit()
  assert.equal(rows.length,19)
  assert.equal(rows.reduce((n,r)=>n+r.drawn.length,0),125)
  for(const q of rows){
    assert.equal(q.drawn.length,q.observed.length,'Room '+q.id)
    assert.ok(q.worst<4.7,'Missing or misplaced desk in '+q.id)
  }
  assert.ok(rows.reduce((n,r)=>n+r.mean,0)/rows.length<2.56)
})
function both(n,points){
  const route=points.map(([x,z])=>[x,z,'RCH',n])
  walk(route)
  walk(route.reverse())
}

test('Coutts rear doors meet the four short flights on their own landings',()=>{
  for(const [n,route] of [
    [1,[[-7.17,-6.78],[-7.17,-10.73],[-8.34,-10.73],[-8.776,-10.73],[-8.776,-10.15],[-14.123,-10.15]]],
    [1,[[-7.17,-6.78],[-7.17,-10.73],[-4.8,-10.73],[-4.304,-10.73],[-4.304,-10.15],[3.561,-10.15]]],
    [1,[[-7.17,5.551],[-7.17,9.22],[-8.24,9.22],[-9.51,9.22],[-9.51,8.52],[-18.652,8.52]]],
    [1,[[-7.17,5.551],[-7.17,9.22],[-4.91,9.22],[-3.612,9.22],[-3.612,8.52],[5.661,8.52]]],
    [2,[[-19.9,-6.509],[-19.9,-10.82],[-19.39,-10.82],[-18.75,-10.82],[-18.75,-10.061],[-10.071,-10.061]]],
    [2,[[6.741,5.779],[6.741,8.97],[6.22,8.97],[5.72,8.97],[5.72,8.512],[-1.33,8.512],[-3.11,8.512]]],
    [2,[[-3.132,6.335],[-3.132,8.441],[-1.751,8.441],[-2.422,10.157],[-3.771,11.204]]]
  ])both(n,route)
  for(const n of [1,2,3]){
    const q=doorSteps(floor(l,n))
    assert.ok(q.checked>18)
    assert.deepEqual(q.hits,[])
  }
})

test('Coutts 307 preserves both corridor doors and the break after row five',()=>{
  for(const x of [-16.622,-16.761,-16.483])
    both(3,[[-17.33,-6.415],[-17.33,-4.94],[x,-4.94],[x,3.413],[-17.33,3.413],[-17.33,4.901]])
})

test('The two aisles in each rectangular Coutts theatre reach the back deck',()=>{
  let count=0
  for(const n of [1,2,3]){
    const r=floor(l,n)
    for(const s of r.stairs){
      if(s.level!==n||s.lower!==n||s.rise<.4||s.rise>1.2||r.toRoom(s.bottom)[0]>10||stairLength(s)<2)continue
      const d=stairLength(s)
      both(n,[-.14,d*.5,d+.115].map(q=>r.toRoom(onStair(s,q))))
      count++
    }
  }
  assert.equal(count,18)
})

test('No classroom shell intersects the desk or the guard behind it',()=>{
  const m=new Batch(),items=new Furnishings()
  const seat=items.add('dc-swivel-coutts',0,0,0,0,.954)
  const r={m,items,chairOwners:new Map([[seat,'sample']])}
  m.box(0,.768,-.271,1,.042,.32,0xdeb874,WOOD)
  assert.equal(deskClearance(r).hits.length,1)
  const refs={RCH:[1,2,3],PSE:[4],BMH:[1],B1:[1],STC:[-1,1],E2:[1],PHY:[3],EIT:[1],DWE:[1,2,3]}
  let count=0
  for(const [key,levels]of Object.entries(refs))for(const n of levels){
    const {hits,counts}=deskClearance(floor(where(key),n))
    count+=Object.values(counts).reduce((a,b)=>a+b,0)
    assert.deepEqual(hits,[],key+' '+n+' '+JSON.stringify(hits.slice(0,3)))
  }
  assert.ok(count>4200)
})

test('Motor screens unroll independently from their housings with synchronized, stationary slides',()=>{
  const room={group:new Group(),cleanup:[]},map=new Texture()
  const slides=[2.15,3.42].map(y=>{
    const m=new Mesh(new PlaneGeometry(3.07,1.74),new MeshBasicMaterial({map}))
    m.position.set(1,y,4)
    return m
  })
  const tops=slides.map(m=>m.position.y+.87),move=roller(room,slides)
  assert.ok(slides.every(m=>!m.visible))
  for(const [dt,on]of [[.756,true],[.411,false],[.2,true],[2,true],[4,false]]){
    move(dt,on)
    const q=map.repeat.y
    assert.equal(map.offset.y,1-q)
    for(const [i,m]of slides.entries()){
      assert.ok(Math.abs(m.position.y+.87*m.scale.y-tops[i])<1e-6)
      assert.ok(Math.abs(room.group.children[i].position.y-tops[i]+q*1.74)<1e-6)
      assert.equal(m.visible,q>0)
    }
    if(dt===.756)assert.ok(Math.abs(q-.5)<1e-6)
    if(dt>1)assert.equal(q,Number(on))
  }
  for(const fn of room.cleanup)fn()
})

test('Passages 327 and 328 reach both stepped side aisles in the upper Coutts theatres',()=>{
  const routes=[]
  const approach=[[16.078,7.767],[16.808,8.924],[18.216,11.185],[20.987,15.289],[22.227,15.272]]
  const exits=[
    [[22.792,14.604],[22.428,14.536],[17.516,7.313],[16.977,6.478]],
    [[23.138,14.662],[25.883,12.231],[28.326,8.021],[30.025,3.655],[30.288,-.064],[20.775,-.093]]
  ]
  for(const s of [-1,1])for(const route of exits){
    const path=[...approach,...route].map(([x,z])=>[x,-.756+s*(z+.756)])
    both(3,path)
    routes.push(path.map(p=>[...p,'RCH',3]))
  }
  assert.deepEqual(pathClearance('RCH',routes),[])
  const top=floor(l,3),seats=top.items.entries.get('dc-swivel-fan')
  assert.equal(seats.length,318)
  for(const n of [1,2,3])assert.deepEqual(deckSteps(floor(l,n)).hits,[])
})
