import {wheelchair} from '../../boarding.ts'
import type {Shift} from '../../ion.ts'

// Coach coordinates are metres from the unsprung datum. The landing is
// supplied by the stand (or the isolated test apron), never by weather.
export type Box={u:number,v:number,h:number,du:number,dv:number,dh:number}
type Load={width:number,length:number,kg:number,grade?:number}
export type Control='rear'|'open'|'lower'|'raise'|'deploy'|'close'|'stow'|'retry'|'cross'|'fold'|'unfold'|'park'|'belt'|'lock'|'release'|'leave'
type Side='left'|'right'
const bank=()=>({fraction:0,target:0,occupied:false,cycle:false,chair:false,belt:false,locked:false})
const step=(x:number,to:number,d:number)=>Math.abs(x-to)<d+1e-9?to:x+Math.sign(to-x)*d
// Distinguish the low blade edge rails from the door jambs, whose
// bottom vertices also sit just below the nominal .356 deck.
export function fitting(x:number,y:number,u:number){
  if(y<.3555||y<.3575&&Math.abs(Math.abs(u-5.278)-.3775)<.003)return 'blade'
  if(u>0&&u<2.1)return (y>.9?'belt-':'seat-')+(x>0?'left':'right')
  return u>5.278?'nose':u>0?'front':u>-1.551?'exit':'rear'
}
export function leaf(f:number){
  return {out:.09*Math.min(1,f/.2),slide:.574*Math.max(0,(f-.2)/.8)}
}
export function access(w:number){
  const banks={left:bank(),right:bank()}
  const site={automatic:true,manualRear:false,grant:true,brake:true,speed:0,wheels:true,operator:true,firm:true,curb:.118,gap:.17,
    step:0,area:2,gapGrant:true,power:true,hold:false,rackHold:false,drive:true}
  let rearDoor=0,released=false,knee=0,door=0,ramp=0,low=false,open=false,deploy=false,blocked='',crossing=0,passenger=false
  let bay:Side='left',load:Load|undefined
  const boxes:Box[]=[]
  const stopped=()=>site.grant&&site.brake&&site.speed===0&&site.wheels&&site.operator&&site.power
  const landing=()=>site.firm&&site.gap>=0&&site.gap<=.2&&Math.abs(site.step)<=.01
  const rise=()=>.254-site.curb
  const safe=()=>landing()&&site.area>=1.5&&Math.abs(rise())<=1.22/Math.sqrt(37)
  const run=()=>safe()?Math.sqrt(1.22**2-rise()**2):0
  const angle=(f:number)=>f*(Math.PI+Math.asin(rise()/1.22))
  function tip(f:number){
    return {v:w-1.22*Math.cos(angle(f)),h:.254+1.22*Math.sin(angle(f))}
  }
  function bladeHit(f:number){
    const {v,h}=tip(f)
    // Intersect the entire blade segment with each expanded obstacle.
    return boxes.some(b=>{
      if(Math.abs(b.u-5.278)>.38+b.du/2)return false
      let lo=0,hi=1
      for(const [x,d,e] of [[b.v-w,v-w,b.dv/2+.02],[b.h-.254,h-.254,b.dh/2+.02]]){
        if(Math.abs(d)<1e-9){if(Math.abs(x)>e)return false;continue}
        lo=Math.max(lo,(x-Math.sign(d)*e)/d)
        hi=Math.min(hi,(x+Math.sign(d)*e)/d)
      }
      return lo<=hi
    })
  }
  function doorHit(f:number,u:number){
    const {out,slide}=leaf(f)
    return boxes.some(b=>Math.abs(b.v-w+.035-out)<.04+b.dv/2&&b.h+b.dh/2>.254&&b.h-b.dh/2<2.456&&
      Math.abs(Math.abs(b.u-u)-.287-slide)<.29+b.du/2)
  }
  function inWay(){
    return boxes.some(b=>Math.abs(b.v-w)<.18+b.dv/2&&[5.278,-1.551].some(u=>Math.abs(b.u-u)<.574+b.du/2))
  }
  function foldHit(side:Side){
    return boxes.some(b=>Math.abs(b.u-1.064)<.98+b.du/2&&Math.abs(b.v-(side==='left'?-.79:.79))<.38+b.dv/2&&b.h-b.dh/2<1.4)
  }
  const capacity=()=>40-Object.values(banks).filter(b=>b.fraction||b.target).length*3-Number(banks.left.cycle)
  const passage=()=>stopped()&&landing()&&!blocked&&door===1&&open&&low&&knee===1&&
    (deploy?ramp===1&&safe():!ramp&&Math.abs(rise())<=.2)
  function operate(action:Control,side:Side='left',device?:Load){
    if(!stopped()||!Object.hasOwn(banks,side))return false
    const b=banks[side]
    switch(action){
      case 'rear':
        if(!low||knee!==1||!landing()||blocked||rearDoor||open&&!site.manualRear)return false
        released=true;break
      case 'lower': low=true;break
      case 'raise': if(open||door||released||rearDoor||deploy||ramp)return false;low=false;break
      case 'open':
        if(!landing()||Math.abs(rise())>.2||ramp)return false
        open=low=true;break
      case 'deploy':
        if(!safe()||crossing)return false
        deploy=open=low=true;break
      case 'close': case 'stow':
        if(crossing||inWay()||ramp&&bladeHit(ramp))return false
        released=deploy=open=low=false;break
      case 'retry': if(!blocked||!landing()||(deploy&&!safe()))return false;break
      case 'cross':
        if(!device||!passage()||!deploy||crossing||passenger||b.fraction!==1||!b.target||b.chair||b.occupied||foldHit(side)||
          ![device.width,device.length,device.kg,device.grade??1].every(x=>Number.isFinite(x)&&x>0)||
          device.width>.75||device.length>1.65||device.kg>272||Math.abs(rise())/run()>(device.grade??1))return false
        crossing=14;bay=side;load={...device};return true
      case 'fold': case 'unfold':
        if(b.occupied||b.chair||crossing&&bay===side||foldHit(side))return false
        b.target=action==='fold'?1:0;return true
      case 'park':
        if(b.fraction!==1||!b.target||b.chair||b.occupied||crossing||foldHit(side))return false
        b.chair=b.locked=true;return true
      case 'lock': if(!b.chair)return false;b.locked=true;return true
      case 'belt': if(!b.chair||!b.locked)return false;b.belt=true;return true
      case 'release': b.belt=false;return true
      case 'leave':
        if(!b.chair||b.belt)return false
        b.chair=b.locked=false
        if(bay===side){passenger=false;load=undefined}
        return true
      default:return false
    }
    blocked=''
    return true
  }
  function tick(dt:number){
    if(!stopped()||!Number.isFinite(dt)||dt<=0)return
    // Bound tip travel at each sweep sample to under 7 mm, even on a long frame.
    for(let left=dt;left>1e-10;left-=.005){
      const d=Math.min(left,.005)
      for(const side of ['left','right'] as const){
        const b=banks[side]
        if(b.target!==b.fraction&&!b.occupied&&!foldHit(side))b.fraction=step(b.fraction,b.target,d/.8)
      }
      if(blocked)continue
      if(crossing){
        if(!safe()||foldHit(bay)||bladeHit(1))continue
        crossing=step(crossing,0,d)
        if(!crossing){banks[bay].chair=passenger=true}
        continue
      }
      if((deploy&&door===1&&knee===1)||(!deploy&&ramp)){
        if(ramp===Number(deploy))continue
        const next=step(ramp,Number(deploy),d/3)
        if(!safe()||bladeHit(next)){blocked='ramp';continue}
        ramp=next
        continue
      }
      if(open&&!landing()){blocked='landing';continue}
      const rear=step(rearDoor,Number(open&&!site.manualRear||released),d)
      if(rear!==rearDoor&&doorHit(rear,-1.551)){
        if(open&&!site.manualRear||released)blocked='door'
        else open=low=true
        continue
      }
      rearDoor=rear
      const next=step(door,Number(open),d)
      if(next!==door&&doorHit(next,5.278)){
        if(open)blocked='door'
        else open=low=true
        continue
      }
      door=next
      knee=step(knee,Number(low),d/1.5)
    }
  }
  function position(){
    if(!crossing&&!banks.left.chair&&!banks.right.chair)return
    const side=crossing?bay:banks.left.chair?'left':'right'
    const progress=1-crossing/14
    const p=wheelchair(progress,site.curb)
    // Adapt the final turn to the new pad centres. Mirror only inside
    // the cabin so both approaches use the same curb-side threshold.
    const turn=Math.max(0,Math.min(1,(progress*14-7.4)/2.8))
    const u=p.x+turn*.554
    const v=turn===1?(side==='left'?-1:1)*p.z*.79/.81:p.z
    const fraction=v>w&&run()?Math.min(1,(v-w)/run()):0
    const h=.356-knee*(.051+.051*(u+1.551)/6.829)-fraction*rise()
    return {u,v,h,heading:turn===1&&side==='left'?Math.PI-p.heading:p.heading}
  }
  function read(){
    const sealed=!rearDoor&&!released&&!door&&!knee&&!ramp&&!open&&!low&&!deploy&&!blocked&&!crossing
    const ready=sealed&&!inWay()&&site.drive&&site.gapGrant&&!site.hold&&!site.rackHold&&site.wheels&&site.operator&&
      Object.values(banks).every(b=>b.target===b.fraction&&(!b.chair||b.locked&&b.belt))
    const remaining=blocked?null:crossing+(deploy?Math.max(1-door,(1-knee)*1.5)+(1-ramp)*3:
      ramp*3+Math.max(Math.abs(Number(open)-door),Math.abs(Number(open&&!site.manualRear||released)-rearDoor),Math.abs(Number(low)-knee)*1.5))
    return {device:position(),knee,door,rearDoor,released,ramp,blocked,crossing,passenger,load:load&&{...load},sealed,ready,remaining,passage:passage(),
      front:.356-.102*knee,rear:.356-.051*knee,angle:angle(ramp),rise:rise(),run:run(),tip:tip(ramp),
      capacity:capacity(),left:{...banks.left},right:{...banks.right},open,deploy,low}
  }
  const save=()=>({rearDoor,released,knee,door,ramp,low,open,deploy,blocked,crossing,passenger,bay,load,banks,hold:site.hold,manualRear:site.manualRear})
  function restore(s:ReturnType<typeof save>){
    ;({rearDoor,released,knee,door,ramp,low,open,deploy,blocked,crossing,passenger,bay,load}=s)
    Object.assign(banks.left,s.banks.left)
    Object.assign(banks.right,s.banks.right)
    site.hold=s.hold
    site.manualRear=s.manualRear
  }
  return {save,restore,site,boxes,banks,operate,tick,read,tip,passage,capacity}
}
export type Equipment=ReturnType<typeof access>

// The scheduled service window stays open while the moving blade temporarily
// closes the passage. Actual admission still requires the finished crossing.
export function rampControl(eq:Equipment,shift:Shift|undefined,p:Parameters<Shift['inside']>[0],u:number,v:number){
  const a=eq.read(),clear=Math.abs(u-5.278)>.68||v>2.8
  const boarding=shift?.boarding()
  if(a.blocked==='ramp'){
    // Resume the interrupted direction, including a partially folded blade.
    // tick still checks every increment against the current obstacle boxes.
    if(clear)eq.operate('retry')
  }else if(a.deploy&&!a.blocked){
    const serving=shift?.network?.open??!!boarding
    const exiting=shift?.network?.distance===0&&!shift.aboard&&shift.inside(p)
    if(a.passage&&v<.94&&shift?.aboard||!serving&&clear&&!exiting)eq.operate('stow')
  }
  return v>1.5&&clear&&!!(a.passage||a.blocked)&&!!boarding
}
