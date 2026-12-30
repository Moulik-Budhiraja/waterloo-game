import test from 'node:test'
import assert from 'node:assert/strict'
import {nativeActivation,step,tabIndex,rise,queue,overlaps,position} from '../src/things/ui-framework/index.ts'

test('panel and elevator buttons leave both Enter keys and Space to native activation',()=>{
  for(const code of ['Enter','NumpadEnter','Space'])assert.equal(nativeActivation(code),true,code)
  for(const code of ['Tab','ArrowDown','Digit1','Numpad1','Escape','KeyE','KeyP','KeyM'])
    assert.equal(nativeActivation(code),false,code)
})

test('Tab enters from either end when focus is missing and wraps within the list',()=>{
  assert.equal(tabIndex(-1,4,false),0)
  assert.equal(tabIndex(-1,4,true),3)
  assert.equal(tabIndex(3,4,false),0)
  assert.equal(tabIndex(0,4,true),3)
  assert.equal(tabIndex(1,4,false),2)
  assert.equal(tabIndex(2,4,true),1)
  assert.equal(tabIndex(-1,0,false),-1)
  assert.equal(tabIndex(-1,0,true),-1)
})

test('directional focus stays in its row and skips disabled stops',()=>{
  const stops=[true,true,false,true,true,true,true]
  assert.equal(step(1,4,'ArrowRight',stops),3)
  assert.equal(step(3,4,'ArrowRight',stops),3)
  assert.equal(step(4,4,'ArrowLeft',stops),4)
  assert.equal(step(3,4,'ArrowDown',stops),3)
  assert.equal(step(5,4,'ArrowUp',stops),1)
  assert.equal(step(1,4,'ArrowDown',stops),5)
})
test('thumb clearance moves only an intersecting action',()=>{
  const a={x:116,y:321,width:88,height:44},stick={x:16,y:322,width:114,height:114}
  assert.equal(rise(a,[stick]),51)
  assert(!overlaps({...a,y:270},stick,8))
  assert.equal(rise({...a,x:196,y:199},[{...stick,y:198,width:90}]),0)
})
test('nested notifications finish in order, with isolated failure and teardown',()=>{
  const q=queue(),seen=[]
  const remove=q.subscribe(({type})=>{seen.push(type);if(type==='open')q.publish({type:'focus'})})
  q.subscribe(()=>{throw Error('broken consumer')})
  q.subscribe(({type})=>seen.push('other '+type))
  q.publish({type:'open'});remove();remove();q.publish({type:'close'})
  q.clear();q.publish({type:'stale'})
  assert.deepEqual(seen,['open','other open','focus','other focus','other close'])
})
test('stacked readouts clear the preceding wrapped line and the action cluster',()=>{
  const safe={x:12,y:12,width:936,height:516},size={x:0,y:0,width:192,height:66}
  const radar={x:12,y:300,width:114,height:114},action={x:430,y:380,width:100,height:44}
  const first=position('balance',size,safe,[],radar,action)
  const second=position('driving',size,safe,[first],radar,action)
  assert.equal(first.y,64)
  assert.equal(second.y,138)
  assert.equal(second.x,756)
})

import {moveCursor} from '../src/things/ui-framework/index.ts'
test('chart moves in CSS pixels and preserves fractions across resize and hidden layouts',()=>{
  const p=moveCursor([0,0],200,'Home',false)
  assert.deepEqual(moveCursor(p,200,'ArrowRight',true),[.55,.5])
  assert.deepEqual(moveCursor(p,400,'ArrowDown',false),[.5,.5025])
  assert.deepEqual(moveCursor([0,1],200,'ArrowLeft',false),[0,1])
  assert.deepEqual(moveCursor([.995,0],200,'ArrowRight',true),[1,0])
  assert.equal(moveCursor(p,0,'ArrowRight',true),p)
})

import {validItems} from '../src/things/ui-framework/index.ts'
import {navigate,providers} from '../src/things/ui-framework/panels.ts'

test('phone composer can Tab and Shift+Tab back into the draft',t=>{
  const previous=Object.getOwnPropertyDescriptor(globalThis,'document')
  const doc={activeElement:null}
  Object.defineProperty(globalThis,'document',{value:doc,configurable:true})
  t.after(()=>{
    if(previous)Object.defineProperty(globalThis,'document',previous)
    else delete globalThis.document
  })
  function control(tag,name){
    // Native tab stops, with no explicit tabindex attribute.
    return {name,tabIndex:0,getClientRects:()=>[{}],focus(){doc.activeElement=this},
      matches:selector=>selector.split(',').some(part=>part.trim()===tag)}
  }
  const draft=control('textarea','draft')
  const controls=[control('button','close'),draft,control('button','send'),control('button','back')]
  const panel={querySelectorAll:selector=>controls.filter(n=>n.matches(selector))}
  function cycle(reverse){
    draft.focus()
    return controls.map(()=>{
      navigate(panel,'Tab',reverse)
      return doc.activeElement.name
    })
  }
  assert.deepEqual([cycle(false),cycle(true)],[
    ['send','back','close','draft'],
    ['close','back','send','draft']
  ])
})
test('reject duplicate stable ids and invalid ranges before mounting',()=>{
  const range={type:'range',id:'time',label:'Time',min:0,max:1439,value:720,step:1}
  assert(validItems([range]))
  assert(!validItems([range,{...range,label:'Later'}]))
  for(const change of [{value:1440},{value:NaN},{step:0},{label:' '}])assert(!validItems([{...range,...change}]))
})
test('an expired provider cannot detach a replacement and faults are isolated',()=>{
  const p=providers()
  const remove=p.bind('text',s=>s.toUpperCase())
  assert.throws(()=>p.bind('text',()=>''),/provider/)
  assert.equal(p.get('text','floor'),'FLOOR')
  remove()
  p.bind('text',s=>'New '+s)
  remove()
  p.bind('icon',()=>{throw Error('missing')})
  assert.equal(p.get('icon','stop'),'stop')
  assert.equal(p.get('text','floor'),'New floor')
  p.clear()
  assert.equal(p.get('text','floor'),'floor')
})
