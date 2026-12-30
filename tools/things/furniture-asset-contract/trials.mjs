import {chair,room,box,pose} from './fixture.mjs'
import {furniture} from '../../../src/things/furniture-asset-contract/index.ts'
import {createInventory,itemId} from '../../../src/things/inventory-and-ownership/index.ts'
import {DamageModel} from '../../../src/things/damage-model/model.ts'

function check(ok,label){if(!ok)throw Error(JSON.stringify(label))}
const evidence={profile:'adult',minute:780,clear:true,stance:true,level:true,reach:true,confirmed:true}
const producer='furniture-asset-contract'
export const families=['tables-and-chairs-home','office-furniture','restaurant-seating']
function fixture(kind){
  const {asset:a,data:d}=chair(),p=d.points[0]
  function socket(id,center,size=[.01,.01,.01],part='frame'){a.sockets.push({...pose(),id,center,size,part});return id}
  if(kind==='sofa'){
    d.kind='functional';d.size[0]=2000;d.grips=[]
    for(const part of a.parts)part.shapes[0].size[0]=2
    d.points=[-.5,.5].map((x,i)=>{
      const id=i?'east':'west'
      const approach=socket(id+'-entry',[x,1,.75],[.5,2,1])
      const seat=socket(id,[x,.45,0],undefined,'seat')
      return {...p,id,socket:seat,entry:[approach],exit:[approach],spaces:[id],body:socket(id+'-body',[x,.75,.125],[.5,1.5,.75]),
        targets:{pelvis:seat,facing:seat,left:socket(id+'-l',[x-.1,0,.35]),right:socket(id+'-r',[x+.1,0,.35])}}
    })
    d.points.push({...p,id:'span',verb:'lie',handler:'lie',entry:['east-entry'],exit:['east-entry'],spaces:['west','east'],
      body:socket('span',[0,.725,0],[2,.55,.5]),targets:{head:socket('head',[-.8,.45,0]),foot:socket('foot',[.8,.45,0]),pelvis:'seat',facing:'seat'}})
  }else if(kind==='cabinet'){
    d.kind='functional';d.dryGrams=8000;d.size[2]=510
    d.roles[0].grams=5000;a.parts[0].mass=5
    a.parts[1].shapes=[box('front',[0,.8,.25],[.25,.15,.02])]
    const pull=socket('pull',[0,.8,.25],undefined,'seat')
    d.points=[{...p,id:'open',verb:'use',handler:'open',socket:pull,store:'drawer',targets:{hand:pull,stance:'approach',facing:pull},
      motion:{kind:'slide',part:'seat',axis:[0,0,1],travel:.2,sweep:socket('travel',[0,.8,.35],[.25,.15,.22])}}]
    d.stores=[{id:'drawer',point:'open',anchor:'drawer',inside:[200,100,100],opening:[200,100,100],grams:500,
      count:1,volume:2000000,rotations:[0],types:['parcel'],closure:'moving',lock:null}]
  }
  d.family=a.item=kind
  d.levels=d.levels.map(()=>structuredClone(a.sockets))
  return {a,d}
}
export function setup(kind=families[0],city='Waterloo',saved={},owners={}){
  const inventory=owners.inventory??createInventory(saved.inventory),damage=owners.damage??new DamageModel(saved.damage)
  const controller=new AbortController(),api=owners.api??furniture(controller.signal,{inventory,damage})
  const {a,d}=fixture(kind),definition=api.define(a,d)
  check(definition.ok,definition.errors)
  const state={open:false,clear:true,obstacles:[],exit:[],events:[],project:{}}
  const placement={provider:kind+'-'+city,key:city+'/A',revision:1,owner:'H',permitted:['R'],
    grants:[{actor:'P',uses:['use','storage'],lender:'H'}],place:{city,anchor:'floor',support:'floor',xyz:[0,0,0],q:[0,0,0,1],level:0,room:'test'}}
  const hooks={room:()=>({...room(),obstacles:state.obstacles}),open:()=>state.open,perform:()=>state.open=!state.open,
    dismount:(...args)=>state.exit.push(args),project:(id,blocking)=>state.project[id]=blocking,clear:()=>state.clear}
  const handle=api.bind(definition.definition,placement,hooks),{id,keys}=handle
  api.subscribe({id},e=>state.events.push(e))
  let serial=0
  const read=()=>api.read(id,'H')
  const request=(actor='R',target='sit',expected=read().revision)=>({id,actor,target,producer:'activity',operation:String(++serial),expected,
    ...(target==='lift'?{grip:true,theft:{case:'physical',location:city}}:{})})
  function hit(target,dose,offset=0){
    const serial=damage.next(producer)+offset
    return {target,actor:'P',producer,serial,event:'hit'+serial,incident:'episode',revision:damage.readPart(target).revision,
      point:[2.25,.2,0],normal:[1,0,0],zone:'torso',time:0,...(dose?{cause:'explicit',dose}:{cause:'impact',impact:{mass:6,speed:10,down:false,episode:'chair'}})}
  }
  return {controller,inventory,damage,api,handle,id,keys,state,read,request,hit,placement,hooks,def:definition.definition}
}
export async function trial(n,site){
  const trace=[]
  let time=2000
  const record=(name,value,ms=100)=>{trace.push({at:time/1000,name,value});time+=ms}
  function reserve(s,q,want='reserved',ms){
    const r=s.api.reserve(q,evidence)
    check(r.reason===want,{r,want});record(q.actor+' '+q.target,r.reason,ms);return r.token
  }
  function contact(s,t,want='occupied',extra={}){
    const r=s.api.contact(t,{...evidence,actor:t.actor,target:t.target,...extra})
    check(r.reason===want,{r,want});record('contact '+t.target,r.reason);return r
  }
  function release(s,t,reason='exit'){
    check(s.api.release(t,reason).ok,reason);record(reason,s.read().revision.spaces)
  }
  function apply(s,...batch){
    const r=s.damage.preview(batch);check(r.status==='accepted',r)
    const done=s.damage.applyBatch(batch);check(done.status==='accepted',done)
    record('damage',done.results.map(r=>[r.target,r.after]));return done
  }
  if(n===3){
    const s=setup('sofa'),before=s.read().revision
    const l=reserve(s,s.request('R','west'))
    reserve(s,s.request('P','west',before),'stale',50)
    reserve(s,s.request('P','west'),'occupied',50)
    const r=reserve(s,s.request('P','east',before))
    contact(s,l);contact(s,r)
    check(s.read().occupants.length===2&&!s.read().available.length,s.read())
    release(s,l);release(s,r)
    const lie=reserve(s,s.request('P','span'));contact(s,lie)
    check(s.read().occupants.length===1&&!s.read().available.length,s.read())
    release(s,lie)
    const early=reserve(s,s.request('P','span'));release(s,early,'cancel');contact(s,early,'cancel')
    const a=setup()
    for(const x of [0,2]){
      a.state.obstacles=[box('glass',[x,1,.6],[1,2,.02])]
      const point=a.api.points(a.id,'P','sit',evidence)[0]
      check(point.reason===(x?'ready':'blocked'),point);record('glass '+x,point.reason)
    }
    contact(a,reserve(a,a.request()),'blocked',{level:false})
    const pending=reserve(a,a.request());a.api.pause(true);a.api.pause(false);contact(a,pending,'suspended')
  }
  if(n===4){
    for(const [mass,size,block] of [[500,[200,100,100]],[501,[200,100,100]],[500,[201,99,99]],[500,[200,100,100],true]]){
      const s=setup('cabinet'),{inventory:i,id}=s
      const t=reserve(s,s.request('P','open'))
      if(block)s.state.obstacles=[box('stop',[0,.8,.35],[.02,.02,.02])]
      contact(s,t,block?'blocked':'used')
      check(s.read().stores.length===Number(!block),s.read())
      if(block)continue
      i.register('parcel',1,{units:[{key:'box',def:{kind:'parcel',mass,size},owner:'P',place:{actor:'P',slot:'right'}}]})
      const q={producer:'parcel',serial:1,actor:'P',minute:780,expected:{},changes:[{kind:'stow',id:itemId('parcel','box'),place:{parent:id,slot:'drawer'}}]}
      const r=s.api.stow(id,'drawer',q,evidence)
      record('stow preview',r.reason??r.status)
      if(mass>500||size[0]>200){check(r.reason===(mass>500?'capacity':'size'),r);continue}
      check(s.api.stow(id,'drawer',{...q,expected:r.expected},evidence,true).status==='committed','stow')
      check(i.load(id).drawer.volume===2000000&&s.read().grams===8500,s.read())
      s.state.open=false;record('close',s.read())
      check(!s.read().stores.length&&s.read().grams===8500,s.read())
    }
  }
  if(n===5)for(const kind of families){
    const s=setup(kind),{inventory:i,id,damage:m,placement:p}=s
    const sit=reserve(s,s.request());contact(s,sit);release(s,sit)
    const q=s.request('P','lift')
    check(s.api.preview(q,evidence).hands===2,'grip')
    release(s,reserve(s,q),'cancel')
    const t=reserve(s,s.request('P','lift'))
    contact(s,t,'moved');contact(s,t,'moved')
    check(i.get(id).holder==='P'&&i.get(id).grip===2&&i.history(id).length===1&&i.history(id)[0].victims[id]==='H','take')
    function move(kind,place){
      const q={producer:p.provider,serial:i.serial(p.provider),actor:'P',minute:780,changes:[{id,kind,place}],expected:{}}
      const r=i.preview(q);check(r.status==='valid',r)
      check(i.commit({...q,expected:r.expected}).status==='committed',kind);record(kind,i.get(id).place)
    }
    move('throw',{anchor:'flight',offsite:true})
    check(s.api.points(id,'R','sit',evidence)[0].reason==='unsupported','flight')
    m.registerPart({key:'panel',owner:'wall',profile:'wood',kind:'wall',source:'test'})
    apply(s,s.hit(s.keys.frame),s.hit('panel',0,1))
    check(m.readPart('panel').cp===97,'panel')
    move('settle',{...p.place,xyz:[2,0,0]})
    const restored=setup(kind,'Waterloo',checkpoint(s)),v=restored.inventory.get(id)
    check(v.place.xyz[0]===2&&v.owner==='H'&&v.thefts.length===1&&!restored.inventory.held('P').length&&
      restored.inventory.audit().count===1&&restored.read().grade===97&&restored.read().cents===4000,restored.read())
    record(kind,restored.read())
  }
  if(n===6){
    const s=setup(),{damage:m,keys,state,api}=s
    const t=reserve(s,s.request());contact(s,t)
    apply(s,s.hit(keys.frame,99))
    check(s.read().grade===1&&m.readPart(keys.frame).state==='failing'&&!state.exit.length,'failing')
    const last=s.hit(keys.frame,1);apply(s,last);apply(s,last)
    check(state.events.flatMap(e=>e.invalidated).length===1&&state.exit.length===1&&m.readPart(keys.frame).blocking,state)
    release(s,t)
    function work(method,extras={}){
      const serial=m.next(producer),target=keys.frame
      const r=m[method]({target,revision:m.readPart(target).revision,producer,actor:'R',authorizedBy:s.id,incident:'fix',
        serial,job:'replace',receipt:'work'+serial,...extras})
      record(method,r.reason??r.status);return r.reason??r.status
    }
    check(work('beginRepair')==='accepted'&&work('advanceRepair',{phase:'working'})==='accepted','work')
    const options={amount:100,replacement:true,clear:true}
    state.clear=false;check(work('finishRepair',options)==='occupied','obstacle')
    state.clear=true;check(work('finishRepair',options)==='accepted'&&s.read().grade===100&&s.read().available.length===1,'repair')
    const a=setup(),seat=reserve(a,a.request());contact(a,seat)
    apply(a,a.hit(a.keys.seat,100))
    check(a.state.project.seat===false&&a.damage.readPart(a.keys.frame).cp===100,'removal')
    let failed=false
    try{checkpoint(a,true)}catch{failed=true}
    const saved=checkpoint(a)
    check(failed&&setup(families[0],'Waterloo',saved).read().grade===0,'checkpoint')
    let resolve,disposed=0
    const late=api.load(s.def,s.placement,new Promise(r=>resolve=r))
    s.controller.abort()
    const restart=setup(families[0],'Waterloo',{}, {inventory:s.inventory,damage:m})
    resolve({...s.hooks,release:()=>disposed++})
    const result=await late.catch(e=>e.name)
    check(result==='AbortError'&&disposed===1&&s.inventory.audit().subscriptions===1&&s.inventory.audit().count===1&&m.manifest().length===2,result)
    apply(restart,restart.hit(keys.frame,1));check(restart.state.events.length===1,'duplicate')
    record('restart',result)
  }
  if(n===7){
    const s=setup(),k=setup(families[0],'Kitchener',{},s)
    apply(s,s.hit(s.keys.seat,100))
    check(s.read().grade===0&&k.read().grade===100,'cities')
    for(const f of families.slice(1))for(const city of ['Waterloo','Kitchener'])setup(f,city,{},s)
    check(s.api.catalogue().length===3&&s.inventory.audit().count===6,'coverage')
    record('cities',{families,fixtures:6,grades:[s.read().grade,k.read().grade]})
    if(site)globalThis.furnitureBenchmark=()=>benchmark(k,site.furniture)
  }
  return trace
}
function checkpoint(s,fail=false){
  const bytes=JSON.stringify({inventory:s.inventory.save(),damage:s.damage.save()})
  if(fail)throw Error('quota')
  if(typeof localStorage==='undefined')return JSON.parse(bytes)
  localStorage.setItem('detached-furniture',bytes)
  return JSON.parse(localStorage.getItem('detached-furniture'))
}
function benchmark(s,f){
  const get=s.api.sockets(s.id)
  function time(read){
    const samples=[]
    for(let j=0;j<=21;j++){
      const start=performance.now()
      for(let i=0;i<100000;i++)check(read(i),'position')
      if(j)samples.push(performance.now()-start)
    }
    samples.sort((a,b)=>a-b)
    return {samples,p95:samples[19]}
  }
  const baseline=time(i=>Math.abs(f.surface(0,i%3*.1).y-6.124498)<.02)
  const cached=time(()=>get('seat')?.center[1]===.45)
  check(cached.p95>0&&cached.p95<=20,cached)
  return {baseline,cached}
}
