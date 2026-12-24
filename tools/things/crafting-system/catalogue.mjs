// Isolated worlds that run the whole production catalogue. The unit tests use them in
// Node and check.mjs runs the same code inside the game page.
import {bin} from '../../../src/things/inventory-and-ownership/graph.ts'
import {createInventory,itemId,key} from '../../../src/things/inventory-and-ownership/index.ts'
import {createCrafting} from '../../../src/things/crafting-system/index.ts'
import {accepts} from '../../../src/things/crafting-system/record.ts'
import {fits,materials,products,purpose} from '../../../src/things/crafting-system/catalogue.ts'
import {group} from '../../../src/things/crafting-system/recipes.ts'
import {reachable} from '../../../src/things/crafting-system/sources.ts'
import {disciplines} from '../../../src/things/crafting-system/rules.ts'

const point={x:-.8,y:1.1,z:0},feet={x:0,y:0,z:0},rank=['common','uncommon','rare']
const large={...bin([2000,1500,1000],100000,32),separate:true}
const shelf={kind:'store',mass:20000,size:[2200,1600,1100],fixed:true,bins:{main:large}}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),byId=(a,b)=>a.id<b.id?-1:1
const must=(ok,message)=>{if(!ok)throw Error(message)}
const source=slot=>materials.find(m=>fits(slot,m,m.def))
const names=route=>JSON.parse(route)
// Exactly the levels a route asks for, or one of them a level short.
const gear=(route,weak=-1)=>route.needs.map((n,i)=>({id:n.capability,capability:n.capability,level:n.level-Number(i===weak),maxLength:2000,materials:['steel','aluminium']}))

function world({saved={},knowledge,room={anchor:'bench',city:'waterloo',room:'LIB',level:2}}={}){
  const disk={...saved},events=[],felt=[],sample={open:true,power:true,permitted:true}
  let runtime,where=room,n=0
  const inventory=createInventory(disk.inventory&&structuredClone(disk.inventory),()=>{disk.inventory=structuredClone(inventory.save())})
  // The kart's floor and driving are proved by check 5 in the physics world.
  const placement={check:()=>undefined,stage:()=>({commit(){},dispose(){}})}
  runtime=createCrafting({inventory,placement,saved:disk.crafting,seed:7,minute:()=>5,clear:()=>true,
    checkpoint(){const data=runtime.save();if(accepts(data))disk.crafting=structuredClone(data)},
    durable:id=>id==='crafting'?same(disk.crafting,runtime.save()):same(disk.inventory,inventory.save())})
  const {service}=runtime,stores=name=>({input:itemId('stores/'+name,'input'),output:itemId('stores/'+name,'output')})
  service.registerActor('player',{read:()=>({feet,city:where.city,room:where.room,level:where.level,ready:true}),feel:e=>felt.push(e)})
  service.subscribe({},e=>events.push(e))
  if(knowledge)service.registerKnowledge(knowledge)
  return {inventory,runtime,service,events,felt,sample,disk,stores,
    visit(place){where=place},
    bench(name,family,tools,extra={}){
      const {input,output}=stores(name)
      if(!inventory.get(input))inventory.register('stores/'+name,1,{units:['input','output'].map(k=>({key:k,owner:'shop',def:shelf,place:{anchor:'stores',offsite:true}}))})
      return {id:name,family,place:{...room},base:{...point,y:0},point,slots:1,tools,input:{unit:input,slot:'main'},output:{unit:output,slot:'main'},
        ...(family==='vehicle-bay'?{bay:{position:{x:-4,y:0,z:0},yaw:0,exit:{x:-4,y:0,z:1}}}:{}),sample:()=>sample,...extra}
    },
    fill(name,route){
      return route.slots.map((s,i)=>{
        const r=service.supply('player','stock-'+ ++n,source(s).id,'player',{parent:stores(name).input,slot:'main',position:'c'+(i+1)},'fixture supplier')
        must(r.status==='committed',s.id+' '+r.reason)
        return r.id
      })
    },
    go(name,route){
      const p=service.preview('player',name,route)
      return p.plan?service.start(p.plan,service.nextStart('player')):{status:'refused',reason:p.reason}
    },
    run(seconds,step=.25){for(let t=0;t<seconds-1e-9;t+=step)runtime.advance(Math.min(step,seconds-t))}
  }
}
const length=route=>route.machine?.6+[15,30,60,120,240][route.difficulty-1]:[4,8,16,32,64][route.difficulty-1]*.6

export const ids=()=>products.map(p=>p.id)

// The finished piece does its job on the thing it was made for.
function useIt(w,p,id){
  const {service,inventory}=w,state={[p.effect.field]:0},before=service.product(id)
  must(service.collect('player','bench',id).status==='committed','collect')
  service.registerVessel({id:'wrong',use:p.use,on:'something-else',read:()=>({open:true,point}),mix(){throw Error('wrong target')}})
  let other
  if(p.use==='store'){
    // Something that fits, held in the other hand.
    const r=service.supply('player','content','insert-pack','player',{actor:'player',slot:inventory.get(id).grip===2?'pocket2':'left'},'fixture supplier',
      p.def.bins.main.inside.map(n=>Math.min(n,20)))
    must(r.status==='committed','content '+r.reason);other=r.id
  }else if(!['eat','wear'].includes(p.use)){
    must(service.use('player',id).reason==='vessel','works without a target')
    must(service.product(id).uses===before.uses,'refused use still wore it')
    service.registerVessel({id:'target',use:p.use,on:p.effect.on,read:()=>({open:true,point}),mix(e){state[e.effect.field]+=e.effect.by}})
  }
  const r=service.use('player',id)
  must(r.status==='used','use '+r.reason)
  if(p.use==='eat'){
    must(w.felt.length===1&&same(w.felt[0].effect,p.effect),'eating')
    for(let i=1;i<p.effect.portions;i++)must(service.use('player',id).status==='used','portion '+i)
    must(!inventory.get(id)&&w.felt.length===p.effect.portions,'portions')
  }else if(p.use==='wear')must(inventory.get(id).place.slot===p.effect.on,'worn')
  else if(p.use==='store')must(inventory.get(other).place.parent===id&&inventory.get(id).gross===p.def.mass+inventory.get(other).gross,'stored')
  else must(state[p.effect.field]===p.effect.by&&r.uses===before.uses-1,'unchanged target')
}
export function everyRoute(filter=()=>true){
  const done={routes:0,used:0,driven:0,tools:0,stock:0,failed:[]}
  for(const p of [...products].sort(byId))for(const r of [...p.routes].sort(byId)){
    if(!filter(p,r))continue
    const name=key(p.id,r.id),family=r.families[0]
    try{
      let w=world()
      w.service.registerStations('fixture',1,[w.bench('bench',family,gear(r))])
      const stock=w.fill('bench',r),plan=w.service.preview('player','bench',name).plan
      must(plan,'refused '+w.service.preview('player','bench',name).reason)
      const spent=stock.reduce((n,id)=>n+w.inventory.get(id).gross,0)
      w.runtime.test.force(99)
      must(w.go('bench',name).status==='started','start')
      w.run(length(r)-.11);must(!w.events.some(e=>e.type==='result'),'early')
      w.run(.12)
      const e=w.events.find(e=>e.type==='result')?.result
      must(e?.outcome==='made','no result')
      const kept=(e.kept??[]).reduce((n,id)=>n+w.inventory.get(id).gross,0),piece=w.inventory.get(e.item)
      must(piece.gross===p.def.mass+kept&&e.waste===spent-kept-p.def.mass&&e.waste>=0,'mass')
      must(stock.every(id=>e.kept?.includes(id)||!w.inventory.get(id)),'stock left')
      must(w.inventory.byProvider('crafting-system').filter(v=>v.def.kind===p.id).length===1,'one piece')
      done.routes++
      if(p.output==='bay'){must(piece.root.anchor==='built-vehicles','bay');done.driven++}
      else{useIt(w,p,piece.id);done.used++}
      // One capability a level short, then one unit missing. The old terms open nothing.
      w=world();w.service.registerStations('fixture',1,[w.bench('bench',family,gear(r,0))]);w.fill('bench',r)
      let no=w.service.preview('player','bench',name)
      must(no.reason==='tools'&&w.service.start(plan,1).status==='refused','weak tool '+no.reason)
      w.run(length(r));must(!w.inventory.byProvider('crafting-system').some(v=>v.def.kind===p.id),'made without the tool')
      done.tools++
      w=world();w.service.registerStations('fixture',1,[w.bench('bench',family,gear(r))]);w.fill('bench',{...r,slots:r.slots.slice(1)})
      no=w.service.preview('player','bench',name)
      must(no.reason==='stock'&&no.shortages.length===1&&w.service.start(plan,1).status==='refused','missing unit '+no.reason)
      w.run(length(r));must(!w.inventory.byProvider('crafting-system').some(v=>v.def.kind===p.id),'made without the unit')
      done.stock++
    }catch(error){done.failed.push(name+' '+error.message)}
  }
  return done
}

// The quotas, tiers, sources and differences the catalogue promises.
export function coverage(){
  const wrong=[],groups={},tiers={common:0,mixed:0,rare:0},routes={common:0,scarcer:0}
  const ids=new Map(products.map(p=>[p.id,p])),{have}=reachable(materials,products)
  const tier=r=>Math.max(...r.slots.map(s=>{
    // Every kind of stock that could fill the slot, so a cheaper substitute would show here.
    const options=materials.filter(m=>fits(s,m,m.def))
    if(!options.some(m=>have.has(m.id)))wrong.push('no source '+s.id)
    return Math.min(...options.map(m=>rank.indexOf(m.rarity)))
  }))
  for(const name of new Set(group.values())){
    const rows=[...group].filter(([,g])=>g===name).map(([id])=>ids.get(id)).sort((a,b)=>a.routes[0].difficulty-b.routes[0].difficulty||byId(a,b))
    groups[name]=[1,2,3,4,5].map(d=>rows.filter(p=>p.routes[0].difficulty===d).length)
    rows.forEach((p,i)=>{
      const [a,b]=p.routes.map(tier).sort(),kind=b===0?'common':a===0?'mixed':a===2?'rare':'other'
      if(kind!==(i<18?'common':i<24?'mixed':'rare'))wrong.push(p.id+' '+kind)
      tiers[kind]++
    })
  }
  for(const p of products){
    if(p.routes.length<2||p.routes.some(r=>r.difficulty!==p.routes[0].difficulty))wrong.push(p.id+' routes')
    for(const r of p.routes.slice(0,2))routes[tier(r)?'scarcer':'common']++
    if(!group.has(p.id))wrong.push(p.id+' group')
  }
  for(const m of materials)for(const city of ['waterloo','kitchener']){
    const here=m.channels.filter(c=>c.city===city),kinds=new Set(here.map(c=>c.kind))
    const ok=m.rarity==='common'?kinds.has('retail')&&kinds.has('salvage'):m.rarity==='uncommon'?kinds.has('specialist'):kinds.has('constrained')
    if(!ok)wrong.push(m.id+' '+city+' '+[...kinds])
  }
  return {results:products.length,routes:products.reduce((n,p)=>n+p.routes.length,0),groups,tiers,firstRoutes:routes,materials:materials.length,
    purposes:new Set(products.map(purpose)).size,methods:new Set(products.map(p=>p.def.kind)).size,wrong}
}

// Things the catalogue must turn away, each by its own refusal.
export function refusals(){
  const w=world(),{service}=w,said={}
  const slot=(id,form=id)=>({id,name:id,source:'test',require:{form,sound:true}})
  const way=(id,capability,slots,extra={})=>({id,name:id,verb:'Make',discipline:'metal',difficulty:1,families:['metal-bench'],needs:[{capability,level:1}],slots,loss:slots[0].id,...extra})
  const thing=(id,extra={})=>({id,name:id.replaceAll('-',' '),use:'hold',effect:{on:'test-rack',field:'things',by:1},def:{kind:id,mass:10,size:[50,50,50]},
    routes:[way('a','filing',[slot('flat-bar')]),way('b','forging',[slot('steel-rod')])],...extra})
  const attempt=(name,rows)=>{try{service.registerRecipes('fixture/'+name,1,rows);said[name]='accepted'}catch(error){said[name]=error.message}}
  const spoon=products.find(p=>p.id==='wooden-spoon')
  attempt('fair',[thing('test-hook')])
  attempt('blue spoon',[{...spoon,id:'blue-spoon',name:'blue spoon',def:{...spoon.def,kind:'blue-spoon'}}])
  attempt('unknown use',[thing('pipe-toy',{use:'discharge',effect:{on:'air',field:'noise',by:9}})])
  attempt('gun name',[thing('nail-gun-pistol',{effect:{on:'range',field:'holes',by:1}})])
  attempt('gun alias',[thing('garden-pipe',{effect:{on:'range',field:'holes',by:2},def:{kind:'garden-pipe',mass:10,size:[50,50,50],use:'shoot'}})])
  attempt('conversion',[thing('rail-clip',{effect:{on:'rail',field:'clips',by:1},routes:[way('a','filing',[slot('flat-bar')]),way('b','forging',[slot('rifle-receiver')])]})])
  attempt('attachment',[thing('tube-cap',{effect:{on:'tube',field:'ends',by:1},def:{kind:'tube-cap',mass:10,size:[50,50,50],bins:{'gun-barrel':bin([10,10,10],10,1)}}})])
  const made=(id,...from)=>({id,name:id.replaceAll('-',' '),rarity:'common',sources:from,channels:from.map(f=>({kind:'made',city:'waterloo',from:f})),def:{kind:id,mass:20,size:[50,50,50]},properties:{form:id,sound:true}})
  service.registerMaterials('fixture/loop',1,[made('left-half','right-half'),made('right-half','left-half'),made('test-hook','test-hook')])
  const half=(id,from,by)=>thing(id,{effect:{on:'test-loop',field:'halves',by},routes:[way('a','filing',[slot(from)]),way('b','forging',[slot(from)])]})
  attempt('loop',[half('left-half','right-half',1),half('right-half','left-half',2)])
  // A chain that starts from bought stock is fine.
  attempt('chain',[thing('hook-set',{effect:{on:'test-rack',field:'sets',by:1},routes:[way('a','filing',[slot('test-hook')]),way('b','forging',[slot('test-hook')])]})])
  attempt('no source',[thing('moon-hook',{effect:{on:'moon',field:'hooks',by:1},routes:[way('a','filing',[slot('moon-rock')]),way('b','forging',[slot('moon-rock')])]})])
  try{service.registerMaterials('fixture/stock',1,[made('gun-barrel','shop')]);said['gun stock']='accepted'}catch(error){said['gun stock']=error.message}
  // An experiment only ever reaches what is registered, and nothing banned can be.
  const banned=key('garden-pipe','a')
  service.registerKnowledge({read:()=>'hidden',allow:()=>true})
  w.service.registerStations('fixture',1,[w.bench('bench','metal-bench',[])])
  try{service.preview('player','bench',banned,{},'token');said.experiment='accepted'}catch(error){said.experiment=error.message}
  return said
}

// Hidden, seen and known, and one paid-for guess at something not yet learned.
export function learning(){
  let state='hidden'
  const spentTokens=[],w=world({knowledge:{read:(_,id)=>id==='wooden-spoon'?state:'hidden',allow:(_,token)=>token==='lesson',spend:(_,t)=>spentTokens.push(t)}})
  const [blank]=products.find(p=>p.id==='wooden-spoon').routes,route=key('wooden-spoon','blank')
  w.service.registerStations('fixture',1,[w.bench('bench','wood-bench',[...gear(blank),{id:'saw',capability:'saw',level:1,maxLength:2000}])])
  w.fill('bench',blank)
  const look=()=>w.service.list('player','bench').map(p=>p.status==='seen'?Object.keys(p).sort().join():p.route)
  const out={hidden:look(),refused:w.service.preview('player','bench',route).reason,offered:!!w.service.offer('player','bench')}
  state='seen';out.seen=look();out.leak=JSON.stringify([w.service.list('player','bench'),w.service.preview('player','bench',route)]).includes('spoon')
  state='known';out.known=look();out.nowOffered=w.service.offer('player','bench').route
  state='hidden'
  const p=w.service.preview('player','bench',route,{},'lesson')
  out.wrongToken=w.service.preview('player','bench',route,{},'guess').reason
  w.runtime.test.force(99);out.experiment=w.service.start(p.plan,1).status;w.run(2.4)
  w.fill('bench',blank)
  out.again=w.service.preview('player','bench',route,{},'lesson').reason
  out.made=w.inventory.contents(w.stores('bench').output).length;out.spent=spentTokens
  return out
}

const families={wood:'wood-bench',metal:'metal-bench',digital:'laser-cutter',printing:'3d-printer',electronics:'electronics-bench',textiles:'sewing-table',cooking:'kitchen'}
// Two homes and two workshops, none of them loaded, with a separate slot for each discipline.
export function cities(){
  const w=world(),{service}=w,out={visits:[],refused:{}}
  const places=[['W-home','waterloo'],['W-shop','waterloo'],['K-home','kitchener'],['K-shop','kitchener']]
  const rooms=new Map(places.map(([id,city])=>[id,{anchor:id,city,room:id,level:2}]))
  const first=new Map(disciplines.map(d=>{
    for(const p of [...products].sort(byId))for(const r of [...p.routes].sort(byId))if(r.discipline===d&&r.families.includes(families[d]))return [d,{p,r}]
  }))
  const samples=new Map(),rows=id=>disciplines.map(d=>{
    const name=id+'/'+d,sample={open:true,power:true,permitted:true};samples.set(name,sample)
    return w.bench(name,families[d],gear(first.get(d).r),{place:rooms.get(id),equipment:'equipment/'+name,sample:()=>sample})
  })
  const all=new Map(places.map(([id])=>[id,rows(id)]))
  for(const [id] of places)service.registerStations(id,1,all.get(id))
  for(const [id] of [...places].reverse())service.registerStations(id,1,[...all.get(id)].reverse())
  // The room owner describing the same machines again adds nothing either.
  service.registerStations('second-owner',1,all.get('W-shop').map(s=>({...s,id:'copy/'+s.id})))
  const ids=service.stations()
  out.slots=ids.length;out.expected=same(ids,[...samples.keys()].sort())
  out.perPlace=places.map(([id])=>service.stations(id,2).length);out.perCity=['waterloo','kitchener'].map(c=>service.stations(c).length)
  out.library=[service.stations('LIB').length,service.near({x:-22.71,y:6.788,z:39.35}).length]
  w.runtime.test.force(99)
  for(const [id] of places)for(const d of disciplines){
    const name=id+'/'+d,{p,r}=first.get(d),route=key(p.id,r.id)
    w.visit(rooms.get(id));w.fill(name,r)
    const go=w.go(name,route)
    if(go.status!=='started'){out.visits.push([name,route,go.reason]);continue}
    if(id==='K-shop'&&d==='printing'){
      w.run(5)
      const before=service.machines(name)[0].elapsed
      service.registerStations(id,2,[]);w.run(30)
      out.unplugged=[service.machines()[0].status,service.machines()[0].elapsed===before]
      service.registerStations(id,3,all.get(id));w.visit(rooms.get('W-home'));w.run(length(r)-5+.5)
      out.resumed=service.machines().length
    }else w.run(length(r)+.1)
    const made=w.inventory.contents(w.stores(name).output)
    out.visits.push([name,route,made.length===1&&made[0].def.kind===p.id?'made':'missing '+made.length])
  }
  out.results=w.events.filter(e=>e.type==='result').length
  // What stops a new start while the finished piece may still be collected.
  const name='W-shop/wood',{p,r}=first.get('wood'),sample=samples.get(name);w.visit(rooms.get('W-shop'));w.fill(name,r)
  for(const [why,change] of [['credential',{permitted:false}],['closing',{open:false}],['pickup',{open:false,permitted:false,collect:true}]]){
    Object.assign(sample,{open:true,permitted:true,collect:undefined},change)
    const go=w.go(name,key(p.id,r.id)),now=service.availability('player',name)
    out.refused[why]=[go.status,go.reason,now.open,now.permitted,now.collect,!!service.waiting('player',name)]
  }
  Object.assign(sample,{open:true,permitted:true,collect:undefined})
  out.jobs=w.runtime.test.audit().jobs
  return out
}

// One call for every consumer, using only what the service offers that owner.
export function contracts(){
  const w=world(),{service}=w,out={},room={anchor:'bench',city:'waterloo',room:'LIB',level:2}
  const spoon=key('wooden-spoon','blank'),[blank]=products.find(p=>p.id==='wooden-spoon').routes
  const run=(id,go)=>{try{out[id]=go()}catch(error){out[id]=error.message}}
  const station=(id,family,tools=[],extra={})=>w.bench(id,family,tools,{place:room,...extra})
  run('crafting-materials',()=>{
    const remove=service.registerMaterials('crafting-materials',1,[{id:'test-ash',name:'test ash',rarity:'common',sources:['lumber retailer'],def:{kind:'test-ash',mass:300,size:[400,60,25]},
      properties:{material:'hardwood',form:'blank',foodSafe:true,sound:true}}])
    const unit=w.service.supply('player','ash','test-ash','player',{anchor:'away',offsite:true},'fixture supplier').id
    const ok=service.matches(blank.slots[0],unit)&&service.uses('test-ash').includes(spoon)&&service.uses('walnut-board').length>5&&service.uses('nothing').length===0
    remove()
    return ok&&!service.matches(blank.slots[0],unit)
  })
  run('crafting-interface',()=>{
    service.registerStation(station('bench','wood-bench',gear(blank)));w.fill('bench',blank)
    const list=service.list('player','bench'),p=service.preview('player','bench',spoon)
    service.select('player','bench',spoon)
    const heard=[],stop=service.subscribe({actor:'player'},e=>heard.push(e.type)),{job}=service.start(p.plan,1)
    const seen=service.job(job.id).status==='working'&&service.cancel(job.id).status==='cancelled';stop()
    return seen&&list.length>50&&heard.includes('cancel')&&service.practice('player','wood').points===0&&!JSON.stringify(list).includes('"draw"')
  })
  run('recipe-discovery',()=>{
    const learned=[],stop=service.observe(e=>learned.push(e.product))
    w.runtime.test.force(99);w.go('bench',spoon);w.run(2.4);stop()
    const found=service.candidates({form:'blank',material:'hardwood',foodSafe:true,sound:true,mass_g:200,length_mm:310,width_mm:50,thickness_mm:20})
    const remove=service.registerKnowledge({read:()=>'hidden'}),none=service.list('player','bench').length;remove()
    return same(learned,['wooden-spoon'])&&found.includes(spoon)&&none===0
  })
  for(const [id,d] of [['woodworking-station','wood'],['metalworking-station','metal'],['laser-cutting-and-cnc','digital'],['3d-printing','printing'],
    ['electronics-bench','electronics'],['sewing-and-textiles','textiles'],['cooking-in-kitchens','cooking']])run(id,()=>{
    const p=products.find(p=>p.routes.some(r=>r.discipline===d&&r.families.includes(families[d]))),r=p.routes.find(r=>r.discipline===d&&r.families.includes(families[d])),name='station/'+d
    const remove=service.registerStation(station(name,families[d],[]))
    w.fill(name,r)
    const before=service.preview('player',name,key(p.id,r.id)).reason
    service.updateStation(name,{tools:gear(r),slots:2})
    const after=service.preview('player',name,key(p.id,r.id)),free=service.availability('player',name).free
    service.registerStation({...service.station(name)})
    remove();remove()
    return before==='tools'&&after.status==='ready'&&free===2&&!service.station(name)
  })
  run('home-workshops',()=>{
    const s=station('home/bench','wood-bench',[],{place:{...room,room:'home'},equipment:'real-bench'})
    service.registerStations('home-workshops',1,[s]);service.registerStations('another',1,[{...s,id:'other-name'}])
    return same(service.stations('home',2),['home/bench'])&&service.stations('home',3).length===0&&service.availability('player','home/bench').open
  })
  run('campus-maker-spaces',()=>{
    service.registerStations('campus-maker-spaces',1,[station('campus/printer','3d-printer',[{id:'p',capability:'printing',level:3}],{place:{...room,room:'maker'},rental:{owner:'campus',cents:500},sample:()=>({open:false,power:true,permitted:false,collect:true})})])
    const a=service.availability('player','campus/printer')
    return a.deposit===500&&!a.open&&a.collect&&a.tools[0].level===0&&service.availability('player','nowhere')===undefined
  })
  for(const [id,p] of [['crafted-toys','ball-and-cup'],['prototype-gadgets','finger-torch'],['crafted-furniture-and-decor','bench-hook'],['vehicle-builds-and-mods','axle-spacer'],['crafted-melee-weapons-and-gear','foam-bat']])run(id,()=>{
    const v=world(),product=products.find(x=>x.id===p),[r]=product.routes,did=[]
    v.service.registerStations('fixture',1,[v.bench('bench',r.families[0],gear(r))]);v.fill('bench',r);v.runtime.test.force(99)
    v.service.registerResults(id,1,[{id:p,refuse:()=>did.length?'spent':undefined,act:e=>did.push(e)}])
    v.go('bench',key(p,r.id));v.run(length(r))
    const [made]=v.inventory.contents(v.stores('bench').output);v.service.collect('player','bench',made.id)
    const q=v.service.product(made.id),used=v.service.use('player',made.id),after=v.service.use('player',made.id)
    return v.service.result(p).id===p&&q.history.product===p&&used.uses===q.uses-1&&did[0].quality===q.quality&&after.reason==='spent'
  })
  return out
}
// A second bench cannot borrow a tool that is already in use on the first.
export function sharedTool(){
  const w=world(),p=products.find(p=>p.id==='wooden-spoon'),[r]=p.routes,tools=gear(r).map(t=>({...t,exclusive:true}))
  w.service.registerStations('fixture',1,['one','two'].map(n=>w.bench(n,'wood-bench',tools)))
  w.service.registerActor('p0001',{read:()=>({feet,city:'waterloo',room:'LIB',level:2,ready:true})})
  w.fill('one',r);w.fill('two',r);w.go('one',key(p.id,r.id))
  const during=w.service.preview('p0001','two',key(p.id,r.id)).reason
  w.run(2.4)
  return [during,w.service.preview('player','two',key(p.id,r.id)).status]
}
