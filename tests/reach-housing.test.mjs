import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local} from '../src/geo.ts'
import {station} from './reach-spots.mjs'
import {where} from './world.mjs'

const usual=[[-.2,.45],[0,.45],[.2,.45],[-.2,.6]]
function at(key,label,check,level=1){
  const s=station({l:where(key),level})
  try{
    const item=s.list.find(q=>q.label===label)
    assert(item,label)
    check(s,item,()=>usual.filter(([u,v])=>s.stand(item,u,v)&&s.prompted(item)&&s.press(item)))
  }finally{s.close()}
}

test('the Health Services ticket machine offers a number from every usual spot',()=>{
  at('HS','Take a number',(s,{part},works)=>{
    assert.deepEqual(works(),usual)
    // The hand goes over the ticket shelf, which still stops one from below.
    const out=new Vector3(Math.sin(part.yaw),0,Math.cos(part.yaw)),button=part.center.clone().addScaledVector(out,.06)
    const way=up=>s.solver.sweep({kind:'sphere',radius:.055},{position:part.center.clone().addScaledVector(out,.17).add({x:0,y:up,z:0}).toArray()},
      {position:button.toArray()},{test:h=>h.id.includes('/lens/')}).length
    assert.equal(way(0),0)
    assert.ok(way(-.2)>0)
  })
})

test('a counter rail lets the hand through, but a wall in the same place does not',()=>{
  const line=height=>(room,{center:{x,z},yaw})=>
    room.barriers.line(local(x,z,yaw,-.5,.14),local(x,z,yaw,.5,.14),.012,room.y,room.y+(height??room.h))
  const block=(room,{center:{x,z},yaw})=>room.block(...room.toRoom(local(x,z,yaw,0,.16)),1,.06,yaw-room.yaw,room.h)
  for(const [put,open] of [[line(1.6),true],[line(),false],[block,false]])at('HS','Take a number',(s,item,works)=>{
    put(s.room,item.part)
    assert.ok(usual.some(([u,v])=>s.stand(item,u,v)),'room to stand')
    assert.equal(works().length>0,open)
  })
})

test('a hand gets at food over the counter and behind its glass',()=>{
  for(const [key,label] of [['HLTH','Pick up a snack'],['HLTH','Order a bowl at Rolltation'],['HLTH','Fill water bottle']])
    at(key,label,(_,item,works)=>assert.ok(works().length>1,label))
})

test('the prompt shows from as far out as the card can reach',()=>{
  const s=station()
  try{
    const readers=s.list.filter(q=>/on board|PRESTO/.test(q.label))
    assert.ok(readers.length>=4,readers.length+' readers')
    for(const item of readers)for(const u of [-.3,-.2]){
      assert(s.stand(item,u,1.05)&&s.fit(item),item.label+' out of reach')
      assert(s.prompted(item),item.label+' hidden '+u)
    }
  }finally{s.close()}
})

test('a card tap counts at every point of a breath',()=>{
  const s=station()
  try{
    const item=s.list.find(q=>q.label==='Tap WatCard')
    let taps=0
    for(let i=0;i<12;i++){
      s.player.elapsed=10+i*.2
      for(const [u,v] of usual)if(s.stand(item,u,v)&&s.prompted(item)&&s.fit(item)){
        taps++
        assert(s.press(item),[u,v,i,...s.events].join(' '))
      }
    }
    assert.ok(taps>=12,taps+' taps')
  }finally{s.close()}
})

test('a fountain press counts at every point of a breath, with the arm almost folded',()=>{
  at('HS','Fill water bottle',(s,item)=>{
    for(let i=0;i<8;i++){
      s.player.elapsed+=.37
      assert(s.stand(item,-.2,.6)&&s.prompted(item)&&s.press(item),[i,...s.events].join(' '))
    }
  })
})

test('the ground outside does not stop a hand in a room below it',()=>{
  at('E2','Coutts passage',(s,item)=>{
    for(const [u,v] of [[-.4,.45],[-.4,.6]])assert(s.stand(item,u,v)&&s.prompted(item)&&s.press(item),[u,v,...s.events].join(' '))
  },0)
})
