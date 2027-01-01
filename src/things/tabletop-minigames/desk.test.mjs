import test from 'node:test'
import assert from 'node:assert/strict'
import {Controls} from '../../input.ts'

function setup(t,{locked=false}={}){
  class Node extends EventTarget{
    classList={names:new Set(),toggle(name,on){if(on)this.names.add(name);else this.names.delete(name)}}
    firstElementChild={style:{transform:''}}
    after(){}focus(){}
    setPointerCapture(id){this.capture=id}
    hasPointerCapture(id){return this.capture===id}
    releasePointerCapture(){this.capture=undefined}
    getBoundingClientRect(){return {x:0,y:0,left:0,top:0,width:200,height:100}}
  }
  const nodes=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id)}
  const body=new Node(),exits=[]
  const globals={innerWidth:200,innerHeight:100,HTMLElement:class {},HTMLButtonElement:class {},HTMLInputElement:class {},window:new EventTarget(),
    document:Object.assign(new EventTarget(),{body,hidden:false,hasFocus:()=>true,getElementById:get,createElement:()=>new Node(),
      exitPointerLock(){exits.push(1);document.pointerLockElement=null;document.dispatchEvent(new Event('pointerlockchange'))}})}
  globals.window.setTimeout=setTimeout
  Object.assign(globalThis,globals)
  t.after(()=>{for(const k of Object.keys(globals))delete globalThis[k]})
  let paused=false
  const turned=[],cam={views:{active:undefined},camera:{aspect:2},options:{touch:1},arrows(){},interrupt(){},rotate:(...a)=>turned.push(a)}
  const c=new Controls(cam,()=>paused,()=>{},()=>{}),edges=[],log=[]
  c.permits=()=>true
  c.activity={read:()=>({})}
  c.arbitration={enabled:true,edge:(slot,down,control)=>edges.push([slot,down,control]),cancel(){},
    service:{cancelControl:(slot,_,control,why)=>edges.push([slot,'cancel',control,why]),tap(){edges.push(['tap']);return ()=>edges.push(['tapped'])}}}
  const scene=get('scene')
  if(locked){
    scene.requestPointerLock=()=>{document.pointerLockElement=scene;document.dispatchEvent(new Event('pointerlockchange'))}
    scene.dispatchEvent(Object.assign(new Event('mousedown'),{button:0}))
  }
  const fire=(node,type,more={})=>{
    const e=Object.assign(new Event(type,{cancelable:true}),more)
    if(more.over)Object.defineProperty(e,'target',{value:more.over})
    node.dispatchEvent(e)
    return e
  }
  const key=(type,code,more)=>fire(window,type,{code,...more})
  const bind=()=>c.bindDesk({point:(x,y)=>log.push(['point',x,y]),step:(x,y)=>log.push(['step',x,y]),axes:(x,y,dt)=>log.push(['axes',x,y,dt])})
  return {c,cam,scene,get,body,edges,log,turned,exits,fire,key,bind,pause:v=>{paused=v}}
}
test('a surface takes the walking keys and Space, and gives them back',t=>{
  const s=setup(t),off=s.bind(),walking=()=>!s.body.classList.names.has('at-table')
  assert(!walking())
  s.key('keydown','KeyD');s.key('keydown','KeyD',{repeat:true});s.key('keydown','Space')
  const input=s.c.tick(.1,s.cam)
  assert.deepEqual([input.right,input.forward,input.jump,input.jumpHeld],[0,0,false,false])
  assert.deepEqual(s.log,[['step',1,0],['axes',1,0,.1]])
  s.key('keyup','Space');assert.deepEqual(s.edges,[['primary',true,'Space'],['primary',false,'Space']])
  // A key still down when the game ends must not walk the player out of the chair.
  off();assert(walking());assert.equal(s.c.tick(.1,s.cam).right,0)
  s.key('keydown','KeyA');assert.equal(s.c.tick(.1,s.cam).right,-1)
  s.key('keydown','Space');assert.equal(s.c.input.jump,true);assert.equal(s.edges.length,2)
})
test('a key let go of by Command stays let go of when the game ends',t=>{
  const s=setup(t),off=s.bind(),command=()=>s.key('keyup','MetaLeft',{key:'Meta'}),again=code=>s.key('keydown',code,{repeat:true})
  // Still held during the game, it carries on.
  s.key('keydown','KeyW');command();s.c.tick(.1,s.cam);assert.equal(s.log.at(-1)[2],0)
  again('KeyW');s.c.tick(.1,s.cam);assert.equal(s.log.at(-1)[2],1)
  command();off();again('KeyW');again('Space');const input=s.c.tick(.1,s.cam)
  assert.deepEqual([input.forward,input.jump,input.jumpHeld],[0,false,false])
  s.key('keyup','KeyW');s.key('keydown','KeyW');assert.equal(s.c.tick(.1,s.cam).forward,1)
})
test('Command lifts a knock held with Space, and only during a game',t=>{
  const s=setup(t),off=s.bind(),command=()=>s.key('keyup','MetaLeft',{key:'Meta'}),primary=()=>s.edges.filter(e=>e[0]==='primary')
  s.key('keydown','Space');command()
  assert.deepEqual(primary(),[['primary',true,'Space'],['primary','cancel','Space','command']])
  off();command();assert.equal(primary().length,2)
})
test('E still reaches the context action while a surface is bound',t=>{
  const s=setup(t);s.bind();s.key('keydown','KeyE');s.key('keyup','KeyE')
  assert.deepEqual(s.edges,[['interact',true,'KeyE'],['interact',false,'KeyE']])
})
test('the mouse points and presses without turning the view or locking, and lets go outside without playing',t=>{
  const s=setup(t),off=s.bind()
  assert(s.body.classList.names.has('free-cursor'))
  s.fire(document,'mousemove',{over:s.scene,clientX:150,clientY:25,movementX:9,movementY:9})
  assert.deepEqual(s.log,[['point',.5,.5]]);assert.deepEqual(s.turned,[])
  s.scene.requestPointerLock=()=>assert.fail('locked')
  s.fire(s.scene,'mousedown',{button:0,clientX:100,clientY:50});s.fire(window,'mouseup',{button:0,over:s.scene})
  s.fire(s.scene,'mousedown',{button:0,clientX:100,clientY:50});s.fire(window,'mouseup',{button:0,over:s.get('act')})
  assert.deepEqual(s.edges,[['primary',true,'Mouse0'],['primary',false,'Mouse0'],['primary',true,'Mouse0'],['primary','cancel','Mouse0','outside']])
  s.pause(true);s.fire(s.scene,'mousedown',{button:0,clientX:100,clientY:50});assert.equal(s.edges.length,4)
  s.pause(false);off();assert(!s.body.classList.names.has('free-cursor'))
})
test('a locked mouse is freed for the game and stays free until the next click',t=>{
  const s=setup(t,{locked:true})
  assert.equal(s.c.pointerState(),'locked')
  const off=s.bind();assert.equal(s.exits.length,1);off();off()
  assert.equal(s.c.pointerState(),'free')
})
test('a finger on the canvas moves the cursor and never taps',t=>{
  const s=setup(t);s.bind()
  const finger=(x,y)=>({pointerId:4,pointerType:'touch',button:0,clientX:x,clientY:y,timeStamp:0,preventDefault(){}})
  s.scene.onpointerdown(finger(100,50));s.scene.onpointermove(finger(200,0));s.scene.onpointerup(finger(200,0))
  assert.deepEqual(s.log,[['point',0,0],['point',1,1]]);assert.deepEqual(s.edges,[]);assert.deepEqual(s.turned,[])
})
test('a stick held at the end of a game is dropped with it',t=>{
  const s=setup(t),off=s.bind(),stick=s.get('stick')
  stick.onpointerdown({pointerId:5,button:0,pointerType:'touch',clientX:190,clientY:50,preventDefault(){}})
  s.c.tick(.1,s.cam);assert(s.log.at(-1)[1]>.9)
  off();assert.equal(s.c.tick(.1,s.cam).right,0)
})
test('only one surface at a time',t=>{const s=setup(t),off=s.bind();assert.throws(s.bind);off();s.bind()()})
