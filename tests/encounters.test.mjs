import assert from 'node:assert/strict'
import test from 'node:test'
import {Encounters,character,inReach,carries,gap} from '../src/encounters.ts'

const street={wet:()=>false,blocked:()=>false,plan:{at:()=>undefined,floor:()=>0},height:()=>0}
const person=id=>({id,x:0,y:0,z:-.9,a:Math.PI,action:'walk'})
const player=()=>({x:0,y:0,z:0,elapsed:0})
function advance(e,p,seconds,world=street,seen=true){
  let hits=0
  for(let i=0;i<seconds*60;i++){
    p.elapsed+=1/60
    e.step(1/60,p,world,()=>seen,()=>hits++)
  }
  return hits
}
test('a swing can miss, be evaded, or draw a counterattack',()=>{
  const p=player(),r=person(2)
  assert.ok(inReach(p,0,r))
  assert.ok(!inReach(p,Math.PI,r))
  assert.ok(!inReach(p,0,{...r,z:-2}))
  for(const [id,seen,move,hit] of [[1,true,false,0],[2,true,false,1],[2,false,false,0],[2,true,true,0]]){
    const e=new Encounters(),p=player(),f=e.strike(person(id),0,false)
    assert.equal(f.mode,id===1?'run':'fight')
    if(move)p.z=6
    assert.equal(advance(e,p,1.2,street,seen),hit)
    if(id===1)assert.ok(gap(f,p)>2)
  }
})
test('a fallen owner, a loose satchel and a carried satchel are different states',()=>{
  const e=new Encounters(),r=person(4),p=player()
  assert.ok(carries(r)&&!carries(person(2)))
  for(let i=0;i<character(r.id).stamina;i++)e.strike(r,i*.51,false)
  assert.equal(e.active.get(r.id).mode,'down')
  assert.equal(e.bags.size,0)
  assert.ok(!e.drop(r.id,r,0,{...street,wet:()=>true}))
  assert.ok(e.drop(r.id,r,Math.PI,street))
  const bag=e.bags.get(r.id)
  assert.ok(!e.pickup({...p,z:7},bag))
  assert.ok(e.pickup(p,bag))
  assert.equal(e.carrying,r.id)
  assert.ok(!e.pickup(p,bag))
  advance(e,p,26)
  assert.equal(e.active.size,0)
  assert.equal(e.carrying,r.id)
})
test('the player can be knocked down and recover, fleeing people respect barriers',()=>{
  const e=new Encounters(),p=player(),f=e.strike(person(1),0,false)
  advance(e,p,1,{...street,blocked:()=>true})
  assert.equal(f.z,-.9)
  for(let i=1;i<=5;i++)assert.ok(e.damage(i))
  assert.ok(!e.damage(5.25))
  assert.equal(e.outUntil,9)
  assert.ok(e.damage(10.1))
  assert.equal(e.health,1)
  assert.equal(e.model.readBody().hp,5)
})
