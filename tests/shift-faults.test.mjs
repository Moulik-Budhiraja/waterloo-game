import assert from 'node:assert/strict'
import test from 'node:test'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {world} from './wallet-world.mjs'
import {roster,tillCustomer} from '../src/shifts.ts'
import {start as home} from '../src/household.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {instant,owners} from '../src/things/game-clock/owners.ts'
import {resolve} from '../src/things/localized-text-system/index.ts'
import {verbatim} from '../src/things/localized-text-system/city.ts'
import {english} from '../src/things/localized-text-system/screen.ts'
import {begin} from '../src/things/email-and-notices/journal.ts'
const hooks=registerHooks({load(url,context,nextLoad){
  if(!url.endsWith('.css'))return nextLoad(url,context)
  return {format:'module',shortCircuit:true,source:''}
}})
const {Connections}=await import('../src/connections.ts').finally(()=>hooks.deregister())
const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const day=20834,purse='["player","cash","purse"]',ira=9000000018,nell=9000000021,lee=9000000026

// The Shifts page over the shipped wallet, inventory and clock. Live minutes really tick and each frame looks again.
function play(t,a,clock,h,env={till:true,down:false,refuse:false}){
  let buttons=[],serial=clock.save().revision??0
  const text=l=>typeof l==='function'?text(l()):!l||typeof l==='string'?l:english(l)
  const panel={hidden:true,dataset:{},querySelector:()=>undefined,querySelectorAll:()=>buttons,body:[]}
  const page=Object.assign(Object.create(Connections.prototype),{state:a.city,panel,tracking:new Map(),workers:town.people,
    p:{elapsed:0,x:0,y:0,z:0},clock:()=>clock.now().minute,workDay:()=>clock.now().dayKey,
    atTill:()=>env.till,allows:()=>!env.down,near:()=>true,drive:{},life:{},
    crowd:{selected:[ira,nell,lee].map(id=>({id,actor:{person:{group:{visible:true}}}})),
      encounters:{active:new Map()},flee:new Map(),pickup:()=>tillCustomer(a.city)},
    close(){panel.hidden=true},
    show(_title,body,choices,name){
      panel.hidden=false;panel.dataset.page=name;panel.firstElementChild={};panel.body=body
      buttons=choices.map(c=>({key:c.field?.key,text:c.field&&english(c.field),dataset:{control:c[0]},click:c[1]}))
    }})
  Object.defineProperties(page,{open:{get:()=>!panel.hidden},out:{get:()=>env.down}})
  const skip=(target,reason)=>clock.skip({owner:'game',id:String(++serial),untilMs:target,reason}).status==='complete'
  page.waitUntil=(stamp,reason)=>!env.refuse&&skip(instant(stamp),reason)
  const stop=owners(clock,page,h,()=>false)
  t.after(()=>a.stop())
  const job=()=>a.city.data.employment
  const x={a,clock,env,page,job,h,
    at:()=>[job().day-day,job().minute,job().phase,job().misses],
    cents:()=>Math.round(a.city.data.cash*100),
    minutes:()=>job().receipts.map(r=>r.minutes),
    offers(){page.shifts();return buttons.map(b=>b.key?.replace('shifts.button.',''))},
    shown(){page.shifts();return panel.body.map(text).filter(Boolean)},
    label(key){page.shifts();return buttons.find(b=>b.key==='shifts.button.'+key)?.text},
    press(...keys){
      for(const key of keys){
        page.shifts()
        const b=buttons.find(b=>b.key==='shifts.button.'+key)
        assert.ok(b,key+' in '+buttons.map(b=>b.key));b.click()
      }
      page.close();page.before(0)
    },
    live(minutes){for(let i=0;i<minutes*2;i++){clock.step(30);page.before(0)}},
    away(minutes){env.till=false;page.before(0);x.live(minutes)},
    back(){env.till=true;page.before(0)},
    skip(days,minute){const ok=skip(instant((day+days)*1440+minute),'manual');page.before(0);return ok},
    hit(id,times=1){for(let i=0;i<times;i++)a.city.incident('Assault',25,[],id)},
    // Every cent is the opening $45 or a receipt the wallet has already paid.
    balanced(){
      const earned=job().receipts.reduce((n,r)=>n+r.cents,0)
      assert.ok(job().receipts.every(r=>!('due' in r)&&r.cents===r.minutes*30),JSON.stringify(job().receipts))
      assert.deepEqual([x.cents(),a.s.balance(purse)],[4500+earned,4500+earned])
    },
    reload(){
      a.city.save()
      const b=a.reload(),saved=JSON.parse(JSON.stringify(clock.save())),kept=structuredClone(h)
      stop();a.stop()
      return play(t,b,createClock(0,{saved}),kept,env)
    }}
  return x
}
function start(t,minute,job,a=world()){
  const clock=createClock(instant(day*1440+minute))
  a.city.data.employment={...roster(day,minute),available:true,modules:3,...job}
  return play(t,a,clock,home(clock.now(),town))
}
const booked=(t,a)=>start(t,840,{phase:'booked',absent:'p0054'},a)
// Runs the steps once straight through, then again with a reload after each of them.
function both(name,begin,steps,check){
  for(const reload of [false,true])test(name+(reload?', with a reload after every step':''),t=>{
    let x=begin(t)
    for(const step of steps){
      step(x)
      x.balanced()
      if(reload){x=x.reload();x.balanced()}
    }
    check(x)
  })
}
const press=(...keys)=>keys.map(key=>x=>x.press(key))
const served=press('sign-in','ask-for-order','ring-up-order')
const evening=press('work-until-18-00','take-meal-break','resume-shift','ask-for-order','ring-up-order')

// 1. Leaving the till
both('leaving the till at 14:30 before any pay holds the shift until 14:45',booked,
  [...served,x=>x.live(30),x=>x.away(0),x=>{
    assert.deepEqual(x.at(),[0,870,'booked',0])
    x.live(14)
  },x=>{
    assert.deepEqual(x.at(),[0,884,'booked',0])
    x.back()
  },...press('sign-in'),...evening,...press('work-until-22-00')],
  x=>{
    assert.deepEqual([...x.at(),x.job().paid,x.job().reliable],[0,1320,'finished',0,436,0])
    assert.deepEqual(x.minutes(),[226,210])
  })
both('leaving for good is still one missed shift, with the served minutes paid',booked,
  [...served,x=>x.live(30),x=>x.away(14),x=>x.live(1)],
  x=>{
    assert.deepEqual(x.at(),[0,885,'reserve',1])
    assert.deepEqual([x.minutes(),x.cents()],[[30],5400])
    assert.equal(x.shown()[0],'Lee took over. One missed shift. You earned $9.00.')
    x.live(5)
    assert.deepEqual([x.job().misses,x.minutes()],[1,[30]])
  })
for(const [name,leave,due] of [['at 14:00',0,855],['at 14:03',3,858]])
  both('leaving '+name+' never brings relief before 14:15',booked,
    [...served,x=>x.live(leave),x=>x.away(due-840-leave-1),x=>{
      assert.deepEqual(x.at(),[0,due-1,'booked',0])
      x.live(1)
    }],x=>{
      assert.deepEqual(x.at(),[0,due,'reserve',1])
      assert.deepEqual(x.minutes(),leave?[leave]:[])
    })
both('a player who never signs in is missed at 14:15 and paid nothing',booked,
  [x=>x.live(14),x=>{assert.deepEqual(x.at(),[0,854,'booked',0]);x.live(1)}],
  x=>assert.deepEqual([x.at(),x.cents()],[[0,855,'reserve',1],4500]))
both('standing at the till without serving anyone is not paid',booked,
  [...press('sign-in'),x=>x.live(30),x=>x.away(15)],
  x=>assert.deepEqual([x.at(),x.cents()],[[0,885,'reserve',1],4500]))
for(const [days,minute] of [[0,1200],[1,700],[3,900]])
  both(`leaving at 14:30 and skipping to ${minute} on day ${days} counts one miss`,booked,
    [...served,x=>x.live(30),x=>x.away(0),x=>assert.ok(x.skip(days,minute))],
    x=>{
      assert.deepEqual(x.at(),[days,minute,days?'finished':'reserve',1])
      assert.deepEqual(x.job().receipts,[{day,task:'Biryani till',minutes:30,cents:900,missed:true}])
      assert.equal(x.shown()[0],'Lee took over. One missed shift. You earned $9.00.')
    })
both('being knocked down leaves 15 minutes to come back',booked,
  [...served,x=>x.live(30),x=>{x.env.down=true;x.page.before(0)},x=>x.live(14),x=>{x.env.down=false;x.page.before(0)},
    ...press('sign-in'),...evening,...press('work-until-22-00')],
  x=>assert.deepEqual([x.job().phase,x.job().misses,x.job().paid],['finished',0,436]))
test('a second abandoned shift ends the job and pays both',t=>{
  const x=booked(t)
  for(let n=0;n<2;n++){
    if(n){x.back();x.press('check-tomorrow-s-roster','offer-to-cover','accept-shift','wait-until-14-00')}
    x.press('sign-in','ask-for-order','ring-up-order')
    x.live(20);x.away(15)
  }
  assert.deepEqual([x.job().phase,x.job().misses,x.job().ended],['dismissed',2,day+1])
  assert.deepEqual(x.minutes(),[20,20])
  x.balanced()
})
test('a refused wait takes back the miss and its unpaid receipt',t=>{
  const x=booked(t)
  x.press('sign-in','ask-for-order','ring-up-order')
  x.live(1);x.away(5)
  assert.deepEqual(x.at(),[0,846,'booked',0])
  x.env.refuse=true
  x.press('wait-10-minutes')
  assert.deepEqual([x.at(),x.minutes()],[[0,846,'booked',0],[]])
  x.balanced()
  x.env.refuse=false
  x.press('wait-10-minutes')
  assert.deepEqual([x.at(),x.minutes()],[[0,856,'reserve',1],[1]])
  x.balanced()
})

// 3. Turning away for a moment
both('signing in again within the minute keeps an on-time arrival',booked,
  [...press('sign-in'),x=>x.live(1),x=>x.away(0),x=>x.back(),...press('sign-in','ask-for-order','ring-up-order'),
    ...evening,...press('work-until-22-00')],
  x=>assert.deepEqual([x.job().late,x.job().paid,x.job().reliable],[false,450,1]))
both('turning away before the first minute is up does not make the arrival late',booked,
  [...press('sign-in'),x=>x.away(5),x=>x.back(),...press('sign-in','ask-for-order','ring-up-order'),
    ...evening,...press('work-until-22-00')],
  x=>assert.deepEqual([x.job().late,x.job().paid],[false,445]))
both('a first sign-in after 14:00 is late, also after turning away',booked,
  [x=>x.live(5),...press('sign-in'),x=>x.away(0),x=>x.back(),...press('sign-in','ask-for-order','ring-up-order'),
    ...evening,...press('work-until-22-00')],
  x=>assert.deepEqual([x.job().late,x.job().paid,x.job().reliable],[true,445,0]))

// 5. Staying until closing
both('staying at the till until 22:00 finishes and pays the shift',booked,
  [...served,...evening,x=>x.live(209),x=>{
    assert.deepEqual([x.at(),x.cents()],[[0,1319,'working',0],11700])
    x.live(1)
  }],x=>{
    assert.deepEqual([x.job().phase,x.job().paid,x.job().reliable,x.minutes(),x.cents()],['finished',450,1,[240,210],18000])
    assert.equal(x.shown()[0],'Biryani till · Earned $63.00 · Shift complete · 1/3 on time')
    x.live(5)
    assert.deepEqual(x.minutes(),[240,210])
  })
both('a whole shift lived minute by minute earns the same $135',booked,
  [...served,x=>x.live(240),...press('take-meal-break','resume-shift','ask-for-order','ring-up-order'),x=>x.live(210)],
  x=>assert.deepEqual([x.job().paid,x.job().reliable,x.cents()],[450,1,18000]))
for(const [end,leave] of [['closing',x=>x.live(150)],['a skip to closing',x=>x.skip(0,1320)],['a skip to the next day',x=>x.skip(1,700)],
  ['a call-out',x=>x.press('call-out')]])
  both(`an hour served after the meal is paid once at ${end}`,booked,
    [...served,...evening,x=>x.live(60),x=>x.away(0),leave],
    x=>{
      assert.deepEqual([x.minutes(),x.job().receipts[1].day,x.job().misses,x.job().reliable],[[240,60],day,0,0])
      assert.match(x.shown()[0],end==='a call-out'?/^Lee took over\. You earned \$18\.00\.$/:/^Shift ended\. You earned \$18\.00\.$/)
    })
both('skipped time is never paid at closing',booked,
  [...served,...evening,x=>x.live(5),x=>x.skip(0,1200),x=>x.live(3),x=>x.skip(0,1320)],
  x=>assert.deepEqual([x.job().phase,x.minutes(),x.job().reliable],['finished',[240,8],0]))
both('a minute away before closing is unpaid and ends the shift unfinished',booked,
  [...served,...evening,x=>x.live(209),x=>x.away(1)],
  x=>assert.deepEqual([x.job().phase,x.minutes(),x.job().reliable],['finished',[240,209],0]))
both('an unserved evening is still unpaid at closing',booked,
  [...served,...press('work-until-18-00','take-meal-break','resume-shift'),x=>x.live(210)],
  x=>assert.deepEqual([x.job().phase,x.minutes(),x.cents()],['finished',[240],11700]))

const closingTime=x=>{
  x.press('sign-in','ask-for-order','ring-up-order','work-until-18-00','take-meal-break','resume-shift','ask-for-order','ring-up-order')
  x.live(209)
  return x
}
test('a refused wage stays due, says so and is paid once',t=>{
  let x=closingTime(booked(t))
  x.a.city.money.post=()=>false
  x.live(1)
  assert.deepEqual([x.job().phase,x.job().receipts[1].due,x.cents()],['finished',true,11700])
  assert.ok(x.shown().includes('Wage payment failed. It will be tried again.'))
  x=x.reload()
  assert.equal(x.cents(),11700)
  x.page.before(0)
  for(let n=0;n<2;n++){x.balanced();assert.equal(x.cents(),18000);x=x.reload()}
})
test('closing the game at any save at 22:00 pays the evening once',t=>{
  const shots=[],db=new Map(),x=closingTime(booked(t,world(db)))
  db.set=function(k,v){Map.prototype.set.call(this,k,v);shots.push(new Map(this));return this}
  x.live(1)
  delete db.set
  assert.ok(shots.length>1)
  for(const shot of shots){
    const a=world(shot),clock=createClock(instant(day*1440+a.city.data.employment.minute))
    const y=play(t,a,clock,home(clock.now(),town))
    y.page.before(0)
    if(y.job().phase==='working')y.live(1)
    assert.deepEqual([y.job().phase,y.minutes(),y.job().reliable],['finished',[240,210],1])
    y.balanced()
  }
})
test('an older city does not get a paid evening again',t=>{
  const x=closingTime(booked(t)),{post}=x.a.city.money
  x.a.city.money.post=()=>false
  x.live(1)
  const old=structuredClone(x.job())
  assert.equal(old.receipts[1].due,true)
  x.a.city.money.post=post
  x.page.before(0)
  x.a.city.data.employment=old
  for(let n=0;n<2;n++){x.page.before(0);x.balanced();assert.equal(x.cents(),18000)}
})
test('a clock that takes back the last minute takes back its wage',t=>{
  const x=closingTime(booked(t)),error=console.error
  let broken=true
  const off=x.clock.participate('zz',{snapshot:()=>({}),nextBoundary:()=>null,advance(){},reduce(){},validate(){},
    commit(){if(broken)throw Error('refused')},restore(){}})
  console.error=()=>{}
  try{assert.equal(x.skip(0,1320),false)}finally{console.error=error}
  assert.deepEqual([x.job().phase,x.job().attended,x.minutes(),x.cents()],['working',209,[240],11700])
  broken=false
  x.press('work-until-22-00')
  off()
  assert.deepEqual([x.minutes(),x.cents(),x.job().reliable],[[240,210],18000,1])
  x.balanced()
})

// 4. Reapplying
const dismissed=(t,job)=>start(t,900,{phase:'dismissed',misses:2,reply:'Two missed shifts. Your job ended. Reapply in a week.',ended:day,...job})
both('a week after being let go the player can reapply without skipping time',dismissed,
  [x=>{
    assert.deepEqual(x.offers(),['wait-one-week','connections.choice.leave'])
    x.skip(3,800)
  },x=>{
    assert.equal(x.label('wait-days'),'Wait 4 days')
    x.skip(6,1439)
  },x=>{
    assert.equal(x.label('wait-days'),'Wait 1 day')
    x.live(1)
  }],x=>{
    assert.deepEqual(x.offers(),['call-shift-lead','connections.choice.leave'])
    assert.deepEqual([...x.at(),x.job().modules],[7,0,'ask',0,0])
    assert.doesNotMatch(x.shown().join(),/week/)
  })
test('the button waits only for the days left',t=>{
  const x=dismissed(t)
  x.skip(3,800)
  x.press('wait-days')
  assert.deepEqual(x.at(),[7,660,'ask',0])
  assert.equal(x.clock.now().dayKey,day+7)
})
test('a save without the day the job ended can reapply at once',t=>{
  const x=dismissed(t,{ended:undefined}).reload()
  assert.equal('ended' in x.job(),false)
  assert.deepEqual(x.offers(),['call-shift-lead','connections.choice.leave'])
  assert.deepEqual(x.at(),[0,900,'ask',0])
})
test('a damaged new field costs nothing else in the save',t=>{
  const receipt={day:day-1,task:'Biryani till',minutes:240,cents:7200}
  for(const bad of [null,'x',{},[],1e12,-5,1.5,true])for(const phase of ['dismissed','booked','working']){
    let x=start(t,900,{phase,misses:1,ended:bad,left:bad,refused:bad,absent:'p0054',receipts:[{...receipt,due:bad===true?1:bad,missed:bad}]})
    x=x.reload()
    assert.deepEqual([x.job().receipts.length,x.cents(),x.job().day],[1,4500,day])
    x.offers();x.live(1)
    assert.equal(x.cents(),4500)
    if(phase==='dismissed')assert.equal(x.job().phase,'ask',JSON.stringify(bad))
    if(phase==='booked')assert.equal(x.job().misses,2)
  }
})

// 6. A customer who refuses
both('a customer hit twice says no and the next one orders, for a full on-time shift',t=>{const x=booked(t);x.hit(ira,2);return x},
  [...press('sign-in','ask-for-order'),x=>{
    assert.equal(x.shown()[0],'Ira doesn’t trust you and won’t order. Ask the next customer.')
    assert.equal(tillCustomer(x.a.city),nell)
  },...press('ask-for-order'),x=>assert.equal(x.shown()[0],'Nell · Chicken biryani, please.'),
    ...press('ring-up-order'),...evening,...press('work-until-22-00')],
  x=>{
    assert.deepEqual([x.job().paid,x.job().reliable,x.a.city.data.people[ira].trust],[450,1,-4])
    assert.equal(x.a.city.data.people[nell].trust,2)
  })
test('the second customer can be replaced too, and the next day asks them again',t=>{
  const x=booked(t)
  x.hit(nell,2)
  x.press('sign-in','ask-for-order','ring-up-order','work-until-18-00','take-meal-break','resume-shift','ask-for-order')
  assert.equal(x.shown()[0],'Nell doesn’t trust you and won’t order. Ask the next customer.')
  x.press('ask-for-order')
  assert.equal(x.shown()[0],'Ira · Vegetable biryani, please.')
  x.press('ring-up-order','work-until-22-00')
  assert.deepEqual([x.job().paid,x.job().reliable],[450,1])
  x.press('check-tomorrow-s-roster')
  assert.equal('refused' in x.job(),false)
  x.balanced()
})
test('Lee orders when both regulars refuse, and an empty queue says so',t=>{
  const x=booked(t)
  x.hit(ira,2);x.hit(nell,2)
  x.press('sign-in','ask-for-order','ask-for-order')
  assert.equal(x.shown()[0],'Lee · Chicken biryani, please.')
  x.hit(lee,2)
  x.press('ring-up-order','ask-for-order')
  assert.equal(x.shown()[0],'Ira doesn’t trust you and won’t order. Nobody else is waiting.')
  assert.equal(x.job().served??false,false)
})
test('an apology before asking still lets the first customer order',t=>{
  const x=booked(t)
  x.hit(ira)
  x.press('sign-in')
  assert.equal(tillCustomer(x.a.city),ira)
  assert.ok(x.a.city.apologize(ira))
  x.press('ask-for-order')
  assert.equal(x.shown()[0],'Ira · Chicken biryani, please.')
})

// 7. Leaving during training
both('a trainee can quit and come back to the lessons still unpaid',t=>{
  const x=start(t,660,{phase:'interview',modules:0})
  begin(x.a.city.data)
  return x
},[...press('ask-the-cook','attend-lesson','quit'),x=>{
  assert.equal(x.job().phase,'ask')
  assert.equal(x.shown()[0],'You quit the job. You can apply again any time.')
},...press('call-shift-lead','available-until-22-00','send-re-sume','ask-the-cook'),x=>{
  assert.equal(x.shown()[0],'Welcome back. Your finished lessons still count.')
},...press('attend-lesson','attend-lesson')],x=>{
  assert.deepEqual([x.job().phase,x.job().modules,x.cents()],['vacancy',3,9900])
  assert.deepEqual(x.job().receipts.map(r=>r.task),['Kitchen safety','Allergen checks','Supervised handoff'])
  assert.equal(x.a.city.data.notices.filter(n=>n.kind==='hired').length,1)
})

test('the new words are in both languages',()=>{
  const fields=[['shifts.button.quit'],['shifts.button.wait-days',{count:1}],['shifts.button.wait-days',{count:4}],
    ['shifts.response.quit'],['shifts.response.welcome-back'],['shifts.response.earned-for-minutes-worked',{amount:900}],
    ['shifts.response.customer-refused',{name:verbatim('Ira'),next:'waiting'}],['shifts.response.customer-refused',{name:verbatim('Ira'),next:'none'}],
    ['shifts.panel.wages-late']]
  for(const [key,args={}] of fields){
    const [en,fr]=['en-CA','fr-CA'].map(locale=>resolve({key,args},locale))
    assert.deepEqual([en.fallback,fr.fallback,fr.locale],[undefined,undefined,'fr-CA'],key)
    assert.notEqual(en.text,fr.text)
  }
})
