import test from 'node:test'
import assert from 'node:assert/strict'
import {accepts,activities,dating,hash} from '../src/things/dating-and-romance/index.ts'

const ids=Array.from({length:2493},(_,i)=>'p'+String(i+1).padStart(4,'0'))
const people=ids.map(id=>({id,name:id,age:21,conditions:[],languages:['en']}))
const residents=new Map(people.map(p=>[p.id,p]))
const enrolled=id=>hash('open/'+id)%5!==0&&hash('app/'+id)%3===0
const original=id=>activities[hash('activity/'+id)%3]
function world(t,saved){
  const off=()=>()=>{}
  const r={get:id=>residents.get(id),current:()=>undefined,minute:()=>0,subscribe:off,participant:()=>true}
  const clock={now:()=>({instant:0,date:'1970-01-01'}),participate:off,subscribe:off}
  const d=dating(r,{subscribe:off,snapshot:()=>[]},{attach:off,reserved:()=>[]},{available:()=>true},clock,{people,edges:[]},saved)
  t.after(d.stop)
  return d
}
const profile=activity=>({open:true,enrolled:true,activity,publish:true,prompt:false})

test('fresh sequential resident cards vary without changing enrollment, the player or other defaults',t=>{
  const d=world(t)
  assert.equal(d.status('player').activity,'walks')
  assert.equal(d.status('player').enrolled,false)
  for(const id of ids){
    const p=d.status(id)
    assert.equal(p.open,hash('open/'+id)%5!==0)
    assert.equal(p.enrolled,enrolled(id))
    if(!p.enrolled)assert.equal(p.activity,original(id))
  }
  assert.equal(d.issue('player','profile','player',profile('conversation')),'committed')
  const rows=d.profiles('player',undefined,ids.length).rows
  assert.deepEqual(rows.map(p=>p.id),ids.filter(enrolled))
  assert.deepEqual(new Set(rows.map(p=>p.activity)),new Set(activities))
  const saved=d.save()
  assert.equal(saved.variedActivities,true)
  assert.equal(accepts(saved),true)
  assert.deepEqual(Object.keys(saved.profiles),['player'])
  const fresh=world(t),restored=world(t,saved)
  for(const {id,activity} of rows.toReversed())assert.equal(fresh.status(id).activity,activity)
  assert.deepEqual(restored.profiles('player',undefined,ids.length).rows,rows)
  assert.equal(restored.status('player').activity,'conversation')
})

test('unmarked states keep the old activities across repeated saves and reject invalid markers',t=>{
  const legacy=world(t).save()
  delete legacy.variedActivities
  assert.equal(accepts(legacy),true)
  for(const marker of [false,1,'true',null,{}])assert.equal(accepts({...legacy,variedActivities:marker}),false)
  let d=world(t,legacy)
  assert.equal(d.issue('player','profile','player',profile('walks')),'committed')
  for(let i=0;i<2;i++){
    const saved=d.save()
    assert.equal(Object.hasOwn(saved,'variedActivities'),false)
    assert.equal(accepts(saved),true)
    d=world(t,saved)
    for(const id of ids)assert.equal(d.status(id).activity,original(id))
  }
})

for(const legacy of [false,true])test(`explicit NPC activity overrides ${legacy?'legacy':'fresh'} defaults after reload`,t=>{
  const saved=world(t).save()
  if(legacy)delete saved.variedActivities
  const d=world(t,saved),id=ids.find(enrolled)
  const activity=activities.find(v=>v!==d.status(id).activity)
  assert.equal(d.issue(id,'profile',id,profile(activity)),'committed')
  const restored=world(t,d.save())
  assert.equal(restored.status(id).activity,activity)
  assert.equal(restored.status(id).revision,1)
  assert.equal(Object.hasOwn(restored.save(),'variedActivities'),!legacy)
})
