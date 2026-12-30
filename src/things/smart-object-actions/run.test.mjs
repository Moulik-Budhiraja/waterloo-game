import test from 'node:test'
import assert from 'node:assert/strict'
import {createActions,keyOf} from './index.ts'
import {accepts} from './run.ts'
import {createResidents} from '../resident-model/index.ts'
import {checkpoints} from '../feature-modules/storage.ts'

const origin={x:0,y:0,z:0,yaw:0}
const query={actor:'a',level:0,radius:1,origin,access:true,route:()=>.36}
const row={id:1,revision:1,part:'seat',level:0,tags:[],verbs:['test/use'],
  slots:[{id:'seat',frame:origin,approaches:{front:origin},exits:[origin],clearance:.3,resources:[]}]}
const key=keyOf('test',row)
function setup(result,marks={},checkpoint){
  const residents=createResidents(720,{people:[{id:'a',name:'a',age:25,household:'home',languages:['en'],role:'visitor',duty:'visitor',work:null,shift:null,appearance:{numeric:37}}],
    households:[{id:'home',members:['a'],incomeBand:0,vehicles:[],offMap:true}],edges:[],fleet:[]})
  const s=createActions(id=>!!residents.get(id),residents,checkpoint)
  assert.throws(()=>s.place('test',[row,row]))
  s.place('test',[row])
  s.define('test',[{id:'test/use',stay:[2000,2000],permit:()=>true,result,
    entry:{ms:450,markers:{contact:250}},loop:{ms:800,markers:marks},exit:{ms:350,markers:{unload:150}}}])
  s.bind(key,1,{ready:()=>true,clear:()=>true})
  const events=[]
  s.subscribe({},e=>events.push(e))
  const choice=s.offers(query)[0]
  const ask=serial=>s.request({producer:'court',serial,tick:0,query,choice})
  return {s,events,ask,residents}
}
test('one long frame crosses markers and releases once',()=>{
  const {s,ask,events}=setup(undefined,{beat:200})
  const token=ask(1);s.dispatch(1,0);s.dispatch(2,4000)
  assert.deepEqual(events.map(e=>e.ms),[0,0,300,550,750,950,1750,2550,2750,2750,2900,3100,3100])
  assert.equal(ask(1),token)
  assert.throws(()=>ask(3))
  assert.equal(s.status(token).phase,'released')
})
test('denied store retains durable snapshot and retries from memory',()=>{
  const {s,ask}=setup()
  let record,deny=false
  const open=checkpoints({read:()=>record,write:(_,r)=>{if(deny)throw Error('denied');record=r}})
  const item={id:'smart-object-actions',version:1,accepts}
  const handle=open(item,assert.fail)
  ask(1);s.dispatch(1,0);s.dispatch(2,1250);handle.write(s.save())
  deny=true;s.dispatch(3,1500);assert.throws(()=>handle.write(s.save()),/denied/)
  assert.equal(record.data.time,1250)
  assert.equal(open(item,assert.fail).saved.time,1500)
  deny=false;handle.write(s.save());assert.equal(record.data.time,1500)
})
test('pending receipt outlives the seat, stops at world disposal',()=>{
  const {s,ask,residents}=setup(()=>'pending')
  const token=ask(1);s.dispatch(1,0);s.dispatch(2,3100)
  assert(s.free(key,['seat']))
  const next=ask(2);s.dispatch(3,3200)
  assert.equal(s.status(next).phase,'refused')
  s.stop()
  const fresh=setup()
  fresh.ask(1);fresh.s.dispatch(1,0);fresh.s.dispatch(2,100)
  assert(!s.settle(token,{id:'stale',meal:true}))
  assert.equal(residents.needs('a').hunger,180)
  assert.equal(fresh.s.inspect(key).excluded.length,1)
})
test('deadline skip interrupts fallback activity and replay closes at its saved serial',()=>{
  const {s,residents,events}=setup()
  const q={...query,deadlineMinute:721,fallback:true}
  const d={producer:'test',serial:1,query:q,tick:0,choice:s.offers(q)[0]}
  const token=s.request(d)
  s.dispatch(1,0);s.dispatch(2,750)
  assert.equal(residents.current('a').activity.decision,token)
  residents.advanceTo(721)
  s.dispatch(3,1000);s.dispatch(4,1350)
  assert.equal(residents.current('a').activity,undefined)
  assert(!events.some(e=>e.phase==='completed'))
  assert.equal(s.offers(q).length,0)
  const next=setup().s
  next.restore(s.save())
  assert.equal(next.status(next.request(d)).phase,'released')
})
test('no irreversible request without a durable pending operation',()=>{
  const calls=[]
  const {s,ask,residents}=setup((_,mode)=>{calls.push(mode);return 'rejected'},{},()=>false)
  const token=ask(1)
  s.dispatch(1,0);s.dispatch(2,3200)
  assert.deepEqual(calls,[])
  assert.equal(s.save().runs[0].pending,true)
  assert(s.free(key,['seat']))
  assert(s.reconcile(token))
  assert.deepEqual(calls,['query'])
  assert.equal(residents.needs('a').hunger,180)
})
