import type {Request} from '../inventory-and-ownership/index.ts'

export const manual:Record<string,string>={hammer:'nail',driver:'screw',wrench:'nut',pliers:'clip',saw:'wood',rake:'leaves',spade:'soil',shovel:'snow'}
export type Pose={x:number,z:number,yaw:number,distance:number}
export type Cell={x:number,z:number,old:number,height:number,time:number,direction:number}
export type State=Pose&{serial:number,joint:number,goal:number,wet:number,results:string[],cells:Record<string,Cell>}
export const initial=():State=>({x:0,z:0,yaw:0,distance:0,serial:0,joint:0,goal:0,wet:0,results:[],cells:{}})
export type Edge='primary'|'E'|'T'|'W'|'A'|'S'|'D'
export type Action='stroke'|'stream'|'deploy'|'transfer'|'control'
export type Event={time:number,id:number,type:string,reason?:string,cells?:string[]}
export type Ports={
  valid:()=>string|undefined
  clear:(p:Pose,joint:number)=>boolean
  fit:(action:Action,phase:number)=>boolean
  target:()=>string|undefined
  grass:(x:number,z:number)=>number|undefined
  apply:(target:string,receipt:string)=>boolean
  preview:(key:Edge)=>Request|false|undefined
  commit:(q:Request)=>boolean
  publish:(e:Event)=>void
  checkpoint:()=>void
}
type Run={action:Action,id:number,start:number,contact:number,end:number,next:number,origin:number,goal:number,
  request?:Request,target?:string,last?:string,streak:number,done:boolean,miss:boolean}
const wheels=['rider','push','snow','barrow']
export function work(model:string,state:State,ports:Ports,attached=false){
  let now=0,run:Run|undefined,power=false,controlled=attached,blocked=false,notifying=false
  let throttle=0,steer=0
  const keys=new Set<Edge>(),rider=model==='rider'
  const pending=new Map<string,Cell>()
  function emit(type:string,reason?:string,cells?:string[]){
    notifying=true
    try{ports.publish({time:now,id:run?.id??state.serial,type,reason,cells})}finally{notifying=false}
  }
  function changed(target:string,cells?:string[]){
    const receipt=[model,run!.id,now].join('/')
    if(!ports.apply(target,receipt))return false
    if(cells)for(const key of cells)state.cells[key]=pending.get(key)!
    else if(target==='water')state.wet++
    else state.results.push(target)
    emit('receipt',receipt);emit('change',target,cells);ports.checkpoint()
    return true
  }
  function flush(){
    if(pending.size){
      const ids=[...pending.keys()].sort()
      if(!changed('grass',ids)){pending.clear();cancel('surface');return}
      pending.clear()
    }
  }
  function stop(){
    if(power){power=false;emit('stop')}
    pending.clear()
  }
  function cancel(reason:string){
    if(notifying)return
    stop();keys.clear();steer=throttle=0
    if(run){emit('cancel',reason);run=undefined;ports.checkpoint()}
  }
  function begin(key:Edge,distanceMm=0){
    if(run||notifying)return false
    const issue=ports.valid()
    if(issue||distanceMm<0||distanceMm>1770){emit('refused',issue??'range');return false}
    const deploying=key==='primary'&&(model==='ladder'||model==='snow'&&!controlled||model==='barrow'&&!controlled||model==='hose'&&(!state.joint||ports.target()==='tap'))
    const action:Action=deploying?'deploy':key!=='primary'?wheels.includes(model)&&key==='E'?'control':'transfer':manual[model]?'stroke':'stream'
    const request=ports.preview(key)
    if(request===false||action==='transfer'&&!request||action==='stream'&&wheels.includes(model)&&!controlled){
      emit('refused','authority or support');return false
    }
    const approach=action==='transfer'||action==='control'?controlled||key==='T'?0:Math.max(300,Math.ceil(distanceMm/1.28)):0
    const seat=rider&&action==='control'&&!controlled
    const goal=state.joint>0&&state.joint<1?state.goal:1-state.joint
    const travel=deploying?Math.ceil(400*Math.abs(goal-state.joint)):0
    const contact=now+approach+(seat?250:action==='stroke'?200:150)+travel
    const end=action==='stream'?Infinity:contact+(seat?200:action==='stroke'?600:deploying?300:150)
    run={action,start:now,contact,next:contact,end,id:++state.serial,origin:state.joint,goal,request,
      target:ports.target(),streak:0,done:false,miss:false}
    if(deploying)state.goal=goal
    emit('begin',action)
    return true
  }
  // Rasterise the strip between two transverse lines. Each millisecond the
  // fastest outside edge moves less than 3 mm, including at full steering.
  function sweep(p:Pose,q:Pose){
    const half=rider?.5335:model==='trimmer'?.15:.25
    const side=(a:Pose,x:number,z:number)=>(x-a.x)*Math.sin(a.yaw)-(z-a.z)*Math.cos(a.yaw)
    for(let i=Math.floor((p.x-half-.003)*20);i<=(p.x+half+.003)*20;i++)
      for(let j=Math.floor((p.z-half-.003)*20);j<=(p.z+half+.003)*20;j++){
        const x=(i+.5)/20,z=(j+.5)/20
        if(side(p,x,z)<0||side(q,x,z)>=0)continue
        const lateral=(x-p.x)*Math.cos(p.yaw)+(z-p.z)*Math.sin(p.yaw)
        if(lateral< -half||lateral>=half)continue
        const id=i+','+j,old=state.cells[id]?.height??ports.grass(x,z)
        if(old!==undefined&&old>50&&!pending.has(id))pending.set(id,{x,z,old,height:50,direction:p.yaw,time:now})
      }
  }
  function move(){
    if(!controlled||!throttle||blocked)return
    const ds=throttle*(throttle<0?.5:1)*(rider?.0015:.00081),angle=ds*steer/(rider?2:1.25)
    const mid=state.yaw+angle/2
    const q={x:state.x+ds*Math.sin(mid),z:state.z-ds*Math.cos(mid),yaw:state.yaw+angle,distance:state.distance+ds}
    if(!ports.clear(q,state.joint)){
      blocked=true;flush();cancel('sweep');return
    }
    if(power&&ds>0&&['push','rider','trimmer'].includes(model))sweep(state,q)
    Object.assign(state,q)
  }
  function sample(r:Run){
    if(!power){power=true;emit('contact');emit('start')}
    r.next+=50
    flush()
    if(!run||!['drill','chainsaw','hose'].includes(model)||r.done)return
    const target=ports.target()
    if(!target){
      if(!r.miss)emit('miss')
      r.miss=true;r.streak=0;return
    }
    r.miss=false
    r.streak=r.last===target?r.streak+1:1;r.last=target
    if(model==='hose'&&state.wet>=10)return
    if(model==='hose'||r.streak===9){
      if(!changed(target))cancel('target')
      else r.done=model!=='hose'
    }
  }
  function boundary(){
    const r=run
    if(!r)return
    const issue=ports.valid()
    if(issue){cancel(issue);return}
    if(r.action==='deploy'&&now>=r.start+150&&now<=r.contact){
      if(now===r.start+150){
        if(!ports.fit(r.action,0)){cancel('grip');return}
        emit('grip')
      }
      const t=(now-r.start-150)/Math.max(1,r.contact-r.start-150)
      const joint=r.origin+(r.goal-r.origin)*t
      if(!ports.clear(state,joint)){cancel('sweep');return}
      state.joint=joint
    }
    if(now===r.next){
      if(!ports.fit(r.action,1)){cancel('grip');return}
      if(r.action==='stream'){sample(r);return}
      if(r.request&&!ports.commit(r.request)){state.joint=r.origin;cancel('revision');return}
      if(r.action==='control'){controlled=!controlled;if(!controlled)throttle=steer=0}
      if(r.action==='stroke'){
        if(!r.target||ports.target()!==r.target)emit('miss')
        else {emit('contact');if(!changed(r.target)){cancel('target');return}}
      }else{emit('contact');emit('receipt',r.action);ports.checkpoint()}
      emit('recover')
    }
    if(now===r.end){emit('finish');run=undefined}
  }
  // Edges at t are applied before that instant's contact. Motion through
  // [t-1,t) still belongs to the old steering and throttle.
  function advanceTo(ms:number,before?:()=>void){
    if(notifying||!Number.isSafeInteger(ms)||ms<now)throw Error('Invalid equipment clock')
    while(now<ms){
      now++;move()
      if(now===ms&&before)before()
      boundary()
      if(!run&&(!controlled||!throttle)&&!before)now=ms
    }
  }
  function input(ms:number,key:Edge,down:boolean,distanceMm=0){
    if(notifying)return false
    let accepted=false
    function edge(){
      if(keys.has(key)===down)return
      if(down)keys.add(key);else keys.delete(key)
      if(['W','S','A','D'].includes(key)){
        stick(+keys.has('W')- +keys.has('S'),+keys.has('D')- +keys.has('A'))
        if(!throttle)ports.checkpoint()
        accepted=controlled
      }else if(down)accepted=begin(key,distanceMm)
      else if(key==='primary'&&run?.action==='stream'&&!Number.isFinite(run.end)){
        flush();stop()
        if(run){run.next=Infinity;run.end=now+150;emit('recover');accepted=true}
      }
    }
    if(ms===now)edge();else advanceTo(ms,edge)
    return accepted
  }
  function stick(forward:number,turn:number){
    throttle=Math.max(-1,Math.min(1,forward));steer=Math.max(-1,Math.min(1,turn));blocked=false
  }
  function inspect(){
    const r=run
    return {now,power,controlled,blocked,throttle,action:r?.action,streak:r?.streak??0,
      phase:!r?0:now<=r.contact?(now-r.start)/(r.contact-r.start):Math.max(0,1-(now-r.contact)/(r.end-r.contact))}
  }
  return {input,advanceTo,cancel,inspect,stick,begin,state}
}
export type Work=ReturnType<typeof work>
