import test from 'node:test'
import assert from 'node:assert/strict'
import {mapSettings,registry,settings,settingsCommand,validId} from '../src/map-settings.ts'
import {accepts} from '../src/things/settings-menu/record.ts'
import {settingsMessages} from '../src/things/settings-menu/messages.ts'
import thing,{textSize} from '../src/things/settings-menu/thing.ts'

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
  assert.deepEqual(all.defaults('audio').failed,[]);assert.deepEqual(writes,[{'a.x':false,'a.y':false}])
  assert.deepEqual([seen,state.z,all.altered('audio')],[[false],true,[]])
  assert.deepEqual(all.defaults('audio').changed,[]);assert.equal(writes.length,1)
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
  const source=textSize(text,'subtitle')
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
test('a fallback removed during the lease stays gone and its replacement can open and back out',()=>{
  const bridge=mapSettings({}),log=[],own=fallback([]),next=fallback([])
  const entry=node(),page=node(),calls=[]
  entry.focus=()=>calls.push('focus')
  page.hidden=true
  const leave=bridge.host(fallback(log))
  const section={entry,page,open(){calls.push('open')},cancel(){calls.push('cancel')},command(){}}
  bridge.section(section)
  const lease=bridge.takeHost()
  lease.host(own)
  leave()
  assert.equal(entry.parent,own.controls);assert.equal(page.parent,own.card)
  lease.release()
  assert.deepEqual(log,[false])
  assert.equal(entry.parent,undefined);assert.equal(page.parent,undefined)
  bridge.host(next)
  assert.equal(entry.parent,next.controls);assert.equal(page.parent,next.card)
  entry.onclick()
  assert.equal(bridge.current(),section);assert(next.controls.hidden);assert(!page.hidden)
  assert.deepEqual(calls,['open'])
  assert(bridge.back())
  assert.equal(bridge.current(),undefined);assert(!next.controls.hidden);assert(page.hidden)
  assert.deepEqual(calls,['open','cancel','focus'])
})

import {centre,displayOptions,fitting,hintsDisabled} from '../src/things/settings-menu/display.ts'
import {envelope,player,tone} from '../src/things/settings-menu/tone.ts'
import {levels} from '../src/things/audio-mix-and-priorities/menu.ts'
import {Mix,factsOf} from '../src/things/audio-mix-and-priorities/index.ts'
import {AudioService} from '../src/things/audio-system/index.ts'
import {resolver} from '../src/things/localized-text-system/index.ts'

test('Control hints follow the current viewport before the touch HUD updates on resize',t=>{
  let width=600,hud=true,coarse=false
  const device={maxTouchPoints:0}
  const globals={navigator:device,document:{querySelector:q=>q==='.touch-hud'&&hud?{}:null},
    matchMedia:q=>({matches:q==='(any-pointer:coarse)'?coarse:q.includes('(max-width:740px)')&&width<=740})}
  for(const [name,value] of Object.entries(globals)){
    const prior=Object.getOwnPropertyDescriptor(globalThis,name)
    t.after(()=>{if(prior)Object.defineProperty(globalThis,name,prior);else delete globalThis[name]})
    Object.defineProperty(globalThis,name,{configurable:true,value})
  }
  assert.equal(hintsDisabled()?.key,'settings-menu.hints.small')
  width=1200
  assert.equal(hintsDisabled(),undefined,'the old touch HUD is still mounted')
  hud=false;coarse=true
  assert.equal(hintsDisabled(),undefined)
  device.maxTouchPoints=5
  assert.equal(hintsDisabled()?.key,'settings-menu.hints.small','hybrid before HUD mount')
  coarse=false
  assert.equal(hintsDisabled(),undefined)
})

test('fullscreen follows browser entry and Escape, retries refusal and ignores late rejection after leaving',async t=>{
  const prior=Object.getOwnPropertyDescriptor(globalThis,'document'),undo=[],changes=[]
  let request,refreshes=0
  const root={requestFullscreen(){request=Promise.withResolvers();return request.promise}}
  const doc=Object.assign(new EventTarget(),{documentElement:root,fullscreenEnabled:true,fullscreenElement:null,body:{classList:{toggle(){}}}})
  globalThis.document=doc
  t.after(()=>{
    try{for(const fn of undo.reverse())fn()}
    finally{if(prior)Object.defineProperty(globalThis,'document',prior);else delete globalThis.document}
  })
  const display=displayOptions(fn=>undo.push(fn)),full=display.options.find(o=>o.id==='settings-menu.full-screen')
  const {source}=full,state=()=>[source.read(),full.note().key,refreshes]
  display.bind(()=>refreshes++)
  undo.push(source.subscribe(()=>changes.push(source.read())))
  assert.equal(source.commit(true),'unchanged')
  assert.deepEqual(state(),[false,'settings-menu.full.note',0])
  request.reject(new Error('denied'));await Promise.resolve()
  assert.deepEqual(state(),[false,'settings-menu.full.refused',1])
  assert.equal(full.disabled(),undefined)
  source.commit(true)
  assert.deepEqual(state(),[false,'settings-menu.full.note',1])
  request.resolve();await Promise.resolve()
  assert.equal(source.read(),false);assert.deepEqual(changes,[])
  doc.fullscreenElement=root;doc.dispatchEvent(new Event('fullscreenchange'))
  assert.deepEqual(changes,[true])
  doc.fullscreenElement=null;doc.dispatchEvent(new Event('fullscreenchange'))
  assert.deepEqual(changes,[true,false])
  source.commit(true);display.leave()
  request.reject(new Error('late'));await Promise.resolve()
  assert.deepEqual(state(),[false,'settings-menu.full.note',1])
  assert.deepEqual(changes,[true,false])
})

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
  const kept=mix.save(),back=all.defaults('audio')
  assert.deepEqual(back.failed,[]);assert.equal(writes.length,count+1);assert.deepEqual(all.altered('audio'),[])
  assert.deepEqual(back.undo(),[]);assert.equal(writes.length,count+2);assert.deepEqual(mix.save(),kept)
  all.defaults('audio');assert.deepEqual(all.altered('audio'),[])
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

test('Undo puts back only what the defaults replaced, last row first, with one save',()=>{
  const ui={},{register}=settings(ui),all=registry(ui),applied=[],values={}
  let saves=0,shut=false
  all.load(values,()=>saves++)
  const row=(n,extra)=>toggle('a.'+n,{order:{one:1,two:2,three:3}[n],apply:v=>applied.push([n,v]),...extra})
  register('a',[row('two',{disabled:()=>shut?label:undefined}),row('one'),row('three',{resets:false}),{...row('one'),id:'a.other',section:'audio'}])
  for(const id of ['a.one','a.two','a.three','a.other'])all.commit(id,true)
  applied.length=saves=0
  assert.deepEqual(all.altered('gameplay'),['a.one','a.two'])
  const back=all.defaults('gameplay')
  assert.deepEqual(back.changed,['a.two','a.one']);assert.deepEqual(applied,[['one',false],['two',false]]);assert.equal(saves,1)
  assert.deepEqual(values,{'a.one':false,'a.two':false,'a.three':true,'a.other':true})
  assert.deepEqual(all.defaults('gameplay').changed,[]);assert.equal(saves,1)
  // A row that a smaller window has disabled since still gets its own value back.
  applied.length=0;shut=true
  assert.deepEqual(back.undo(),[]);assert.deepEqual(applied,[['two',true],['one',true]]);assert.equal(saves,2)
  assert.deepEqual(all.altered('gameplay'),['a.one'])
})
test('several world options make one picture, and none stands without it',()=>quiet(()=>{
  const ui={},{register,value}=settings(ui),all=registry(ui),values={}
  let saves=0,drawn=0,fail=false
  all.load(values,()=>saves++);all.view(()=>{drawn++;if(fail){fail=false;throw Error('no picture')}})
  register('a',['a.one','a.two'].map(id=>({...toggle(id,{preview:'world'}),section:'graphics'})))
  all.commit('a.one',true);all.commit('a.two',true);drawn=saves=0
  fail=true
  const lost=all.defaults('graphics')
  assert.deepEqual([lost.failed.sort(),lost.changed,drawn],[['a.one','a.two'],[],2]);assert.deepEqual([value('a.one'),values['a.two']],[true,true])
  drawn=saves=0
  const back=all.defaults('graphics');assert.deepEqual([back.failed,drawn,saves],[[],1,1])
  back.undo();assert.deepEqual([value('a.one'),value('a.two'),drawn,saves],[true,true,2,2])
}))
test('a row that cannot take its default is reported and left out of Undo',()=>quiet(()=>{
  const ui={},{register,value}=settings(ui),all=registry(ui)
  let refuse=false
  register('a',[toggle('a.one',{apply(v){if(refuse&&!v)throw Error('no')}}),toggle('a.two')])
  all.commit('a.one',true);all.commit('a.two',true);refuse=true
  const back=all.defaults('gameplay')
  assert.deepEqual([back.failed,back.changed,value('a.one')],[['a.one'],['a.two'],true])
}))
test('the motion choice overrides the device and follows it otherwise',async()=>{
  const listeners=[],classes=new Set(),media={matches:false,addEventListener:(_,fn)=>listeners.push(fn)}
  const names=['matchMedia','document'],kept=names.map(n=>Object.getOwnPropertyDescriptor(globalThis,n))
  globalThis.matchMedia=()=>media
  globalThis.document={documentElement:{classList:{toggle:(n,on)=>on?classes.add(n):classes.delete(n)}}}
  try{
    const {reduced,setMotion,onMotion}=await import('../src/motion.ts?fresh')
    const heard=[],stop=onMotion(()=>heard.push(reduced())),device=on=>{media.matches=on;for(const fn of listeners)fn()}
    const row=[]
    for(const on of [false,true])for(const choice of ['device','on','off']){
      device(on);setMotion(choice);row.push(reduced());assert.equal(classes.has('reduce-motion'),reduced())
    }
    assert.deepEqual(row,[false,true,false,true,true,false])
    setMotion('device');heard.length=0
    device(false);device(true);device(true);assert.deepEqual(heard,[false,true])
    setMotion('off');device(false);device(true);assert.deepEqual(heard,[false,true,false])
    stop();setMotion('on');assert.equal(heard.length,3)
    // The class is right for a reader even before the browser reports the change.
    setMotion('device');media.matches=false;assert.equal(reduced(),false);assert(!classes.has('reduce-motion'))
  }finally{names.forEach((n,i)=>kept[i]?Object.defineProperty(globalThis,n,kept[i]):delete globalThis[n])}
})
test('no device query is read outside the shared rule',async()=>{
  const {readdirSync,readFileSync}=await import('node:fs')
  const found=readdirSync('src',{recursive:true}).filter(f=>/\.(ts|css)$/.test(f)&&/prefers-reduced-motion/.test(readFileSync('src/'+f,'utf8')))
  assert.deepEqual(found,['motion.ts'])
})

test('an option for the next start is saved now and used then',()=>{
  const applied=[],values={},option=()=>toggle('later.one',{effect:'reload',apply:v=>applied.push(v)})
  let saves=0
  const first=registry({}),early=first.register('later',[option()])
  assert.deepEqual(first.waiting(),[])
  first.load(values,()=>saves++)
  assert.equal(first.commit('later.one',true),'changed')
  assert.deepEqual([applied,values,saves,first.waiting(),first.waiting('audio'),first.value('later.one')],[[],{'later.one':true},1,['later.one'],[],true])
  // The owner returns, then every feature restarts. The page has not reloaded.
  early.remove();assert.deepEqual(first.waiting(),[]);first.register('later',[option()]);assert.deepEqual(first.waiting('gameplay'),['later.one'])
  const second=registry({});second.load(values,()=>saves++);second.register('later',[option()])
  assert.deepEqual([applied,second.waiting(),second.value('later.one')],[[],['later.one'],true])
  assert.equal(second.commit('later.one',false),'changed');assert.deepEqual(second.waiting(),[])
  second.save();assert.equal(saves,3)
  // A page that starts with a saved value uses it, and tells an owner that returns the same.
  const third=registry({});third.load({'later.two':true},()=>{})
  const two=()=>toggle('later.two',{effect:'reload',apply:v=>applied.push(v)}),lease=third.register('later',[two()])
  assert.deepEqual(applied,[true]);third.commit('later.two',false);assert.deepEqual(third.waiting(),['later.two'])
  lease.remove();third.register('later',[two()]);assert.deepEqual([applied,third.value('later.two')],[[true,true],false])
})
test('a call that names a broken owner or label changes nothing',()=>{
  const ui={},all=registry(ui),source={read:()=>false,commit:()=>'changed',subscribe:()=>()=>{},record:'a'}
  const range={type:'range',min:0,max:4,step:1,default:0,apply:undefined,source:{...source,read:()=>0}}
  for(const bad of [toggle('a.two',{label:'Text'}),toggle('a.two',{effect:'soon'}),toggle('a.two',{preview:'sky'}),toggle('a.two',{note:'x'}),toggle('a.two',{apply:true}),
    toggle('a.two',{apply:undefined,source:{...source,commit:undefined}}),toggle('a.two',{apply:undefined,source:{...source,record:undefined}}),
    toggle('a.two',{...range,mute:{label}}),toggle('a.two',{type:'choice',default:'x',choices:[{value:'x',label},{value:'y'}]}),
    toggle('a.two',{apply:undefined,source:{...source,read(){throw Error('Owner has gone')}}})])
    assert.throws(()=>all.register('a',[toggle('a.one'),bad]))
  assert.deepEqual(all.options('gameplay'),[])
})
import {displays} from '../src/things/settings-menu/display.ts'
test('a display host that arrives late or leaves is told to those who wait',()=>{
  const city={},other={};let told=0
  const release=displays.watch(city,()=>told++)
  displays.set(other,{});assert.equal(told,0)
  displays.set(city,{});assert(displays.get(city));displays.delete(city);displays.delete(city)
  assert.deepEqual([told,displays.get(city)],[2,undefined])
  release();displays.set(city,{});assert.equal(told,2)
})
