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

import {centre,fitting} from '../src/things/settings-menu/display.ts'
import {envelope,player,tone} from '../src/things/settings-menu/tone.ts'
import {levels} from '../src/things/audio-mix-and-priorities/menu.ts'
import {Mix,factsOf} from '../src/things/audio-mix-and-priorities/index.ts'
import {AudioService} from '../src/things/audio-system/index.ts'
import {resolver} from '../src/things/localized-text-system/index.ts'

test('the render scale stops at the device and the window copies the middle',()=>{
  assert.deepEqual([[1,9],[1.25,9],[1.5,9],[1.5,1.5],[1.5,1.49],[1.5,1.2],[1.5,.8]].map(a=>fitting(...a)),[1,1.25,1.5,1.5,1.25,1,1])
  const box={width:320,height:180}
  assert.deepEqual(centre(960,540,1,box),{x:320,y:180,width:320,height:180})
  assert.deepEqual(centre(1440,810,1.5,box),{x:480,y:270,width:480,height:270})
  assert.deepEqual(centre(300,150,1,box),{x:0,y:0,width:300,height:150})
})
test('a picture that fails is a failed change',()=>quiet(()=>{
  const ui={},all=registry(ui),applied=[]
  let saves=0,fail=true,drawn=0
  all.load({},()=>saves++)
  const release=all.view(()=>{drawn++;if(fail){fail=false;throw Error('no picture')}})
  const world=(id,extra)=>({...toggle(id,extra),section:'graphics'})
  settings(ui).register('a',[world('a.one',{preview:'world',apply:v=>applied.push(v)}),world('a.two')])
  assert.equal(all.commit('a.one',true),'rejected')
  assert.deepEqual([applied,drawn,saves,all.value('a.one')],[[true,false],2,0,false])
  assert.equal(all.commit('a.one',true),'changed');assert.equal(all.commit('a.two',true),'changed');assert.equal(drawn,3)
  release();all.commit('a.one',false);assert.equal(drawn,3)
}))
test('eight level rows read the mix again for each change and reset as one',()=>{
  const a=new AudioService(),writes=[],r=resolver(),ui={},all=registry(ui),id=k=>'audio-mix-and-priorities.'+k
  const text={resolve:m=>r.resolve(m,'en-CA'),format:(p,n)=>new Intl.NumberFormat('en-CA',{style:p}).format(n)}
  const mix=new Mix(a,text,undefined,()=>writes.push(mix.save()),factsOf(0)),rows=levels(ui,text,mix,'audio-mix-and-priorities')
  const seen=[]
  mix.subscribe(()=>rows.changed());all.watch(n=>{if(n.type==='value')seen.push([n.id.split('.')[1],n.value])})
  assert.deepEqual(all.options('audio').map(o=>o.id),['master','speech','effects','ambience','music','radio','interface','vehicles'].map(id))
  const option=k=>all.options('audio').find(o=>o.id===id(k))
  assert.equal(all.commit(id('music'),50),'applied');assert.equal(all.commit(id('radio'),90),'applied')
  assert.equal(all.commit(id('music'),50.5),'rejected');assert.equal(all.commit(id('music'),101),'rejected')
  assert.equal(option('music').test(),.25);assert.equal(option('master').test(),1);assert.equal(option('music').format(50),'50%')
  // Another level changed during a drag. The drag still commits its own.
  const lease=option('speech').source.preview(20)
  mix.configure({effects:{percent:10,muted:false}})
  assert.equal(all.commit(id('speech'),20,lease),'applied');assert.equal(mix.save().speech.percent,20)
  assert.equal(all.mute(id('music')),'applied');assert.equal(option('music').test(),0);assert.equal(option('music').mute.name(),'Mute Music')
  assert.deepEqual(seen,[['music',50],['radio',90],['effects',10],['speech',20],['music',50]])
  assert.equal(all.commit(id('music'),60),'applied');assert.deepEqual(mix.save().music,{percent:60,muted:true})
  assert.deepEqual(all.altered('audio'),['speech','effects','music','radio'].map(id))
  const count=writes.length
  assert.deepEqual(all.defaults('audio'),[]);assert.equal(writes.length,count+1);assert.deepEqual(all.altered('audio'),[])
  rows.remove();assert.deepEqual(all.options('audio'),[]);mix.stop()
})
test('one tone at a time, after the last repeat, and none while silent',async()=>{
  assert.deepEqual([0,.005,.01,.1,.14,.16,.18,1].map(t=>+envelope(.125,t).toFixed(6)),[0,.0625,.125,.125,.125,.0625,0,0])
  const made=[],Native=globalThis.AudioContext
  let on=true
  globalThis.AudioContext=class{
    state='running';currentTime=5;log=[];constructor(){made.push(this)}
    createOscillator(){const log=this.log;return {frequency:{},connect:n=>n,start:t=>log.push(['start',t]),stop:t=>log.push(['stop',+t.toFixed(3)])}}
    createGain(){const log=this.log,gain={cancelScheduledValues(){log.push(['cancel'])},setValueAtTime(v,t){log.push(['set',+v.toFixed(4),+t.toFixed(3)])},linearRampToValueAtTime(v,t){log.push(['ramp',+v.toFixed(4),+t.toFixed(3)])}};return {gain,connect:n=>n}}
    close(){this.state='closed';return Promise.resolve()}
  }
  try{
    const p=player(()=>on)
    p.play('a',0);assert.equal(made.length,0)
    on=false;p.play('a',1);assert.equal(made.length,0);on=true
    p.play('a',.25)
    const [c]=made
    assert.deepEqual(c.log,[['set',0,5.01],['ramp',.0313,5.02],['set',.0313,5.15],['ramp',0,5.19],['start',5.01],['stop',5.19]])
    c.log.length=0;c.currentTime=5.05;p.play('b',1)
    assert.deepEqual(c.log.slice(0,4),[['cancel'],['set',.0313,5.05],['ramp',0,5.06],['stop',5.06]])
    assert.deepEqual(c.log[4],['set',0,5.06])
    for(let i=0;i<5;i++)p.play('c',1,true)
    assert.equal(p.heard().length,2);await new Promise(r=>setTimeout(r,tone.settle+30))
    assert.deepEqual(p.heard().map(h=>h.id),['a','b','c']);assert(p.heard()[2].sent-p.heard()[2].asked>=tone.settle-1)
    p.play('d',1,true);p.close();await new Promise(r=>setTimeout(r,tone.settle+30))
    assert.equal(p.heard().length,3);assert.equal(c.state,'closed');assert.equal(made.length,1)
  }finally{globalThis.AudioContext=Native}
})
