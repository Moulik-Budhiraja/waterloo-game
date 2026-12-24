import test from 'node:test'
import assert from 'node:assert/strict'
import {mapSettings,registry,settings,settingsCommand,validId} from '../src/map-settings.ts'
import {accepts} from '../src/things/settings-menu/record.ts'
import {settingsMessages} from '../src/things/settings-menu/messages.ts'
import thing,{subtitleSize} from '../src/things/settings-menu/thing.ts'

const label={key:'shell.help.run',args:{}}
const toggle=(id,extra={})=>({id,section:'gameplay',order:1,label,type:'toggle',default:false,apply(){},...extra})
const quiet=async fn=>{const error=console.error;console.error=()=>{};try{return await fn()}finally{console.error=error}}

test('descriptor, record limits and bilingual text',()=>{
  assert.equal(thing.id,'settings-menu');assert.equal(thing.scope,'device');assert.equal(thing.version,1)
  assert.deepEqual(thing.requires,['save-state','ui-framework','localized-text-system'])
  for(const m of settingsMessages)assert(m['en-CA']&&m['fr-CA'])
  assert(validId('a.b'));assert(!validId('a'));assert(!validId('A.b'));assert(!validId('a.'+'b'.repeat(61)))
  assert(accepts({values:{}}));assert(accepts({values:{'a.b':true,'a.c':1.5,'a.d':'x'}}))
  for(const bad of [null,[],{},{values:[]},{values:{},more:1},{values:{ab:1}},{values:{'a.b':NaN}},{values:{'a.b':'x'.repeat(65)}},{values:{'a.b':null}},
    {values:Object.fromEntries(Array.from({length:257},(_,i)=>['a.b'+i,true]))}])assert(!accepts(bad))
})
test('one invalid option rejects the whole call',()=>{
  const ui={},{register}=settings(ui),all=registry(ui)
  register('a',[toggle('a.one')])
  const range={type:'range',min:0,max:4,step:2,default:2}
  const choice=n=>({type:'choice',default:'0',choices:Array.from({length:n},(_,i)=>({value:String(i),label}))})
  for(const bad of [toggle('a.one'),toggle('b.two'),toggle('a.two',{default:1}),toggle('a.two',{source:{}}),toggle('a.two',{apply:undefined}),
    toggle('a.two',{section:'other'}),toggle('a.two',{order:NaN}),toggle('a.two',{...range,min:4}),toggle('a.two',{...range,step:0}),toggle('a.two',{...range,default:1}),
    toggle('a.two',choice(1)),toggle('a.two',choice(7)),toggle('a.two',{...range,mute:{}}),{...toggle('a.two'),type:'page'},{...toggle('a.two'),type:'action'}])
    assert.throws(()=>register('a',[toggle('a.three'),bad]),/Invalid settings/)
  assert.deepEqual(all.options('gameplay').map(o=>o.id),['a.one'])
  register('a',[toggle('a.two',{...range,order:0}),toggle('a.six',choice(6))])
  assert.deepEqual(all.options('gameplay').map(o=>o.id),['a.two','a.one','a.six'])
})
test('saved values apply once and survive their owner',()=>{
  const ui={},{register,value,subscribe}=settings(ui),all=registry(ui),applied=[],heard=[],values={'a.one':true,'a.gone':7,'a.bad':'?'}
  let saves=0
  const early=register('a',[toggle('a.one',{apply:v=>applied.push(v)})])
  assert.equal(value('a.one'),false)
  const release=all.load(values,()=>saves++)
  assert.equal(value('a.one'),true);assert.deepEqual(applied,[true])
  subscribe('a.one',v=>heard.push(v))
  register('a',[toggle('a.bad')]);assert.equal(value('a.bad'),false);assert.equal(values['a.bad'],'?')
  assert.equal(all.commit('a.one',true),'unchanged');assert.equal(all.commit('a.one','x'),'rejected');assert.equal(saves,0)
  assert.equal(all.commit('a.one',false),'changed')
  assert.deepEqual([applied,heard,saves,values['a.one']],[[true,false],[false],1,false])
  early.remove();early.remove()
  assert.equal(value('a.one'),undefined);assert.deepEqual(values,{'a.one':false,'a.gone':7,'a.bad':'?'})
  register('a',[toggle('a.one',{apply:v=>applied.push(v)})]);assert.deepEqual(applied,[true,false,false])
  release()
})
test('a failed apply restores the old value and saves nothing',()=>quiet(()=>{
  const ui={},{register,value}=settings(ui),all=registry(ui),applied=[]
  let saves=0
  all.load({},()=>saves++)
  register('a',[toggle('a.one',{apply(v){applied.push(v);if(v)throw Error('no')}}),toggle('a.two',{effect:'reload',apply(){throw Error('not yet')}})])
  assert.equal(all.commit('a.one',true),'rejected')
  assert.deepEqual([applied,value('a.one'),saves],[[true,false],false,0])
  assert.equal(all.commit('a.two',true),'changed');assert.equal(saves,1)
}))
test('defaults write once for an owner and leave other sections alone',()=>{
  const ui={},{register}=settings(ui),all=registry(ui),state={x:true,y:true,z:true},writes=[],fns=new Set()
  const source=k=>({record:'a',read:()=>state[k],commit(v){state[k]=v;return 'changed'},subscribe(fn){fns.add(fn);return ()=>fns.delete(fn)}})
  const option=(k,section)=>({id:'a.'+k,section,order:1,label,type:'toggle',default:false,source:source(k)})
  register('a',[option('x','audio'),option('y','audio'),option('z','display')],v=>{writes.push(v);state.x=state.y=false;return 'changed'})
  const seen=[]
  settings(ui).subscribe('a.x',v=>seen.push(v))
  assert.deepEqual(all.altered('audio'),['a.x','a.y'])
  assert.deepEqual(all.defaults('audio'),[]);assert.deepEqual(writes,[{'a.x':false,'a.y':false}])
  assert.deepEqual([seen,state.z,all.altered('audio')],[[false],true,[]])
  assert.deepEqual(all.defaults('audio'),[]);assert.equal(writes.length,1)
  state.x=true;for(const fn of fns)fn()
  for(const fn of fns)fn()
  assert.deepEqual(seen,[false,true])
})
test('the subtitle size keeps its committed value beside a preview',()=>{
  let committed=1,shown=1
  const listeners=new Set(),tell=()=>{for(const fn of listeners)fn({subtitle:shown})}
  const text={read:()=>({subtitle:shown}),subscribe(fn){listeners.add(fn);return ()=>listeners.delete(fn)},
    configure({subtitle}){committed=shown=subtitle;tell();return 'changed'},
    preview({subtitle}){shown=subtitle;tell();return {confirm(){committed=shown;return 'changed'},cancel(){shown=committed;tell();return 'changed'}}}}
  const source=subtitleSize(text)
  let told=0
  source.subscribe(()=>told++)
  const a=source.preview(1.5);assert.deepEqual([source.read(),told],[1,0])
  a.cancel();assert.equal(source.read(),1)
  source.preview(1.25).confirm();assert.equal(source.read(),1.25)
  source.commit(2);assert.deepEqual([source.read(),told],[2,0])
  text.configure({subtitle:1});assert.deepEqual([source.read(),told],[1,1])
})

const node=()=>({hidden:false,children:[],append(n){this.children.push(n);n.parent=this},remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this);this.parent=undefined},
  focus(){},getClientRects:()=>[1]})
function fallback(log){return {controls:node(),card:node(),refresh(){},place:on=>log.push(on)}}
for(const late of [false,true])test('the lease replaces the '+(late?'later':'earlier')+' fallback host and puts it back',()=>{
  const ui={},bridge=mapSettings(ui),log=[],old=fallback(log),own=fallback([])
  const entry=node(),page=node(),calls=[]
  let leave
  if(!late)leave=bridge.host(old)
  bridge.section({entry,page,open(){calls.push('open')},cancel(){calls.push('cancel')},command:c=>calls.push(c)})
  const lease=bridge.takeHost(c=>c==='up')
  assert.throws(()=>bridge.takeHost(),/already taken/)
  lease.host(own)
  if(late)leave=bridge.host(old)
  assert.throws(()=>bridge.host(fallback([])),/already bound/)
  assert.deepEqual(log,[false]);assert.equal(entry.parent,own.controls);assert.equal(page.parent,own.card)
  entry.onclick();assert(own.controls.hidden)
  settingsCommand(ui,'up','down');settingsCommand(ui,'left','down')
  assert.deepEqual(calls,['open','left'])
  lease.release();lease.release()
  assert.deepEqual(log,[false,true]);assert.equal(entry.parent,old.controls);assert.equal(bridge.current(),undefined);assert.deepEqual(calls,['open','left','cancel'])
  leave();assert.equal(entry.parent,undefined)
  const next=bridge.takeHost();next.release()
})
