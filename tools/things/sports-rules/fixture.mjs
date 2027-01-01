// Test page only: opens matches on the park court and feeds them events. The shipped catalogue never loads this file.
import {CylinderGeometry,Group,Mesh,MeshStandardMaterial,SphereGeometry} from 'three'
import {basketball,soccer} from '../../../src/park-plan.ts'
import {chance} from '../../../src/things/sports-rules/skills.ts'
import {createCourt,numberOf,regulars,roster} from '../../../src/things/sports-rules/court.ts'
import {judge} from '../../../src/things/sports-rules/officials.ts'
import {random} from '../../../src/geo.ts'
import {leagueGame} from '../../../src/things/sports-rules/game.ts'
import {parks,watches} from '../../../src/things/sports-rules/thing.ts'
import {modelled} from '../../../src/things/sports-rules/model.ts'
import {rulesets} from '../../../src/things/sports-rules/rulesets.ts'
import {varsity} from '../../../src/things/events-calendar/varsity.ts'
import {auditSurfaces,convert,surfaces} from '../../../src/things/sports-rules/fixtures.ts'
import {placeFor} from '../../../src/things/sports-rules/surfaces.ts'

const five=k=>Array.from({length:7},(_,i)=>k+(i+1))
let instance,service,local,hud,text,ground,match,serial=0,game,residents,court,park,air,people,many,league,clock,watch,moods,sight,news,traits
let resolver
const statuses=[],waits=new Set(),seen=[],said=[]
const place=()=>({world:'waterloo',x:basketball.x,y:ground.at(basketball.x,basketball.z),z:basketball.z,yaw:basketball.yaw,
  length:basketball.length,width:basketball.width})
const now=()=>match.snapshot().instant
function feed(events){
  return events.map(({kind,actor,data,target,instant=now(),serial:n=serial+1})=>{
    const status=match.event({source:'page',serial:n,instant,kind,actor,...(target?{target}:{}),...(data?{data}:{})})
    if(['committed','late','invalid'].includes(status))serial=n
    statuses.push([kind,status])
    return status
  })
}
function must(...events){
  const answers=feed(events)
  if(answers.some(a=>a!=='committed'))throw Error(JSON.stringify([events,answers,match.snapshot()]))
}
const noon={minute:720}
/** The middle of the varsity court in the PAC, as its room has it, and the way its lines run. */
function gym(){
  const r=window.walk.rooms.active,[x,z]=r.world(-17.663,-5.132)
  return {world:'waterloo',x,y:r.y,z,yaw:r.yaw,length:28.108,width:15.075}
}
/** Game time without frames: the module's own update, so every clock rule runs. */
function pass(seconds){for(let left=seconds;left>1e-9;left-=.1){const dt=Math.min(.1,left);instance.update({dt,elapsed:0,local:noon,tick:0});move(dt)}}
/** A league game is drawn again after a skip, so its court is read back every time. */
/** Residents who stand beside the game that is drawn, by body number, and turn to its ball. */
const onlookers=new Map()
/** Markers in place of bodies that no sport draws yet: gold for the first side, red for the other, white for a ball or a line. */
const pins=new Map(),paint={a:0xf2c230,b:0xb3202c,o:0xffffff}
let board,umpire
function pin(id,x,y,z,kind=id[0]){
  let m=pins.get(id)
  if(!m){
    if(!board)game.scene.add(board=new Group())
    const mat=new MeshStandardMaterial({color:paint[kind]??0xffffff})
    m=new Group()
    if(kind==='o'){const s=new Mesh(new SphereGeometry(.2,16,12),mat);s.position.y=.2;m.add(s)}
    else{
      const b=new Mesh(new CylinderGeometry(.16,.28,1.4,14),mat),h=new Mesh(new SphereGeometry(.16,14,10),mat);b.position.y=.7;h.position.y=1.58;m.add(b,h)
    }
    m.traverse(o=>{o.castShadow=true});board.add(m);pins.set(id,m)
  }
  m.position.set(x,y,z);m.updateMatrixWorld(true)
}
function unpin(){for(const m of pins.values()){board.remove(m);m.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}pins.clear()}
const pitch=()=>{const p=match.snapshot().place,c=Math.cos(p.yaw),s=Math.sin(p.yaw);return {
  out:(u,v)=>[p.x+c*u+s*v,p.z-s*u+c*v],into:(x,z)=>[(x-p.x)*c-(z-p.z)*s,(x-p.x)*s+(z-p.z)*c]}}
/** Everything that sports-rules has registered with other features and not yet let go. */
const held=new Set()
function counted(name,service){
  const out={},keys=new Set()
  for(let o=service;o&&o!==Object.prototype;o=Object.getPrototypeOf(o))for(const k of Object.getOwnPropertyNames(o))if(k!=='constructor')keys.add(k)
  for(const k of keys)Object.defineProperty(out,k,{enumerable:true,get(){
    const v=service[k]
    return typeof v!=='function'?v:(...a)=>{
      const r=v.apply(service,a)
      if(typeof r!=='function')return r
      const token={name,k};held.add(token)
      return (...b)=>{held.delete(token);return r(...b)}
    }
  }})
  return out
}
/** The shipped module, which a trial can take down and start again while everything else goes on. */
let module
/** Milliseconds that keeping its save has taken, which is the work of save-state. */
let saving=0
async function begin(saved){
  const m=module,ctrl=new AbortController(),cleanup=[]
  m.stop=()=>{ctrl.abort();m.live?.teardown();m.live=undefined;while(cleanup.length)cleanup.pop()()}
  m.live=await m.item.setup({...m.ctx,saved,signal:ctrl.signal,onCleanup:fn=>cleanup.push(fn),checkpoint(){const t=performance.now();m.ctx.checkpoint();saving+=performance.now()-t},get:k=>counted(k,m.ctx.get(k))})
  return m.live
}
const told=[]
/** A sport's driver made of markers. It writes down what it hears. */
const pinned={
  start(stage){const s=stage.match.snapshot();told.push(['start',s.id,s.phase,stage.next(0)?.event?.kind??null])},
  restart(m){told.push(['restart',m.snapshot().id])},
  perform({person,side,act,x,y,z}){told.push(['perform',person,act]);pin(side+'/'+person,x,y,z,side)},
  stop(id){told.push(['stop',id]);unpin()},clear(){told.push(['clear']);unpin()}
}
const drawnCourt=()=>park.court??[...watch.games.values()][0]?.court
function turn(){
  const c=drawnCourt()
  for(const g of onlookers.values())if(c)g.a=Math.atan2(g.x-c.ball.position.x,g.z-c.ball.position.z)
}
function move(dt){turn();if(league){league.update(dt);court=league.court}else court?.update(dt)}
function clear(){if(league){league.stop();league=undefined}else court?.stop();court=undefined;park.visit(undefined)}
const restart=side=>({kind:'restart',actor:(match.snapshot().ball??side)+'1'})
const basket=(side,points)=>({kind:'score',actor:side+'1',data:{points}})
function play(rows){for(const [side,points] of rows){must(restart(side));pass(1);must(basket(side,points));pass(2)}}
function open(rules,id,extra={}){
  serial=0
  const n=rules==='basketball-pickup'?3:7
  const {status}=service.open('page',{id,rules,start:Date.parse('2026-06-16T12:00:00-04:00'),place:place(),
    sides:{a:{name:'Warriors',players:five('a').slice(0,n)},b:{name:'Visitors',players:five('b').slice(0,n)}},...extra})
  if(status!=='committed')throw Error('open '+status)
  match=service.match(id)
}
/** A league game live in its second half, after `a` and `b` baskets of two and any other rows. */
function feedLeague(id,a,b,clock,rows=[]){
  open('basketball-league',id)
  for(let i=0;i<Math.max(a,b);i++){if(i<a)rows.push(['a',2]);if(i<b)rows.push(['b',2])}
  play(rows)
  must(restart('a'))
  pass(match.snapshot().clock/1000+.1)
  while(match.snapshot().phase==='break')pass(1)
  must(restart('a'))
  pass((match.snapshot().clock-clock)/1000)
}
/** Six residents, or some of them, on the court with a match of their own. */
function bodies(id,seed,count=6){
  const six=regulars(people,residents,seed,720,()=>false)
  const players=count===6?six:[{...six[0],side:'a'},{...six.at(-1),side:'b'}]
  const team=k=>({name:k==='a'?'Home':'Away',players:players.filter(p=>p.side===k).map(p=>p.id)})
  open('basketball-pickup',id,{sides:{a:team('a'),b:team('b')}})
  court=createCourt(game,residents,match,players,seed)
}
/** Five against five on the park court with two officials. The player can be the captain of the first side. */
function drawnLeague(id,seed,captain,skill=50,each=5,extra={}){
  // A captain on a side with a bench plays for the visitors, whose bench is at (6,8.5).
  const list=many.slice(0,each*2-(captain?1:0)).map(w=>w.id),rest=many.slice(14,16)
  if(captain)list.splice(each>5?each:0,0,'player')
  const team=k=>({name:k==='a'?'Warriors':'Visitors',players:k==='a'?list.slice(0,each):list.slice(each)})
  open('basketball-league',id,{sides:{a:team('a'),b:team('b')},...extra})
  league=leagueGame(game,park.engine,residents,match,{judges:rest.map(w=>({id:w.id,name:w.name,skill})),now:()=>clock.now().instant,say:park.say,
    storm:()=>stormy})
  court=league.court;park.visit(league.visit)
}
let stormy=false,refusals=0
const scenes={
  'league-play'(id,seed){drawnLeague(id,seed,false)},
  'league-captain'(id,seed){drawnLeague(id,seed,true,100)},
  /** Seven a side, and the player is the captain of the visitors. */
  'league-bench'(id,seed){drawnLeague(id,seed,true,50,7)},
  /** The same people without the player. */
  'league-full'(id,seed){drawnLeague(id,seed,false,50,7)},
  /** One resident stands on the middle of the court with the player ten metres off, on the other side. */
  bump(id,seed){
    const six=regulars(people,residents,seed,720,()=>false),players=[{id:'player',side:'a'},...six.slice(0,5).map((p,i)=>({...p,side:i<2?'a':'b'}))]
    const team=k=>({name:k==='a'?'Home':'Away',players:players.filter(p=>p.side===k).map(p=>p.id)})
    open('basketball-pickup',id,{sides:{a:team('a'),b:team('b')}})
    court=createCourt(game,residents,match,players,seed,undefined,park.engine)
    must({kind:'restart',actor:players[1].id})
    court.field.drop(0,-6.8)
    for(const [i,p] of players.slice(1).entries()){
      const [u,v]=i===4?[0,0]:[-9+6*i,-6];court.field.place(p.id,u,v,Math.PI/2);court.field.order(p.id,{u,v,face:{u,v:20}})
    }
  },
  'six-play'(id,seed){bodies(id,seed)},
  /** Two residents side by side at one end, with the ball out of the way. */
  race(id,seed){
    bodies(id,seed,2)
    const [a,b]=court.field.bodies
    court.field.drop(0,6.5)
    for(const [i,p] of [a,b].entries()){court.field.place(p.id,-10,i,0);court.field.order(p.id,{u:-10,v:i,face:{u:20,v:i}})}
  },
  'feed-pickup'(id){open('basketball-pickup',id)},
  'feed-league'(id){
    // 22-16, then a three and a two, the second of them at 3:41.
    feedLeague(id,11,8,231000)
    must(basket('b',3));pass(2);must(restart('a'))
    pass((match.snapshot().clock-221000)/1000);must(basket('a',2))
  },
  /** Two minutes left with a chosen lead, live. */
  'last-ten'(id){feedLeague(id,20,15,120000)},
  'last-eleven'(id){feedLeague(id,9,5,120000,[['a',3]])}
}
const api={
  /** Drive a sport with markers. Without one, hear what the driver was told. */
  driver(sport){if(sport){told.length=0;const off=service.drive('page',sport,pinned);game.onCleanup(off);api.undrive=off}return structuredClone(told)},
  undriven(){api.undrive?.();api.undrive=undefined},
  /** What the module has put into the world. */
  leftovers:()=>({held:[...held].map(t=>t.name+'.'+t.k).sort(),bodies:[...game.people.guidance.keys()].filter(n=>n>=9.2e9).length,guided:game.people.guidance.size,scene:game.scene.children.length,pins:pins.size,
    rows:document.querySelectorAll('.readout-extra').length,review:hud.review().filter(r=>/–/.test(r)).length,prompt:resolver.current().interact?.label??null,games:!!game.city.games}),
  /** Save, take the module down, look at what is left, and start it again from the save. `between` reads the page while it is gone. */
  async restart(){
    const id=match.snapshot().id,old=match,oldService=service,saved=structuredClone(module.live.save()),was=match.snapshot(),heard=seen.length
    module.stop();window.walk.step(.05);await new Promise(r=>setTimeout(r,120));const gone=api.leftovers()
    const dead=[old.event({source:'page',serial:99999,instant:was.instant,kind:'touch',actor:'nobody'}),oldService.open('page',{}).status,oldService.surfaces().length>0]
    instance=await begin(saved);service=instance.service;park=parks.get(service);park.hold(true);watch=watches.get(service);service.subscribe('sports-page',e=>seen.push(e))
    match=service.match(id);window.walk.step(.05)
    return {gone,dead,heard:seen.length-heard,was:{score:was.score,instant:was.instant,phase:was.phase},is:(({score,instant,phase})=>({score,instant,phase}))(match.snapshot())}
  },
  /** Somebody plays on this surface now, since so many milliseconds. Sports without bodies are drawn with markers. */
  playing(surface,rules,ago=900000){
    clear();unpin();api.undriven();park.hold(true);const r=service.rules(rules),s=service.surfaces().find(s=>s.id===surface),t=clock.now().instant,id='on/'+surface+'/'+rules
    if(r.sport!=='basketball')api.undrive=service.drive('page',r.sport,pinned)
    const side=(k,name)=>({name,players:Array.from({length:r.players[1]+1},(_,i)=>'guest/'+surface+'/'+k+(i+1))})
    const {status}=service.open('page',{id,rules,start:t-ago,background:'neutral',place:placeFor(s,r.sport),sides:{a:side('a','Blue'),b:side('b','Gold')}})
    match=service.match(id);return {status,row:s}
  },
  surfaces:()=>structuredClone({rows:service.surfaces(),audit:auditSurfaces()}),
  /** Milliseconds for one unseen game from its opening to its final, by its rules, and for a day with 40 of them. */
  unseen(){
    const t=clock.now().instant,side=(k,r)=>({name:k,players:Array.from({length:r.players[1]+2},(_,i)=>'guest/cost-'+r.id+'/'+k+(i+1))}),rows=rulesets.filter(r=>r.organised&&modelled(r)),one={}
    const put=(id,r,start)=>service.open('page',{id,rules:r.id,start,background:'neutral',place:{...place(),world:'elsewhere'},sides:{a:side('a',r),b:side('b',r)}})
    const step=()=>{const t0=performance.now(),kept=saving;instance.update({dt:1/60,elapsed:0,local:noon,tick:0});return performance.now()-t0-(saving-kept)},began=saving
    // The page's timer counts whole milliseconds, so twenty games are timed together, one after another. Those before them are put away first.
    const away=()=>instance.update({dt:61,elapsed:0,local:noon,tick:0})
    for(const r of rows){away();let ms=0;for(let i=0;i<20;i++){put(`one/${r.id}/${i}`,r,t-43200000);ms+=step()}one[r.id]=ms/20}
    const days=[];for(let d=0;d<5;d++){away();for(let i=0;i<40;i++)put(`day/${d}/${i}`,rows[i%rows.length],t-86400000+(i%20)*3600000);days.push(step());for(let i=0;i<40;i++)if(service.match(`day/${d}/${i}`)?.snapshot().phase!=='final')throw Error('not over '+d+'/'+i)}
    return {one,days:days.sort((a,b)=>a-b),finals:service.finals().length,saves:(saving-began)/(rows.length*20)}
  },
  pins:()=>[...pins].map(([id,m])=>({id,...{x:m.position.x,y:m.position.y,z:m.position.z}})),
  /** Nine against nine at the east field of the park, with markers at places along and across the pitch. */
  youth(spots){
    clear();unpin();const c=soccer[0]
    open('soccer-youth','youth/'+(++api.count),{place:{world:'waterloo',x:c.x,y:ground.at(c.x,c.z),z:c.z,yaw:c.yaw,length:c.length,width:c.width},
      sides:{a:{name:'Park Youth',players:Array.from({length:9},(_,i)=>'a'+(i+1))},b:{name:'Uptown Youth',players:Array.from({length:9},(_,i)=>'b'+(i+1))}}})
    api.put(spots);return match.snapshot()
  },
  count:0,
  put(spots){const p=pitch();for(const [id,[u,v]] of Object.entries(spots)){const [x,z]=p.out(u,v);pin(id,x,ground.at(x,z),z)}},
  /** Where the markers stand along the pitch, read back from the scene. */
  along(){
    const p=pitch(),u=m=>p.into(m.position.x,m.position.z)[0]
    return {ball:u(pins.get('o')),people:Object.fromEntries([...pins].filter(([id])=>/^[ab]\d/.test(id)).map(([id,m])=>[id,u(m)]))}
  },
  /** One call of the referee of the match on show. */
  referee(verb,...a){umpire??=service.officiate('page',match.snapshot().id);const r=umpire[verb](...a);if(verb==='release')umpire=undefined;return r===undefined?null:structuredClone(r)},
  /** Every organised set of rules starts a match now that goes on by itself, out of anybody's sight. */
  everything(){
    const t=clock.now().instant,rows=rulesets.filter(r=>r.organised&&modelled(r)),side=(k,r)=>({name:k==='a'?'Home':'Away',players:Array.from({length:r.players[1]+2},(_,i)=>'guest/'+r.id+'/'+k+(i+1))})
    return {all:rulesets.length,rows:rows.map(r=>[r.id,r.family,service.open('page',{id:'all/'+r.id,rules:r.id,start:t,background:'neutral',place:{...place(),world:'elsewhere'},sides:{a:side('a',r),b:side('b',r)}}).status])}
  },
  scene(name,seed=0){
    if(!scenes[name])throw Error('No scene '+name)
    seen.length=0;stormy=false;clear()
    scenes[name](name+'/'+seed,seed)
    return api.state()
  },
  feed,pass,play,chance,
  /** What the engine is doing about the people of the match on show. */
  desk(){const c=court??park.court,d=c&&park.engine.desk(c.match.snapshot().id);return d&&structuredClone(d)},
  /** The part of the player in the league game, its benches and its changes. */
  league(){
    const s=match.snapshot(),d=park.engine.desk(s.id)
    return {part:league.part,asks:s.asks,line:s.line,score:s.score,instant:s.instant,clock:s.clock,period:s.period,phase:s.phase,overtime:s.overtime,since:{...d.shifts.since},spirit:s.spirit,captains:s.captains,world:clock.now().instant,after:d.after}
  },
  storm(on){stormy=on},
  /** The sky itself, as every feature sees it. */
  weather(on){if(on)air.replacePins('sports-page',{storm:true});else air.clearPins('sports-page')},
  /** Press "Next shift" in custody. E itself belongs to the officer there, so this is the prompt's own action. */
  refused(){
    const d=game.city.state.data
    d.custody={remaining:20,deadline:12,attempted:true,reply:'none',escaped:true}
    try{return league.visit.act({verb:'skip'})}finally{delete d.custody}
  },
  /** Let the unseen game run on to so many seconds before the end of a period. */
  late(period,seconds){
    for(let i=0;i<400;i++){
      const s=match.snapshot(),left=s.period===period&&s.phase!=='break'?s.clock-seconds*1000:s.clock+1000
      if(s.period===period&&left<=0)break
      park.engine.skip(s.id,Math.max(1,Math.min(20000,Math.round(left))))
    }
    // The scores are made level, so that the period does not settle it.
    return match.snapshot()
  },
  /** Calendar row 9472, which the shipped game has opened by itself, once its residents are known. */
  async fixture(){
    const row=varsity.find(r=>r[2]==='9472'),id='warriors-9472/'+row[3].slice(0,10)
    serial=0;seen.length=0;match=service.match(id)
    if(!match)throw Error('The calendar has not opened '+id)
    const sheet=park.engine.roster(id),own=[...sheet.a,...sheet.b].filter(p=>!p.startsWith('guest/')),began=performance.now()
    for(let i=0;i<400&&own.some(p=>!residents.get(p));i++){watch.update(.25);await new Promise(r=>setTimeout(r,25))}
    return {id,row,at:gym(),names:match.snapshot().names,sheet,residents:own.map(p=>[p,residents.get(p)?.name]),waited:Math.round(performance.now()-began),
      off:Math.hypot(surfaces.pac.x-gym().x,surfaces.pac.y-gym().y,surfaces.pac.z-gym().z)}
  },
  /** What becomes of every row of the calendar, or of rows a trial makes up. */
  audit(rows=varsity,year=2026){
    const {matches,waiting,rejected,...rest}=convert(rows,year)
    return {...rest,matches:matches.map(m=>({...m})),waiting:waiting.length,rejected:rejected.map(r=>r.id)}
  },
  signUp:x=>service.league('page',x),
  report:(id,r)=>service.report('page',id,r),
  schedule:id=>structuredClone(service.schedule(id)),
  table:id=>structuredClone(service.table(id)),
  results:(...a)=>structuredClone(service.results(...a)),
  /** Let the world go on to midnight of a day, as often as it takes. Then frames, until every game of those days has its result. */
  async waitFor(date){
    const day=Date.parse(date+'T00:00:00Z')/86400000,began=performance.now(),to=clock.boundary(date,0)
    let calls=0
    while(clock.now().instant<to&&calls<60){calls++;game.city.waitUntil(day*1440,'sports')}
    const went=performance.now()-began
    let frames=0;for(let n=-1;frames<600&&n!==service.finals().length||frames<5;frames++){n=service.finals().length;window.walk.step(.05)}
    return {calls,frames,ms:Math.round(went),after:Math.round(performance.now()-began-went),now:new Date(clock.now().instant).toISOString()}
  },
  /** A league game on the park court that began `ago` milliseconds back and goes on by itself, with the player on a roster. */
  halfway(ago){
    clear();park.hold(true);serial=0;seen.length=0
    const ids=many.slice(0,13).map(w=>w.id),t=clock.now().instant
    const {status}=service.open('page',{id:'half/'+t,rules:'basketball-league',start:t-ago,place:place(),background:'neutral',
      sides:{a:{name:'Warriors',players:ids.slice(0,7)},b:{name:'Visitors',players:['player',...ids.slice(7)]}}})
    if(status!=='committed')throw Error('open '+status)
    match=service.match('half/'+t)
    return match.snapshot()
  },
  /** The game on show as the shipped module draws it: who decides, what is next, and every body. */
  watched(){
    const s=match.snapshot(),g=watch.games.get(s.id),list=park.engine.script(s.id)
    const next=list&&[0,1,2,3].map(n=>list.at(n)).filter(Boolean).map(x=>({at:x.at,...x.event}))
    return {drawn:!!g,listed:!!list,next,world:clock.now().instant,part:g?.part??null,state:s,finals:service.finals().filter(f=>f.id===s.id),
      desk:park.engine.desk(s.id)?.shifts.since,
      ball:g&&{...structuredClone(g.court.field.ball),shown:!!g.court.ball.parent,at:g.court.ball.position.toArray()},
      own:g?.court.field.bodies.filter(b=>b.self).map(b=>({held:b.held,u:b.u,v:b.v,spot:b.spot}))[0]??null,
      bodies:g?[...g.court.field.bodies,...g.court.field.officials].filter(b=>!b.self).map(b=>{
        const n=g.court.numbers.get(b.id),p=game.people.guidance.get(n),r=game.people.selected.find(r=>r.id===n),q=g.court.into(p.x,p.z)
        return {id:b.id,side:b.side,waits:b.waits,judge:g.court.field.officials.includes(b),u:q.u,v:q.v,x:p.x,y:p.y,z:p.z,speed:b.speed,drawn:!!r?.actor?.person.group.visible}
      }):[]}
  },
  /** Practice balls that lie about on the varsity court. */
  spares(){
    const g=gym(),c=Math.cos(g.yaw),s=Math.sin(g.yaw);let n=0
    window.walk.rooms.active.group.traverse(o=>{
      if(o.name!=='basketball ball'||!o.visible)return
      const {x,y,z}=o.getWorldPosition(o.position.clone()),dx=x-g.x,dz=z-g.z
      if(Math.abs(dx*c-dz*s)<14&&Math.abs(dx*s+dz*c)<7.5&&Math.abs(y-g.y)<1)n++
    })
    return n
  },
  /** Shots that reached the rim since a listed game was first drawn. */
  rims:()=>[...watch.games.values()].flatMap(g=>g.court.field.marks.filter(m=>m.kind==='rim').map(m=>({...m}))),
  marked:()=>[...watch.games.values()].flatMap(g=>g.court.field.marks.map(m=>({...m}))),
  opened:(id,extra)=>{open('basketball-league',id,extra);return match.snapshot()},
  now:()=>clock.now().instant,
  height:(x,z)=>ground.at(x,z),
  week:id=>{const m=service.match(id)?.snapshot();return m&&{phase:m.phase,start:m.start,score:m.score,line:m.line,local:clock.at(m.start)}},
  /** The officials as they are drawn, with their distance from the ball. */
  officials(){
    return court.field.officials.map(b=>{
      const n=court.numbers.get(b.id),r=game.people.selected.find(r=>r.id===n),g=game.people.guidance.get(n),p=court.into(g.x,g.z)
      return {id:b.id,number:n,u:p.u,v:p.v,x:g.x,y:g.y,z:g.z,a:g.a,away:Math.hypot(p.u-court.field.ball.u,p.v-court.field.ball.v),signal:b.signal,drawn:!!r?.actor?.person.group.visible,
        off:Math.abs(Math.atan2(Math.sin(b.heading-Math.atan2(court.field.ball.v-b.v,court.field.ball.u-b.u)),Math.cos(b.heading-Math.atan2(court.field.ball.v-b.v,court.field.ball.u-b.u))))}
    })
  },
  /** A sport reports a contact, in the match on show. */
  contact(by,against,data){
    const m=(court??park.court)?.match??match,s=m.snapshot()
    return m.event({source:'page',serial:(s.serials.page??0)+1,instant:s.instant,kind:'contact',actor:by,target:against,data})
  },
  share(clear,n=10000){const rng=random(7);let k=0;for(let i=0;i<n;i++)k+=judge(true,[{id:'r',skill:50,metres:8,clear}],rng).called;return k/n},
  stagger:()=>Math.max(...(court??park.court).field.bodies.map(b=>b.stagger)),
  /** Keep a skill with the resident, as practice will, and have the court use it. */
  skill(id,key,value){
    const p=residents.get(id),status=residents.commit('sports-page',residents.serial('sports-page')+1,{[id]:p.revision??0},[{kind:'skill',id,key,value}]).status
    if(status!=='committed')throw Error('skill '+status)
    court?.field.change(id,key.split('/')[1],service.skill(id,key))
    return service.skill(id,key)
  },
  /** Laps of the court at full speed for one step, as a straight run would leave it. */
  lap(id,dt){
    const b=court.field.bodies.find(b=>b.id===id),k=Math.atan2(b.v,b.u)+.3
    court.field.order(id,{u:6.4*Math.cos(k),v:6.4*Math.sin(k),through:true});pass(dt)
  },
  stamina(id,value){court.field.change(id,'stamina',value)},
  air:()=>{const {precipitation,storm}=air.current();return {precipitation,storm,away:Math.hypot(game.player.x-basketball.x,game.player.z-basketball.z)}},
  run(){for(const b of court.field.bodies)court.field.order(b.id,{u:b.u+400,v:b.v,through:true})},
  /** Where the drawn residents are on the court, read back from the crowd. */
  bodies(everyone=false){
    const c=court??park.court
    return c?c.field.bodies.filter(b=>!b.self&&(everyone||!b.waits)).map(b=>{
      const id=c.numbers.get(b.id),g=game.people.guidance.get(id),r=game.people.selected.find(r=>r.id===id),p=c.into(g.x,g.z)
      return {id:b.id,number:id,side:b.side,waits:b.waits,spot:b.spot,u:p.u,v:p.v,x:g.x,y:g.y,z:g.z,speed:b.speed,top:b.top,energy:b.energy,purpose:b.intent.purpose,action:g.action,
        moving:g.moving,running:g.running,drawn:!!r?.actor?.person.group.visible,known:residents.resolve('city',id)===b.id,bag:!!game.city.satchels.pool.some(o=>o.visible&&o.position.distanceTo(r?.actor?.person.group.position??o.position)<.01)}
    }):[]
  },
  ball(){const c=court??park.court;return c&&{...structuredClone(c.field.ball),shown:!!c.ball.parent,at:c.ball.position.toArray()}},
  acting:(kind,t)=>court.field.bodies.some(b=>b.act?.kind===kind&&b.act.t>=t),
  marks:()=>structuredClone((court??park.court).field.marks),
  /** Residents who are in no game stand on the court's sides and watch. */
  onlook(spots){
    const c=drawnCourt(),{line}=c.match.snapshot(),busy=new Set([...line.a.active,...line.a.bench,...line.b.active,...line.b.bench,...c.numbers.keys()])
    const free=many.filter(p=>!busy.has(p.id)&&![...onlookers.values()].some(g=>g.who===p.id)&&!residents.resolve('city',numberOf(p.id,p.name)))
    return spots.map(([u,v],i)=>{
      const p=free[i],n=numberOf(p.id,p.name),[x,z]=c.out(u,v),g={x,y:c.floor(x,z),z,a:0,phase:0,moving:0,running:0,action:'talk',who:p.id}
      residents.alias(n,p.id);onlookers.set(n,g);game.people.guidance.set(n,g);turn()
      return {id:p.id,number:n,x,z,blocked:game.physics.blocked(x,g.y+.14,z,.3,1.5)}
    })
  },
  leaveOff(){for(const [n,g] of onlookers)if(game.people.guidance.get(n)===g)game.people.guidance.delete(n);onlookers.clear()},
  /** What somebody has of the games: memories, facts, skill, feelings and what they would say. */
  mind(id){
    const row=residents.save().rows[id]
    return {name:residents.get(id)?.name,resolve:residents.get(id)?.personality.resolve,composure:traits.modifiers(id).composure,dead:residents.get(id)?.death!==undefined,
      memories:(row?.memories??[]).filter(m=>m.source==='sports-rules'),facts:residents.facts(id,'sports-rules').map(([k,v])=>[JSON.parse(k)[2],v.value]),
      skill:service.skill(id,'sport/basketball'),mood:{...moods.readMood(id)},talk:structuredClone(service.talk(id))}
  },
  owed:()=>structuredClone(park.engine.owed()),
  own:()=>structuredClone(park.engine.own()),
  looks:()=>structuredClone(instance.save().matches.find(m=>m.def.id===drawnCourt()?.match.snapshot().id)?.people?.saw??{}),
  /** Whether somebody sees a point so many metres from them, the way they look now, 1.2 m over the court. */
  sees(id,metres){
    const g=[...onlookers.values()].find(g=>g.who===id),{place}=drawnCourt().match.snapshot()
    const point={role:'ball',x:g.x-metres*Math.sin(g.a),y:place.y+1.2,z:g.z-metres*Math.cos(g.a)}
    const {facts}=sight.prepare({world:'waterloo',revision:0,points:[point]})
    return {seen:!!facts.get(id)?.visible?.points.length,ground:ground.at(g.x,g.z)-place.y}
  },
  looking:n=>{const c=drawnCourt(),{x,z}=c.ball.position,t=performance.now();for(let i=0;i<n;i++)sight.prepare({world:'waterloo',revision:0,points:[{role:'ball',x,y:c.match.snapshot().place.y+1.2,z}]});return (performance.now()-t)/n},
  /** The resident record says that it is out of date, so many times. */
  refuse(times){
    const commit=residents.commit;refusals=0
    residents.commit=(owner,...x)=>{
      if(owner!=='sports-rules'||refusals>=times)return commit.call(residents,owner,...x)
      refusals++;return {status:'stale'}
    }
  },
  refused8:()=>refusals,
  /** Once a result is owed, no save of this feature may say that it is settled, as when the page dies between two writes. */
  noReceipt(){
    const set=Storage.prototype.setItem;let owes=false
    Storage.prototype.setItem=function(k,v){
      if(String(k).includes('sports-rules')){if(String(v).includes('"due"'))owes=true;else if(owes)throw Error('full')}
      return set.call(this,k,v)
    }
  },
  die:id=>residents.commit('sports-page',residents.serial('sports-page')+1,{[id]:residents.get(id).revision??0},[{kind:'death',id}]).status,
  /** Milliseconds of one commit for so many people. */
  commitTime(n,times=20){
    const ids=game.city.workers.slice(0,n).map(w=>w.id),out=[]
    for(let i=0;i<times;i++){
      const expected=Object.fromEntries(ids.map(id=>[id,residents.get(id).revision??0])),t=performance.now()
      const {status}=residents.commit('sports-page',residents.serial('sports-page')+1,expected,ids.map(id=>({kind:'fact',id,provider:'sports-page',key:'time',version:1,value:i})))
      if(status!=='committed')throw Error('commit '+status)
      out.push(performance.now()-t)
    }
    return out.sort((a,b)=>a-b)[out.length>>1]
  },
  teams:()=>structuredClone(news.save().registries.find(r=>r.owner==='sports-rules')??null),
  heading:n=>{const g=game.people.guidance.get(n),r=game.people.selected.find(r=>r.id===n);return {x:g?.x,z:g?.z,a:r?.a,drawn:!!r?.actor?.person.group.visible}},
  /** Give the park court back to the shipped game, or take it again. */
  park(on){clear();park.hold(!on)},
  /** The queue of the park court, and the player's own part in the game there. */
  queue(){
    const c=park.court,own=c?.field.bodies.find(b=>b.self)
    return {...structuredClone(park.queue.book),sides:structuredClone(park.sides),call:park.call,playing:park.playing(),check:c&&{...c.field.check},
      own:own&&{side:own.side,spot:own.spot,held:own.held,u:own.u,v:own.v,speed:own.speed,act:own.act?.kind??null}}
  },
  line(groups){park.queue.book.groups=structuredClone(groups)},
  said:()=>structuredClone(said),
  prompt:()=>resolver.current().interact?.label??null,
  /** Baskets for one side of the shipped game, one whenever play is live, until it is won. */
  win(side,step,most=20000){
    const m=park.court.match
    for(let i=0;i<most;i++){
      const s=m.snapshot()
      if(s.phase==='final')return s
      if(s.phase==='live')m.event({source:'page',serial:(s.serials.page??0)+1,instant:s.instant,kind:'score',actor:s.line[side].active[0],data:{points:1}})
      step(.05)
    }
  },
  parkState:()=>park.court&&structuredClone(park.court.match.snapshot()),
  owned:()=>[...game.people.guidance.keys()].filter(n=>n>=9.2e9),
  adopt(id){match=service.match(id);serial=match?.snapshot().serials.page??0;return !!match},
  until:type=>seen.some(e=>e.type===type)?Promise.resolve(seen.find(e=>e.type===type)):new Promise(done=>waits.add({type,done})),
  state:()=>match&&structuredClone(match.snapshot()),
  notices:()=>structuredClone(seen),
  /** Notices of the match on show: the calendar plays others at the same time. */
  told:type=>seen.filter(e=>e.type===type&&e.match===match.snapshot().id).length,
  finals:()=>structuredClone(service.finals()),
  /** The two local schools' games that were to begin in a stretch, and those of them that have a result. */
  schools(from,until){
    const ids=new Set(local.schedule(from,until).filter(f=>/^(warriors|laurier)-/.test(f.row)&&f.status!=='cancelled'&&f.status!=='postponed').map(f=>f.id))
    return {due:[...ids].sort(),finals:service.finals().flatMap(f=>{const id=local.fixture(f.id)?.id;return ids.has(id)?[id]:[]}).sort()}
  },
  locale:l=>text.configure({locale:l}),
  review:()=>[...hud.review()],
  rows:()=>structuredClone(hud.read().extensions),
  open,service:()=>service,
  timing(n){
    const out=[],started=performance.now()
    for(let i=0;i<n/10;i++){
      const t=performance.now()
      for(let k=0;k<10;k++)instance.update({dt:1/60,elapsed:0,local:noon,tick:0})
      out.push((performance.now()-t)/10)
    }
    const mean=(performance.now()-started)/n
    out.sort((a,b)=>a-b)
    return {mean,median:out[out.length>>1],p95:out[Math.floor(out.length*.95)]}
  }
}
export function overlay(entries){
  return [...entries.map(item=>item.id!=='sports-rules'?item:{...item,async setup(ctx){
    module={item,ctx};instance=await begin(ctx.saved)
    // The manager keeps one instance. Behind it the module may be another one later.
    return {get service(){return module.live.service},save:()=>module.live.save(),update:f=>module.live?.update(f),teardown:()=>module.stop()}
  }}),{
    id:'sports-page',requires:['sports-rules','game-clock','interaction-arbitration','hud-core-readouts','localized-text-system','resident-model','environment-state','moods-and-emotions','perception','reputation-and-gossip','personality-traits','simulated-local-sports-results'],
    async setup(ctx){
      resolver=ctx.get('interaction-arbitration')
      const notify=ctx.city.notify
      ctx.city.notify=function(t){said.push(typeof t==='string'?t:{id:t.key,text:text.resolve(t).text});return notify.call(this,t)}
      ctx.onCleanup(()=>{ctx.city.notify=notify})
      clock=ctx.get('game-clock');game=ctx;residents=ctx.get('resident-model');air=ctx.get('environment-state')
      moods=ctx.get('moods-and-emotions');traits=ctx.get('personality-traits');sight=ctx.get('perception');news=ctx.get('reputation-and-gossip').news
      people=await roster(residents,ctx.city.workers,1)
      many=await roster(residents,ctx.city.workers,2,2493,16,400)
      if(many.length<16)throw Error('Only '+many.length+' people for a league')
      service=ctx.get('sports-rules');local=ctx.get('simulated-local-sports-results');hud=ctx.get('hud-core-readouts');text=ctx.get('localized-text-system');ground=ctx.ground
      park=parks.get(service);park.hold(true);watch=watches.get(service)
      ctx.onCleanup(()=>clear())
      ctx.onCleanup(service.subscribe('sports-page',e=>{
        seen.push(e)
        for(const w of [...waits])if(w.type===e.type){waits.delete(w);w.done(e)}
      }))
      window.sports=api
      return {update({dt}){move(dt)}}
    }
  }]
}
