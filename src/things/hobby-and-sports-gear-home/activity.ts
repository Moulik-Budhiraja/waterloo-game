import {freeze,itemId,type Inventory,type Request,type Change} from '../inventory-and-ownership/index.ts'
import {allowed} from '../inventory-and-ownership/rights.ts'
import type {Furniture,Definition,Placement,Providers,Evidence} from '../furniture-asset-contract/index.ts'
import type {Pose} from './render.ts'
import {item} from './index.ts'

export type Intent={id:string,actor:string,point:string,serial:number,producer:string,
  input:'primary'|'E'|'touch'|'routine',deadline?:number,repeat?:boolean,consumer?:string,theft?:{case:string,location:string}}
type Proof=Evidence&{distance:number,vertical:number,error:number,angle:number,intact:boolean,
  power?:{dry:boolean,watts:number,cable:number,bend:number},feet?:boolean,seated?:boolean,carrier?:number}
type Ports=Pick<Providers,'room'|'dismount'|'clear'|'project'>&{
  visible:(actor:string)=>boolean,proof:(q:Intent)=>Proof,
  claim:(q:Intent)=>undefined|(()=>void),cue:(effect:string,pitches:number[],duration:number)=>void,
  paint:(pose:Pose)=>void,control?:(q:Intent)=>boolean}
type RecordState={model:string,revision:number,fraction:number,stop:number,cycles:number,lines:number,
  feed:number,turn:number,positions:Record<number,number>}
export type Saved={records:Record<string,RecordState>,receipts:Record<string,string[]>}
export function accepts(data:unknown):data is Saved{
  const s=data as Saved
  const isRecord=(o:unknown)=>!!o&&typeof o==='object'&&!Array.isArray(o)
  return !!s&&isRecord(s.records)&&isRecord(s.receipts)&&
    Object.values(s.receipts).every(a=>Array.isArray(a)&&a.every(t=>typeof t==='string'))&&
    Object.values(s.records).every(r=>!!r&&typeof r.model==='string'&&[0,1].includes(r.stop)&&
      Number.isFinite(r.fraction)&&r.fraction>=0&&r.fraction<=1&&r.lines<=10&&r.feed<20&&isRecord(r.positions)&&
      [r.revision,r.cycles,r.lines,r.feed,2*r.turn,...Object.values(r.positions)].every(n=>Number.isSafeInteger(n)&&n>=0))
}
const clamp=(t:number)=>Math.max(0,Math.min(t,1))
export const approach=(mm:number)=>Math.max(300,Math.ceil(mm*100/128))
function initial(d:Definition):RecordState{
  const v=d.data.variant,positions:Record<number,number>={}
  if(d.data.family==='game')for(let i=1;i<=(v==='go'?81:v==='chess'?32:v==='party'?2:4);i++)
    positions[i]=v==='go'?0:v==='chess'&&i>16?i+32:v==='chess'?i:1+(i-1)*(v==='party'?6:3)
  return {model:d.asset.model,revision:0,fraction:0,stop:0,cycles:0,lines:0,feed:0,turn:0,positions}
}
type Binding={d:Definition,p:Placement,h:Ports,r:RecordState,release:()=>void}
export const consumers:Record<string,string[]>={
  'performance-for-tips':['guitar','keyboard'],'hobby-music':['guitar','keyboard'],'job-busker':['guitar','keyboard'],
  'job-street-musician-gigs':['guitar','keyboard'],'strand-band':['guitar','keyboard'],'hobby-fishing':['rod'],
  'hobby-painting-and-drawing':['easel'],'hobby-knitting-sewing':['machine'],'game-chess':['game'],'ice-skating':['skates'],
  'bicycle-riding':['bike'],'sports-equipment-physics':['stick']
}
type Specialist=(q:Intent,state:Readonly<RecordState>,definition:Definition)=>undefined|{cancel:()=>void,done:Promise<string>}
type Job={q:Intent,step:(ms:number)=>void,end:(cause:string)=>void}
let generation=0
export function activities(f:Furniture,inv:Inventory,saved?:Saved,checkpoint=()=>{}){
  if(saved!==undefined&&!accepts(saved))throw Error('Invalid gear records')
  const gen=++generation,db:Saved=structuredClone(saved??{records:{},receipts:{}})
  const stations=new Map<string,Binding>(),jobs=new Map<string,Job>(),actors=new Set<string>()
  const specialists=new Map<string,{revision:number,fn:Specialist}>()
  const listeners=new Set<(e:object)=>void>()
  let attempt=0,now=0,closed=false,writing=false
  function publish(q:Intent,phase:string,cause=''){
    const revision=db.records[q.id].revision
    const event=freeze({...structuredClone(q),generation:gen,phase,ms:now,revision,cause})
    writing=true
    try{for(const fn of listeners)try{fn(event)}catch{/* independent observers */}}finally{writing=false}
  }
  function save(){return structuredClone(db)}
  function retry(){checkpoint()}
  function dirty(){try{checkpoint()}catch{/* retain session until next checkpoint */}}
  function bind(d:Definition,p:Placement,h:Ports){
    const id=itemId(p.provider,p.key,p.issue),v=inv.get(id),r=db.records[id]??initial(d)
    if(closed||stations.has(id)||!v||v.owner!==p.owner||d.asset.item!==item||r.model!==d.asset.model)throw Error('Invalid original')
    const handle=f.bind(d,p,{...h,open:()=>r.fraction===1&&r.stop===1,perform:()=>true})
    const release=()=>{
      jobs.get(id)?.end('unload')
      handle.release();stations.delete(id)
    }
    db.records[id]=r;stations.set(id,{d,p,h,r,release})
    h.paint({...r,line:r.lines%10})
    return release
  }
  function read(id:string,observer:string){
    const b=stations.get(id),v=inv.view(observer,id)
    if(!v||!b?.h.visible(observer))return
    return freeze({...structuredClone(b.r),id,kind:v.kind,grams:v.gross,phase:jobs.has(id)?'busy':'ready'})
  }
  function request(input:Intent):boolean{
    if(closed||input.deadline!==undefined&&input.deadline<=now||input.repeat||!input.producer||Object.hasOwn(Object.prototype,input.producer))return false
    const q=structuredClone(input),{id,actor,point,producer,serial}=q
    if(writing){queueMicrotask(()=>request(q));return false}
    const log=db.receipts[producer]??[],terms=JSON.stringify(q)
    if(serial<=log.length)return log[serial-1]===terms
    const b=stations.get(id),v=inv.get(id)
    if(!b||!v||serial!==log.length+1||!read(id,actor)||!actor||!point)return false
    const {d,p,h,r}=b,k=d.data.family,active=jobs.get(id)
    const selected=active?.q.actor===actor&&active.q.point.startsWith('piece-')?Number(active.q.point.slice(6)):0
    const spot=point.startsWith('spot-')?Number(point.slice(5)):0
    if(active&&active.q.actor===actor&&point===active.q.point&&selected&&
      selections.get(id)===selected){active.end('deselect');return false}
    if((active||actors.has(actor))&&!(selected&&spot&&selections.get(id)===selected))return false
    const grip=point==='carry',held=v.holder===actor&&v.grip>0
    const pair=point==='retrieve'?inv.contents(id).find(c=>c.def.kind==='skates'):
      point==='pack'?inv.held(actor).find(c=>c.def.kind==='skates'&&c.grip):undefined
    const bay=point==='pack'||point==='retrieve',wear=point==='wear'||point==='remove'
    const swing=point==='swing',ride=point==='roll'||point==='park'
    const fold=['open','unroll','pull','release'].includes(point)
    const exercise=point.startsWith('saddle')||point==='exercise'
    const stroke=point==='draw'||point==='feed',piece=point.startsWith('piece-')?Number(point.slice(6)):0
    if(point==='return'&&!held||!['touch','routine'].includes(q.input)&&
      (q.input==='primary')!==!!(held||point==='pack'||swing))return false
    const target=bay?'pull':point==='exercise'?'unroll':point
    if(v.holder&&!held&&point!=='remove'||v.path.length||q.theft&&!grip||
      grip&&(r.fraction!==0||held)||!fold&&r.stop!==r.fraction||
      bay&&(!pair||k!=='bag'||r.stop!==1||point==='pack'&&inv.contents(id).length>0)||
      wear&&(k!=='skates'||(point==='wear'?!held:v.holder!==actor||!('slot' in v.place)||v.place.slot!=='feet'))||
      swing&&k!=='stick'||ride&&k!=='bike'||point==='exercise'&&(k!=='mat'||r.stop!==1)||
      (spot||piece)&&(k!=='game'||r.stop!==1)||spot&&(!selected||Object.values(r.positions).includes(spot))||
      ['strum','wind'].includes(point)&&!held||held&&!['strum','wind','wear','return'].includes(point)||
      !held&&!wear&&!swing&&!ride&&!grip&&!d.data.points.some(a=>a.id===target))return false
    const proof=()=>h.proof(q)
    const valid=(e:Proof)=>{
      const w=point==='feed'?80:point.startsWith('key-')?15:0
      return e.clear&&e.level&&e.reach&&e.stance&&e.intact&&e.distance>=0&&e.distance<=1770&&
        Math.abs(e.vertical)<=790&&Math.abs(e.error)<=5&&Math.abs(e.angle)<=.05236&&h.visible(actor)&&
        (!wear||e.feet&&e.seated)&&(!(swing||point==='shaft')||(e.carrier??0)>=450)&&
        (!w||e.power?.dry&&e.power.watts>=w&&e.power.cable<=2000&&e.power.bend>=25)&&
        (q.theft||allowed(v,actor,grip?'hold':bay?'storage':'use',e.minute))&&
        (!pair||allowed(pair,actor,point==='pack'?'storage':'hold',e.minute))
    }
    const e=proof()
    if(!valid(e))return false
    let move:Request|undefined
    const change:Change|undefined=pair?point==='retrieve'?{id:pair.id,kind:'hold'}:
      {id:pair.id,kind:'stow',place:{parent:id,slot:'bay',position:'left'}}:
      point==='return'?{id,kind:'drop',place:p.place}:point==='wear'?{id,kind:'move',place:{actor,slot:'feet'}}:
      point==='remove'?{id,kind:'hold'}:undefined
    if(change){
      const plan={actor,producer:p.provider,serial:inv.serial(p.provider),minute:e.minute,expected:{},changes:[change]}
      const preview=inv.preview(plan)
      if(preview.status!=='valid')return false
      move={...plan,expected:preview.expected}
    }
    if(q.consumer&&!consumers[q.consumer]?.includes(k))return false
    const status=f.read(id,actor,e.minute)
    if(!status.ok||!('revision' in status))return false
    if(selected)active!.end('destination')
    const release=h.claim(q)
    if(!release)return false
    const local=held||wear||swing||ride
    const reservation=local?undefined:f.reserve({id,actor,producer,operation:[gen,serial,++attempt].join("-"),target,grip,
      ...(q.theft?{theft:q.theft}:{}),expected:status.revision},e)
    const token=reservation?.token
    if(!local&&!token){release();return false}
    const specialist=q.consumer?specialists.get(q.consumer)?.fn(q,freeze(structuredClone(r)),d):undefined
    if(q.consumer&&!specialist){if(token)f.release(token,'refused');release();return false}
    db.receipts[producer]=log;log.push(terms)
    const start=now,A=local&&point!=='return'?0:approach(e.distance)
    const H=start+(point==='park'?0:swing?450:exercise?A+(k==='mat'?977:250):A+150)
    const from=r.fraction,to=from===r.stop?1-r.stop:r.stop
    const peak=H+(fold?Math.round(400*Math.abs(to-from)):stroke?500:0)
    const ready=peak+(fold?300:stroke?500:swing?350:150)
    const cycle=H+(k==='trainer'?200:0)
    let next=cycle+1000,contact=false,committed=false,done=false
    function paint(t=0){
      h.paint({seated:k==='trainer'&&contact&&!done,exercise:exercise&&now>=cycle&&!done?(1-Math.cos((now-cycle)*Math.PI/500))/2:undefined,
        fraction:fold||k==='game'||k==='mat'?r.fraction:t,turn:exercise&&k==='trainer'?Math.max(0,now-cycle)/1000:r.turn,
        line:r.lines%10,feed:r.feed,key:Number(point.slice(4)),positions:r.positions,selected:selections.get(id)})
    }
    function end(cause:string){
      if(done)return
      done=true
      if(specialist&&cause!=='receipt')specialist.cancel()
      if(token)f.release(token,'exit')
      if(exercise&&contact)h.dismount(actor,target)
      release!();selections.delete(id);jobs.delete(id);actors.delete(actor)
      paint();publish(q,committed||cause==='destination'||cause==='receipt'?'stopped':'failed',cause);dirty()
      if(cause==='ready')proceed(actor)
      else if(cause!=='destination')plans.delete(actor)
    }
    function changed(){
      committed=true;r.revision++;publish(q,'changed');dirty()
    }
    function step(ms:number){
      if(done)return
      if(q.deadline!==undefined&&ms>=q.deadline)return end('deadline')
      if(specialist)return
      const evidence=proof()
      if(!valid(evidence)||!committed&&inv.get(id)?.revision!==v!.revision)return end('interrupted')
      if(ms<H)return
      if(!contact){
        if(token&&!f.contact(token,{...evidence,actor,target,confirmed:true}).ok)return end('miss')
        contact=true;publish(q,'contacted')
        if(fold)h.cue('catch',[],100)
        if(piece)selections.set(id,piece)
      }
      if(fold){
        const t=peak===H?1:clamp((ms-H)/(peak-H))
        r.fraction=from+(to-from)*t*t*(3-2*t)
      }
      if(exercise){
        if(ms>=next){next+=1000;r.cycles++;changed();h.cue(k,[],120)
          if(r.cycles===plans.get(actor)?.until)return end('ready')}
        paint();return
      }
      if(ms>=peak&&!committed&&!piece){
        if(move&&inv.commit(move).status!=='committed')return end('stale')
        if((ride||swing||point==='shaft')&&!h.control?.(q))return end('unavailable')
        if(fold)r.stop=to
        if(spot)r.positions[selected]=spot
        if(point==='draw')r.lines=r.lines%10+1
        if(point==='feed')r.feed=(r.feed+1)%20
        if(point==='wind')r.turn+=.5
        changed()
        const pitches=point==='strum'?[220,261.625565,329.627557]:point.startsWith('key-')?[440*2**((Number(point.slice(4))-69)/12)]:[]
        h.cue(point,pitches,pitches.length?600:150)
      }
      paint(stroke?clamp(1-Math.abs(ms-peak)/500):clamp((ready-ms)/150))
      if(ms>=ready){
        if(!piece)end('ready')
        else if(plans.has(actor))proceed(actor)
      }
    }
    jobs.set(id,{q,step,end});actors.add(actor);publish(q,'started')
    specialist?.done.then(()=>end('receipt'),()=>end('refused'))
    return true
  }
  const selections=new Map<string,number>()
  const plans=new Map<string,{id:string,steps:string[],deadline:number,until:number}>()
  function proceed(actor:string){
    const plan=plans.get(actor)
    if(!plan)return
    const producer='routine/'+actor,point=plan.steps.shift()
    if(!point||!request({actor,id:plan.id,input:'routine',serial:(db.receipts[producer]?.length??0)+1,
        producer,point,deadline:plan.deadline})){
      plans.delete(actor)
      if(jobs.get(plan.id)?.q.actor===actor)cancel(actor)
    }
  }
  function advance(to:number){
    if(!Number.isFinite(to)||to<now)throw RangeError('time')
    if(!jobs.size){now=to;return}
    while(now<to){now=Math.min(now+1,to);for(const j of [...jobs.values()])j.step(now)}
  }
  function routine(actor:string,room:string,family:string,deadline:number,sequence?:string[]){
    if(actors.has(actor)||plans.has(actor)||!Number.isFinite(deadline)||deadline<=now)return false
    const options=[...stations].flatMap(([id,b])=>{
      const v=inv.get(id)
      if(!v||b.d.data.family!==family||b.p.place.room!==room||!read(id,actor)||jobs.has(id))return []
      const r=b.r
      const piece=Object.keys(r.positions).map(Number).sort((x,y)=>x-y)[0]
      const defaults:Record<string,string>={keyboard:'key-69',machine:'feed',easel:'draw',trainer:'saddle',
        bike:'bell-tab',bag:'pull',mat:r.stop?'exercise':'unroll',game:r.stop?'piece-'+piece:'open',
        guitar:v.grip?'strum':'carry',rod:v.grip?'wind':'carry',skates:v.grip?'wear':'carry',frame:'release',stick:'shaft'}
      const producer='routine/'+actor
      const q:Intent={id,actor,producer,serial:(db.receipts[producer]?.length??0)+1,input:'routine',point:sequence?.[0]??defaults[family],deadline}
      const e=b.h.proof(q)
      if(!e.clear||!e.level||!e.intact||!allowed(v,actor,q.point==='carry'?'hold':'use',e.minute))return []
      return [{q,rank:v.owner===actor?0:v.permitted?.includes(actor)?1:2,distance:e.distance}]
    })
    options.sort((a,b)=>a.rank-b.rank||a.distance-b.distance||a.q.id.localeCompare(b.q.id))
    for(const {q} of options){
      const {d,r}=stations.get(q.id)!
      let steps:string[]=[]
      if(sequence)steps=sequence.slice(1)
      else if(family==='game'){
        const first=d.data.points.find(p=>p.id.startsWith('spot-')&&!Object.values(r.positions).includes(Number(p.id.slice(5))))
        if(!first)continue
        if(!r.stop)steps.push('piece-1')
        steps.push(first.id)
        if(!r.stop)steps.push('open')
      }else if(family==='mat'&&!r.stop)steps=['exercise','unroll']
      else if(['keyboard','machine','easel','guitar'].includes(family)){
        const count=q.point==='carry'?4:3
        steps=Array(count).fill(family==='guitar'?'strum':q.point)
        if(q.point==='carry')steps.push('return')
      }else if(family==='rod'&&q.point==='carry')steps=['wind','return']
      if(request(q)){
        plans.set(actor,{id:q.id,deadline,steps,until:r.cycles+4})
        return true
      }
    }
    return false
  }
  function cancel(actor:string){for(const j of jobs.values())if(j.q.actor===actor)j.end('cancel')}
  async function load(d:Definition,p:Placement,pending:Promise<Ports&{dispose:()=>void}>){
    const h=await pending
    try{
      if(closed)throw new DOMException('Stopped','AbortError')
      const release=bind(d,p,h)
      const b=stations.get(itemId(p.provider,p.key,p.issue))!
      let live=true
      return b.release=()=>{if(live){live=false;release();h.dispose()}}
    }catch(e){h.dispose();throw e}
  }
  function suspend(){for(const j of [...jobs.values()])j.end('suspend')}
  function stop(){closed=true;for(const b of [...stations.values()].reverse())b.release();specialists.clear();listeners.clear()}
  return {bind,load,read,save,retry,routine,serial:(producer:string)=>(db.receipts[producer]?.length??0)+1,request,cancel,stop,suspend,advance,update:(dt:number)=>advance(now+dt*1000),
    opportunities:(actor:string,room:string)=>[...stations].filter(([,b])=>b.p.place.room===room)
      .map(([id])=>read(id,actor)).filter(Boolean).sort((a,b)=>a!.id.localeCompare(b!.id)),
    on(fn:(e:object)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    attach(source:string,revision:number,fn:Specialist){
      if(revision!==(specialists.get(source)?.revision??0)+1)return false
      specialists.set(source,{revision,fn});return true
    },
    stats:()=>({claims:jobs.size,bindings:stations.size,ms:now})}
}
