import assert from 'node:assert/strict'
import test from 'node:test'
import thing from './thing.ts'
import {selectors} from './selector.ts'
import {publications} from './index.ts'

test('partial setup rollback, repeated stop and fresh setup leave one binding and no persistent view',()=>{
  const old={window:globalThis.window,document:globalThis.document,location:globalThis.location}
  const controls=new Set(),styles=new Set(),listeners=new Set()
  let binding,fail=true
  const ui={
    register(_,def){assert(!controls.has(def.id));controls.add(def.id);return ()=>controls.delete(def.id)},
    dismiss(){},read:()=>({focus:''})
  }
  const craft={
    machines:()=>[],
    subscribe(_,fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    bindWorkbench(next){
      if(fail)throw Error('fixture setup')
      assert(!binding)
      binding=next
      return ()=>{binding=undefined}
    }
  }
  const services={'crafting-system':craft,'ui-framework':ui,'crafting-materials':{},'3d-printing':{}}
  globalThis.window=new EventTarget()
  globalThis.document=Object.assign(new EventTarget(),{documentElement:{lang:'en-CA'},
    createElement:()=>({remove(){styles.delete(this)}}),head:{append:n=>styles.add(n)}})
  globalThis.location={hostname:'localhost',search:'?qa'}
  try{
    for(let i=0;i<3;i++){
      const controller=new AbortController(),clean=[]
      const init=()=>thing.setup({signal:controller.signal,onCleanup:fn=>clean.push(fn),get:key=>services[key]})
      if(fail)assert.throws(init,/fixture setup/)
      else{
        const view=init()
        assert.equal(selectors.has(craft),true)
        assert.equal(view.service.read().status,'closed')
        assert.equal(view.save,undefined)
        assert.equal(listeners.size,2)
        assert.equal(controls.size,2)
        assert.equal(styles.size,1)
      }
      const stop=()=>{controller.abort();while(clean.length)clean.pop()()}
      stop();stop()
      assert.equal(binding,undefined)
      assert.equal(selectors.has(craft),false)
      assert.equal(styles.size+controls.size+listeners.size,0)
      assert(!window.workbenchQA)
      fail=false
    }
  }finally{
    for(const [key,value] of Object.entries(old))if(value===undefined)delete globalThis[key];else globalThis[key]=value
  }
})

test('a discovery subpage and a work socket can coexist, without accepting malformed handlers',()=>{
  const bus=publications(()=>({session:1}))
  const a={inspect:()=>[]},b={socket:()=>undefined}
  const leave=bus.service.registerPresentation('learning',1,a)
  const unmount=bus.service.registerPresentation('station',1,b)
  assert.throws(()=>bus.service.registerPresentation('station',2,{socket:42}))
  assert.deepEqual(bus.adapters(),[a,b])
  leave();unmount();bus.dispose()
})
