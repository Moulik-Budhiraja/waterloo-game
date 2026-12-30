export type Kind='stand'|'double'|'single'|'bell'|'large'|'horn'|'strobe'|'detector'|'domestic'
export type Point={x:number,y:number,z:number}
export type Mount={id:string,building:number,level:number,parent:string,circuit:string,kind:Kind,point:Point,base:Point,yaw:number}
export type Resident={id:string,x:number,z:number,seated:boolean,mobile:boolean,outside:boolean,job?:string}
export type Node={x:number,z:number,id:string,links:string[],exit?:string,stairs?:boolean}
export type Routes={scan?:()=>void,walk?:(r:Resident,dt:number)=>boolean,nodes:Node[],people:Resident[],open:(a:Node,b:Node,r:Resident)=>boolean,move:(r:Resident)=>void}
type Device=Mount&{condition:'intact'|'impaired'|'detached'|'removed',latched:boolean,smoke:number,heat:number,
  detected:boolean,pending:number,sample:number,revision:number}
type Journey={id:string,started:number,stranded:boolean,next:number,goal:string,job?:string}
type Panel={id:string,building:number,mode:'idle'|'test'|'alarm'|'silenced',power:'supplied'|'backup'|'absent',
  since:number,safe:number,revision:number,causes:string[],journeys:Journey[],legacy:boolean}
export type State={version:1,time:number,sequence:number,devices:Device[],panels:Panel[]}
type Fact={sequence:number,time:number,published:number,event:string,circuit:string,building:number,level:number|null,
  revision:number,device:string|null,point:Point|null,actor:string|null,old:unknown,value:unknown,causes:string[]}
const eps=1e-9
const distance=(a:{x:number,z:number},b:{x:number,z:number})=>Math.hypot(a.x-b.x,a.z-b.z)
const copy=<T>(v:T):T=>structuredClone(v)
const byId=(a:{id:string},b:{id:string})=>a.id<b.id?-1:a.id>b.id?1:0
export function route(graph:Routes,r:Resident){
  const nodes=graph.nodes,queue=nodes.map(node=>({node,path:[node],cost:Infinity}))
  const start={...r,links:[]}
  for(const row of queue)if(graph.open(start,row.node,r))row.cost=distance(r,row.node)
  while(queue.length){
    queue.sort((a,b)=>a.cost-b.cost||byId(a.node,b.node))
    const best=queue.shift()!
    if(!Number.isFinite(best.cost))break
    const hold=nodes.find(n=>n.id===best.node.exit)
    if(hold&&graph.open(best.node,hold,r))return {path:best.path,hold}
    for(const row of queue){
      if(!best.node.links.includes(row.node.id)||!graph.open(best.node,row.node,r))continue
      const cost=best.cost+distance(best.node,row.node)
      if(cost<row.cost){row.cost=cost;row.path=[...best.path,row.node]}
    }
  }
}
export function create(saved?:State){
  const state:State=saved?copy(saved):{version:1,time:0,sequence:0,devices:[],panels:[]}
  const listeners=new Set<(e:Fact)=>void>(),routes=new Map<string,Routes>()
  const panel=(id:string)=>state.panels.find(p=>p.id===id)
  const find=(id:string)=>state.devices.find(d=>d.id===id)
  const members=(p:Panel)=>state.devices.filter(d=>d.circuit===p.id)
  let owner:((e:Fact)=>void)|undefined
  function emit(p:Panel,event:string,old:unknown,value:unknown,d?:Device,actor:string|null=null){
    const fact={sequence:++state.sequence,time:state.time,published:state.time,event,circuit:p.id,building:p.building,
      level:d?.level??null,device:d?.id??null,point:d?.point??null,revision:p.revision,causes:[...p.causes],actor,old,value}
    for(const fn of [...listeners,owner])try{fn?.(copy(fact))}catch{/* Observers cannot interrupt a committed action. */}
  }
  function ensure(id:string,building:number){
    const old=panel(id)
    if(old)return old
    const p:Panel={id,building,power:'supplied',mode:'idle',since:0,revision:0,safe:0,causes:[],journeys:[],legacy:false}
    state.panels.push(p)
    return p
  }
  function mount(m:Mount){
    if(!m.id||!m.circuit||!m.parent||![m.point.x,m.point.y,m.point.z,m.base.x,m.base.y,m.base.z,m.yaw,m.building,m.level].every(Number.isFinite))throw Error('Invalid mount')
    if(find(m.id))return
    if(panel(m.circuit)&&panel(m.circuit)!.building!==m.building)throw Error('Conflicting building')
    const p=ensure(m.circuit,m.building)
    const d:Device={...copy(m),condition:'intact',revision:1,latched:false,detected:false,pending:0,smoke:0,heat:20,sample:0}
    state.devices.push(d);state.devices.sort(byId);emit(p,'ready',null,d.kind,d)
  }
  function enroll(p:Panel){
    if(owner||p.legacy)return
    const g=routes.get(p.id)
    if(!g)return
    g.scan?.()
    for(const r of g.people)if(!r.outside&&!p.journeys.some(j=>j.id===r.id)){
      r.seated=false
      p.journeys.push({id:r.id,started:state.time,stranded:false,next:0,goal:'',...(r.job?{job:r.job}:{})})
      g.move(r);emit(p,'evacuate',null,r.id,undefined,r.id)
    }
  }
  function trip(p:Panel,ids:string[]){
    const fresh=ids.filter(id=>!p.causes.includes(id)).sort()
    if(!fresh.length||p.power==='absent')return
    const old=p.mode
    if(old==='idle'||old==='test'){p.since=state.time;p.revision++}
    p.mode='alarm';p.safe=0;p.causes.push(...fresh);p.causes.sort()
    emit(p,'fireChanged',old,p.mode);enroll(p)
  }
  function pull(id:string,actor:string,revision:number){
    const d=find(id)
    if(!d||d.revision!==revision||d.condition!=='intact'||d.latched||!['double','single'].includes(d.kind))return false
    d.latched=true;d.revision++
    const p=panel(d.circuit)!
    emit(p,'pulled',false,true,d,actor);trip(p,[id]);return true
  }
  function hazard(id:string,time:number,smoke:number,heat:number){
    const d=find(id)
    if(!d||![time,smoke,heat].every(Number.isFinite)||time<d.sample||Math.abs(time-state.time)>eps||smoke<0||smoke>1)return false
    d.sample=time;d.smoke=smoke;d.heat=heat
    if(d.detected?smoke>=.1:smoke<.3)d.pending=0
    return true
  }
  function travel(p:Panel,dt:number){
    if(owner||p.legacy)return true
    enroll(p)
    const g=routes.get(p.id)
    if(!g)return !p.journeys.length
    let clear=true
    for(const j of p.journeys){
      const r=g.people.find(r=>r.id===j.id)
      if(!r){clear=false;continue}
      if(!r.outside)clear=false
      if(state.time+eps<j.started+.5||state.time+eps<j.next)continue
      if(g.walk){
        if(r.mobile&&g.walk(r,dt)){j.stranded=false;continue}
        if(!j.stranded)emit(p,'stranded',null,{x:r.x,z:r.z},undefined,r.id)
        j.stranded=true;j.next=state.time+1;continue
      }
      const hold=g.nodes.find(n=>n.id===j.goal)
      const path=r.outside&&hold?{path:[],hold}:r.mobile?route(g,r):undefined
      if(!path){
        if(!j.stranded)emit(p,'stranded',null,{x:r.x,z:r.z},undefined,r.id)
        j.stranded=true;j.next=state.time+1;continue
      }
      j.stranded=false;j.goal=path.hold.id
      let budget=dt*1.6
      for(const n of [...path.path,path.hold]){
        const length=distance(r,n)
        if(length>budget+eps){r.x+=(n.x-r.x)*budget/length;r.z+=(n.z-r.z)*budget/length;break}
        r.x=n.x;r.z=n.z;budget=Math.max(0,budget-length)
        if(n.exit)r.outside=true
      }
      g.move(r)
    }
    return clear
  }
  function safe(p:Panel){return !p.legacy&&members(p).every(d=>d.smoke<.1&&d.heat<68&&!d.detected&&d.condition==='intact')}
  function change(p:Panel,mode:Panel['mode']){
    const old=p.mode;p.mode=mode
    if(mode==='idle'){p.causes=[];p.safe=0;p.journeys=[]}
    emit(p,mode==='idle'?'cleared':'fireChanged',old,mode)
  }
  function step(dt:number){
    const clear=new Map<Panel,boolean>()
    for(const p of state.panels)if(p.mode==='alarm'||p.mode==='silenced')clear.set(p,travel(p,dt)&&safe(p))
    state.time=Math.round((state.time+dt)*1e10)/1e10
    for(const p of state.panels){
      const causes:string[]=[]
      for(const d of members(p)){
        if(p.power==='absent'||d.condition!=='intact'||!['detector','domestic'].includes(d.kind))continue
        if(d.detected?d.smoke<.1:d.smoke>=.3)d.pending+=dt
        if(d.pending+eps>=(d.detected?10:2)){
          d.pending=0;d.detected=!d.detected;d.revision++
          emit(p,'smokeChanged',!d.detected,d.detected,d)
          if(d.detected)causes.push(d.id)
        }
      }
      trip(p,causes)
      if(p.mode==='test'&&state.time+eps>=p.since+60)change(p,'idle')
      if(!owner&&clear.has(p)){
        p.safe=clear.get(p)?p.safe+dt:0
        if(p.safe+eps>=60){
          for(const d of members(p))if(d.latched){d.latched=false;d.revision++}
          if(p.mode==='alarm')change(p,'silenced')
          change(p,'idle')
        }
      }
    }
  }
  function advance(seconds:number){
    if(!Number.isFinite(seconds)||seconds<=0)return
    if(!state.devices.length&&!state.panels.some(p=>p.mode!=='idle')){
      state.time=Math.round((state.time+seconds)*1e10)/1e10
      return
    }
    while(seconds>eps){const dt=Math.min(.01,seconds);step(dt);seconds-=dt}
  }
  function legacy(phase?:string){
    if(phase!=='fire'&&phase!=='alarm'&&!panel('lester'))return
    const p=ensure('lester',2100280112)
    if(phase==='fire'||phase==='alarm'){p.legacy=true;trip(p,['kitchen'])}
    else if(p.legacy){p.legacy=false;p.causes=p.causes.filter(c=>c!=='kitchen');if(!p.causes.length)change(p,'idle')}
  }
  function test(id:string){
    const p=panel(id)
    if(!p||p.mode!=='idle'||p.power==='absent')return false
    p.since=state.time;change(p,'test');return true
  }
  function condition(id:string,value:Device['condition']){
    const d=find(id)
    if(!d)return false
    d.condition=value;d.revision++;d.pending=0
    emit(panel(d.circuit)!,value==='intact'?'ready':'removed',null,value,d);return true
  }
  return {mount,pull,advance,legacy,test,sampleHazard:hazard,get time(){return state.time},
    dropRoutes:(id:string)=>routes.delete(id),setRoutes:(id:string,g:Routes)=>routes.set(id,g),save:()=>copy(state),snapshot:(id:string)=>copy(panel(id)),
    devices:(building:number,level?:number)=>copy(state.devices.filter(d=>d.building===building&&(level===undefined||d.level===level))),
    device:(id:string)=>copy(find(id)),occupiedMounts:(parent:string,level:number)=>copy(state.devices.filter(d=>d.parent===parent&&d.level===level)),
    observe(fn:(e:Fact)=>void){listeners.add(fn);return ()=>listeners.delete(fn)},
    damagePart:(id:string,detach=false)=>condition(id,detach?'detached':'impaired'),repairPart:(id:string)=>condition(id,'intact'),
    setUtility(id:string,power:Panel['power']){
      const p=panel(id)
      if(!p||!['supplied','backup','absent'].includes(power))return false
      if(p.power===power)return true
      p.power=power
      for(const d of members(p))d.pending=0
      trip(p,members(p).filter(d=>d.latched||d.detected).map(d=>d.id));return true
    },
    bindOwner(domain:'fire',fn:(e:Fact)=>void){
      if(owner||domain!=='fire')throw Error('Unavailable domain')
      owner=fn
      return {snapshot:copy(state),release(){if(owner===fn)owner=undefined},
        command(id:string,revision:number,op:'silence'|'clear'|'resetStation'|'test',station?:string){
          const p=panel(id)
          if(!p||owner!==fn||p.revision!==revision)return false
          if(op==='test')return test(id)
          if(op==='silence'&&p.mode==='alarm')change(p,'silenced')
          else if(op==='clear'&&p.mode==='silenced'&&safe(p)&&!members(p).some(d=>d.latched))change(p,'idle')
          else if(op==='resetStation'&&station){
            const d=find(station)
            if(!d||d.circuit!==id||!d.latched||d.condition!=='intact')return false
            d.latched=false;d.revision++
          }else return false
          return true
        }}
    }}
}
export type Fire=ReturnType<typeof create>
