import test from 'node:test'
import assert from 'node:assert/strict'
import {setup} from '../src/things/hud-core-readouts/thing.ts'
import {resolver,ref} from '../src/things/localized-text-system/index.ts'

// The readouts hang off the small map's corner. Switching the map off leaves
// ui.radar but no occupied.map, and low health must still be shown there.
class Node extends EventTarget{
  children=[];style={};dataset={};hidden=false;isConnected=true;textContent=''
  classList={add(){},toggle(){}}
  get childElementCount(){return this.children.length}
  append(...n){this.children.push(...n)}
  remove(){}
  setAttribute(){}
  removeAttribute(){}
  querySelector(){return new Node()}
  querySelectorAll(){return []}
  matches(q){return q==='.ready.ui-ready'}
  getBoundingClientRect(){return {x:0,y:0,width:0,height:0}}
}

function start(t,screen){
  const body=new Node(),hud=new Node(),shown=[]
  class Observer{observe(){}disconnect(){}}
  const globals={window:new EventTarget(),innerWidth:1280,innerHeight:720,ResizeObserver:Observer,MutationObserver:Observer,
    getComputedStyle:()=>({visibility:'visible'}),matchMedia:()=>({matches:false}),
    document:Object.assign(new EventTarget(),{body,hidden:false,fonts:new EventTarget(),
      createElement:()=>new Node(),createElementNS:()=>new Node(),getElementById:k=>k==='hud'?hud:null})}
  Object.assign(globalThis,globals)
  const words=resolver(),text={ref,read:()=>({ready:true,locale:'en-CA',text:1}),subscribe:()=>()=>{},
    resolve:r=>words.resolve(r,'en-CA',0),format:(profile,n)=>words.forLocale('en-CA').format(profile,n)}
  const services={
    'ui-framework':{register:()=>()=>{},tokens:()=>({target:44}),read:()=>screen,subscribe:()=>()=>{},dismiss(){},
      present(id,slot,{localize}){shown.push(slot);localize()(new Node())}},
    'localized-text-system':text,
    'player-activity-state':{read:()=>({}),subscribe:()=>()=>{}},
    'damage-model':{readBody:()=>({revision:1,hp:10,maximum:100,low:true,state:'standing',wounds:[]}),subscribe:()=>()=>{}},
    economy:{wallet:()=>[],balance:()=>0,statement:()=>[],watch:()=>()=>{}},
    'inventory-and-ownership':{selection:()=>'fists',get(){},view(){},subscribe:()=>()=>{}}
  }
  const ctrl=new AbortController(),cleanup=[]
  const {service,teardown}=setup({id:'hud-core-readouts',get:k=>services[k],signal:ctrl.signal,
    onCleanup:fn=>cleanup.push(fn),city:{bindReadouts:()=>()=>{}}},{now:()=>0,after:()=>()=>{}})
  t.after(()=>{teardown();for(const k of Object.keys(globals))delete globalThis[k]})
  return {service,shown}
}
const corner={x:12,y:594,width:114,height:114},safe={x:12,y:12,width:1256,height:696}

test('low health is shown beside the corner of a small map that is switched off',async t=>{
  const {service,shown}=start(t,{safe,occupied:{},radar:corner})
  await null
  assert.equal(service.read().suppressed,false)
  assert.deepEqual(shown,['a-status'])
})

test('the readouts hide when the corner itself is covered',async t=>{
  const {service,shown}=start(t,{safe,occupied:{},radar:undefined})
  await null
  assert.equal(service.read().suppressed,true)
  assert.deepEqual(shown,[])
})
