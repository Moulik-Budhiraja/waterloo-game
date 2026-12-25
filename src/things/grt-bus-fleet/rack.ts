import type {access} from './access.ts'

export type Cycle={id:string,owner:string,kg:number,wheel:number,base:number,tyre:number,bars:number,
  kind:'ordinary'|'assist'|'cargo'|'motor',condition:number,controller?:string,mounted?:boolean,rating?:number,panniers?:number}
type Load={actor:string,bike:Cycle}
export type RackCommand={actor:string,action:'signal'|'handle'|'load'|'unload'|'cancel'|'clear'|'break'|'cabin'|'leave'|'handback',
  bike?:Cycle,slot?:number,blocked?:boolean,standing?:boolean,aisle?:boolean}
type Stroke={actor:string,slot:number,load?:Load,down:boolean,reverse:boolean,duration:number,t:number,valid:()=>boolean}
export function fits(b:Cycle,ion:boolean){
  return !!b.id&&!!b.owner&&[b.kg,b.wheel,b.base,b.tyre,b.bars,b.rating??25].every(v=>Number.isFinite(v)&&v>0)&&
    Number.isFinite(b.condition)&&b.condition>=0&&b.kg<=Math.min(25,b.rating??25)&&
    (b.kind==='ordinary'||ion&&b.kind==='assist')&&b.wheel>=.5&&b.wheel<=.75&&b.base>=.9&&b.base<=1.23&&
    b.wheel+b.base<=2&&b.tyre<=.065&&b.bars<=.72&&(b.panniers??0)>=0&&(b.panniers??0)<=.36
}
export function rack(eq:ReturnType<typeof access>,bumper:number,ion:()=>boolean){
  const slots:(Load|null)[]=[null,null],loose:Load[]=[],notices=new Set<string>()
  const events:{name:string,actor:string,id?:string,time:number}[]=[]
  let hold='',ahead=false,broken=false,down=false,time=0,until=0,stroke:Stroke|undefined
  let rollback=false,blocked=false,inside:Load|undefined,velocity=0
  const pin=bumper+.12
  const stopped=()=>eq.site.brake&&eq.site.speed===0&&eq.site.operator&&eq.site.grant&&eq.site.wheels
  const safe=()=>!broken&&!hold&&!ahead&&!stroke&&(!down||slots.some(Boolean))
  const sync=()=>{eq.site.rackHold=!safe()}
  function emit(name:string,actor:string,id?:string){
    events.push({name,actor,id,time})
    if(events.length>64)events.shift()
    sync()
    return true
  }
  function cancel(actor:string){
    if(!stroke||stroke.actor!==actor||rollback)return false
    if(stroke.t<=.2){stroke=undefined;blocked=false}
    else rollback=true
    return emit('cancel',actor)
  }
  function operate(q:RackCommand,valid=()=>true){
    const {action,actor,bike}=q
    if(!actor||bike&&(bike.mounted||(bike.controller??bike.owner)!==actor))return false
    if(action==='handback'){
      for(const l of slots)if(l&&!notices.has(l.bike.id)){notices.add(l.bike.id);emit('left-property',l.actor,l.bike.id)}
      return true
    }
    if(action==='break'){
      if(broken)return false
      broken=true;stroke=undefined;rollback=blocked=false;velocity=eq.site.speed;hold='';ahead=false
      for(const l of slots)if(l)loose.push(l)
      slots.fill(null)
      return emit('detached',actor)
    }
    if(action==='cancel')return cancel(actor)
    if(!stopped()||q.blocked||!valid())return false
    if(action==='leave'&&inside?.actor===actor){
      eq.banks.left.occupied=eq.banks.left.cycle=false
      inside=undefined
      return emit('returned',actor)
    }
    if(action==='cabin'){
      const bank=eq.banks.left
      if(!bike||inside||!q.standing||!q.aisle||bank.fraction!==1||bank.target!==1||bank.chair||bank.occupied||
        bike.kind!=='ordinary'||slots.some(l=>l?.bike.id===bike.id)||(!slots.every(Boolean)&&bike.wheel>=.5&&bike.base>=.9)||
        !(bike.wheel>0&&bike.base>0)||!fits({...bike,wheel:Math.max(.5,bike.wheel),base:Math.max(.9,bike.base)},false))return false
      bank.occupied=true;bank.cycle=true;inside={actor,bike:{...bike}}
      return emit('cabin',actor,bike.id)
    }
    if(broken||stroke||action!=='clear'&&time+1e-8<until)return false
    if(action==='signal'){
      if(hold&&ahead&&hold!==actor)return false
      hold=actor;ahead=true
      return emit('hold',actor)
    }
    if(action==='clear'){
      if(actor!==hold)return false
      ahead=false
      if(!down||slots.some(Boolean))hold=''
      return emit('clear',actor)
    }
    if(hold!==actor)return false
    const slot=q.slot??slots.findIndex(l=>!l)
    const handle=action==='handle'
    if(handle){
      if(slots.some(Boolean))return false
    }else if(!down||slot!==0&&slot!==1)return false
    if(action==='load'){
      // Inner bars must clear the nose. At the outer bar station the
      // opposed bicycle presents its rear wheel, not a second handlebar.
      if(bike&&(slot===0&&bike.bars/2>.32||slots.some(l=>l&&
        (bike.bars+l.bike.tyre>.78||l.bike.bars+bike.tyre>.78))))return false
      if(!bike||!fits(bike,ion())||slot!==slots.findIndex(l=>!l)||inside?.bike.id===bike.id||
        slots.some(l=>l?.bike.id===bike.id||l?.actor===actor))return false
    }else if(action==='unload'){
      if(slots[slot]?.actor!==actor||bike)return false
    }else if(!handle)return false
    stroke={actor,slot:handle?-1:slot,load:handle?undefined:slots[slot]??{actor,bike:{...bike!}},
      down,reverse:action==='unload',duration:handle?.9:1.2,t:0,valid}
    ahead=true
    return emit(action,actor,bike?.id)
  }
  function fraction(s:Stroke){return Math.max(0,Math.min(1,(s.t-.2)/s.duration))}
  function tip(f:number){return {u:pin+.76*Math.sin(f*Math.PI/2),h:.58+.76*Math.cos(f*Math.PI/2)}}
  function obstructed(s:Stroke,f:number){
    const p=tip(s.down?1-f:f)
    return eq.boxes.some(b=>{
      if(s.load)return Math.abs(b.v)>1.04?false:
        b.u+b.du/2>pin&&b.u-b.du/2<pin+.96&&b.h+b.dh/2>.45&&b.h-b.dh/2<1.75
      const u=p.u-pin,h=p.h-.58
      const t=Math.max(0,Math.min(1,((b.u-pin)*u+(b.h-.58)*h)/.76**2))
      return Math.abs(b.v)<1.025+b.dv/2&&Math.abs(pin+t*u-b.u)<.02+b.du/2&&Math.abs(.58+t*h-b.h)<.02+b.dh/2
    })
  }
  function tick(dt:number){
    if(!Number.isFinite(dt)||dt<=0)return
    if(stroke&&dt>.00501){for(let d=dt;d>1e-9;d-=.005)tick(Math.min(.005,d));return}
    time+=dt
    const s=stroke
    if(!s)return
    if(!rollback&&(!s.valid()||!stopped()||s.load&&!s.reverse&&!fits(s.load.bike,ion())))cancel(s.actor)
    if(!stroke)return
    const next=s.t+(rollback?-dt:dt)
    blocked=obstructed(s,Math.max(0,Math.min(1,(next-.2)/s.duration)))
    if(blocked){if(!rollback)cancel(s.actor);return}
    s.t=next
    if(rollback){
      if(s.t<=.2+1e-8){stroke=undefined;rollback=false;sync()}
    }else if(s.t+1e-8>=s.duration+.2){
      if(s.load)slots[s.slot]=s.reverse?null:s.load
      else down=!down
      until=time+.15;stroke=undefined
      emit(s.load?s.reverse?'returned':'secured':down?'down':'up',s.actor,s.load?.bike.id)
    }
  }
  function read(){
    const f=stroke?fraction(stroke):0
    const angle=stroke?.slot===-1?down?1-f:f:Number(down)
    const loads=slots.filter(l=>!!l)
    const front=broken?bumper:Math.max(tip(angle).u+.02,...slots.map((l,i)=>l?pin+(i?.59:.2)+l.bike.bars/2:0))
    return {angle,front,tip:tip(angle),down,hold,ahead,broken,blocked,rollback,ready:safe(),slots,inside,loose,velocity,
      kg:loads.reduce((a,l)=>a+l.bike.kg,inside?.bike.kg??0),events,
      motion:stroke&&{slot:stroke.slot,actor:stroke.actor,load:stroke.load,progress:stroke.reverse?1-f:f}}
  }
  const save=()=>({slots,inside,loose,velocity,hold,ahead,broken,down,notices:[...notices]})
  function restore(s:ReturnType<typeof save>){
    ;({inside,velocity,hold,ahead,broken,down}=s)
    slots.splice(0,2,...s.slots)
    loose.splice(0,loose.length,...s.loose)
    notices.clear()
    for(const id of s.notices)notices.add(id)
    sync()
  }
  return {save,restore,operate,read,tick,pin}
}
export type Rack=ReturnType<typeof rack>
