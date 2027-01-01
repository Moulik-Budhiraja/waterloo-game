import test from 'node:test'
import assert from 'node:assert/strict'
import {createInventory} from '../src/things/inventory-and-ownership/index.ts'
import {Grips} from '../src/things/held-props-and-grips/index.ts'
import smoking from '../src/things/smoking-and-vaping/thing.ts'
import {connect,emptyLedger} from '../src/things/smoking-and-vaping/service.ts'
import {draw,habit} from '../src/things/smoking-and-vaping/policy.ts'

const minute=60000,hour=60*minute,day=24*hour,noon=Date.UTC(2026,9,6,12),site='site-way-123',exit=[4000,3000]
const date=t=>new Date(t).toISOString().slice(0,10),size=x=>JSON.stringify(x).length
/** The real service at one office door. Everybody there has just come out of it. */
function office(t,actors,ledger=emptyLedger()){
  const controller=new AbortController(),cleanup=[],inventory=createInventory(),grips=new Grips(inventory)
  const s={now:noon,open:true,plans:0,checkpoints:0,elapsed:0,ledger}
  const selected=actors.map((id,i)=>({id:i+1,x:4000,y:0,z:3000,a:0,action:'idle',actor:{person:{body:{},id}}})),guidance=new Map()
  const place={id:site,roles:[],parts:[],category:'office',services:['office'],name:'office'}
  const services={'inventory-and-ownership':inventory,'held-props-and-grips':grips,'wind-field':{sample:()=>({speed:0})},
    'game-clock':{now:()=>({instant:s.now}),at:t=>({date:date(t),dayKey:Math.floor(t/day)})},
    'landmark-register':{coverage:()=>({revision:'r1'}),persistence:()=>({revision:2}),get:id=>id===site?place:undefined,bySource:()=>[],
      availability:()=>({open:s.open}),approaches:()=>[{point:exit}],subscribe:()=>()=>{},near:async()=>({places:[],rows:[],release(){}})},
    'resident-model':{get:id=>({id,age:30,workplace:site,assignments:[],shift:null}),current:()=>({present:true,destination:site}),
      resolve:(_,source)=>selected.find(r=>r.id===source)?.actor.person.id,forBody:p=>p.id},
    navigation:{elapsed:0,quote:async q=>({seconds:7,goal:q.goal}),
      plan(q,signal){s.plans++;return {status:'ready',abort:{signal},result:Promise.resolve({seconds:7})}},
      guide(source,h){
        const g={x:exit[0],z:exit[1],a:0,y:0,moving:1,phase:0}
        h.abort.signal.addEventListener('abort',()=>guidance.delete(source),{once:true})
        guidance.set(source,g);return g
      }}}
  const ctx={signal:controller.signal,onCleanup:fn=>cleanup.push(fn),checkpoint:()=>s.checkpoints++,get:id=>services[id],
    people:{selected,guidance,encounters:{active:new Map()},flee:new Map()},player:{elapsed:0},rooms:{live:new Map()},
    plan:{layouts:[],roads:{at:()=>[]},data:{areas:[]}},physics:{wet:()=>false,blocked:()=>false,roof:()=>Infinity,height:()=>0}}
  const {service,update}=connect(ctx,ledger)
  const observed={permitted:true,diningKnown:true,doors:[exit],source:'test',zones:[],
    areas:[{polygon:[[4007.9,2999.9],[4008.1,2999.9],[4008.1,3000.1],[4007.9,3000.1]],width:2.4,designated:true}]}
  t.after(()=>{controller.abort();cleanup.reverse().forEach(fn=>fn());grips.dispose()})
  return Object.assign(s,{service,selected,
    async look(now=s.now){s.now=now;update({dt:1/60,elapsed:s.elapsed+=2});await new Promise(setImmediate)},
    /** A break somebody's shift asks for, over as soon as it starts. */
    async ask(opportunity,today,end=s.now+10*minute){
      const r=await service.request({actor:actors[0],source:1,namespace:'city',role:'staff',site,service:'office',hostRevision:'r1',entranceRevision:2,
        exit,opportunity,day:today,start:end-10*minute,end,released:true,confirmed:true,itinerary:'shift',observed})
      service.cancel(r.token,'done')
      return r.reason
    }})
}
const rows=s=>Object.values(s.ledger.windows)
function smoker(name='smoker'){while(draw('habit',name)>=145)name+='x';return name}
/** The next pause this person would take, by the game's own draw. */
function pause(actor,today,name){while(draw('attendance',[actor,today,name,'0'].join('/'))>=400)name+='x';return name}

test('120 days at one door save no more than the last few',async t=>{
  const actors=Array.from({length:7},(_,i)=>'worker/'+i).concat(smoker())
  assert(actors.some(id=>habit(draw('habit',id))==='neither'))
  const s=office(t,actors)
  let early=0
  for(let i=0;i<120;i++){
    await s.look(noon+i*day)
    for(const w of rows(s))if(w.receipt.busy)s.service.cancel(w.receipt.token)
    const today=rows(s).filter(w=>w.day===date(s.now))
    assert.equal(today.length,8,'everybody is answered once on day '+i)
    if(i<5)early=Math.max(early,size(s.ledger.windows))
  }
  assert(rows(s).every(w=>w.day===date(s.now)||w.started>s.now-2*day))
  assert(size(s.ledger.windows)<=early+2000,rows(s).length+' rows, '+size(s.ledger.windows)+' characters, '+early+' in the first days')
  // The habit itself is kept for good.
  assert.equal(Object.keys(s.ledger.residents).length,8)
})
test('a refusal stands all day through a reload, a skip and a second visit, then a new day asks again',async t=>{
  const actor=smoker(),first=office(t,[actor])
  first.open=false
  await first.look()
  const [answer]=structuredClone(rows(first))
  assert.equal(answer.receipt.reason,'closed entrance')
  const s=office(t,[actor],JSON.parse(JSON.stringify(first.ledger)))
  await s.look(noon+minute)
  await s.look(noon+5*hour)
  const [body]=s.selected.splice(0)
  await s.look(noon+6*hour)
  s.selected.push(body)
  await s.look(noon+7*hour)
  await s.look(noon+12*hour-1)
  assert.deepEqual(rows(s),[answer]);assert.equal(s.plans,0)
  await s.look(noon+12*hour)
  assert.deepEqual(rows(s).map(w=>w.day),[date(noon+day)])
})
test('midnight keeps the 90 minutes, the limit of three and an open pause, and an old one cannot start again',async t=>{
  const actor=smoker(),s=office(t,[actor]),body=s.selected[0],today=date(noon),tomorrow=date(noon+day),midnight=noon+12*hour
  body.action='walk'
  for(const [i,at] of [18.5,20.5,23.5].entries()){
    s.now=Date.parse(today)+at*hour
    assert.equal(await s.ask(pause(actor,today,'shift/'+i),today),'planned')
  }
  s.now=midnight-5*minute;s.open=false
  const late=pause(actor,today,'late'),end=midnight+5*minute
  assert.equal(await s.ask(late,today,end),'closed entrance')
  s.open=true
  await s.look(midnight+2*minute)
  assert.equal(await s.ask(late,today,end),'closed entrance')
  s.now=midnight+45*minute
  assert.equal(await s.ask(pause(actor,tomorrow,'soon'),tomorrow),'cooldown')
  s.now=midnight+75*minute
  assert.equal(await s.ask(pause(actor,today,'fourth'),today),'daily limit')
  assert.equal(await s.ask(pause(actor,tomorrow,'rested'),tomorrow),'planned')
  await s.look(noon+5*day)
  assert.deepEqual(rows(s),[])
  const plans=s.plans
  assert.equal(await s.ask(late,today,end),'deadline')
  assert.equal(await s.ask(pause(actor,today,'shift/0'),today,Date.parse(today)+18.5*hour+10*minute),'deadline')
  assert.equal(s.plans,plans)
})
test('an older save loads, drops its settled refusals and keeps everything still in use',async t=>{
  const ledger=emptyLedger(),actor=smoker()
  function row(who,at,reason,started=null,busy=false){
    const today=date(at),token=JSON.stringify([who,today,site,'idle']),deadline=at+10*minute
    ledger.windows[token]={actor:who,day:today,terms:JSON.stringify({actor:who,site,day:today,start:at,end:deadline}),started,receipt:{reason,token,deadline,busy}}
    return token
  }
  for(let d=120;d>0;d--)for(let i=0;i<8;i++)row('worker/'+i,noon-d*day,'habit')
  const kept=[row(actor,noon-day,'planned',noon-day,true),row('worker/0',noon-hour,'habit'),row('worker/1',noon-hour,'closed entrance')]
  ledger.residents[actor]={value:draw('habit',actor),inferred:false,stock:{issued:true,pulls:0,charges:73,lit:null,length:0,home:'2026-10-05',serial:{case:1}}}
  ledger.sequence=41
  const data=JSON.parse(JSON.stringify({court:null,ledger})),people=structuredClone(data.ledger.residents),before=structuredClone(data.ledger.windows)
  assert.ok(smoking.accepts(data))
  const s=office(t,[],data.ledger)
  await s.look()
  assert.deepEqual(Object.keys(s.ledger.windows),kept)
  assert.deepEqual(kept.slice(1).map(k=>s.ledger.windows[k]),kept.slice(1).map(k=>before[k]))
  assert.equal(s.ledger.windows[kept[0]].receipt.reason,'interrupted')
  assert.deepEqual(s.ledger.residents,people);assert.equal(s.ledger.sequence,41)
  assert.equal(s.checkpoints,1)
  assert.ok(smoking.accepts({court:null,ledger:s.ledger}))
})
