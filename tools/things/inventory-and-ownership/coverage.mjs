import {createInventory,walletId,profiles,itemId,key,check,bin} from '../../../src/things/inventory-and-ownership/index.ts'
import {adapters,off,provider} from '../../../src/things/inventory-and-ownership/providers.ts'
import {clearReach,satchels} from '../../../src/things/inventory-and-ownership/live.ts'
import {bindCity} from '../../../src/things/inventory-and-ownership/city.ts'
import {Encounters,carries} from '../../../src/encounters.ts'
import {Satchels} from '../../../src/satchels.ts'
import {exchangeContact} from '../../../src/city-state.ts'
import {CityState,prices} from '../../../src/city-state.ts'
import {Response} from '../../../src/response.ts'
import {start,action,liftReady} from '../../../src/household.ts'
import {start as day,act,signOn} from '../../../src/duty.ts'
import {initial,settle,actions} from '../../../src/fleet.ts'
import {enrol,advance} from '../../../src/learning.ts'
import {household,command} from '../../../src/care.ts'
import {reserve} from '../../../src/picnic.ts'
import {Exchange} from '../../../src/renison-exchange.ts'
import {arrange,settle as purchase} from '../../../src/device-market.ts'
import {benchmark} from '../resident-model/scale.mjs'
const minute=()=>29961660,A='p0001',B='p0002',player='player'
export function contacts(){
  const p={x:-22.71,y:6.788,z:39.35,elapsed:0,heading:0}
  let n=1
  while(!carries({id:n,action:'walk'}))n++
  for(const test of ['drop','blocked','movement','strike','miss','equal','weight','wall','glass','door','floor','open','return','second']){
    const e=new Encounters(),s=createInventory(),a=Object.create(Satchels.prototype)
    const phys={plan:{floor:()=>p.y},height:()=>p.y,wet:()=>false,blocked:()=>false}
    let owner=A,tries=0
    p.elapsed=0
    const api=satchels(s,e,minute,()=>owner,()=>({city:'Waterloo',room:'LIB',level:2}),b=>clearReach(p,b,phys))
    api.issue(n)
    const b={x:p.x+.8,y:p.y,z:p.z,id:n,angle:0}
    check(e.property('drop',b),'initial drop')
    e.bags.set(n,b)
    const before=s.audit().sequence
    a.begin(p,n,false)
    p.elapsed=.05;a.begin(p,n,false)
    p.elapsed=.10
    check(a.move.start===0,'repeat')
    p.elapsed=.20
    if(test==='movement')a.movement(p,{forward:.076,right:0})
    if(test==='strike'){a.buffer(.20,0);a.buffer(.20,1)}
    if(['movement','strike'].includes(test)){
      check(Math.abs(a.age(.41)+.01)<1e-9&&!a.contact(1,.054,()=>e.pickup(p,b))&&s.audit().sequence===before,'reverse')
      if(test==='strike'){
        const move=a.move
        a.move=undefined
        check(!a.buffered(move,.39)&&a.buffered(move,.41)?.yaw===0&&!a.buffered(move,.42),'buffer')
      }
      continue
    }
    if(['wall','glass','door'].includes(test))phys.blocked=x=>x>=p.x+.38&&x<=p.x+.44
    if(test==='floor')b.y+=3
    p.elapsed=.58
    const accepted=a.contact(test==='weight'?.99:1,test==='equal'?.055:test==='miss'?.12:.054,()=>e.pickup(p,b))
    if(['wall','glass','door','floor','miss','equal','weight'].includes(test)){
      check(!accepted&&s.audit().sequence===before,test)
      continue
    }
    check(accepted&&e.carrying===n&&!e.bags.size&&s.audit().sequence===before+1&&!a.contact(1,0,()=>true),'contact')
    check(a.age(1.13)>1.12,'finish');a.move=undefined
    p.elapsed=1.14
    if(test==='return'||test==='second'){
      a.begin(p,n,true)
      const error=test==='second'?.055:.054
      const ok=a.contact(1,.054,()=>error<.055&&e.property('return',b))
      check(ok===(test==='return')&&s.byProvider('satchels')[0].holder===(ok?A:player),'return')
    }else{
      phys.blocked=()=>{tries++;return test==='blocked'}
      const ok=e.drop(n,p,0,phys)
      if(ok)e.carrying=undefined
      p.elapsed=1.15
      check(tries===(ok?1:4)&&!!ok===(test!=='blocked')&&s.audit().sequence===before+(ok?2:1),'support')
    }
    owner=B
    check(createInventory(s.save()).byProvider('satchels')[0].owner===A,'rebind')
    api.stop()
  }
}
export function owners(){
  const s=createInventory(),api=adapters(s,minute),storage=new Map()
  const store={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)}
  const city=new CityState(store),d=city.data
  bindCity(city,s,minute,n=>key('city',n))
  city.outcome=()=>api.city(d)
  check(api.city(d)&&city.purchase('coffee')&&!city.purchase('tea'),'purchase')
  const item=d.item,food=d.property.food
  for(const t of [1.54,1.55]){
    const ok=exchangeContact(t,.054)&&city.share(8,item)
    check(ok===(t===1.55)&&s.get(food).holder===(ok?key('city',8):player),'handoff')
  }
  check(!city.share(8,item)&&!exchangeContact(1.55,.055),'stale')
  const h=start({year:2026,month:12,day:19,dayOfWeek:6,minute:720})
  h.phase='agreed'
  check(api.books(h),'stack')
  for(const t of [1.71,1.72]){
    const ok=liftReady(t)&&action(h,'pickup',0)&&api.books(h)
    check(ok===(t===1.72)&&s.byProvider('lester')[0].holder===(ok?player:'p0003'),'lift')
  }
  h.next=7
  check(action(h,'drop',1)&&api.books(h)&&!action(h,'drop',1)&&s.byProvider('lester')[0].owner==='h0001','porch')
  city.custody.start({index:10,pose:{x:0,z:0},officer:{x:1,z:0},trail:[],bag:true})
  const station=new Response({},undefined,city)
  station.property=api.response
  for(const c of station.cases)check(api.response(c),'case')
  station.restore()
  const [a,b]=station.cases
  check(a.holder===station.officer&&b.holder===b.owner&&s.byProvider('response').filter(v=>v.sealedBy).length===1,'seizure')
  station.transfer(a,a.owner)
  check(s.byProvider('response').every(v=>v.holder===v.owner&&!v.sealedBy)&&a.owner.inventory.has(a.bag)&&b.owner.inventory.has(b.bag),'return')
  delete d.custody;city.save()
  const run=day()
  signOn(run,d.keys);signOn(run,d.keys)
  check(city.save()&&s.keysFor('394482').filter(v=>v.holder===player).length===1,'sign on')
  run.stop=7;act(run,'g')
  check(city.save()&&!s.keysFor('394482').some(v=>v.holder===player),'relief')
  d.transitPass={owner:'rider',valid:true}
  for(const valid of [true,false]){
    d.transitPass.valid=valid
    check(city.save()&&s.access('rider',s.keysFor('ion')[0].id,'ion','ride',{minute:minute()}).physical===valid,'pass')
  }
  d.learning=enrol(0);advance(d.learning,720)
  check(city.save()&&s.held('p0269').some(v=>v.owner==='library'),'loan')
  const care=household()
  check(api.care(care)&&s.at('oak/bags').length===2&&!command(care,'bag',0),'care')
  care.bag=true
  check(command(care,'bag',0)&&api.care(care)&&s.at('oak/bags').length===1&&s.at('oak/waste').length===1,'waste')
  const picnic=reserve(1);picnic.loose=3
  check(api.picnic(picnic)&&s.at('picnic/loose').length===3,'scraps')
  picnic.loose--;picnic.bag++
  check(api.picnic(picnic)&&s.at('picnic/bag').length===1&&s.byProvider('picnic').length===3,'collection')
  const seller={id:11,x:0,z:0,place:'P'}
  check(arrange(city,'basic',seller)&&purchase(city,'basic',d.devices.offers.basic.version,11,player)&&!purchase(city,'basic',1,11,player),'phone')
  check(s.get(d.property.phone).holder===player&&s.get(itemId('city-property','original')).path.length===1,'replacement')
  const bag={dirty:0,item:'renison-empty',changed:()=>check(api.meal(bag),'meal change')}
  check(api.meal(bag),'meal')
  const exchange=Object.assign(Object.create(Exchange.prototype),{bag,props:{},t:0,reset(){this.t=-1}})
  exchange.tick(4);exchange.tick(4)
  check(bag.dirty===1&&s.at('dish-return').length===1,'return vessel')
  d.cycles={inventory:{helmet:true,spare:true,bagKg:3}}
  check(city.save()&&!s.keysFor('plaza-motorcycle').length,'unsold')
  d.cash=6000
  const buy=()=>api.motorcycle(city.property.settle,()=>{d.cash-=5500;d.keys.push('plaza-motorcycle');city.save();return true})
  check(buy()&&!buy()&&d.cash===500,'cycle payment')
  check(city.save()&&s.keysFor('plaza-motorcycle')[0].holder===player,'motorcycle')
  let f=initial(),last
  function next(action){
    last={action,id:'cmd'+f.revision,revision:f.revision,minute:740+f.revision,epoch:f.epoch}
    f=settle(f,last)
    check(api.fleet(f,city.property.settle,()=>{d.fleet=f;return city.save()}),'fleet '+action)
  }
  next('talk');next('offer')
  while(f.stage<6)next(actions[f.stage])
  check(f.epoch===2,'purchase')
  for(const action of ['leaveKey','loss','report','recover'])next(action)
  const valid=s.keysFor(f.vin).filter(v=>s.access(player,v.id,f.vin,'ignition',{minute:minute()}).physical)
  check(f.epoch===3&&valid.length===2&&valid.every(v=>v.def.credentials[0].version===3),'rekey')
  const seq=s.audit().sequence,cash=f.cash.resident
  check(d.property.receipts.filter(q=>q.producer==='fleet'&&q.sale?.cents===1800000).length===1,'receipt')
  check(city.access('driver/14',false,[])&&!new CityState(store).data.taken.includes('driver/14')&&!s.keysFor('driver/14').length,'reused driver')
  check(settle(f,last)===f&&city.save()&&city.save()&&cash===f.cash.resident&&seq===s.audit().sequence,'replay')
  check(createInventory(s.save()).audit().sequence===seq,'reload')
  return seq
}

export function audit(town,s,consumers){
  const people=town.people.map(p=>p.id),fleet=town.fleet
  const ids=people.map(walletId),cars=fleet.map(v=>s.get(itemId('resident-model',v.id)))
  check(people.length===2493&&cars.length===1595&&ids.every(k=>s.get(k)?.def.kind==='wallet')&&cars.every(v=>v?.def.kind==='car'),'town')
  check(new Set([...ids,...cars.map(v=>v.id)]).size===4088&&cars.reduce((n,v)=>n+v.permitted.length,0)===2865&&cars.filter(v=>v.place.anchor==='yard').length===1,'fleet')
  check(!s.adopt({people:[...people].reverse(),fleet:[...fleet].reverse(),items:[],marks:[]})&&Object.keys(prices).length===12,'sources')
  check(s.byProvider('response').length===2&&s.byProvider('lester').length===1,'bags')
  const test=createInventory(),batch={units:[{key:'a',def:profiles.card,owner:A,place:off('locker')}]}
  test.register('test',1,batch)
  test.register('test',2,{units:[],remove:['a']})
  check(!test.get(itemId('test','a')),'absent')
  test.register('test',3,batch)
  check(test.at('locker').length===1,'restored')
  const seen=new Set()
  for(const name of consumers){
    const id=itemId(name,'a'),bag={...profiles.card,credentials:[{lock:name,version:1,uses:['open']}]}
    const inv=createInventory()
    inv.register(name,1,{units:[{...batch.units[0],def:bag}]})
    const off=inv.subscribe({object:id},e=>{if(e.producer===name&&e.ids.includes(id))seen.add(name)})
    const sale=/shop-purchase|classifieds|marketplace|online-shopping|pawn-interiors|economy/.test(name)
    const place={actor:B,slot:'right'},q={actor:A,producer:name,serial:1,minute:minute(),changes:[{kind:sale?'sell':'move',id,place}],expected:{}}
    if(sale)q.sale={buyer:B,seller:A,cents:100,currency:'CAD'}
    q.expected=inv.preview(q).expected
    const result=sale?inv.settleSale(q,{source:name,confirm:()=>'durable'}):inv.commit(q)
    check(result.status==='committed'&&inv.get(id).holder===B&&inv.held(B).length===1&&inv.view(B,id)&&inv.history(id).length===1&&inv.access(B,id,name,'open',{minute:minute()}).physical,name)
    off()
  }
  check(seen.size===consumers.length&&seen.size>=84,'consumers')
  return {town:ids.length+cars.length,consumers:seen.size}
}

export function scale(measure=false){
  const people=[]
  for(const [city,n] of [['Waterloo',121436],['Kitchener',256885],['term',62179]])
    for(let i=0;i<n;i++)people.push(key(city,i))
  const s=createInventory(),batch={people,items:[],marks:[]}
  check(s.adopt(batch)&&!s.adopt(batch)&&s.audit().count===440500,'cohorts')
  if(measure)return benchmark(s,people.map(walletId))
  const a='Waterloo/0',b='Kitchener/256884',id=k=>itemId('store',k)
  const def={kind:'store',fixed:true,size:[500,500,500],mass:30000,bins:{main:bin([400,400,400],20000,1)}}
  s.register('store',1,{units:[...[a,b].map(k=>({key:k,def,place:off(k),owner:k})),
    {key:'bag',def:profiles.satchel,place:{parent:id(a),slot:'main'},owner:A},
    {key:'inside',def:profiles.key,place:{parent:id('bag'),slot:'main'},owner:B}]})
  check(provider(s,'store',minute).commit([{id:id('bag'),kind:'move',place:{parent:id(b),slot:'main'}}]),'move')
  function load(inv,k){
    const units=inv.contents(id(k))
    check(k===a?!units.length:units.length===1&&units[0].gross===420&&inv.get(id('inside')).root.anchor===b,'cross city')
  }
  load(s,b);load(s,a)
  const replay=createInventory(s.save())
  load(replay,a);load(replay,b)
  return replay.audit().count
}

export async function run(n,consumers){
  const w=walk,qa=w.inventoryQA,s=qa.service
  if(n===7){contacts();return 'contacts'}
  if(n===8){const result=owners();w.things.flush();w.things.flush();return result}
  await w.streaming.auditTown()
  if(n===9)return [audit(w.homes.town,s,consumers),scale()]
  const people=w.homes.town.people.map(p=>p.id),map=new Map(people.map(id=>[id,{id}]))
  qa.observe(false)
  const times=[benchmark(map,people),benchmark(s,people.map(walletId)),scale(true)]
  const get=s.get
  let visits=0;const calls=[]
  s.get=(...args)=>{visits++;calls.push([args[0],new Error().stack.slice(0,280)]);return get(...args)}
  try{w.update(0,false)}finally{s.get=get}
  check(visits===0,'idle visits '+JSON.stringify(calls))
  qa.observe(true)
  const gl=w.renderer.getContext(),metrics=[]
  for(const wide of [false,true]){
    function frame(){
      qa.renderPair(wide)
      const {calls,triangles,textures}=w.info(),pixels=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return {calls,triangles,textures,pixels}
    }
    frame()
    const a=frame()
    qa.observe(false)
    const b=frame()
    qa.observe(true)
    let max=0
    for(let i=0;i<a.pixels.length;i++)if(i%4!==3)max=Math.max(max,Math.abs(a.pixels[i]-b.pixels[i]))
    check(max<=1&&a.calls===b.calls&&a.triangles===b.triangles&&a.textures===b.textures&&a.calls&&a.pixels.some(x=>x),'render '+max)
    metrics.push([a.calls,a.triangles,a.textures,max])
  }
  return {times,metrics,visits}
}

// Keep the production model, room, camera and player skeleton. Only the contact
// provider, grip sample and actor clock are detached from the live encounter.
export function pose(){
  const w=walk,e=new Encounters(),s=createInventory(),p=w.p,a=w.city.satchels
  let n=1
  while(!carries({id:n,action:'walk'}))n++
  const api=satchels(s,e,minute,()=>A,()=>({city:'Waterloo',room:'LIB',level:2}),()=>true)
  api.issue(n)
  const b={x:p.x+.8,y:p.y,z:p.z,id:n,angle:0}
  check(e.property('drop',b),'pose')
  e.bags.set(n,b)
  const crowd={encounters:e,selected:[],dogs:{visible:new Set()}}
  function draw(){
    a.draw(p,w.avatar,crowd,w.scene,false,false,()=>true)
    check(a.count===1,'model count')
    w.render()
  }
  draw()
  return ()=>{
    const move=Object.create(Satchels.prototype)
    move.begin({...p,elapsed:0},n,false)
    check(move.contact(1,.054,()=>e.pickup(p,b))&&s.held(player).length===1,'grasp')
    draw()
  }
}
