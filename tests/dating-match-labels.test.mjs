import test from 'node:test'
import assert from 'node:assert/strict'
import {dating} from '../src/things/dating-and-romance/index.ts'
import {messaging} from '../src/things/messaging-backend/index.ts'

function matches(t,cards){
  const people=cards.map(([id,name,age,duty])=>({id,name,age,duty,languages:['en'],conditions:[]}))
  const off=()=>()=>{},instant=Date.UTC(2026,8,17,12)
  const clock={now:()=>({instant,date:'2026-09-17'}),at:()=>({minuteOfDay:720}),participate:off,subscribe:off}
  const residents={get:id=>people.find(p=>p.id===id),current:()=>undefined,known:()=>undefined,
    participant:()=>true,minute:()=>instant/60000,subscribe:off}
  const social={subscribe:off,snapshot:()=>[],decide:()=>({allowed:true})}
  const phone={self:()=>true,contact:()=>undefined,contacts:()=>[],available:()=>true,subscribe:off,watch:off,busy:()=>false,
    status:()=>({id:'phone',allowed:['sms']}),can:()=>'ok',admit:()=>({}),complete:()=>true,release:()=>{}}
  const msg=messaging(clock,residents,social,phone),d=dating(residents,social,msg,phone,clock,{people,edges:[]})
  t.after(()=>{d.stop();msg.stop()})
  const profile={open:true,enrolled:true,activity:'coffee',publish:true,prompt:false}
  d.issue('player','profile','player',profile)
  for(const {id} of people){
    d.issue(id,'profile',id,profile)
    d.issue('player','like',id)
    assert.equal(d.issue(id,'like','player'),'committed')
  }
  const channel=id=>d.status('player').matches.find(m=>m.target===id).channel
  function receive(id){
    const serial=msg.serial('inbox')+1
    assert.equal(msg.command('send',{actor:id,to:channel(id),body:'Hello',producer:'inbox',event:'note/'+serial,
      serial,expected:msg.revision(),instant}).status,'committed')
  }
  return {msg,d,channel,receive,groups:()=>msg.groups('player')}
}

test('empty and unread match chats use the same age labels without changing rosters or Leave targets',t=>{
  const {groups,msg,d,channel,receive}=matches(t,[['p0095','Isabel',53,'between jobs'],['p0233','Isabel',29,'shop'],['p0003','Nora',21,'student']])
  const older=channel('p0095'),younger=channel('p0233')
  assert.deepEqual(msg.conversationRows('player'),[])
  assert.deepEqual(groups().map(g=>g.name),['Match · Isabel, 53','Match · Isabel, 29','Match · Nora'])
  receive('p0233');receive('p0095')
  for(const row of msg.conversationRows('player')){
    assert.equal(row.unread,1)
    assert.equal(row.name,groups().find(g=>g.key===row.peer).name)
  }
  assert.deepEqual(msg.threads('player').map(row=>row.name),['Match · Isabel, 53','Match · Isabel, 29'])
  assert.deepEqual(msg.save().groups.map(g=>g.label),['Match · Isabel','Match · Isabel','Match · Nora'])
  const leave=groups().find(g=>g.name==='Match · Isabel, 29')
  assert.equal(leave.key,younger)
  msg.unmatch('player',leave.key)
  assert.deepEqual(d.status('player').reopen,['p0233'])
  assert.equal(groups().find(g=>g.key===older).name,'Match · Isabel')
  assert.equal(msg.unread('player'),1)
})

test('tied chat names use Dating routine and ordinal order, not inbox order or private surnames',t=>{
  const {groups,d,msg,receive,channel}=matches(t,[['b','Alex',21,'student'],['a','Alex',21,'student'],['c','Alex',21,'shop'],['d','Jas Private',22,'student']])
  const status=d.status('player'),names=d.matchNames(status)
  assert.deepEqual(groups().map(g=>g.name),['Match · Alex, 21 · student #2','Match · Alex, 21 · student #1','Match · Alex, 21 · shop','Match · Jas'])
  receive('b');receive('a')
  for(const id of ['a','b'])assert.equal(msg.conversationRows('player').find(row=>row.peer===channel(id)).name,'Match · '+names.get(id))
  msg.unmatch('player',channel('a'))
  assert.equal(groups().find(g=>g.key===channel('b')).name,'Match · Alex, 21 · student #2')
})
