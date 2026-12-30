import test from 'node:test'
import assert from 'node:assert/strict'
import thing,{sprintPressed} from '../src/things/touch-hud-layout/thing.ts'
import {aim,boundary,boxes,reachable,roles,rows,safeEdges,solve,top} from '../src/things/touch-hud-layout/layout.ts'
import {face,look,wrapped} from '../src/things/touch-hud-layout/actions.ts'
import {touchMessages} from '../src/things/touch-hud-layout/messages.ts'
import {overlaps} from '../src/things/ui-framework/index.ts'
import {createControls} from '../src/things/touch-hud-layout/registry.ts'

const edges=(w,h)=>({left:0,top:0,right:w,bottom:h}),none=edges(0,0)
function fit(w,h,inset=none,extra=[],lift=0){
  const all=edges(w,h),safe=safeEdges(all,all,all,inset)
  const credit={x:safe.left,y:safe.bottom-16.1875-lift,width:160,height:16.1875},upper=top(safe)
  const place={x:safe.left,y:safe.top,width:safe.right-safe.left-104,height:24}
  const query={safe,credit,game:all,landscape:w>h,height:h,obstacles:[upper.pause,upper.audio,place,...extra]}
  return {safe,query,found:solve(query)}
}
const at=(r,x,y)=>assert.deepEqual([r.x,r.y],[x,y])

test('dependencies and bilingual controls',()=>{
  assert.equal(thing.id,'touch-hud-layout')
  assert.deepEqual(new Set(thing.requires),new Set(['ui-framework','interaction-arbitration','localized-text-system','hud-core-readouts']))
  for(const m of touchMessages)assert(m['en-CA']&&m['fr-CA'])
})
test('the three worked layouts match the specification',()=>{
  const a=fit(320,480).found
  assert.equal(a.row,0);assert.equal(a.limit,443)
  at(a.boxes.stick,12,329);at(a.boxes.radar,12,221);at(a.boxes.jump,240,375);at(a.boxes.sprint,188,399);at(a.boxes.phone,136,399)
  at(a.boxes.primary,188,323);at(a.boxes.interact,188,271);at(a.boxes.auxiliary,136,347);at(a.boxes.look,136,271)
  const b=fit(480,320).found
  assert.equal(b.row,1);assert.equal(b.limit,283)
  at(b.boxes.stick,12,193);at(b.boxes.radar,12,105);at(b.boxes.jump,410,225);at(b.boxes.primary,348,173);at(b.boxes.interact,348,121)
  const c=fit(768,1024).found
  assert.equal(c.row,0);at(c.boxes.radar,12,765);at(c.boxes.phone,584,943);at(c.boxes.interact,636,815)
})
test('one more pixel of credit keeps the aim gap and two choose the next row',()=>{
  assert.equal(fit(320,480,none,[],1).found.row,0)
  assert.equal(fit(320,480,none,[],2).found.row,1)
})
test('insets apply once and narrow safe widths step down to no fit',()=>{
  const cases=[[24,36,24,34,2],[40,12,40,12,3],[60,12,60,12,4]]
  for(const [left,t,right,bottom,row] of cases)assert.equal(fit(320,480,{left,top:t,right,bottom}).found.row,row)
  assert.equal(fit(320,480,{left:24,top:36,right:24,bottom:34}).found.limit,421)
  assert.equal(fit(320,480,{left:60,top:12,right:61,bottom:12}).found,undefined)
  const wide=fit(480,320,{left:44,top:12,right:44,bottom:34})
  assert.equal(wide.safe.right,436);assert.equal(wide.found.limit,261);assert.equal(wide.found.row,2)
  assert.deepEqual([0,12,34].map(n=>safeEdges(edges(320,480),edges(320,480),edges(320,480),{...none,left:n}).left),[12,12,34])
})
test('a nearer visual edge keeps its own margin and bad measurements are rejected',()=>{
  const all=edges(320,480),s=safeEdges(all,{left:20.5,top:0,right:300.5,bottom:300},all,{...none,left:24,bottom:34})
  assert.deepEqual(s,{left:33,top:12,right:288,bottom:288})
  assert.equal(safeEdges(all,{...all,right:NaN},all,none),undefined)
  assert.equal(safeEdges(all,edges(20,20),all,none),undefined)
  assert.equal(boundary(s),288)
  assert.equal(boundary(s,{x:0,y:0,width:0,height:0}),288)
})
test('every row keeps 44 px, separation, aim clearance and reach in every size that it accepts',()=>{
  let seen=new Set()
  for(let w=200;w<=1100;w+=15)for(let h=200;h<=1100;h+=15){
    const {safe,query,found}=fit(w,h)
    if(!found)continue
    seen.add(found.row)
    const list=roles.map(k=>found.boxes[k])
    assert(list.every(r=>r.width>=44&&r.height>=44&&r.x>=safe.left&&r.y>=safe.top&&r.x+r.width<=safe.right&&r.y+r.height<=found.limit))
    assert(!list.some((r,i)=>list.slice(i+1).some(o=>overlaps(r,o,8))))
    assert(!roles.some(k=>k!=='look'&&overlaps(found.boxes[k],aim(query.game),8)))
    assert(!list.some(r=>query.obstacles.some(o=>overlaps(r,o,8))))
    assert(reachable(found.boxes,safe,found.limit))
  }
  assert(seen.size>=4)
  assert.deepEqual(rows.map(r=>[r.stick,r.jump,r.radar,r.action]),[[114,68,100,120],[90,58,80,120],[90,58,80,96],[68,44,56,68],[44,44,44,44]])
})
test('foreign reservations fail at 7.99 px and pass at 8, and empty ones are ignored',()=>{
  const jump=fit(768,1024).found.boxes.jump
  const beside=gap=>({x:jump.x,y:jump.y-104-gap-40,width:44,height:40})
  assert.equal(fit(768,1024,none,[beside(8)]).found.row,0)
  assert.notEqual(fit(768,1024,none,[beside(7.99)]).found?.row,0)
  assert.equal(fit(768,1024,none,[{...jump,width:0}]).found.row,0)
  assert.deepEqual(boxes(rows[0],safeEdges(edges(768,1024),edges(768,1024),edges(768,1024),none),987).jump,jump)
})

// Fixed-width runs keep the arithmetic visible: 7 px a character at scale 1.
const run=scale=>t=>t.length*7*scale
test('words wrap at spaces only and no-break amounts stay whole',()=>{
  assert.equal(wrapped('Sit down',56,run(1)),1)
  assert.equal(wrapped('Sit down',55,run(1)),2)
  assert.equal(wrapped('Elevator',55,run(1)),Infinity)
  assert.equal(wrapped('Order 2,50 $',42,run(1)),2)
  assert.equal(wrapped('Order 2,50 $',41,run(1)),Infinity)
})
test('each action tries its words, then its verb, then its symbol',()=>{
  const at=(action,scale,extra={})=>face({full:'Take the parcel',short:'Take',action,scale,progress:false,measure:run(scale),...extra})
  assert.equal(at(120,1),'words')
  assert.equal(at(96,1),'words')      // Two lines of 19 px fit 38 px.
  assert.equal(at(120,1.5),'verb')    // One line of 28.5 px.
  assert.equal(at(120,2),'verb')
  assert.equal(at(96,1,{progress:true}),'words')
  assert.equal(at(68,1),'words')
  assert.equal(at(68,2),'verb')
  assert.equal(at(44,1),'verb')
  assert.equal(at(44,2),'symbol')
  assert.equal(at(44,2,{progress:true}),'ring')
  assert.equal(at(68,2,{progress:true}),'symbol')
  assert.equal(at(120,2,{short:undefined}),'symbol')
})
test('symbols follow the winner, and unknown actions get the labelled key',()=>{
  const see=(key,verb,text)=>look({key,verb,text:text&&{key:text}})
  assert.equal(see('lift/a/use','use').mark,'lift')
  assert.equal(see('vehicle/a/enter','enter').mark,'car')
  assert.equal(see('equipment/fists/swing','swing').mark,'fists')
  assert.equal(see('satchel/1/pickup','pickup').mark,'parcel')
  assert.equal(see('equipment/coffee/eat','eat','interaction.action.sip').mark,'cup')
  assert.equal(see('equipment/meal/eat','eat','interaction.action.bite').mark,'bite')
  for(const verb of ['use','constructor','__proto__'])assert.deepEqual(see('picnic/a/'+verb,verb),{mark:'key'})
  assert.deepEqual(look(),{mark:'key'})
  const ids=new Set(touchMessages.map(m=>m.id))
  for(const [key,verb] of [['a','pickup'],['a','sit'],['vehicle','exit'],['vehicle','brake'],['a','serve']])assert(ids.has(see(key+'/x/y',verb).short))
})

const say=key=>({key,args:{}})
function registry({words={name:'Honk',reason:'Too fast'}}={}){
  const log=[],r=createControls({say:({key})=>words[key],changed:reason=>log.push(reason),dropped:cell=>log.push('drop '+cell),
    unavailable:reason=>log.push('sorry '+(reason?.key??''))})
  const heard=[]
  const add=(id,def={},owner='o')=>{
    const h=r.register(owner,{id,role:'auxiliary',mode:'extension',name:say('name'),mark:'horn',binding:'KeyH',
      ...def.role==='annotation'?{}:{input(e){heard.push(id+' '+e.phase+' '+e.serial)}},...def})
    let n=0
    return {...h,show:(state={})=>h.publish(n++,{active:true,enabled:true,...state})}
  }
  const cell=name=>r.cell(name)?.def.id,press=(phase,cell='auxiliary',pointer='1')=>r.input(cell,{phase,device:'touch',pointer})
  return {r,log,heard,add,cell,press}
}
test('the first extra action wins in either order, and a choice lasts only while it is legal',()=>{
  for(const order of [['a','b'],['b','a']]){
    const t=registry(),h=Object.fromEntries(order.map(id=>[id,t.add(id)]))
    for(const id of order)assert.equal(h[id].show(),true)
    assert.equal(t.cell('auxiliary'),'a');assert.deepEqual(t.r.extras().map(e=>e.def.id),['a','b'])
    assert.equal(t.r.select(JSON.stringify(['o','b'])),true);assert.equal(t.cell('auxiliary'),'b');assert.deepEqual(t.heard,[])
    h.b.show({active:false});assert.equal(t.cell('auxiliary'),'a')
    h.b.show();assert.equal(t.cell('auxiliary'),'a','A choice that ended does not come back')
    assert.equal(t.r.select('nothing'),false)
  }
})
test('removing a pressed control cancels it once and gives the finger nothing new',async()=>{
  const t=registry(),a=t.add('a');let settle
  const b=t.add('b',{input(e){t.heard.push('b '+e.phase);return e.phase==='down'?new Promise(done=>{settle=done}):undefined}})
  a.show();b.show();t.r.select(JSON.stringify(['o','b']))
  t.press('down');assert.equal(t.r.ready('auxiliary'),false,'A pending result keeps it busy')
  assert.equal(b.remove(),true);assert.equal(b.remove(),false);assert.equal(b.show(),false)
  assert.deepEqual(t.heard,['b down','b cancel']);assert(t.log.includes('drop auxiliary'))
  settle();await null;await null;t.press('up')
  assert.deepEqual(t.heard,['b down','b cancel']);assert.equal(t.cell('auxiliary'),'a');assert.equal(t.r.ready('auxiliary'),true)
  // A handle that was removed can't reach the next control with its name.
  const next=t.add('b');next.show();assert.equal(b.remove(),false);assert.equal(b.clear(9),false);assert.equal(t.r.extras().length,2)
})
test('a new target or new terms end a press, and new words do not',()=>{
  const t=registry(),a=t.add('a');a.show({target:'x',terms:'1'})
  t.press('down');a.show({target:'x',terms:'1',progress:.5});assert.deepEqual(t.heard,['a down 1'])
  a.show({target:'x',terms:'2'});assert.deepEqual(t.heard,['a down 1','a cancel 1'])
  t.press('change');t.press('up');assert.equal(t.heard.length,2)
  t.press('down');a.show({target:'x',terms:'2',enabled:false});assert.deepEqual(t.heard.slice(2),['a down 2','a cancel 2'])
  t.press('down');assert.equal(t.heard.length,4);t.r.refuse('auxiliary');assert.equal(t.log.at(-1),'sorry ')
})
test('revisions rise from zero to the largest safe integer, also after a clear',()=>{
  const t=registry(),h=t.r.register('o',{id:'a',role:'auxiliary',mode:'extension',name:say('name'),mark:'horn',binding:'KeyH',input(){}}),on={active:true,enabled:true}
  for(const bad of [-1,.5,NaN,Infinity,'0'])assert.equal(h.publish(bad,on),false)
  assert.equal(h.publish(0,on),true);assert.equal(h.publish(0,on),false);assert.equal(h.clear(0),false)
  assert.equal(h.clear(1),true);assert.equal(t.cell('auxiliary'),undefined);assert.equal(h.publish(1,on),false)
  assert.equal(h.publish(Number.MAX_SAFE_INTEGER,on),true);assert.equal(h.publish(Number.MAX_SAFE_INTEGER+1,on),false);assert.equal(h.clear(Number.MAX_SAFE_INTEGER),false)
  assert.equal(t.cell('auxiliary'),'a');h.remove()
  const again=t.add('a');assert.equal(again.show(),true)
  for(const bad of [null,{},{active:1,enabled:true},{...on,progress:2},{...on,progress:NaN},{...on,target:4},{...on,reason:say('missing')}])assert.equal(again.publish(50,bad),false)
  assert.equal(again.publish(50,on),true,'A rejected publication leaves its revision free')
})
test('bad and duplicate registrations are refused before anything is drawn',()=>{
  const t=registry({words:{name:'Honk',html:'<b>Honk</b>',blank:' '}});t.add('a').show()
  const bad=[{id:''},{role:'wing'},{mode:'swim'},{mark:'none'},{mark:'constructor'},{binding:''},{name:say('missing')},{name:say('html')},{name:say('blank')},{input:undefined},
    {role:'steering'},{role:'pedal',mode:'transport'},{pedal:'brake'},{role:'annotation',verb:'sit',input(){}},{role:'annotation'},{verb:'sit'}]
  for(const def of bad)assert.throws(()=>t.add('b',def),/Invalid/,JSON.stringify(def))
  assert.throws(()=>t.add('b',{},' '),/Invalid/);assert.throws(()=>t.add('a'),/Duplicate/)
  assert.deepEqual(t.r.extras().map(e=>e.def.id),['a'])
})
test('only ordinary Sprint announces its toggle state, without repeating writes',()=>{
  const t=registry(),attrs=new Map(),writes=[]
  const button={hasAttribute:k=>attrs.has(k),getAttribute:k=>attrs.get(k)??null,
    setAttribute(k,v){writes.push(v);attrs.set(k,v)},removeAttribute(k){writes.push(null);attrs.delete(k)}}
  const check=(on,expected)=>{
    sprintPressed(button,t.r,on)
    assert.equal(button.getAttribute('aria-pressed'),expected)
  }
  check(false,'false');check(true,'true');check(true,'true');check(false,'false')
  const fins=t.add('fins',{role:'sprint',mode:'body'})
  fins.show();check(false,null);fins.remove();check(false,'false')
  const wheel=t.add('wheel',{role:'steering',mode:'transport'},'car')
  wheel.show();check(false,null)
  t.add('gas',{role:'pedal',pedal:'throttle',mode:'transport'},'car').show();check(true,null)
  wheel.remove();check(false,'false')
  assert.deepEqual(writes,['false','true','false',null,'false',null,'false'])
})
test('a vehicle takes every foot cell and gives them back',()=>{
  const t=registry(),drive={mode:'transport'}
  const horn=t.add('horn'),swim=t.add('swim',{role:'vertical',mode:'body',mark:'rise'}),fins=t.add('fins',{role:'sprint',mode:'body'})
  for(const h of [horn,swim,fins])h.show()
  const gas=t.add('gas',{role:'pedal',pedal:'throttle',...drive},'car'),stop=t.add('stop',{role:'pedal',pedal:'brake',...drive},'car')
  gas.show();stop.show();assert.deepEqual([t.cell('sprint'),t.cell('auxiliary'),t.r.driving],['fins','horn',false],'Pedals need steering')
  t.press('down','sprint')
  const wheel=t.add('wheel',{role:'steering',...drive},'car');wheel.show()
  assert.deepEqual(['stick','jump','sprint','auxiliary'].map(t.cell),['wheel',undefined,'gas','stop']);assert.deepEqual(t.r.extras(),[])
  assert.deepEqual(t.heard,['fins down 1','fins cancel 1'])
  const hand=t.add('hand',{role:'vertical',...drive},'car'),other=t.add('other',{role:'vertical',...drive},'aaa')
  hand.show();other.show();assert.equal(t.cell('jump'),'hand','Another vehicle does not mix in')
  stop.show({active:false});assert.equal(t.cell('auxiliary'),'horn')
  wheel.remove();assert.deepEqual(['stick','jump','sprint','auxiliary'].map(t.cell),[undefined,'swim','fins','horn'])
})
test('a client that throws loses only its own control',async()=>{
  const t=registry(),good=t.add('good');good.show()
  const seen=[],bad=t.add('bad',{role:'vertical',input(e){seen.push(e.phase);if(e.phase==='down')throw Error('client')}});bad.show()
  t.press('down','jump');assert.deepEqual(seen,['down','cancel']);assert.equal(t.cell('jump'),undefined);assert.equal(bad.show(),false)
  assert.equal(t.cell('auxiliary'),'good')
  const late=t.add('late',{role:'vertical',input:e=>e.phase==='down'?Promise.reject(Error('no')):undefined});late.show({reason:say('reason')})
  t.press('down','jump');t.press('up','jump');assert.equal(t.r.ready('jump'),false);await null;await null;await null
  assert.equal(t.r.ready('jump'),true);assert.equal(t.log.filter(l=>l==='sorry reason').length,1);assert.equal(t.cell('jump'),'late')
})
test('stopping cancels what is held and leaves every handle inert',()=>{
  const t=registry(),a=t.add('a');a.show();t.press('down');t.r.stop();t.r.stop()
  assert.deepEqual(t.heard,['a down 1','a cancel 1']);assert.equal(a.show(),false);assert.equal(a.remove(),false);t.press('up');assert.equal(t.heard.length,2)
  assert.throws(()=>t.add('b'),/Invalid/)
})
test('an annotation dresses only its own winner',()=>{
  const t=registry(),n=t.add('note',{role:'annotation',verb:'sit',provider:'bench',mark:'seat'})
  assert.equal(t.r.annotation('bench','sit'),undefined);n.show()
  assert.equal(t.r.annotation('bench','sit').mark,'seat');assert.equal(t.r.annotation('car','sit'),undefined);assert.equal(t.r.annotation('bench','use'),undefined)
  assert.deepEqual(t.r.extras(),[])
})
