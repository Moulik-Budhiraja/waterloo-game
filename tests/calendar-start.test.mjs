import test from 'node:test'
import assert from 'node:assert/strict'
import town from '../public/assets/population.json' with {type:'json'}
import calendar from '../src/things/events-calendar/thing.ts'
import {createHost} from '../src/things/feature-modules/index.ts'
import {createClock} from '../src/things/game-clock/index.ts'
import {personalities} from '../src/things/personality-traits/index.ts'
import {createResidents} from '../src/things/resident-model/index.ts'
import save from '../src/things/save-state/thing.ts'
import {createStore} from '../src/things/save-state/store.ts'
import {correctCalendar} from '../src/things/simulated-local-sports-results/thing.ts'
import {edition} from '../src/things/simulated-local-sports-results/edition.ts'

test('a schedule correction made during setup is saved once and survives a fresh host',async t=>{
  const records=new Map(),warnings=t.mock.method(console,'warn',()=>{})
  const storage={getItem:key=>records.get(key)??null,setItem:t.mock.fn((key,value)=>records.set(key,value))}
  const game=edition.games.find(g=>g.row==='ohl-2026-38')
  const time=edition.games.find(g=>g.row==='warriors-9409').start
  const provide=(id,service)=>({id,setup:()=>({service})})
  for(const fresh of [true,false]){
    const clock=createClock(time),people=createResidents(Math.floor(time/60000),town)
    const traits=personalities(people)
    const host=createHost([
      provide('game-clock',clock),provide('resident-model',people),provide('personality-traits',traits.service),
      {...save,createStore:entries=>createStore(entries,()=>storage)},calendar,
      {id:'correction',requires:[calendar.id],setup(ctx){
        const events=ctx.get(calendar.id)
        assert.equal(correctCalendar(events),fresh)
        assert.equal(events.get(game.aliases[0]).open,game.start)
        return {}
      }}
    ],{city:{workers:[]},clock:{current:()=>({rain:0,storm:false})}})
    try{
      await host.start()
      assert.equal(records.size,fresh?0:1)
      for(let i=1;i<=3;i++)host.update({dt:1/60,elapsed:i/60,local:{}})
      assert.equal(storage.setItem.mock.callCount(),1)
      assert.equal(warnings.mock.callCount(),0)
    }finally{
      // Do not allow a teardown save to hide a missed checkpoint.
      host.rollback()
      traits.stop()
      clock.stop()
    }
  }
})

import residents from '../src/things/resident-model/thing.ts'
import {deliver} from '../src/things/events-calendar/attendance.ts'
import {links} from '../src/things/game-clock/live.ts'
import {start} from '../src/household.ts'

test('startup attendance changes checkpoint together on the first live tick, then save immediately',async t=>{
  const records=new Map(),warnings=t.mock.method(console,'warn',()=>{})
  const storage={getItem:key=>records.get(key)??null,setItem:t.mock.fn((key,value)=>records.set(key,value))}
  const time=Date.UTC(2026,11,30,19),id='p0003',key='ohl-2026-38'
  for(const run of ['cancel','start','reload']){
    const clock=createClock(time),city={workers:town.people,state:{data:{people:{}}},crowd:{}}
    const s=start({year:2026,month:12,day:30,dayOfWeek:3,minute:840},town)
    links.set(city,{homes:{town,s,actors:[{},{},{},{}],guard:{}}})
    let people
    function attend(serial,state){
      const pending=[{kind:'commitment',id,key,provider:calendar.id,version:1,value:{state}}]
      const queue={serial,pending,retry:[],error:''}
      deliver(queue,people)
      assert.equal(queue.error,'')
      assert.equal(queue.serial,serial+1)
    }
    const host=createHost([
      {id:'game-clock',setup:()=>({service:clock})},
      {...save,createStore:entries=>createStore(entries,()=>storage)},residents,
      {id:calendar.id,requires:[residents.id],setup(ctx){
        people=ctx.get(residents.id)
        if(run==='reload')assert.deepEqual(people.fact(id,calendar.id,key,'commitment'),{state:'complete'})
        else{attend(0,'reserved');attend(1,'departed')}
        return {}
      }}
    ],{city,people:{walks:{paths:[]},seats:{cells:new Map()},riders:[]},clock:{current:()=>({})}})
    try{
      await host.start()
      assert.equal(warnings.mock.callCount(),0)
      assert.equal(storage.setItem.mock.callCount(),run==='reload'?2:0)
      if(run==='cancel')continue
      for(let i=1;i<=2;i++)host.update({dt:1/60,elapsed:i/60,local:{}})
      if(run==='start'){
        assert.equal(storage.setItem.mock.callCount(),1)
        const first=JSON.parse([...records.values()][0])
        assert.equal(first.data.marks[calendar.id],2)
        attend(2,'complete')
      }
      assert.equal(storage.setItem.mock.callCount(),2)
      assert.equal(warnings.mock.callCount(),0)
      if(run==='reload'){
        storage.setItem.mock.mockImplementation(()=>{throw Error('denied')})
        attend(3,'missed')
        assert.equal(warnings.mock.callCount(),1)
        assert.equal(warnings.mock.calls[0].arguments[0],residents.id)
      }
    }finally{
      host.rollback()
      clock.stop()
    }
  }
})
