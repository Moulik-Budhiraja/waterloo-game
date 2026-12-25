import {stock} from './parts.ts'
import {overlap,seats,wheels,type Desk,type Chair,type Box} from './fit.ts'

export type Joint='height'|'leaf'|'drawer'
export type Device={id:string,ready:boolean,open:boolean,powered:boolean,input:boolean,allowed:boolean,keys:readonly number[],z:number,y:number}
export type State={desk:Desk,chair:Chair,height:number,leaf:number,drawer:number,target:Partial<Record<Joint,number>>,placement:'desk'|'park'|'held',receipt:number}
export function valid(s:State){
  return s&&Object.hasOwn(seats,s.chair)&&Object.hasOwn(stock,s.desk)&&!Object.hasOwn(seats,s.desk)&&
    ['desk','park','held'].includes(s.placement)&&Number.isSafeInteger(s.receipt)&&s.receipt>=0&&
    Number.isFinite(s.height)&&s.height>=740&&s.height<=1080&&Number.isFinite(s.drawer)&&s.drawer>=0&&s.drawer<=195&&
    Number.isFinite(s.leaf)&&s.leaf>=0&&s.leaf<=90&&!(s.leaf&&s.drawer)&&
    (s.desk==='lift'||s.height===740)&&(s.desk==='secretary'||!(s.leaf||s.drawer))&&s.target&&
    Object.entries(s.target).every(([k,v])=>k==='height'?[740,800,1080].includes(v):k==='leaf'?[0,90].includes(v):k==='drawer'&&[0,195].includes(v))
}
export type Worker={id:string,begin:()=>boolean,seated:()=>boolean,stand:()=>unknown,release:()=>void,
  fit:(x:number,y:number,z:number,weight:number,side:'R'|'L')=>number,hands:()=>boolean}
export type Facts={power:boolean,cable:number,rights:boolean,loads:{id:string,grams:number}[],meal:boolean,occupied:boolean,blocks:Box[],accessible:boolean}
export function station(id:string,desk:Desk,chair:Chair,save:State|undefined,change:(s:State)=>void,
  sound:(event:string)=>void,occupied:()=>boolean,drop:()=>void){
  const s:State=save&&valid(save)&&save.desk===desk&&save.chair===chair?structuredClone(save):
    {desk,chair,height:740,leaf:0,drawer:0,target:{},placement:'desk',receipt:0}
  const facts:Facts={power:false,cable:0,rights:false,loads:[],meal:false,occupied:false,blocks:[],accessible:false}
  const health=new Map<string,number>()
  const events:{event:string,at:number,serial:number,detail:unknown}[]=[]
  let now=0,serial=0,assignment='',device:Device|undefined
  let motion:{joint:Joint,start:number,end:number,from:number,to:number,contact:boolean,fit:()=>boolean}|undefined
  let job:{actor:Worker,settle:number,first:number,end:number,next:number,leave:boolean,standing:boolean,device:string}|undefined
  const emit=(event:string,detail:unknown=null)=>{
    events.push({event,at:now,serial,detail})
    if(events.length>1024)events.shift()
    if(['key','latch','motor','silence'].includes(event))sound(event)
  }
  const intact=(pattern:RegExp)=>![...health].some(([part,cp])=>!cp&&pattern.test(part))
  const bearing=()=>intact(/^(leg|tyre|fork|spoke|pan|post|sleeve|caster)/)
  const seated=()=>facts.occupied||occupied()||!!job&&!job.standing
  const base=()=>facts.accessible?800:740
  const support=()=>intact(/^(worktop|panel|foot|column|piston|beam|case|mount|leg|trestle)/)&&
    (desk!=='secretary'||s.leaf===90&&intact(/^(leaf|stay|strut|hinge)/))
  const ready=()=>support()&&!motion&&(s.height===base()||s.height===1080)
  const free=(b:Box)=>!facts.blocks.some(a=>overlap(a,b))
  const mobility=()=>s.height===800&&free([-450,0,0,450,760,500])&&free([-1350,0,-1500,-450,2000,0])&&free([-750,0,-1500,750,2000,0])
  const canSit=()=>s.placement==='desk'&&bearing()&&!motion&&!job?.standing
  function can(j:Joint){
    if(!facts.rights||seated()||job||s.placement!=='park')return false
    if(j==='height'){
      const to=s.target.height??(s.height===1080?base():1080)
      return desk==='lift'&&support()&&intact(/^rocker/)&&facts.power&&facts.cable>=Math.abs(to-s.height)&&
        facts.loads.every(a=>Number.isSafeInteger(a.grams)&&a.grams>=0)&&facts.loads.reduce((n,a)=>n+a.grams,0)<=50000&&
        free([-600,Math.min(to,s.height)-30,0,600,Math.max(to,s.height)+(facts.loads.length?275:0),700])
    }
    if(desk!=='secretary'||!intact(/^(case|mount)/))return false
    return j==='leaf'?s.drawer===0&&intact(/^(stay|strut|leaf|hinge)/)&&!facts.loads.length&&free([-407,680,-1,407,1241,500]):
      s.leaf===0&&intact(/^(drawer|pull)/)&&free([-375,480,305,375,640,500])
  }
  function press(joint:Joint,fit:()=>boolean,route=0){
    if(motion||!can(joint)||!(route>=0&&route<=1770))return false
    const from=s[joint],max={height:1080,leaf:90,drawer:195}[joint]
    const to=s.target[joint]??(from===max?joint==='height'?base():0:max)
    const start=now+Math.max(300,Math.ceil(route/1.28))+150
    motion={joint,from,to,start,end:start+Math.abs(to-from)*(joint==='height'?25:400/max),contact:false,fit}
    serial++;emit('begin',joint);return true
  }
  function stop(){
    if(!motion)return
    if(motion.contact&&motion.joint==='height')emit('silence')
    motion=undefined;change(s);emit('cancel')
  }
  function drive(){
    const m=motion
    if(!m)return
    const {joint,start,end,to,from}=m
    if(!can(joint))return stop()
    if(now<start)return
    if(!m.contact){
      if(!m.fit()){emit('miss');return stop()}
      m.contact=true;s.target[joint]=to;emit('contact',joint)
      if(joint==='height')emit('motor')
    }
    const u=Math.min(1,(now-start)/(end-start||1))
    s[joint]=from+(to-from)*(joint==='height'?u:u*u*(3-2*u))
    if(now>=end){
      s[joint]=to;delete s.target[joint];motion=undefined
      if(joint==='height')emit('silence')
      emit('latch',joint);emit('commit',to);emit('finish');change(s)
    }
  }
  function permitted(a:Worker){
    return assignment===a.id&&facts.rights&&ready()&&device?.allowed&&device.open&&device.powered&&device.input&&device.ready&&
      device.keys.length&&device.keys.every(Number.isFinite)&&a.hands()
  }
  function work(actor:Worker,duration=60000,leave=false){
    if(job||!permitted(actor)||!Number.isFinite(duration)||duration<=0)return false
    const standing=s.height===1080,settled=actor.seated()
    if(standing?(seated()||s.placement!=='park'||!free([-350,0,-700,350,2000,0])):(!canSit()||!settled&&!actor.begin()))return false
    const settle=now+(standing||settled?0:750),first=settle+150
    job={actor,settle,first,end:first+duration,next:first,leave,standing,device:device!.id}
    serial++;emit('assigned',actor.id)
    if(settle===now)emit('settled')
    return true
  }
  function interrupt(){
    if(!job)return
    if(now<job.settle&&!job.actor.seated())job.actor.release()
    job.leave=false;job.end=Math.min(job.end,now)
    emit('interrupted')
  }
  function draw(){
    const j=job,d=device
    if(!j||!d||!d.keys.length||now<j.settle)return []
    const t=now-j.first,phase=((t%1000)+1000)%1000
    const weight=Math.max(0,Math.min(1,(now-j.settle)/150,(j.end+150-now)/150))
    return (['R','L'] as const).map((side,i)=>{
      const offset=(phase-200*i+1000)%1000
      const distance=Math.min(Math.abs(offset),Math.abs(offset-400),Math.abs(offset-1000))
      const goal=(i?1:-1)*(offset>=200&&offset<700?60:90)
      const key=d.keys.reduce((a,b)=>Math.abs(a-goal)<=Math.abs(b-goal)?a:b)
      const y=s.height+d.y+12*Math.min(1,distance/80)
      const other=d.keys.reduce((a,b)=>Math.abs(a-((i?1:-1)*150-goal))<=Math.abs(b-((i?1:-1)*150-goal))?a:b)
      const blend=offset<200?Math.max(0,(offset-80)/240):offset<400?Math.max(0,(320-offset)/240):
        offset<700?Math.max(0,(offset-480)/440):Math.max(0,(920-offset)/440)
      const error=j.actor.fit(key+(other-key)*blend+(desk==='gaming'?200:0),y,d.z,weight,side)
      return {side,key,error,y}
    })
  }
  function typing(){
    const j=job
    if(!j)return
    if(now<j.end&&(!permitted(j.actor)||device?.id!==j.device||!j.standing&&now>=j.settle&&!j.actor.seated()))interrupt()
    if(now===j.settle&&now<j.end)emit('settled')
    if(now>=j.end+150){
      job=undefined;emit('withdrawn')
      if(j.leave&&!j.standing)j.actor.stand()
      return
    }
    if(now>=j.next&&now<j.end){
      const phase=(j.next-j.first)%1000
      const sample=draw()
      if(!sample.length||sample.some(h=>!(h.error<=2))){emit('miss',sample);interrupt();return}
      emit('work',sample);emit('key',sample[phase/200%2].key)
      j.next+=phase===600?400:200
    }
  }
  function tick(ms:number){
    const until=now+ms
    while(now<until){
      now=Math.min(until,now+10,...[motion?.start,motion?.end,job?.next,job?.end,job&&job.end+150].filter((v):v is number=>v!==undefined&&v>now))
      drive();typing()
    }
  }
  let move:((step:'preview'|'grip'|'place'|'return')=>boolean)|undefined
  function transfer(step:'preview'|'grip'|'place'|'return',receipt:number){
    if(!Number.isSafeInteger(receipt)||receipt<=0||receipt<s.receipt)return false
    if(receipt===s.receipt)return step==='place'&&s.placement==='desk'
    if(step==='place'&&!free([-seats[chair].half,0,-2*seats[chair].out,seats[chair].half,seats[chair].height,0]))return false
    if(!facts.rights||facts.meal||seated()||job||motion||!bearing()||seats[chair].height>1200||stock[chair].grams>20000)return false
    if((step==='preview'||step==='grip')?s.placement!=='park':s.placement!=='held')return false
    if(!move?.(step))return false
    if(step==='preview')return true
    if(step==='grip'&&s.placement==='park')s.placement='held'
    else if(s.placement==='held'&&(step==='place'||step==='return')){
      s.placement=step==='place'?'desk':'park';s.receipt=receipt
    }else return false
    change(s);emit(step,receipt);return true
  }
  function impact(part:string,cp:number){
    if(!Number.isFinite(cp)||cp<0||cp>100||!([...stock[desk].parts,...stock[chair].parts].some(v=>v.id===part)))return false
    const ok=bearing()
    health.set(part,cp)
    if(ok&&!bearing()){
      emit('invalidated',part)
      if(seated()){const resident=job?.actor;job=undefined;resident?.release();drop();emit('handoff')}
    }
    if(motion&&!can(motion.joint))stop()
    if(job&&!ready()&&job.end>now)interrupt()
    return true
  }
  function riding(){
    const contacts=wheels(chair),mass=stock[chair].grams
    return {contacts,mass,inertia:stock[chair].parts.reduce((n,{grams,bounds:b})=>n+grams*((b[0]+b[3])**2+(b[2]+b[5])**2)/4,0),
      supported:bearing(),available:!!contacts.length&&bearing()&&s.placement==='desk'&&!motion,occupied:seated(),id:id+'/'+chair}
  }
  return {busy:()=>!!job,bindMove:(provider:NonNullable<typeof move>)=>{move=provider},s,facts,press,stop,tick,transfer,impact,riding,canSit,can,draw,work,interrupt,mobility,
    assign:(actor:string)=>{assignment=actor},device:(value?:Device)=>{device=value},
    suspend(){stop();job=undefined;return structuredClone(s)},
    inspect:()=>structuredClone({id,now,serial,s,events,facts,health:[...health],device,working:!!job,motion:motion?.joint,
      motor:motion?.joint==='height'&&motion.contact,ready:ready(),access:s.drawer===195&&!motion&&intact(/^drawer/),seat:canSit()})}
}
export type Station=ReturnType<typeof station>
