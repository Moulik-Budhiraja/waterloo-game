import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {advance,command,household,interrupt,leadBlocksTravel,pet} from '../src/care.ts'

for(const interrupted of [false,true])test(`map travel waits for the ${interrupted?'interrupted':'completed'} walk handoff`,()=>{
  const s=household(),dist=[0,2,4,6,8,10,12]
  const act=key=>assert.ok(command(s,key,s.revision),key)
  const step=(dt,forward=false)=>advance(s,dt,dist,forward,false)
  const check=(phase,blocked)=>{
    assert.equal(s.phase,phase)
    assert.equal(leadBlocksTravel(s),blocked,phase)
  }
  check('idle',false)
  for(const key of ['talk','offer','promise'])act(key)
  check('waiting',false)
  act('take')
  check('taking',true)
  step(1.6)
  step(.6)
  check('walking',true)
  act('check')
  step(4,true)
  act('bag')
  if(interrupted)interrupt(s)
  else step(30,true)
  check(interrupted?'pending':'finishing',true)
  assert.equal(pet(s).handler,'player')
  step(5)
  assert.equal(pet(s).handler,'Mina')
  const phase=interrupted?'covered':'returned'
  check(phase,true)
  step(.6)
  check(phase,false)
})

// The guards live inside main.ts. Run their shipped text with everything but the dogs clear.
const main=readFileSync(new URL('../src/main.ts',import.meta.url),'utf8')
function guard(start,names){
  const from=main.indexOf(start),to=main.indexOf(')return false',from)
  assert.ok(from>=0&&to>from,start)
  return Function('pets','leadBlocksTravel',`const ${names};return !(${main.slice(from+3,to)})`)
}
const activity="controls={activity:{can:()=>({allowed:true})}},city={satchels:{},otherDuty:()=>false}"
const owners={
  'the ride to MKV':guard("if(!controls.activity?.can('travel',{owner:'recovery'})",
    activity+",travelling=false,detained=()=>false,cabins={},life={},crowd={encounters:{}}"),
  'the Renison dish return':guard('if(!r||!dishDrop.ready',
    activity+",group={},r={group},dishDrop={ready:true,root:{parent:group}},p={grounded:true},life={returns:{item:'renison-empty'},takeawayOpen:()=>true}")
}
for(const [name,allowed] of Object.entries(owners))test(`${name} waits only while the player holds a lead`,()=>{
  const s=household(),dist=[0,2,4,6,8,10,12]
  const act=key=>assert.ok(command(s,key,s.revision),key+' in '+s.phase)
  const run=seconds=>{for(let i=0;i<seconds*10;i++)advance(s,.1,dist,false,false)}
  const seen=new Set()
  const check=(phase,open)=>{
    assert.equal(s.phase,phase)
    assert.equal(allowed({s},leadBlocksTravel),open,phase)
    seen.add(phase)
  }
  check('idle',true)
  for(let dog=0;dog<2;dog++){
    act('talk');check('talk',true)
    act('offer');check('accepted',true)
    act('promise');check('waiting',true)
    act('take');check('taking',false)
    run(1.6);assert.equal(s.release>0,true);check('walking',false)
    run(1);check('walking',false)
    interrupt(s);check('pending',false)
    run(10);check('covered',true)
    run(60);check('returned',true)
    act('water');check('watered',true)
    act('assign');check('exercise',true)
    run(1000);check('hungry',true)
    act('meal');check('closed',true)
    if(!dog){act('next');check('idle',true)}
  }
  // Nothing moves the story on after the second dog.
  run(5*3600);check('closed',true)
  for(const [phase,open] of [['finishing',false],['missing',true],['held',true],['transit',true],['secured',true]]){
    s.phase=phase;check(phase,open)
  }
  assert.equal(seen.size,18)
})
