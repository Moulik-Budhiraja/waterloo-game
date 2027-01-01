import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {world} from './wallet-world.mjs'
import {roster,shiftPage,syncShift} from '../src/shifts.ts'
import {owners} from '../src/things/game-clock/owners.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {start as home} from '../src/household.ts'
const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const {people}=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const day=20804,purse='["player","cash","purse"]'
// Every cent in the purse must be the opening $45 or a wage the roster lists.
function balanced({city,s}){
  const earned=city.data.employment.receipts.reduce((n,r)=>n+r.cents,0)
  assert.equal(Math.round(city.data.cash*100),4500+earned)
  assert.equal(s.balance(purse),4500+earned)
}
function menu(a,phase,modules,minute){
  const state=a.city
  state.data.employment={...roster(day,minute),phase,modules,available:true}
  let buttons,draws=0
  const panel={hidden:true,dataset:{},querySelector:()=>undefined,querySelectorAll:()=>buttons}
  const page=Object.assign(Object.create(Connections.prototype),{state,panel,tracking:new Map(),workers:people,
    clock:()=>minute,workDay:()=>day,atTill:()=>true,drive:{},
    crowd:{selected:[],encounters:{},flee:new Map(),pickup:()=>undefined},
    show(_title,_body,choices,name){
      draws++;panel.hidden=false;panel.dataset.page=name;panel.firstElementChild={}
      buttons=choices.map(c=>({dataset:{control:c[0]},key:c.field.key,click:c[1]}))
    }})
  page.waitUntil=stamp=>{minute=stamp%1440;return true}
  page.shifts()
  return {page,job:()=>state.data.employment,draws:()=>draws,
    press(key){const b=buttons.find(b=>b.key===key);assert.ok(b,key);b.click()}}
}

for(const [ride,key] of [['car','shifts.response.exit-car-first'],['bus','shifts.response.exit-transit-before-waiting'],['train','shifts.response.exit-transit-before-waiting']])
  test(`Wait in a ${ride} answers with the wallet connected`,t=>{
    const a=world(),m=menu(a,'booked',3,830)
    t.after(a.stop)
    if(ride==='car')m.page.drive={car:{parking:{key:'lot/4'}}}
    if(ride==='bus')m.page.crowd.phys={riding:{}}
    if(ride==='train')m.page.life={commute:{aboard:true}}
    m.page.waitUntil=()=>false
    const draws=m.draws()
    m.press('shifts.button.wait-until-14-00')
    assert.ok(m.draws()>draws,'the page is drawn again')
    assert.equal(m.job().replyFields[0].key,key)
    assert.deepEqual([m.job().phase,m.job().minute],['booked',830])
    balanced(a)
    const b=a.reload()
    t.after(b.stop)
    assert.equal(b.city.data.employment.replyFields[0].key,key)
    balanced(b)
  })

test('a refused wait takes back the lesson’s wage and the lesson can be taken again',t=>{
  const a=world(),m=menu(a,'training',0,660),wait=m.page.waitUntil
  t.after(a.stop)
  let asked=0
  m.page.waitUntil=()=>{asked++;return false}
  for(let n=1;n<=2;n++){
    m.press('shifts.button.attend-lesson')
    assert.equal(asked,n)
    assert.deepEqual([m.job().modules,m.job().minute,m.job().receipts.length,a.city.data.cash],[0,660,0,45])
    assert.deepEqual(a.city.data.history,[])
    balanced(a)
    const b=a.reload()
    assert.deepEqual([b.city.data.employment.modules,b.city.data.cash],[0,45])
    balanced(b);b.stop()
  }
  m.page.waitUntil=wait
  for(let n=1;n<=3;n++){
    m.press('shifts.button.attend-lesson')
    assert.deepEqual([m.job().modules,m.job().receipts.length,a.city.data.cash],[n,n,45+18*n])
    balanced(a)
  }
  assert.equal(m.job().phase,'vacancy')
  const b=a.reload()
  t.after(b.stop)
  assert.deepEqual([b.city.data.employment.modules,b.city.data.employment.phase,b.city.data.cash],[3,'vacancy',99])
  balanced(b)
})

test('a wage the wallet won’t take back keeps its lesson',t=>{
  const a=world(),m=menu(a,'training',0,660)
  t.after(a.stop)
  m.page.waitUntil=()=>{a.city.money.reverse=()=>false;return false}
  m.press('shifts.button.attend-lesson')
  assert.deepEqual([m.job().modules,m.job().receipts.length,a.city.data.cash,a.city.data.history.length],[1,1,63,1])
  balanced(a)
  const b=a.reload()
  t.after(b.stop)
  assert.deepEqual([b.city.data.employment.modules,b.city.data.cash],[1,63])
  balanced(b)
})

// The live clock reaches the till one minute at a time.
function till(t,a=world()){
  const c={day,minute:840,here:true,busy:false,people,customer:9000000018}
  a.city.data.employment??={...roster(day,840),phase:'booked',modules:3,available:true}
  t.after(()=>a.stop())
  const job=()=>a.city.data.employment
  return {c,job,get a(){return a},
    press(...keys){
      for(const key of keys){
        const p=shiftPage(a.city,c),f=[...p.fields].find(([,v])=>v.key==='shifts.button.'+key)
        assert.ok(f,key+' in '+[...p.fields.values()].map(v=>v.key))
        p.choices.get(f[0])()
        c.minute=Math.max(c.minute,job().minute)
        a.city.save()
      }
    },
    live(n){for(let i=0;i<n;i++){c.minute++;syncShift(a.city,c)}},
    reload(){const b=a.reload();a.stop();a=b}}
}
const serve=(x,minutes)=>{x.press('ask-for-order');x.live(minutes);x.press('ring-up-order')}
for(const minutes of [0,1,2,14])test(`serving for ${minutes} minutes each time still pays 450 minutes and one on-time shift`,t=>{
  const x=till(t)
  x.press('sign-in')
  serve(x,minutes)
  x.reload()
  x.press('work-until-18-00')
  assert.equal(x.job().paid,240)
  x.press('take-meal-break','resume-shift')
  x.c.customer=9000000021
  serve(x,minutes)
  x.reload()
  x.press('work-until-22-00')
  assert.deepEqual([x.job().phase,x.job().paid,x.job().reliable],['finished',450,1])
  assert.deepEqual(x.job().receipts.map(r=>r.minutes),[240,210])
  assert.equal(x.a.city.data.cash,180)
  balanced(x.a)
  x.reload()
  assert.deepEqual([x.job().paid,x.job().reliable,x.a.city.data.cash],[450,1,180])
  balanced(x.a)
})

test('minutes away from the till stay unpaid while the minutes served are kept',t=>{
  const x=till(t)
  x.press('sign-in')
  x.live(3)
  x.c.here=false;x.live(5)
  assert.equal(x.job().phase,'booked')
  x.c.here=true
  x.press('sign-in')
  serve(x,2)
  x.press('work-until-18-00')
  assert.equal(x.job().paid,235)
  x.press('take-meal-break','resume-shift')
  x.c.customer=9000000021
  serve(x,0)
  x.press('work-until-22-00')
  assert.deepEqual([x.job().paid,x.job().reliable],[445,0])
  balanced(x.a)
})

test('a late sign-in, an overdue break and a late return are all unpaid',t=>{
  for(const [late,overdue,back] of [[5,0,0],[0,1,0],[0,0,4]]){
    const x=till(t)
    x.live(late)
    x.press('sign-in')
    serve(x,1)
    x.press('work-until-18-00')
    x.live(overdue)
    x.press('take-meal-break')
    x.live(back)
    x.press('resume-shift')
    x.c.customer=9000000021
    serve(x,1)
    x.press('work-until-22-00')
    assert.deepEqual([x.job().phase,x.job().paid,x.job().reliable],['finished',450-late-overdue-back,0])
    balanced(x.a)
  }
})

const clocked=x=>[x.job().phase,x.job().minute,x.job().paid,x.job().attended??0,x.a.city.data.cash]
test('staying at the till until 18:00 is paid when the break starts',t=>{
  const x=till(t)
  x.press('sign-in')
  serve(x,0)
  x.live(240)
  x.reload()
  assert.deepEqual(clocked(x),['working',1080,0,240,45])
  x.press('take-meal-break')
  for(let n=0;n<2;n++){
    assert.deepEqual(clocked(x),['meal',1110,240,0,117])
    assert.equal(x.job().reply,'Earned $72.00. The lead covered your 30-minute unpaid break.')
    assert.equal(x.a.city.data.history.length,1)
    balanced(x.a)
    x.reload()
  }
  x.press('resume-shift')
  x.c.customer=9000000021
  serve(x,0)
  x.press('work-until-22-00')
  assert.deepEqual([x.job().phase,x.job().paid,x.job().reliable,x.a.city.data.cash],['finished',450,1,180])
  assert.deepEqual(x.job().receipts.map(r=>r.minutes),[240,210])
  balanced(x.a)
})

test('a break pays only the minutes worked before it',t=>{
  const x=till(t)
  x.live(3)
  x.press('sign-in')
  serve(x,4)
  x.c.here=false;x.live(5)
  x.c.here=true
  x.press('sign-in')
  x.live(100)
  x.c.skipped=true;x.c.minute+=60;syncShift(x.a.city,x.c)
  x.c.skipped=false
  x.live(68+7)
  assert.equal(x.c.minute,1087)
  x.press('take-meal-break')
  assert.deepEqual(clocked(x),['meal',1117,172,0,96.6])
  balanced(x.a)
  x.press('resume-shift')
  x.c.customer=9000000021
  serve(x,3)
  x.press('work-until-22-00')
  assert.deepEqual([x.job().paid,x.job().reliable],[172+203,0])
  balanced(x.a)
})

test('a break with no order picked up is still unpaid',t=>{
  const x=till(t)
  x.press('sign-in','ask-for-order')
  x.live(240)
  x.press('take-meal-break')
  assert.deepEqual(clocked(x),['meal',1110,0,0,45])
  balanced(x.a)
})

test('refused wages hold the break until they are paid once',t=>{
  const x=till(t)
  x.press('sign-in')
  serve(x,0)
  x.live(240)
  for(let n=0;n<2;n++){
    x.a.city.money.post=()=>false
    x.press('take-meal-break')
    assert.equal(x.job().replyFields[0].key,'shifts.response.wages-refused')
    assert.deepEqual(clocked(x),['working',1080,0,240,45])
    balanced(x.a)
    x.reload()
  }
  x.live(3)
  x.press('take-meal-break')
  assert.deepEqual(clocked(x),['meal',1113,240,0,117])
  balanced(x.a)
})

test('a refused wait takes back the break with its wages',t=>{
  const a=world(),m=menu(a,'working',3,1080),wait=m.page.waitUntil
  t.after(a.stop)
  Object.assign(m.job(),{served:true,attended:240})
  const now=()=>[m.job().phase,m.job().minute,m.job().paid,m.job().attended,a.city.data.cash]
  for(let n=0;n<2;n++){
    m.page.waitUntil=()=>false
    m.press('shifts.button.take-meal-break')
    assert.deepEqual(now(),['working',1080,0,240,45])
    assert.deepEqual(a.city.data.history,[])
    balanced(a)
  }
  m.page.waitUntil=wait
  m.press('shifts.button.take-meal-break')
  assert.deepEqual(now(),['meal',1110,240,0,117])
  balanced(a)
  const b=a.reload()
  t.after(b.stop)
  assert.deepEqual([b.city.data.employment.paid,b.city.data.cash],[240,117])
  balanced(b)
})

test('closing the game at any save during the break pays it once',t=>{
  const shots=[],db=new Map(),x=till(t,world(db))
  x.press('sign-in')
  serve(x,0)
  x.live(240)
  db.set=function(k,v){Map.prototype.set.call(this,k,v);shots.push(new Map(this));return this}
  x.press('take-meal-break')
  assert.ok(shots.length>1)
  for(const shot of shots){
    const y=till(t,world(shot))
    balanced(y.a)
    y.c.minute=Math.max(1080,y.job().minute)
    if(y.job().phase==='working')y.press('take-meal-break')
    assert.deepEqual(clocked(y),['meal',1110,240,0,117])
    balanced(y.a)
  }
})

test('only minutes lived at the till are paid, never a generic wait',t=>{
  const start=Date.parse('2026-12-17T14:00:00-05:00')
  const run=wait=>{
    const a=world(),clock=createClock(start),now=clock.now(),h=home(now)
    t.after(a.stop)
    a.city.data.employment={...roster(now.dayKey,840),phase:'working',modules:3,available:true}
    owners(clock,{state:a.city,p:{elapsed:0},workers:people,drive:{},atTill:()=>true,
      crowd:{encounters:{active:new Map()},flee:new Map()}},h,()=>false)
    wait(clock)
    assert.equal(a.city.data.employment.minute,900)
    assert.equal(a.city.data.employment.phase,'working')
    return a.city.data.employment.attended??0
  }
  assert.equal(run(clock=>{for(let i=0;i<3600;i++)clock.step(1)}),60)
  const skip=clock=>assert.equal(clock.skip({owner:'game',id:'1',reason:'manual',untilMs:start+3600000}).status,'complete')
  assert.equal(run(skip),0)
  // Messages and people offscreen split a skip into pieces shorter than a minute.
  const often=clock=>clock.participate('often',{snapshot:()=>({}),nextBoundary:after=>({id:'beat',instant:after+30000}),
    advance(){},reduce(){},validate(){},commit(){},restore(){}})
  assert.equal(run(clock=>{often(clock);skip(clock)}),0)
  assert.equal(run(clock=>{often(clock);for(let i=0;i<3600;i++)clock.step(1)}),60)
})
