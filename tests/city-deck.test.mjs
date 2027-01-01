import {test} from 'node:test'
import assert from 'node:assert/strict'
import {phys,ground,site,plan} from './world.mjs'
import {local,inRing} from '../src/geo.ts'
import {heightsTower,heightsDeck} from '../src/west-heights-plan.ts'
import {terminalRoofs} from '../src/terminal-plan.ts'
import {Walker} from '../src/physics.ts'
import {Encounters} from '../src/encounters.ts'
import {parkingDeck,deckLocal,deckLevel,deckPoint,deckStairs,deckWalk,deckHeadroom,deckOutline,rampLevel} from '../src/city-deck.ts'

function walk(points,y,maxSlope=.68){
  const w=new Walker()
  w.teleport(points[0][0],y,points[0][1],0)
  for(const [x,z] of points.slice(1)){
    const frames=Math.ceil((Math.hypot(x-w.x,z-w.z)*.69+1.2)*60)
    for(let i=0;i<frames;i++){
      const d=Math.hypot(x-w.x,z-w.z)
      if(d<.045)break
      const a=Math.atan2(w.x-x,w.z-z),h=w.y
      w.tick(1/60,{right:0,forward:Math.min(1,d*3),run:false,jump:false},a,phys)
      assert.ok(Math.abs(w.y-h)<.034*maxSlope+.016,'Jumped from '+h+' to '+w.y+' near '+[w.x,w.z])
      assert.ok(phys.roof(w.x,w.z,w.y)>w.y+1.885,'Hit ceiling')
    }
    assert.ok(Math.hypot(x-w.x,z-w.z)<.048,'Stuck at '+[w.x,w.y,w.z]+' heading to '+[x,z]+' near '+deckLocal(w.x,w.z))
  }
  return w
}
test('go up and down the exposed ramp, return beneath its elevated cross aisle and jump below the deck',()=>{
  const deck=plan.layouts.find(l=>l.b.id===parkingDeck)
  assert.equal(deck.b.city.style,'deck')
  const pos=v=>deckPoint(36.83,v)
  const route=[-4.6,3.2,14.4,61.72,85.12].map(pos)
  const top=walk(route,ground.at(...route[0]),.27)
  assert.ok(Math.abs(top.y-deckLevel)<.01)
  const bottom=walk(route.toReversed(),top.y,.27)
  assert.ok(Math.abs(bottom.y-ground.at(...route[0]))<.02)
  const p=pos(6)
  bottom.teleport(p[0],ground.at(...p),p[1],0)
  for(let i=0;i<84;i++){
    bottom.tick(1/60,{right:0,forward:0,run:false,jump:i===0},0,phys)
    assert.ok(bottom.y+1.85<=18.421)
  }
  assert.ok(bottom.grounded)
})
test('three folded staircases have separate upper and lower approaches and a passable mid landing',()=>{
  for(const core of deckStairs){
    const {u,v,a,base}=core
    const p=(x,z)=>deckPoint(...local(u,v,a,x,z))
    const path=[p(-.89,4.133),p(-.89,1.845),p(-.89,-2.58),p(.89,-2.58),p(.89,1.854),p(.89,4.133)]
    const w=walk(path,base)
    assert.ok(Math.abs(w.y-deckLevel)<.017)
    const r=walk(path.toReversed(),deckLevel)
    assert.ok(Math.abs(r.y-base)<.04)
  }
})
test('both decks carry vehicles, with the ones on the incline banked to the concrete',()=>{
  const parked=site.cars.filter(c=>inRing(c.x,c.z,deckOutline))
  let above=0,below=0,mid=0
  for(const {x,y,z,matrix} of parked){
    const [u,v]=deckLocal(x,z)
    if(u>28.2&&u<45.3&&v>11&&v<65){
      assert.ok(Math.abs(rampLevel(v)-y)<.012)
      const e=matrix.elements
      assert.ok(Math.abs(Math.hypot(e[4],e[6])-.06)<.002)
      mid++
    }else if(y>18){
      assert.ok(Math.abs(deckWalk(x,z,y)-y)<.013);above++
    }else{
      assert.ok(deckHeadroom(x,z,y)>y+2)
      assert.ok(Math.abs(y-ground.at(x,z))<.055);below++
    }
  }
  assert.ok(mid>=14&&above>40&&below>32,[mid,above,below].join('/'))
})

test('walkable approaches under raised structures clear the drawn ceilings, beams and stair landings',async()=>{
  const {overhead}=await import('../tools/survey/soffit.mjs')
  for(const [near,spacing] of [[true,.349],[false,.391]]){
    const results=overhead(spacing,near)
    assert.ok(results.length>=42)
    // Waterloo Heights used to double-count the covered garage as a
    // second apartment block. Check its actual exposed ceilings apart
    // from the other structures so an overlap cannot mask a lost route.
    const others=results.filter(q=>q.id!==heightsTower&&q.id!==heightsDeck)
    const areaOf=rows=>rows.reduce((n,a)=>n+a.over,0)*spacing**2
    // The seven terminal shells were once empty groups in this test.
    // Check each one, then bound the rest of the neighbourhood separately.
    assert.equal(terminalRoofs.length,7)
    for(const roof of terminalRoofs){
      const q=others.find(r=>r.id===roof.id)
      assert.ok(q&&q.over*spacing**2>(roof.platform===4?229:154)&&q.min>2.46,JSON.stringify(q))
    }
    const outside=others.filter(q=>!terminalRoofs.some(r=>r.id===q.id))
    const deck=outside.find(q=>q.id===parkingDeck),math=outside.find(q=>q.name==='M4')
    assert.ok(deck&&deck.over*spacing**2>6425&&deck.min>2.41,JSON.stringify(deck))
    assert.ok(math&&math.over*spacing**2>1380&&math.min>2.07,JSON.stringify(math))
    assert.ok(areaOf(outside.filter(q=>q!==math&&q!==deck))>1252)
    assert.ok(areaOf(others)>10260)
    for(const [id,area] of [[heightsTower,305],[heightsDeck,840]]){
      const q=results.find(r=>r.id===id)
      assert.ok(q&&q.over*spacing**2>=area&&q.min>2.25,JSON.stringify(q))
    }
    assert.deepEqual(results.filter(a=>a.error),[])
  }
})
test('a satchel is dropped on the storey its carrier stands on, wherever the player is',()=>{
  const [x,z]=deckPoint(36.83,85.12),below=ground.at(x,z)
  for(const y of [deckLevel,below])for(const player of [deckLevel,below]){
    const e=new Encounters()
    phys.walkY=player
    assert.ok(e.drop(4,{x,y,z},0,phys),'from '+y+' with the player at '+player)
    assert.ok(Math.abs(e.bags.get(4).y-y)<.21)
  }
})
