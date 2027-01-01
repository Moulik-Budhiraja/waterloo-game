import assert from 'node:assert/strict'
import test from 'node:test'
import {begin,decided,enrolled} from './journal.ts'
import {accepts,mailbox} from './mailbox.ts'
import {valid} from './facts.ts'
import {course,shifts} from './senders.ts'
import {compose,rowText,standing} from './letters.ts'
import {instant} from '../game-clock/owners.ts'
import {iso} from '../game-clock/calendar.ts'
import {advance,enrol} from '../../learning.ts'
import {roster,shiftPage,syncShift} from '../../shifts.ts'
import {resolve} from '../localized-text-system/index.ts'

const U=1789678980000,day=Math.floor(Date.parse('2026-09-17')/86400000)
const invite=(n,revision=1,more={})=>({authority:'qa',occurrence:'application/'+n,purpose:'interview',recipient:'player',revision,
  effective:U,category:'interview',employer:'QA Foods',role:'kitchen',application:'#'+n,...more})
function office(saved,facts=[]){
  const box=mailbox(()=>U,saved)
  const {publish}=box.register('qa',{categories:['interview'],replay:()=>facts,status:()=>({state:'open',route:'shifts'})})
  let online=true,allowed=true,transport=(_,done)=>done(true)
  const open=(unit='phone/a')=>box.session(unit,'Phone',()=>allowed,()=>online,()=>transport)
  return {box,publish,open,online:v=>{online=v},allowed:v=>{allowed=v},carry:fn=>{transport=fn}}
}
const sent=(box,...statuses)=>assert.deepEqual(box.map(r=>r.status),statuses)
const numbers=page=>page.rows.map(r=>Number(r.fact.application.slice(1)))
const english=field=>resolve(field,'en-CA').text

test('a page holds six letters, newest first, and stays as it was when more arrive',()=>{
  const {publish,open}=office(),phone=open()
  for(const [total,first,second] of [[0,[],[]],[1,[1],[]],[6,[6,5,4,3,2,1],[]],[7,[7,6,5,4,3,2],[1]]]){
    for(let n=1;n<=total;n++)publish(invite(n))
    phone.sync()
    const top=phone.through(),page=phone.list(top)
    assert.deepEqual(numbers(page),first)
    assert.deepEqual(page.older?numbers(phone.list(top,page.older)):[],second)
  }
  const top=phone.through()
  publish(invite(8));phone.sync()
  assert.deepEqual(numbers(phone.list(top)),[7,6,5,4,3,2])
  assert.deepEqual(numbers(phone.list(phone.through())),[8,7,6,5,4,3])
  assert.equal(phone.unread(),8)
})
test('mail replayed late takes its place by the time it was sent',()=>{
  const {publish,open}=office(),phone=open()
  publish(invite(1,1,{effective:U}),invite(2,1,{effective:U-1000}))
  publish(invite(3,1,{effective:U-2000}))
  phone.sync()
  assert.deepEqual(numbers(phone.list(phone.through())),[1,2,3])
})
test('a repeat changes nothing, a changed copy conflicts and a correction waits its turn',()=>{
  const {box,publish,open}=office(),phone=open()
  const all=[1,2,3,4,5,6,7,8].map(n=>invite(n))
  sent(publish(...all),...all.map(()=>'accepted'))
  sent(publish(...all),...all.map(()=>'duplicate'))
  sent(publish(invite(8,1,{site:'Elsewhere'})),'conflict')
  sent(publish(invite(1,3,{site:'Third'})),'staged')
  sent(publish(invite(1,3,{site:'Third'})),'staged')
  sent(publish(invite(1,3,{site:'Other'})),'conflict')
  assert.equal(box.length(),8)
  sent(publish(invite(1,2,{site:'Second'})),'accepted')
  assert.deepEqual([9,10].map(n=>[box.fact(n).revision,box.fact(n).site]),[[2,'Second'],[3,'Third']])
  sent(publish(invite(1,2,{site:'Second'}),invite(1,3,{site:'Third'})),'duplicate','duplicate')
  phone.sync()
  assert.equal(phone.view(1).correction,9)
  assert.equal(phone.view(9).correction,10)
  assert.equal(phone.view(10).corrects,9)
  assert.equal(phone.view(1).fact.site,undefined)
  assert.equal(phone.act(1),'stale')
  assert.equal(phone.act(10),'shifts')
})
test('only a registered sender can write, and only complete facts to this player',()=>{
  const {box,publish}=office()
  const bad=[{recipient:'p0003'},{revision:0},{revision:1.5},{effective:NaN},{employer:' '},{employer:undefined},{role:'judge'},
    {category:'summons'},{extra:1},{occurrence:''},{application:'x'.repeat(161)}]
  for(const more of bad)sent(publish(invite(1,1,more)),'invalid')
  sent(publish({...invite(1),authority:'shifts'}),'denied')
  const cover={authority:'qa',occurrence:'1',purpose:'cover',recipient:'player',revision:1,effective:U,category:'cover',
    employer:'QA Foods',role:'till',cents:1800,lead:false,start:U,end:U+1,until:U}
  assert(valid(cover))
  sent(publish(cover),'denied')
  for(const more of [{cents:18.5},{cents:-1},{cents:Infinity},{end:U}])assert(!valid({...cover,...more}))
  assert.equal(box.length(),0)
  assert.throws(()=>box.register('qa',{categories:[],replay:()=>[],status(){}}))
})
test('an old sender handle cannot write after it is removed or the mailbox stops',()=>{
  const box=mailbox(()=>U),provider={categories:['interview'],replay:()=>[],status(){}}
  const first=box.register('qa',provider)
  first.remove();first.remove()
  sent(first.publish(invite(1)),'denied')
  const second=box.register('qa',{...provider})
  sent(first.publish(invite(1)),'denied')
  sent(second.publish(invite(1)),'accepted')
  const phone=box.session('phone/a','Phone',()=>true,()=>true,()=>(_,done)=>done(true))
  phone.sync()
  assert.equal(phone.view(1).status.state,'unconfirmed')
  second.remove()
  assert.equal(phone.act(1),'unconfirmed')
  box.stop();box.stop()
  sent(second.publish(invite(2)),'denied')
  assert.deepEqual([phone.unread(),phone.view(1),phone.sync()],[0,undefined,'denied'])
})
test('one download runs at a time and a late one after closing is ignored',()=>{
  const {box,publish,open,carry}=office(),held=[]
  carry((batch,done)=>held.push([batch,done]))
  const phone=open()
  publish(invite(1))
  assert.equal(phone.sync(),'pending')
  publish(invite(2))
  assert.equal(phone.sync(),'pending')
  assert.equal(held.length,1)
  held[0][1](true)
  assert.equal(phone.unread(),1)
  assert.equal(held.length,2)
  held[0][1](true);held[1][1](false)
  assert.equal(phone.unread(),1)
  assert.equal(phone.sync(),'pending')
  phone.close();phone.close()
  held[2][1](true)
  assert.equal(box.save().devices['phone/a'].letters,1)
})
test('a read offline shows at once, reaches the account later and never comes undone',()=>{
  const {box,publish,open,online}=office(),phone=open(),laptop=open('laptop')
  publish(invite(1),invite(2));phone.sync();laptop.sync()
  online(false)
  assert(phone.visible(1));assert(!phone.visible(1))
  assert.deepEqual([phone.unread(),laptop.unread(),box.save().reads.length],[1,2,0])
  assert.equal(phone.sync(),'offline')
  const saved=box.save()
  assert(accepts(saved))
  const again=office(saved),handset=again.open(),other=again.open('laptop')
  assert.deepEqual([handset.unread(),other.unread()],[1,2])
  other.visible(1)
  handset.sync();other.sync()
  assert.deepEqual([handset.unread(),other.unread(),again.box.save().reads],[1,1,[[1,U]]])
  assert(accepts(again.box.save()))
})
test('a shared computer starts empty and keeps nothing',()=>{
  const {box,publish,open}=office()
  publish(invite(1))
  const shared=box.session(undefined,'Computer',()=>true,()=>true,()=>(_,done)=>done(true))
  assert.equal(shared.through(),0)
  shared.sync();assert.equal(shared.unread(),1)
  shared.close()
  assert.deepEqual([shared.through(),shared.view(1)],[0,undefined])
  assert.deepEqual(Object.keys(box.save().devices),[])
  assert.equal(open().through(),0)
})
test('losing access hides every letter and its actions',()=>{
  const {publish,open,allowed}=office(),phone=open()
  publish(invite(1));phone.sync();allowed(false)
  assert.deepEqual([phone.unread(),phone.view(1),phone.list(9).rows,phone.visible(1),phone.act(1)],[0,undefined,[],false,'denied'])
  allowed(true)
  assert.equal(phone.unread(),1)
})
test('each letter is announced once, and not if it was already opened',()=>{
  const {box,publish,open}=office(),phone=open(),laptop=open('laptop')
  publish(invite(1),invite(2),invite(3))
  laptop.sync();laptop.visible(2)
  phone.sync()
  assert.deepEqual(box.announce(phone.through()),[1,3])
  assert.deepEqual(box.announce(phone.through()),[])
  const again=office(box.save())
  assert.deepEqual(again.box.announce(3),[])
})
test('a listener that throws or publishes does not disturb the rest',t=>{
  t.mock.method(console,'warn',()=>{})
  const {box,publish}=office()
  let heard=0
  box.subscribe(()=>{throw Error('no')});const off=box.subscribe(()=>{heard++})
  publish(invite(1));off();off();publish(invite(2))
  assert.deepEqual([heard,box.length(),box.listeners()],[1,2,1])
})
test('a saved mailbox is checked before it is used',()=>{
  const {box,publish,open}=office(),phone=open()
  publish(invite(1),invite(1,2,{site:'B'}));phone.sync();phone.visible(1)
  const good=box.save()
  assert(accepts(good))
  for(const spoil of [
    d=>{d.letters.reverse()},d=>{d.letters[0].fact.extra=1},d=>{d.letters[0].accepted=-1},d=>{d.reads.push([1,U])},d=>{d.reads[0][0]=3},
    d=>{d.announced=3},d=>{d.devices['phone/a'].letters=3},d=>{d.devices['phone/a'].letters=0},d=>{d.devices['phone/a'].pending=[[1,U]]},
    d=>{d.devices['phone/a'].reads=2},d=>{d.extra=1},d=>{delete d.reads},d=>{d.letters={}},d=>{d.devices=[]}
  ]){
    const d=structuredClone(good)
    spoil(d)
    assert(!accepts(d),String(spoil))
  }
  for(const d of [null,undefined,1,[],{}])assert(!accepts(d))
})

// The owners, run through their real decisions.
function town(minute=1023,learning){
  const data={cash:45,history:[],people:{},...learning?{learning}:{}}
  let now=day*1440+minute
  begin(data)
  const owner={data:()=>data,now:()=>instant(now)},city={data,save:()=>true,remember:()=>({trust:0})}
  const box=mailbox(owner.now),senders=[['learning',course(owner)],['shifts',shifts(owner)]]
  const posts=senders.map(([id,sender])=>[box.register(id,sender),sender])
  const people=[{id:'p0054',name:'Jas Gill',shift:[840,1320]},{id:'p0026',name:'Lee',shift:[1320,1400]}]
  const phone=box.session('phone/a','Phone',()=>true,()=>true,()=>(_,done)=>done(true))
  const place=()=>({day:Math.floor(now/1440),minute:now%1440,here:true,busy:false,people})
  const collect=()=>{for(const [post,sender] of posts)post.publish(...sender.replay());phone.sync()}
  return {data,city,box,phone,collect,place,at(stamp){now=stamp},
    letters:()=>Array.from({length:box.length()},(_,i)=>box.fact(i+1)),
    press(label){
      const choices=shiftPage(city,place()).choices,run=choices.get(label),before=data.employment.phase
      if(!run)return false
      run();decided(data,before);collect()
      return true
    },
    shown(){return [...shiftPage(city,place()).choices.keys()]}}
}
test('enrolment sends the first room, then the move when class starts and only then',()=>{
  const t=town(),first=(day+1)*1440+600
  t.data.learning=enrol(day*1440+1023);enrolled(t.data);t.collect()
  assert.deepEqual([t.data.learning.now,t.data.learning.first,first-t.data.learning.now],[29827743,29828760,1017])
  assert.deepEqual(t.letters().map(f=>[f.revision,f.room,f.previous]),[[1,'MC 2054',undefined]])
  t.at(first-1);advance(t.data.learning,first-1);t.collect()
  assert.equal(t.box.length(),1)
  for(const later of [first,first+1,first+1440,first+9*1440]){t.at(later);advance(t.data.learning,later);t.collect()}
  assert.deepEqual(t.letters().map(f=>[f.revision,f.room,f.previous]),[[1,'MC 2054',undefined],[2,'MC 2065','MC 2054']])
  assert.equal(t.box.fact(2).effective,instant(first))
  assert.equal(t.phone.view(1).correction,2)
  assert.equal(t.phone.act(2),'timetable')
})
test('enrolling during the sitting names only the room in use',()=>{
  for(const [minute,rooms] of [[599,['MC 2054']],[600,['MC 2065']],[679,['MC 2065']],[680,['MC 2054']]]){
    const t=town(minute)
    t.data.learning=enrol(day*1440+minute);enrolled(t.data);t.collect()
    assert.deepEqual(t.letters().map(f=>f.room),rooms,String(minute))
    assert.equal(t.box.fact(1).previous,undefined)
  }
})
test('an elective from an older save hears only about a move still to come',()=>{
  const first=(day+1)*1440+600,t=town(1023,enrol(day*1440+1023))
  t.collect();assert.equal(t.box.length(),0)
  t.at(first);t.collect()
  assert.deepEqual(t.letters().map(f=>[f.revision,f.room,f.previous]),[[1,'MC 2065','MC 2054']])
  const past=town(1023,{now:day*1440+1023,first:day*1440+600})
  past.collect();assert.equal(past.box.length(),0)
  assert.deepEqual(past.data.notices,[])
})
test('an invitation follows an application that was picked, and one hire follows the interview',()=>{
  const t=town()
  t.press('Call shift lead')
  t.press('Send résumé');assert.equal(t.box.length(),0)
  t.press('Available until 22:00');assert.equal(t.box.length(),0)
  t.press('Send résumé')
  assert.deepEqual(t.letters().map(f=>f.category),['interview'])
  assert.deepEqual(t.phone.view(1).status,{state:'open',route:'shifts'})
  t.press('Promise a substitute');assert.equal(t.box.length(),1)
  t.press('Ask the cook')
  assert.deepEqual(t.letters().map(f=>f.category),['interview','hire'])
  assert.deepEqual(t.phone.view(1).status,{state:'done'})
  assert.equal(t.phone.act(1),'done')
  assert.equal(t.phone.act(2),'shifts')
  t.collect();t.collect()
  assert.equal(t.box.length(),2)
  assert.equal(t.data.employment.phase,'training')
})
function vacancy(minute,lead=false){
  const t=town(minute)
  t.data.employment={...roster(day,minute),phase:'vacancy',available:true,lead}
  return t
}
test('cover is quoted at the roster rate, and the answer stays on the letter',()=>{
  for(const [lead,cents] of [[false,1800],[true,2100]])for(const [answer,state] of [['Accept shift','accepted'],['Decline','declined']]){
    const t=vacancy(840,lead)
    t.press('Offer to cover')
    const f=t.box.fact(1)
    assert.deepEqual([f.category,f.cents,f.lead,(f.end-f.start)/3600000,(f.until-f.start)/60000],['cover',cents,lead,8,15])
    assert.deepEqual(t.phone.view(1).status,{state:'open',route:'shifts'})
    assert(t.press(answer))
    assert.equal(t.phone.act(1),state)
    syncShift(t.city,{...t.place(),day:day+1})
    assert.equal(t.phone.act(1),state)
  }
})
test('an untouched offer closes at the sign-in deadline and a letter cannot reopen it',()=>{
  const t=vacancy(840)
  t.press('Offer to cover')
  t.at(day*1440+854)
  assert(t.shown().includes('Accept shift'));assert.equal(t.phone.act(1),'shifts')
  t.at(day*1440+855)
  assert.equal(t.phone.act(1),'expired')
  assert(!t.press('Accept shift'))
  assert.deepEqual([t.data.employment.phase,t.data.employment.reserve],['reserve','p0026'])
  t.at(day*1440+860);t.collect()
  assert(!t.press('Accept shift'))
  assert.deepEqual([t.phone.act(1),t.data.employment.phase,t.box.length()],['expired','reserve',1])
})
test('a mailbox lost after the city saved is written again once',()=>{
  const t=town()
  t.data.learning=enrol(day*1440+1023);enrolled(t.data)
  for(const label of ['Call shift lead','Available until 22:00','Send résumé','Ask the cook'])t.press(label)
  const kept=JSON.parse(JSON.stringify(t.data)),owner={data:()=>kept,now:()=>U},box=mailbox(()=>U)
  const posts=[['learning',course(owner)],['shifts',shifts(owner)]].map(([id,s])=>[box.register(id,s),s])
  for(let i=0;i<2;i++)for(const [post,sender] of posts)post.publish(...sender.replay())
  assert.deepEqual(Array.from({length:box.length()},(_,i)=>box.fact(i+1)),t.letters().sort((a,b)=>a.authority<b.authority?-1:a.authority>b.authority?1:0))
})
test('a roster choice that was rolled back sends nothing, and a city without mail keeps no record',()=>{
  const t=town()
  t.data.employment=roster(day,600)
  decided(t.data,'ask')
  assert.deepEqual(t.data.notices,[])
  const plain={cash:45,learning:enrol(600),employment:{...roster(day,600),phase:'interview'}}
  enrolled(plain);decided(plain,'apply')
  assert(!('notices' in plain))
})
test('letters read in both languages with the facts they were sent with',()=>{
  const t=town()
  t.data.learning=enrol(day*1440+1023);enrolled(t.data)
  for(const label of ['Call shift lead','Available until 22:00','Send résumé','Ask the cook'])t.press(label)
  t.at((day+1)*1440+600);t.collect()
  const facts=[...t.letters(),...[false,true].map(lead=>{const v=vacancy(840,lead);v.press('Offer to cover');return v.box.fact(1)})]
  const states=['open','accepted','declined','expired','done','unconfirmed']
  for(const locale of ['en-CA','fr-CA'])for(const f of facts){
    const {sender,subject,body}=compose(f),row={letter:1,fact:f,read:false}
    const notes=[undefined,...states.map(state=>({state}))].map(status=>standing({...row,status})).filter(Boolean)
    for(const field of [sender,subject,...body,rowText(row),...notes])assert.equal(resolve(field,locale).fallback,undefined,field.key+' '+locale)
  }
  const assigned=facts.find(f=>f.room==='MC 2054'),moved=facts.find(f=>f.previous),cover=facts.at(-1)
  assert.match(compose(assigned).body.map(english).join('\n'),/September 18, 2026, 10:00 to 11:20, in MC 2054/)
  assert.match(compose(moved).body.map(english).join('\n'),/from MC 2054 to MC 2065/)
  assert.match(compose(cover).body.map(english).join('\n'),/\$21 an hour, your shift lead rate/)
  assert.match(compose(cover).body.map(english).join('\n'),/before 14:15/)
  assert.equal(english(rowText({letter:1,fact:assigned,read:false})),`Unread · Paths and numbers\nYour class is in MC 2054\n${iso(day)} 17:03`)
  const tagged={...invite(1),employer:'<b>QA</b>'}
  assert.equal(english(compose(tagged).sender),'<b>QA</b>')
})
