import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {liveSources} from './live.ts'
import conversations from './thing.ts'
import {literal,ref,resolve} from '../localized-text-system/index.ts'
import {links} from '../game-clock/live.ts'
import {start as homeStart,clock as homeClock,action as homeAction} from '../../household.ts'
import {CityState} from '../../city-state.ts'
import {roster,shiftPage} from '../../shifts.ts'
import {begin,decided} from '../email-and-notices/journal.ts'
import {shifts} from '../email-and-notices/senders.ts'
import {messaging,accepts,pair} from './index.ts'
import {fixture} from '../phone-network-and-numbers/fixture.ts'
import {network} from '../phone-network-and-numbers/network.ts'
import {routing} from '../phone-network-and-numbers/routing.ts'
import {createResidents} from '../resident-model/index.ts'
import {relationships} from '../relationships/index.ts'
import {arrived} from './plans.ts'
import {plans} from '../../../tools/things/messaging-backend/plans.mjs'
import {groups} from '../../../tools/things/messaging-backend/groups.mjs'
import {bindNews} from './gossip.ts'
import {compose,admitWords,purposes} from './voice.ts'
import {Perception} from '../perception/index.ts'
import {network as newsNetwork} from '../reputation-and-gossip/news.ts'
import {trials} from '../../../tools/things/messaging-backend/trials.mjs'

const town=JSON.parse(readFileSync('public/assets/population.json','utf8'))
const game={phoneQA:{fixture,isolated:network,provider:routing},homes:{town},residents:{isolated:createResidents},
  relationshipProbe:{reset:relationships},messagingQA:{arrival:arrived,reset:messaging,bindNews,Perception,newsNetwork,compose,admitWords,purposes}}
for(const n of [7,8,9])test('plan trial '+n,()=>assert.ok(trials(n,game,plans)))
for(const n of [4,5,6])test('group messaging trial '+n,()=>assert.ok(trials(n,game,groups)))
for(const n of [2,3])test('private messaging trial '+n,()=>assert.ok(trials(n,game)))
test('reject invalid clocks, duplicate IDs, missing grants of historical access and orphan turns',()=>{
  const cursor=Date.UTC(2026,8,17),d={cursor,revision:1,lines:[],receipts:[],turns:[],drafts:[]}
  assert.ok(accepts(d))
  const l={from:'player',to:'p0003',id:1,created:cursor,body:'Hi',intent:'note'}
  for(const lines of [[l,l],[{...l,read:cursor}],[{...l,created:-1}],[{...l,parent:1}],[{...l,closed:'cancelled',sent:cursor}]])
    assert.equal(accepts({...d,lines}),false)
  assert.equal(accepts({...d,turns:[{actor:'p0003',message:1,due:cursor+1}]}),false)
})

const U=Date.parse('2026-09-17T21:03:00Z'),A='player',B='p0003',C='p0004',D='p0001'
function trial(run,options={}){
  return trials(7,game,(_,setup)=>{
    const x=setup(options)
    try{return run(x)}finally{x.close()}
  })
}
test('Lester missed pickup requires the original route and retires on agreement',()=>trial(x=>{
  const local=x.clock.now(),h=homeStart({...local,minute:1023},town)
  homeClock(h,{...local,minute:1023})
  const live=liveSources({state:x.f.city},h,x.r,x.phone,x.clock)
  Object.assign(x.access,{current:live.current,answer:live.answer})
  const binding=live.bind(x.s)
  binding.update();assert.equal(x.s.save().topics.length,0)
  x.exchange('trade',B,D);binding.update()
  assert.equal(x.s.save().turns[0].actor,B)
  x.advance(2052)
  assert.match(x.s.receipt(D,1).body,/book pickup at 308 Lester Street/)
  assert.equal(x.s.receipt(A,1),undefined)
  assert.ok(homeAction(h,'accept',h.revision));binding.update()
  x.advance(5000)
  assert.equal(x.rows().length,1)
  assert.equal(x.s.receipt(D,1).current,false)
  assert.equal(h.inventory.books,B)
  binding.stop()
},{grants:false}))

test('actual shift roster and registered lead require a contact and do not book or pay by SMS',()=>trial(x=>{
  const c=x.f.city,l=x.clock.now()
  const lead=x.r.role('staff','lead','Shift lead','shop',9000000001)
  x.r.alias(9000000001,lead);x.phone.sync()
  c.data.employment={...roster(l.dayKey,1023),phase:'finished',modules:3,available:true}
  const page=shiftPage(c,{day:l.dayKey,minute:1023,here:false,busy:false,people:town.people})
  const tomorrow=[...page.choices].find(([label])=>/tomorrow/i.test(label))
  assert.ok(tomorrow);tomorrow[1]()
  assert.equal(c.data.employment.phase,'vacancy')
  const live=liveSources({state:c},homeStart({...l,minute:1023},town),x.r,x.phone,x.clock)
  x.access.current=live.current
  const binding=live.bind(x.s)
  binding.update();assert.equal(x.rows().length,0)
  x.exchange('trade',lead,A);binding.update()
  x.advance(3604)
  assert.match(x.s.receipt(A,1).body,/biryani till at Aunty’s Kitchen, University Shops Plaza, 2026-09-18 14:00–22:00/)
  assert.equal(c.data.employment.phase,'vacancy')
  assert.equal(c.data.employment.paid,0)
  c.data.employment.phase='booked';binding.update()
  assert.equal(x.s.receipt(A,1).current,false)
  binding.stop()
},{grants:false}))

test('committed resident evidence triggers offscreen work and only the readers in the owner roster',()=>trial(x=>{
  const source='uw-course-timetable',key='F26/CS/002',group=JSON.stringify(['class',source,key])
  const live=liveSources({state:x.f.city},homeStart({...x.clock.now(),minute:1023},town),x.r,x.phone,x.clock)
  x.access.current=live.current
  const binding=live.bind(x.s)
  const batch={owner:source,kind:'class',revision:1,key,label:'CS',members:[B,C,D].map(id=>({id,read:id!==D,post:true,enrolled:true}))}
  const event={source,key:'lab',revision:1,kind:'room',detail:'DC 10',observed:U,until:U+3600000,
    evidence:'lab/1',audience:[C,D],speaker:B,group}
  const changes=[['chat-roster/'+key,batch],['chat/lab',event]].map(([key,value])=>({kind:'fact',id:B,provider:source,key,value,version:1}))
  assert.equal(x.r.commit(source,1,{[B]:x.r.get(B).revision},changes).status,'committed')
  binding.update();x.advance(2052)
  assert.match(x.s.receipt(C,1).body,/DC 10/)
  assert.equal(x.s.receipt(D,1),undefined);assert.equal(x.s.receipt(A,1),undefined)
  assert.equal(x.phone.contacts(B).length,0)
  binding.stop()
},{grants:false}))

test('a queued class note stays scoped across a new member, expiry and reconnect',()=>trial(x=>{
  const key=JSON.stringify(['class','course','2026/2'])
  const roster=(revision,people)=>{
    const batch={kind:'class',owner:'course',key:'2026/2',label:'Algorithms',revision,
      members:people.map(id=>({id,read:true,post:true,enrolled:true,...(id===B?{end:U+100}:{})}))}
    assert.equal(x.s.roster({producer:'course',serial:revision,expected:x.s.revision(),instant:x.clock.now().instant,
      event:'course'+revision,batch}).status,'committed')
  }
  roster(1,[A,B,C]);x.radio(0)
  x.issue('send',{body:'Bring your notes.'},'committed',A,key)
  x.advance(20);roster(2,[A,B,C,D]);x.reload()
  x.advance(100);x.radio(4)
  assert.equal(x.s.receipt(C,1).delivered,U+100)
  for(const id of [B,D])assert.equal(x.s.receipt(id,1),undefined)
  assert.equal(x.s.receipt(A,1).status,'delivered')
  assert.equal(x.f.phone.plan().used,0)
  assert.equal(x.s.unread(B),0)
  assert.equal(x.s.history(C,key)[0].legs,undefined)
  assert.equal(x.s.save().lines[0].legs.length,2)
  const bad=x.s.save()
  bad.groups[0].members[0].interval=-1
  assert.equal(accepts(bad),false)
},{grants:false}))

test('skip across an observed chore and a read, then restore without a duplicate social result',()=>trial(x=>{
  const f={source:'social-roommates',key:'pan',kind:'dishes',evidence:'seen',revision:1,observed:U,used:U,
    speaker:B,responsible:C,object:'the pan',audience:[C],until:U+60*60000}
  assert.equal(x.s.publish(f).status,'committed')
  const before=x.s.save()
  x.f.preview(U+35*60000)
  assert.deepEqual(x.s.save(),before)
  x.advance(35*60000)
  assert.deepEqual(x.rows().map(l=>l.sent-U),[1802052,1803820])
  for(const actor of [B,C])assert.deepEqual(x.social.read(actor,actor===B?C:B).tuple,[3,4,1,0,0])
  x.reload()
  assert.deepEqual(x.social.read(B,C).tuple,[3,4,1,0,0])
  assert.equal(x.rows().length,2)
}))

test('exactly one hour grants the overnight duty exception and one more millisecond waits',()=>{
  const start=U+357*60000
  for(const extra of [0,1])trial(x=>{
    const at=start+3600000+extra
    x.s.publish({source:'work',key:'other-city',kind:'shift',site:'Kitchener',job:'desk',evidence:'staffing',revision:1,
      observed:start,speaker:B,audience:[A],until:at,start:at,end:at+3600000,
      workers:[{id:A,eligible:true,available:true,qualified:true,freeAt:start}]})
    x.advance(3604)
    assert.equal(x.rows().length,extra?0:1)
    x.advance(3605)
    assert.equal(x.rows()[0].sent,start+3604+extra)
  },{start})
})

test('two named group invitees respond privately without acquiring numbers or scoring bystanders',()=>trial(x=>{
  const group=JSON.stringify(['team','athletics','swim/varsity/2026'])
  const members=[A,B,C,D].map(id=>({id,post:true,read:true,enrolled:true}))
  assert.equal(x.s.roster({producer:'athletics',serial:1,expected:0,event:'team',instant:U,
    batch:{kind:'team',key:'swim/varsity/2026',owner:'athletics',revision:1,label:'Swim',members}}).status,'committed')
  const fact={source:'athletics',key:'meal',kind:'social',group,evidence:'training/2',revision:1,observed:U,
    speaker:B,audience:[C,D],slots:[{activity:'lunch',place:'Uptown',start:U+3600000,end:U+5400000,route:true,liked:true}],until:U+3600000}
  assert.equal(x.s.publish(fact).status,'committed')
  x.advance(720000+3604)
  assert.equal(x.s.receipt(A,1),undefined)
  x.advance(720000+3604+1518)
  const history=x.s.history(B,group)
  assert.equal(history.length,3)
  for(const who of [C,D]){
    const rows=x.s.history(who,group)
    assert.deepEqual(rows.map(v=>v.from),[B,who])
    assert.equal(rows[0].read,U+720000+3604+918)
    assert.equal(rows[1].parent,1)
    assert.equal(rows[1].intent,'yes')
    assert.deepEqual(x.social.read(who,B).tuple,[3,4,1,0,0])
    assert.equal(x.phone.contact(who,B),undefined)
  }
  assert.deepEqual(x.social.read(C,D).tuple,[2,3,1,0,0])
  x.reload()
  assert.equal(x.s.history(B,group).length,3)
},{grants:false}))

test('an interrupted opener restarts, while cleaning an offline request cancels its admission',()=>trial(x=>{
  const fact={source:'social-roommates',key:'pan',kind:'dishes',evidence:'seen',revision:1,observed:U,used:U-1800000,
    speaker:B,responsible:C,object:'the pan',audience:[C],until:U+3600000}
  x.s.publish(fact)
  x.advance(2051);x.set({busy:true});x.advance(3000)
  x.set({busy:false,offline:true})
  x.advance(5051);assert.equal(x.rows().length,0)
  x.advance(5052);assert.equal(x.s.receipt(B,1).status,'queued')
  x.reload()
  x.s.publish({...fact,revision:2,resolved:true})
  x.set({offline:false})
  assert.equal(x.s.receipt(B,1).status,'failed')
  assert.deepEqual(x.s.save().voices,{})
  assert.equal(x.s.unread(C),0)
}))

test('an otherwise idle phone withdraws choices at expiry without changing sent words',()=>trial(x=>{
  const at=U+60000
  x.s.publish({source:'work',key:'desk',kind:'shift',site:'Kitchener',job:'desk',evidence:'staffing',revision:1,
    observed:U,speaker:B,audience:[A],until:at,start:at,end:at+3600000,
    workers:[{id:A,eligible:true,available:true,qualified:true,freeAt:U}]})
  x.advance(3604);x.issue('read',{message:1})
  const body=x.s.receipt(A,1).body
  x.advance(59999);assert.equal(x.s.choices(A,1).length,3)
  x.advance(60000);assert.deepEqual(x.s.choices(A,1),[])
  assert.equal(x.s.receipt(A,1).current,false)
  x.issue('respond',{parent:1,intent:'answer',body:'I’ll help.'},'invalid')
  x.reload();assert.equal(x.rows().length,1);assert.equal(x.s.receipt(A,1).body,body)
}))

for(const change of ['blocked before send','blocked while queued','expired while queued'])
test('a directed group reply stays private when '+change,()=>trial(x=>{
  const group=JSON.stringify(['staff','work','store/branch'])
  const members=[A,B,C].map(id=>({id,post:true,read:true,enrolled:true}))
  x.s.roster({producer:'work',serial:1,expected:0,event:'staff',instant:U,
    batch:{kind:'staff',key:'store/branch',owner:'work',revision:1,label:'Branch',members}})
  x.set({onDuty:[C]})
  x.s.publish({source:'work',key:'relief',kind:'shift',site:'Kitchener',job:'stock',evidence:'rota',revision:1,
    observed:U,speaker:B,audience:[A,C],group,until:U+60000,start:U+60000,end:U+3600000,
    workers:[A,C].map(id=>({id,eligible:true,available:true,qualified:true,freeAt:U}))})
  x.advance(3604);x.issue('read',{message:1},'committed',A,group)
  const reply={parent:1,intent:'answer',body:'When?',audience:[B,C]}
  if(change==='blocked before send'){
    x.exchange('block',A,B)
    x.issue('respond',reply,'unavailable',A,group)
    assert.equal(x.rows().length,1)
  }else{
    x.radio(0)
    x.issue('respond',reply,'committed',A,group)
    assert.equal(x.s.receipt(A,2).status,'queued')
    x.reload()
    if(change==='expired while queued')x.advance(60000)
    else{x.exchange('block',A,B);x.exchange('unblock',A,B)}
    x.radio(4);x.reload()
    assert.equal(x.s.receipt(A,2).status,'failed')
    assert.equal(x.s.receipt(C,2),undefined)
  }
  assert.equal(x.s.unread(C),1)
},{grants:false}))

test('handset keeps the 51st unread peer while public thread pages stay distinct and bounded',()=>trial(x=>{
  x.access.place=()=>'Waterloo'
  x.issue('send',{intent:'location'},'committed',A,B)
  x.advance(1034);x.advance(1768)
  const [oldest]=x.s.threads(A)
  const {name,number}=x.phone.contact(A,B)
  assert.equal(x.phone.contact(A,C).name,name)
  assert.equal(oldest.peer,B)
  assert.equal(oldest.name,name)
  assert.equal(oldest.unread,1)
  const peers=Array.from({length:50},(_,i)=>x.r.role('staff','contact-'+i,'Contact '+i,'shop'))
  x.phone.sync()
  x.radio(0)
  for(const peer of peers){
    x.exchange('trade',peer,A)
    x.issue('send',{body:'Hello'},'committed',A,peer)
  }
  const page=x.s.threads(A)
  assert.deepEqual(page.map(l=>l.peer),[...peers].reverse())
  assert.deepEqual(x.s.threads(A,page.at(-1).id).map(l=>l.id),[oldest.id])
  assert.deepEqual(x.s.threads(A,oldest.id),[])
  const rows=x.s.conversationRows(A)
  assert.deepEqual(rows.map(row=>row.peer),[...peers].reverse().concat(B))
  assert.deepEqual(rows.at(-1),{peer:B,name:name+' · '+number,unread:1})
  assert.equal(rows.reduce((n,row)=>n+row.unread,0),x.s.unread(A))
  assert.deepEqual(x.s.conversationRows(peers[0]),[]) // Queued outgoing text is invisible to its destination.
  x.exchange('block',A,B)
  assert.equal(x.phone.contact(A,B),undefined)
  const blocked=x.s.conversationRows(A).at(-1)
  assert.equal(blocked.peer,B)
  assert.equal(blocked.unread,1)
  assert.equal(blocked.name.includes(number),false)
}))

test('Older requires a visible message before the first line of a full page',()=>trial(x=>{
  const thread=pair(A,B)
  x.set({offline:true})
  for(let n=1;n<=50;n++)x.issue('send',{body:`Note ${n}`},'committed',A,B)
  const page=x.s.history(A,thread)
  assert.equal(page.length,50)
  assert.deepEqual(x.s.history(A,thread,page[0].id),[])
  assert.equal(x.s.hasOlder(A,thread,page[0].id),false)
  x.issue('send',{body:'Note 51'},'committed',A,B)
  const newest=x.s.history(A,thread)
  assert.equal(newest.length,50)
  const before=newest[0].id
  assert.deepEqual(x.s.history(A,thread,before).map(l=>l.id),[page[0].id])
  assert.equal(x.s.hasOlder(A,thread,before),true)
  // B is offline, so the earlier note is still undelivered and invisible to B.
  assert.deepEqual(x.s.history(B,thread,before),[])
  assert.equal(x.s.hasOlder(B,thread,before),false)
}))

test('local composer edits checkpoint only the current draft without advancing producer receipts',()=>trial(x=>{
  const stamped=x.issue('draft',{body:'old draft'},'committed',A,B)
  const before=x.s.save(),body='  First line\n'+'é'.repeat(500)+'\nLast line  '
  const edit=(body,overrides={})=>x.s.editDraft({actor:A,to:B,body,expected:x.s.revision(),instant:x.clock.now().instant,...overrides}).status
  for(let i=1;i<=body.length;i++)assert.equal(edit(body.slice(0,i)),'committed')
  const saved=x.s.save()
  assert.equal(saved.revision,before.revision+body.length)
  assert.deepEqual(saved.receipts,before.receipts)
  assert.deepEqual(saved.drafts,[{actor:A,to:B,body}])
  assert.ok(accepts(JSON.parse(JSON.stringify(saved))))
  x.reload()
  assert.equal(x.s.draftText(A,B),body)
  assert.equal(x.s.command('draft',stamped).status,'duplicate')
  assert.equal(x.s.draftText(A,B),body)
  assert.equal(edit(''),'committed')
  x.reload()
  assert.equal(x.s.draftText(A,B),'')
  assert.deepEqual(x.s.save().receipts,before.receipts)
  assert.equal(edit(body),'committed')
  const sent=x.issue('send',{intent:'note',body},'committed',A,B)
  assert.equal(x.s.draftText(A,B),undefined)
  assert.equal(x.s.save().receipts.length,before.receipts.length+1)
  x.reload()
  assert.equal(x.s.send(sent).status,'duplicate')
  assert.equal(x.s.draftText(A,B),undefined)
}))

test('local composer rejects unavailable destinations, other actors and stale edits without mutation',()=>trial(x=>{
  const edit={actor:A,to:B,body:'private',expected:x.s.revision(),instant:x.clock.now().instant}
  assert.equal(x.s.editDraft(edit).status,'committed')
  const before=x.s.save(),current={...edit,body:'',expected:before.revision}
  assert.equal(x.s.editDraft({...current,to:'unknown-contact'}).status,'unavailable')
  assert.equal(x.s.editDraft({...current,actor:B,to:A}).status,'unavailable')
  assert.equal(x.s.editDraft({...current,expected:edit.expected}).status,'stale')
  assert.deepEqual(x.s.save(),before)
}))

function introduction(x){
  const owner='dating-and-romance',key='pair/1',to=JSON.stringify(['match',owner,key])
  const attach=()=>x.s.attach(owner,{subscribe:()=>()=>{},current:()=>false,match:name=>name===key,
    introduction:(name,actor)=>name===key&&actor===B,preference:()=> 'walks'})
  attach()
  const members=[A,B].map(id=>({id,enrolled:true,read:true,post:true}))
  const roster=revision=>x.s.roster({producer:owner,serial:revision,expected:x.s.revision(),instant:x.clock.now().instant,
    event:owner+'/'+revision,batch:{owner,kind:'match',key,label:'Match',members,revision,closed:revision===2}})
  assert.equal(roster(1).status,'committed')
  assert.ok(x.s.introduce(B,to))
  const edit=(body,parent)=>x.s.editDraft({actor:A,to,parent,body,expected:x.s.revision(),instant:x.clock.now().instant}).status
  return {to,edit,reload(){x.reload();attach()},close:()=>roster(2)}
}

for(const first of ['note','answer'])test(`Text and Answer survive reload and identical bodies, sending ${first} first`,()=>trial(x=>{
  const {to,edit,reload}=introduction(x),body='Long walks.'
  x.issue('draft',{body:'legacy text'},'committed',A,to)
  assert.equal(edit('premature',1),'invalid')
  x.issue('read',{message:1},'committed',A,to)
  assert.ok(x.s.choices(A,1).includes('answer'))
  assert.equal(x.s.draftText(A,to,1),undefined)
  assert.equal(edit(body,1),'committed')
  reload()
  assert.equal(x.s.draftText(A,to),'legacy text')
  assert.equal(x.s.draftText(A,to,1),body)
  assert.equal(edit(body),'committed')
  const before=x.s.save()
  x.issue('respond',{intent:'answer',parent:1,body:''},'invalid',A,to)
  assert.deepEqual(x.s.save(),before)
  const note=()=>x.issue('send',{intent:'note',body},'committed',A,to)
  const answer=()=>x.issue('respond',{intent:'answer',body,parent:1},'committed',A,to)
  if(first==='note')note();else answer()
  reload()
  assert.equal(x.s.draftText(A,to),first==='note'?undefined:body)
  assert.equal(x.s.draftText(A,to,1),first==='answer'?undefined:body)
  assert.equal(x.s.choices(A,1).includes('answer'),first==='note')
  if(first==='note')answer();else note()
  assert.deepEqual(x.s.save().drafts,[])
  const sent=x.s.save().lines.slice(1)
  assert.equal(sent.length,2)
  assert.equal(sent.find(l=>l.intent==='answer').parent,1)
  assert.equal(sent.find(l=>l.intent==='note').parent,undefined)
  assert.equal(edit('already answered',1),'invalid')
  assert.ok(accepts(x.s.save()))
}))

test('reject malformed and misdirected answer drafts; unmatching clears both composers',()=>trial(x=>{
  const {to,edit,close}=introduction(x)
  x.issue('read',{message:1},'committed',A,to)
  assert.equal(edit('note'),'committed')
  assert.equal(edit('reply',1),'committed')
  const before=x.s.save(),reply=before.drafts.find(v=>v.parent===1)
  for(const parent of [0,-1,1.5,2,'1',null])assert.equal(edit('wrong',parent),'invalid')
  for(const patch of [{to:B},{actor:B},{parent:0},{parent:2},{parent:'1'},{}])
    assert.equal(accepts({...before,drafts:[...before.drafts,{...reply,...patch}]}),false)
  assert.deepEqual(x.s.save(),before)
  assert.equal(close().status,'committed')
  assert.deepEqual(x.s.save().drafts,[])
}))

test('resolving one question retires only its answer draft and preserves stamped replay',()=>trial(x=>{
  for(const parent of [1,2]){
    x.issue('send',{intent:'location'},'committed',A,B)
    x.issue('read',{message:parent},'committed',B,A)
    x.issue('draft',{body:'response '+parent,parent},'committed',B,A)
  }
  x.issue('draft',{body:'note'},'committed',B,A)
  const decline=x.issue('respond',{intent:'decline',parent:1},'committed',B,A)
  x.reload()
  assert.equal(x.s.respond(decline).status,'duplicate')
  assert.equal(x.s.draftText(B,A,1),undefined)
  assert.equal(x.s.draftText(B,A,2),'response 2')
  assert.equal(x.s.draftText(B,A),'note')
  assert.ok(accepts(x.s.save()))
}))

test('Where are you? preserves a private draft until the player sends the typed note',()=>trial(x=>{
  const body='I left my notebook in the library.'
  x.issue('draft',{body},'committed',A,B)
  assert.equal(x.s.draftText(A,B),body)
  x.issue('send',{intent:'location'},'committed',A,B)
  assert.equal(x.s.draftText(A,B),body)
  x.issue('send',{intent:'note',body:'See you soon.'},'committed',A,B)
  assert.equal(x.s.draftText(A,B),body)
  x.issue('send',{intent:'note',body},'committed',A,B)
  assert.equal(x.s.draftText(A,B),undefined)
}))

test('private location permission and the place are rechecked after moving during a turn',()=>trial(x=>{
  let location='Waterloo'
  x.access.place=()=>location
  const send=x.issue('send',{intent:'location'})
  x.advance(1034);location='Kitchener';x.advance(1768)
  assert.equal(x.rows()[1].body,'I’m at Kitchener.')
  const saved=x.s.save()
  const oldKey=JSON.stringify(['send',JSON.stringify(send,Object.keys(send).sort())])
  assert.equal(saved.receipts[0].key,oldKey)
  x.reload();assert.equal(x.s.send(send).status,'duplicate')
  x.advance(60000);x.issue('send',{intent:'location'})
  x.advance(61034);location=undefined;x.advance(61768)
  assert.match(x.rows()[3].body,/private/)
  assert.ok(!x.rows()[3].body.includes('Kitchener'))
}))

test('a structured acceptance reserves the actual till with no wages or second shift after restore',()=>trial(x=>{
  let bytes=null
  const storage={getItem:()=>bytes,setItem:(_,value)=>{bytes=value}}
  const c=new CityState(storage),l=x.clock.now(),lead=x.r.role('staff','lead','Shift lead','shop',9000000001)
  x.r.alias(9000000001,lead);x.phone.sync()
  c.data.employment={...roster(l.dayKey,1023),phase:'finished',modules:3,available:true}
  const page=shiftPage(c,{day:l.dayKey,minute:1023,here:false,busy:false,people:town.people})
  const tomorrow=[...page.choices].find(([label])=>/tomorrow/i.test(label))
  tomorrow[1]()
  const live=liveSources({state:c,workers:town.people},homeStart({...l,minute:1023},town),x.r,x.phone,x.clock)
  x.access.current=live.current
  const binding=live.bind(x.s)
  x.exchange('trade',lead,A);binding.update();x.advance(3604)
  x.issue('read',{message:1},'committed',A,lead)
  const answer=x.issue('respond',{decision:'accept',parent:1},'committed',A,lead)
  assert.equal(c.data.employment.phase,'booked')
  assert.equal(c.data.employment.paid,0)
  assert.equal(x.s.plan(A,1).seats[0].status,'booked')
  binding.stop();x.reload()
  assert.equal(x.s.plan(A,1).seats[0].status,'pending')
  const restored=new CityState(storage)
  assert.equal(restored.data.employment.phase,'booked')
  const next=liveSources({state:restored,workers:town.people},homeStart({...l,minute:1023},town),x.r,x.phone,x.clock).bind(x.s)
  next.update()
  assert.equal(x.s.plan(A,1).seats[0].status,'booked')
  assert.equal(x.s.respond(answer).status,'duplicate')
  assert.equal(c.data.cash,45);next.stop()
},{grants:false}))

for(const from of ['offer','vacancy'])test(`a shift accepted by text from ${from} leaves no letter saying it lapsed`,()=>trial(x=>{
  let bytes=null
  const c=new CityState({getItem:()=>bytes,setItem:(_,value)=>{bytes=value}})
  const l=x.clock.now(),lead=x.r.role('staff','lead','Shift lead','shop',9000000001)
  x.r.alias(9000000001,lead);x.phone.sync()
  begin(c.data)
  c.data.employment={...roster(l.dayKey,1023),phase:'finished',modules:3,available:true}
  const press=label=>{
    const {day,minute}=c.data.employment,{choices}=shiftPage(c,{day,minute,here:false,busy:false,people:town.people})
    ;[...choices].find(([name])=>label.test(name))[1]()
  }
  press(/tomorrow/i)
  const s=c.data.employment
  if(from==='offer'){press(/Offer to cover/);decided(c.data,'vacancy')}
  assert.equal(s.phase,from)
  const binding=liveSources({state:c,workers:town.people},homeStart({...l,minute:1023},town),x.r,x.phone,x.clock).bind(x.s)
  x.exchange('trade',lead,A);binding.update();x.advance(3604)
  x.issue('read',{message:1},'committed',A,lead)
  x.issue('respond',{decision:'accept',parent:1},'committed',A,lead)
  assert.equal(s.phase,'booked')
  const late=shifts({data:()=>c.data,now:()=>x.clock.boundary(new Date(s.day*86400000).toISOString().slice(0,10),900)})
  assert.deepEqual(late.replay().map(f=>late.status(f).state),from==='offer'?['accepted']:[])
  assert.deepEqual(JSON.parse(bytes).notices,c.data.notices)
  binding.stop()
},{grants:false}))

test('typed consent and impossible terms cannot produce a booking',()=>trial(x=>{
  const point={key:'court',level:0,x:0,y:0,z:0}
  const offer={point,place:'West court',activity:'tennis',start:U+60000}
  for(const patch of [{start:U},{end:offer.start},{deadline:offer.start+1},{capacity:1},{point:{key:'court'}},{start:Number.MAX_SAFE_INTEGER}])
    x.issue('send',{offer:{...offer,...patch}},'invalid')
  x.issue('send',{offer})
  x.issue('read',{message:1},'committed',B,A)
  x.issue('respond',{intent:'answer',parent:1,body:'yes'},'committed',B,A)
  x.advance(60000)
  assert.equal(x.s.plan(A,1).hold,false)
  assert.deepEqual(x.s.plan(A,1).seats,[])
  const corrupt=x.s.save()
  corrupt.plans[0].terms.point.level=NaN
  assert.equal(accepts(corrupt),false)
}))

const meetingPoint={key:'Kitchener/Court',x:5,y:0,z:3,level:1}
const practice={place:'Kitchener court',activity:'practice',point:meetingPoint,start:U+30*60000}
for(const group of [false,true])for(const decision of ['accept','decline'])
  test(`${group?'group':'direct'} invitation guard follows the thread across pages and releases after ${decision==='accept'?'withdrawal':'decline'}`,()=>trial(x=>{
    const channel=JSON.stringify(['class','course','2026/2']),direct=pair(A,B)
    const batch={kind:'class',owner:'course',key:'2026/2',label:'Algorithms',revision:1,
      members:[A,B].map(id=>({id,read:true,post:true,enrolled:true}))}
    assert.equal(x.s.roster({producer:'course',serial:1,expected:x.s.revision(),instant:U,event:'course1',batch}).status,'committed')
    const thread=group?channel:direct,to=group?channel:B,replyTo=group?channel:A
    const other=group?direct:channel
    x.access.quote=()=>({duration:0,route:'at venue'})
    for(let i=1;i<=50;i++)x.issue('send',{body:`Note ${i}`},'committed',A,to)
    x.issue('send',{offer:practice},'committed',A,to)
    const newest=x.s.history(A,thread)
    assert.equal(newest.length,50)
    assert.equal(newest.at(-1).plan.hold,true)
    assert.deepEqual(x.s.history(A,thread,newest[0].id).map(l=>l.id),[1])
    assert.equal(x.s.hasActivePlan(A,thread),true)
    assert.equal(x.s.hasActivePlan(A,other),false)
    assert.equal(x.s.hasActivePlan(B,thread),false) // Only the host sees the hold.
    x.issue('read',{message:51},'committed',B,replyTo)
    x.issue('respond',{parent:51,decision},'committed',B,replyTo)
    assert.equal(x.s.plan(A,51).hold,false)
    if(decision==='accept'){
      assert.equal(x.s.plan(A,51).seats[0].status,'booked')
      for(let i=1;i<=50;i++)x.issue('send',{body:`Later ${i}`},'committed',A,to)
      assert.ok(x.s.history(A,thread).every(l=>!l.plan))
      assert.equal(x.s.hasActivePlan(A,thread),true)
      assert.equal(x.s.hasActivePlan(B,thread),true)
      assert.equal(x.s.hasActivePlan(A,other),false)
      x.issue('send',{plan:51,guest:B,decision:'withdraw'},'committed',A,to)
      assert.equal(x.s.plan(A,51).seats[0].status,'withdrawn')
    }else assert.equal(x.s.plan(A,51).seats[0].status,'declined')
    assert.equal(x.s.hasActivePlan(A,thread),false)
    assert.equal(x.s.hasActivePlan(B,thread),false)
  }))

function bookVisit(x){
  x.access.quote=()=>({duration:0,route:'at venue'})
  x.issue('send',{offer:{...practice,alternatives:[U+90*60000]}},'committed',A,B)
  x.issue('read',{message:1},'committed',B,A)
  x.issue('respond',{parent:1,decision:'accept'},'committed',B,A)
}
function proposeChange(x){
  bookVisit(x)
  x.issue('send',{plan:1,guest:B,decision:'change'},'committed',A,B)
  x.issue('read',{message:3},'committed',B,A)
  assert.equal(x.s.plan(A,3).hold,true)
  assert.ok(x.s.choices(B,3).includes('accept'))
}

test('a pending time change survives pagination and reload, then decline allows another proposal',()=>trial(x=>{
  proposeChange(x)
  const change={plan:1,guest:B,decision:'change'}
  assert.equal(x.s.hasPendingChange(A,1,B),true)
  assert.equal(x.s.hasPendingChange(B,1,B),true)
  x.issue('send',change,'unavailable',A,B)
  x.issue('send',{plan:1,guest:B,decision:'delay'},'committed',A,B)
  for(let i=1;i<=50;i++)x.issue('send',{body:`Note ${i}`},'committed',A,B)
  x.reload()
  assert.ok(x.s.history(A,pair(A,B))[0].id>3)
  assert.equal(x.s.hasPendingChange(A,1,B),true)
  x.issue('send',change,'unavailable',A,B)
  x.issue('respond',{parent:3,decision:'decline'},'committed',B,A)
  assert.equal(x.s.hasPendingChange(A,1,B),false)
  x.issue('send',change,'committed',A,B)
}))

for(const release of ['cancel','failure'])test(`queued time change is private and retryable after ${release}`,()=>trial(x=>{
  bookVisit(x)
  const change={plan:1,guest:B,decision:'change'}
  x.radio(0)
  x.issue('send',change,'committed',A,B)
  assert.equal(x.s.receipt(A,3).status,'queued')
  assert.equal(x.s.hasPendingChange(A,1,B),true)
  assert.equal(x.s.hasPendingChange(B,1,B),false)
  x.issue('send',change,'unavailable',A,B)
  if(release==='cancel')x.issue('cancel',{message:3},'committed',A,B)
  else{
    x.exchange('block',A,B);x.s.refresh()
    assert.equal(x.s.receipt(A,3).status,'failed')
    x.exchange('unblock',A,B)
  }
  assert.equal(x.s.hasPendingChange(A,1,B),false)
  x.issue('send',change,'committed',A,B)
  x.radio(1);x.s.refresh()
  assert.equal(x.s.receipt(B,3),undefined)
  assert.equal(x.s.receipt(B,4).status,'delivered')
  assert.equal(x.s.hasPendingChange(A,1,B),true)
  x.issue('send',change,'unavailable',A,B)
}))

test('group changes guard only the specific booked guest',()=>trial(x=>{
  const thread=JSON.stringify(['class','course','2026/2'])
  const batch={kind:'class',owner:'course',key:'2026/2',label:'Algorithms',revision:1,
    members:[A,B,C].map(id=>({id,read:true,post:true,enrolled:true}))}
  assert.equal(x.s.roster({producer:'course',serial:1,expected:x.s.revision(),instant:U,event:'course1',batch}).status,'committed')
  x.access.quote=()=>({duration:0,route:'at venue'})
  x.issue('send',{offer:{...practice,alternatives:[U+90*60000]}},'committed',A,thread)
  for(const guest of [B,C]){
    x.issue('read',{message:1},'committed',guest,thread)
    x.issue('respond',{parent:1,decision:'accept'},'committed',guest,thread)
  }
  for(const guest of [B,C]){
    const change={plan:1,guest,decision:'change'}
    assert.equal(x.s.hasPendingChange(A,1,guest),false)
    x.issue('send',change,'committed',A,thread)
    assert.equal(x.s.hasPendingChange(A,1,guest),true)
    assert.equal(x.s.hasPendingChange(guest===B?C:B,1,guest),false)
    x.issue('send',change,'unavailable',A,thread)
  }
}))

for(const status of ['withdrawn','cancelled'])test(`pending time change retires when original is ${status}, including after reload`,()=>trial(x=>{
  proposeChange(x)
  if(status==='withdrawn')x.issue('send',{plan:1,guest:B,decision:'withdraw'},'committed',A,B)
  else{
    x.issue('send',{plan:1,guest:B,decision:'cancel'},'committed',A,B)
    assert.equal(x.s.plan(A,3).hold,true)
    assert.ok(x.s.choices(B,3).includes('accept'))
    x.issue('send',{plan:1,decision:'agreeCancel'},'committed',B,A)
  }
  const check=()=>{
    assert.equal(x.s.plan(A,1).seats[0].status,status)
    assert.equal(x.s.plan(A,3).hold,false)
    assert.equal(x.s.receipt(B,3).current,false)
    assert.deepEqual(x.s.choices(B,3),[])
    assert.equal(x.s.hasActivePlan(A,pair(A,B)),false)
    x.issue('respond',{parent:3,decision:'accept'},'invalid',B,A)
    x.issue('respond',{parent:3,intent:'clarify'},'invalid',B,A)
  }
  check();x.reload();check()
  x.advance(10000)
  assert.deepEqual(x.s.plan(A,3).seats,[])
}))

test('accepting a valid time change preserves the replacement booking across reload',()=>trial(x=>{
  proposeChange(x)
  x.issue('respond',{parent:3,decision:'accept'},'committed',B,A)
  const check=()=>{
    assert.equal(x.s.plan(A,1).seats[0].status,'replaced')
    assert.equal(x.s.plan(A,3).seats[0].status,'booked')
    assert.equal(x.s.plan(A,3).terms.start,U+90*60000)
    assert.notEqual(x.s.receipt(B,3).current,false)
    assert.equal(x.s.hasActivePlan(A,pair(A,B)),true)
  }
  check();x.reload();check()
}))

test('only one guarded invitation queues and reconnect admits it without dropping the guard',()=>trial(x=>{
  if(!x.phone.contact(A,C))x.exchange('trade',A,C)
  const thread=pair(A,C)
  const invite=()=>{
    if(!x.s.hasActivePlan(A,thread))x.issue('send',{offer:practice},'committed',A,C)
  }
  x.radio(0)
  invite();invite()
  assert.deepEqual(x.s.history(A,thread).map(l=>l.status),['queued'])
  assert.equal(x.s.plan(A,1),undefined)
  assert.equal(x.s.hasActivePlan(A,thread),true)
  assert.equal(x.s.hasActivePlan(C,thread),false)
  assert.equal(x.s.hasActivePlan(A,pair(A,B)),false)
  assert.deepEqual(x.s.history(C,thread),[])
  x.radio(1);x.s.refresh()
  assert.deepEqual(x.s.history(C,thread).map(l=>l.id),[1])
  assert.equal(x.s.plan(A,1).hold,true)
  assert.equal(x.s.hasActivePlan(A,thread),true)
}))

test('queued group invitation stays guarded across pages until cancelled, then permits retry',()=>trial(x=>{
  const thread=JSON.stringify(['class','course','2026/2'])
  const batch={kind:'class',owner:'course',key:'2026/2',label:'Algorithms',revision:1,
    members:[A,B].map(id=>({id,read:true,post:true,enrolled:true}))}
  assert.equal(x.s.roster({producer:'course',serial:1,expected:x.s.revision(),instant:U,event:'course1',batch}).status,'committed')
  x.radio(0)
  x.issue('send',{offer:practice},'committed',A,thread)
  for(let i=1;i<=50;i++)x.issue('send',{body:`Note ${i}`},'committed',A,thread)
  assert.equal(x.s.history(A,thread)[0].id,2)
  assert.equal(x.s.hasActivePlan(A,thread),true)
  assert.equal(x.s.hasActivePlan(B,thread),false)
  assert.equal(x.s.hasActivePlan(A,pair(A,B)),false)
  x.issue('cancel',{message:1},'committed',A,thread)
  assert.equal(x.s.hasActivePlan(A,thread),false)
  x.issue('send',{offer:practice},'committed',A,thread)
  assert.equal(x.s.hasActivePlan(A,thread),true)
  x.radio(1);x.s.refresh()
  assert.equal(x.s.receipt(A,1).status,'cancelled')
  assert.equal(x.s.receipt(B,1),undefined)
  assert.equal(x.s.receipt(B,52).status,'delivered')
}))

for(const cause of ['expiry','block'])test(`queued invitation releases its guard on ${cause}`,()=>trial(x=>{
  const thread=pair(A,B)
  x.radio(0)
  x.issue('send',{offer:practice},'committed',A,B)
  assert.equal(x.s.hasActivePlan(A,thread),true)
  if(cause==='expiry'){
    x.advance(30*60000-1)
    assert.equal(x.s.hasActivePlan(A,thread),true)
    x.advance(30*60000)
    assert.equal(x.s.hasActivePlan(A,thread),false)
  }else x.exchange('block',A,B)
  x.s.refresh()
  assert.equal(x.s.receipt(A,1).status,'failed')
  assert.equal(x.s.hasActivePlan(A,thread),false)
}))

test('an incoming social counteroffer cannot be clarified at its deadline',()=>trial(x=>{
  if(!x.phone.contact(A,C))x.exchange('trade',A,C)
  x.access.quote=a=>({duration:0,route:'at venue',freeAt:a===C?U+60*60000:U})
  const later=90*60000
  x.issue('send',{offer:{...practice,activity:'dinner',alternatives:[U+later]}},'committed',A,C)
  x.advance(10000)
  x.issue('read',{message:2},'committed',A,C)
  const counter=x.s.plan(A,2)
  assert.equal(counter.terms.deadline,U+later)
  assert.equal(counter.hold,false)
  x.advance(later-1)
  assert.deepEqual(x.s.choices(A,2),['accept','decline','clarify'])
  x.advance(later)
  assert.deepEqual(x.s.choices(A,2),[])
  x.issue('respond',{parent:2,intent:'clarify'},'invalid',A,C)
  assert.equal(x.s.history(A,pair(A,C)).length,2)
  assert.deepEqual(x.s.plan(A,2).seats,[])
}))

for(const reason of ['absent host','nobody','death','break in visit'])test('attendance · '+reason,()=>trial(x=>{
  x.access.quote=()=>({duration:0,route:'at venue'})
  x.access.position=(a,_,t)=>({point:meetingPoint,connected:reason==='break in visit'?
    t!==U+40*60000:reason!=='nobody'&&a!==A})
  x.issue('send',{offer:practice})
  x.advance(1518)
  assert.equal(x.s.plan(A,1).seats[0].status,'booked')
  if(reason==='death'){
    assert.equal(x.r.commit('life-events-and-ageing',1,{[B]:x.r.get(B).revision},[{kind:'death',id:B}]).status,'committed')
    x.s.update()
  }
  x.advance(40*60000);x.advance(60*60000)
  const expected=reason==='death'||reason==='break in visit'?'cancelled':'missed'
  assert.equal(x.s.plan(A,1).seats[0].status,expected)
  assert.deepEqual(x.social.read(B,A).tuple,reason==='absent host'?[3,1,-1,0,0]:[3,4,1,0,0])
  x.reload()
  assert.equal(x.s.plan(A,1).seats[0].status,expected)
}))

for(const late of [0,1])test('route arrival relative to start · '+late+' ms',()=>trial(x=>{
  x.access.quote=()=>({duration:practice.start-U-1518+late,route:'walk'})
  x.issue('send',{offer:practice})
  x.advance(1518)
  assert.equal(x.s.plan(A,1).seats[0].status,late?'declined':'booked')
}))

test('wait for a missing employer receipt across a failed city save',()=>trial(x=>{
  let bytes=null,denied=true
  const c=new CityState({getItem:()=>bytes,setItem:(_,value)=>{if(denied)throw Error('Storage unavailable');bytes=value}})
  const l=x.clock.now(),lead=x.r.role('staff','lead','Shift lead','shop',9000000001)
  x.r.alias(9000000001,lead);x.phone.sync()
  c.data.employment={...roster(l.dayKey,1023),phase:'finished',modules:3,available:true}
  const page=shiftPage(c,{day:l.dayKey,minute:1023,here:false,busy:false,people:town.people})
  ;[...page.choices].find(([label])=>/tomorrow/i.test(label))[1]()
  const owner=liveSources({state:c,workers:town.people},homeStart({...l,minute:1023},town),x.r,x.phone,x.clock)
  const binding=owner.bind(x.s)
  x.exchange('trade',lead,A);binding.update();x.advance(3604)
  x.issue('read',{message:1},'committed',A,lead)
  x.issue('respond',{decision:'accept',parent:1},'committed',A,lead)
  x.s.refresh()
  assert.equal(x.s.plan(A,1).seats[0].status,'pending')
  assert.equal(bytes,null)
  denied=false;x.s.refresh();x.s.refresh()
  assert.equal(x.s.plan(A,1).seats[0].status,'booked')
  assert.equal(JSON.parse(bytes).employment.phase,'booked')
  binding.stop()
},{grants:false}))

test('a single skip through the invitation, reply, failure and end keeps the original scoring minute',()=>trial(x=>{
  x.access.quote=()=>({duration:0,route:'at venue'})
  x.access.position=a=>({point:meetingPoint,connected:a===A})
  x.issue('send',{offer:practice})
  x.advance(70*60000)
  assert.deepEqual(x.social.read(A,B).tuple,[3,2,-1,0,0])
  assert.equal(x.s.save().effects.length,0)
  assert.equal(x.s.plan(A,1).seats[0].status,'missed')
  x.reload()
  assert.deepEqual(x.social.read(A,B).tuple,[3,2,-1,0,0])
}))

test('recover only validated seats, participants and outcomes from the appointment outbox',()=>trial(x=>{
  x.access.quote=()=>({duration:0,route:'at venue'})
  x.issue('send',{offer:practice})
  x.advance(1518)
  const saved=x.s.save(),seat=saved.plans[0].seats[0]
  const promise={key:seat.key+'/promise',promise:seat.key,actor:B,subject:A,at:seat.at,kind:'promise'}
  assert.equal(accepts({...saved,effects:[promise]}),true)
  for(const patch of [{subject:'p0004'},{actor:'p0004'},{at:seat.at-1},{key:'other'},
    {key:seat.key+'/miss',kind:'miss'}])assert.equal(accepts({...saved,effects:[{...promise,...patch}]}),false)
  assert.equal(accepts({...saved,effects:[promise,promise]}),false)
  for(const patch of [{waiting:'stranger'},{verify:'kept'},{receipt:'unrelated'}]){
    const bad=structuredClone(saved)
    Object.assign(bad.plans[0].seats[0],patch)
    assert.equal(accepts(bad),false)
  }
  delete saved.lines[0].offer.deadline
  delete saved.plans[0].terms.deadline
  assert.equal(accepts(saved),false)
}))

for(const [question,label,intent] of [['invite','Accept invitation','yes'],['invite','Decline','no'],['invite','Ask for details','clarify'],
  ['invite','Suggest a later time','counter'],['location','Decline','decline']])
  test('unread '+question+' scrolls into view before '+label,t=>trials(7,game,async(_,setup)=>{
    const x=setup(),cleanup=[],notices=[],scrolls=[]
    t.after(()=>{for(const off of cleanup.reverse())off();x.close()})
    const point={key:'outside',x:10,y:0,z:12,level:0}
    const offer={...practice,point,alternatives:[U+90*60000]}
    if(question==='location')x.issue('send',{intent:question},'committed',B,A)
    else assert.equal(x.s.publish({source:'club',key:'practice',kind:'social',audience:[A],speaker:B,requested:true,offer,
      evidence:'agreed topic',revision:1,observed:U,until:offer.start,slots:[{...offer,end:offer.start+30*60000,liked:true,route:true}]}).status,'committed')
    x.advance(3604)
    const saved=x.s.save()
    assert.equal(saved.lines[0].intent,question)
    x.s.stop()

    // Exercise the real thread buttons. Only scrolling brings the line into the viewport.
    let buttons,notice
    const browser={HTMLButtonElement:class {},ResizeObserver:class {observe(){} disconnect(){}},
      document:{visibilityState:'visible',createTextNode:text=>({textContent:text}),createElement:()=>({
        dataset:{},querySelector(){},setAttribute(){},after(_,node){notice=node},
        replaceChildren(...nodes){this.textContent=nodes.map(n=>n.textContent).join('')},
        getBoundingClientRect(){return this.visible?{top:10,bottom:30}:{top:-30,bottom:-10}},
        scrollIntoView(options){scrolls.push(options.block);this.visible=true}
      })}}
    Object.assign(globalThis,browser)
    t.after(()=>{for(const key of Object.keys(browser))delete globalThis[key]})
    const body={isConnected:true,append(){},closest:()=>null}
    const city={open:true,close(){},devices:{a:{},client:'Phone'},state:{data:{}},notify:n=>notices.push(n),
      panel:{querySelector:()=>body,querySelectorAll:()=>[],getBoundingClientRect:()=>({top:0,bottom:100})},show(_title,_text,choices){buttons=choices}}
    links.set(city,{homes:{s:{},actors:[]}})
    x.r.alias(9000000001,B)
    const services={'game-clock':x.clock,'resident-model':x.r,'phone-network-and-numbers':x.phone,relationships:x.social,
      'save-state':{snapshot:()=>({status:'durable'}),watch:()=>()=>{}},'reputation-and-gossip':{news:{channel:()=>()=>{}}},
      'personality-traits':{interest:()=>.5},'moods-and-emotions':{readMood:()=>({stressed:0})}}
    city.life={visible:()=>true}
    const {service}=await conversations.setup({city,saved,signal:new AbortController().signal,onCleanup:fn=>cleanup.push(fn),
      get:key=>services[key],player:point,rooms:{},people:{selected:[{...point,id:9000000001}],guidance:new Map()}})
    city.devices.conversations.thread(B)
    assert.equal(service.unread(A),1)
    if(intent==='yes'){
      const french=buttons.map(button=>resolve(button.field,'fr-CA').text)
      assert.ok(french.includes('Accepter l’invitation'))
      assert.ok(french.includes('Proposer une heure plus tardive'))
      assert.ok(french.includes('Refuser'))
      assert.ok(french.includes('Demander des précisions'))
    }
    const reply=buttons.find(([name])=>name===label)?.[1]
    assert.ok(reply)
    reply()
    assert.deepEqual(scrolls,['center'])
    assert.match(notice.textContent,/Read this question/)
    assert.equal(service.unread(A),0)
    assert.equal(service.save().lines.length,1)
    reply()
    assert.deepEqual(notices,[])
    const lines=service.save().lines
    assert.equal(lines.length,2)
    assert.equal(lines[1].parent,1)
    assert.equal(lines[1].intent,intent)
  }))

test('French plan choices translate the action and preserve the contact or group name',()=>{
  const check=(field,en,fr)=>{
    assert.equal(resolve(field,'en-CA').text,en)
    const result=resolve(field,'fr-CA')
    assert.equal(result.fallback,undefined)
    assert.equal(result.text,fr)
  }
  check(ref('messaging-backend.choice.accept-conflict'),'Accept · schedule conflict','Accepter · conflit d’horaire')
  check(ref('messaging-backend.choice.invite'),'Invite here in 30 min','Inviter ici dans 30 min')
  check(ref('messaging-backend.choice.invite-group'),'Invite group here in 30 min','Inviter le groupe ici dans 30 min')
  check(ref('messaging-backend.choice.favourites'),'Ask about favourite activities','Demander quelles sont ses activités préférées')
  check(ref('messaging-backend.thread.deadline',{places:3,time:725}),' · 3 places · reply before 12:05',' · 3 places · répondre avant 12:05')
  check(ref('messaging-backend.thread.seat',{status:'booked'}),'booked','réservé')
  const name=literal('Équipe {A}')
  check(ref('messaging-backend.choice.join',{name}),'Join Équipe {A}','Rejoindre Équipe {A}')
  check(ref('messaging-backend.choice.leave',{name}),'Leave Équipe {A}','Quitter Équipe {A}')
  for(const [decision,en,fr] of [
    ['ask','Ask if they’re coming','Demander si la personne vient'],
    ['change','Suggest a new time','Proposer une autre heure'],
    ['delay','I’m running late','Je suis en retard'],
    ['agreeCancel','Agree to cancel','Accepter l’annulation'],
    ['cancel','Ask to cancel','Demander l’annulation'],
    ['withdraw','Withdraw from plan','Se désister']
  ]){
    check(ref('messaging-backend.choice.plan',{decision}),en,fr)
    check(ref('messaging-backend.choice.plan-member',{decision,name}),en+' · Équipe {A}',fr+' · Équipe {A}')
    check(ref('messaging-backend.choice.plan-unknown',{decision}),en+' · Group member',fr+' · Membre du groupe')
  }
})
