import test from 'node:test'
import assert from 'node:assert/strict'
import {meetings} from '../src/things/recipe-discovery/meetings.ts'
import {projectsPhone} from '../src/things/recipe-discovery/phone.ts'
import {volunteers} from '../src/things/recipe-discovery/volunteers.ts'

function directory(t){
  const prior=Object.getOwnPropertyDescriptor(globalThis,'document')
  t.after(()=>{if(prior)Object.defineProperty(globalThis,'document',prior);else delete globalThis.document})
  globalThis.document={documentElement:{lang:'en-CA'},createElement:()=>({style:{},setAttribute(){},focus(){},append(){}})}
  let minute=600,requests=0,draws=0,node,choices
  const controller=new AbortController(),people=new Map()
  const residents={minute:()=>minute,current:()=>undefined,serial:()=>0,
    get(id){
      if(!people.has(id))people.set(id,{name:id,age:21,duty:'student',revision:1,assignments:[]})
      return people.get(id)
    },
    commit(provider,serial,expected,[change]){
      this.get(change.id).assignments.push(change.value)
      return {status:'committed'}
    }}
  const roles=volunteers(residents)
  const panel={dataset:{},contains:n=>n===node,querySelector:()=>node}
  const city={panel,open:true,devices:{client:'Phone',a:{phone:'original'},access:()=>false},
    stops:[{x:50,z:0,place:'Arts'}],remote(){requests++;return true},
    show(title,body,options,page){draws++;node={append(){}};choices=options;panel.dataset.page=page}}
  const ctx={city,player:{x:0,z:0},clock:{current:()=>({minute})},rooms:{active:true},people:{selected:[]},
    physics:{height:()=>0,wet:()=>false,blocked:()=>false},signal:controller.signal,
    get:()=>({register:()=>()=>{}}),onCleanup(){}}
  const club=meetings(ctx,{residents,roles},roles.groups,()=>{},()=>true)
  projectsPhone(ctx,{}, {library:{browser:()=>false}},club.directory)
  const home=[]
  city.projectOptions(home);home[0][1]()
  const tutors=()=>choices.find(c=>c[0]==='Meet the tutors')[1]()
  tutors()
  const labels=()=>choices.map(c=>c[0]),initial=labels()
  assert.ok(initial.length>1)
  choices[0][1]()
  assert.deepEqual(labels(),['Back'])
  return {city,initial,labels,back:()=>choices.at(-1)[1](),tutors,controller,
    tick(m){minute=m;club.update()},counts:()=>[draws,requests]}
}

test('the visible tutor booking expires once and restores choices locally',t=>{
  const f=directory(t)
  f.back();f.tutors() // Only the latest directory owns the booking refresh.
  const [draws,requests]=f.counts()
  f.tick(659)
  assert.deepEqual(f.labels(),['Back'])
  assert.deepEqual(f.counts(),[draws,requests])
  f.tick(660)
  assert.deepEqual(f.labels(),f.initial)
  f.tick(660);f.tick(661)
  assert.deepEqual(f.counts(),[draws+1,requests])
})
for(const mode of ['back','closed','replacement','device','revoked','aborted'])test(`tutor expiry leaves ${mode} alone`,t=>{
  const f=directory(t),{city}=f
  if(mode==='back')f.back()
  if(mode==='closed')city.open=false
  if(mode==='replacement')city.show('',[],[],'project-directory')
  if(mode==='device')city.devices.a.phone='replacement'
  if(mode==='revoked')city.devices.a.revoked=true
  if(mode==='aborted')f.controller.abort()
  const before=f.counts(),page=city.panel.dataset.page
  f.tick(660);f.tick(661)
  assert.deepEqual(f.counts(),before)
  assert.equal(city.panel.dataset.page,page)
})
