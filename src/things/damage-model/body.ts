// Health is independent of animation, inventory, and the optional clinic itinerary.
export const player='player'
export const zones=['head','torso','leftArm','rightArm','leftLeg','rightLeg','systemic'] as const
export type Zone=typeof zones[number]
export const doses={fist:20,counter:20,bite:20,shove:10,slip:10,kick:30,runningPunch:30,
  charged:40,tool:50,projectile:60,glass:5}
export const causes=[...Object.keys(doses),'landing','impact','fire','breath','explicit'] as const
export type Cause=keyof typeof doses|'landing'|'impact'|'fire'|'breath'|'explicit'
export type Vec=[number,number,number]
export type Registration={key:string,owner:string,kind:'player'|'resident'|'animal',maximum:number}
export function animal(key:string,mass:number,owner='animal'):Registration{
  if(!Number.isFinite(mass)||mass<0)throw RangeError('Invalid adult mass')
  return {key,owner,kind:'animal',maximum:mass<10?40:mass<50?60:100}
}
export type Wound={zone:Zone,kind:'bruise'|'cut'|'burn'|'fracture',grade:'light'|'moderate'|'severe',
  incident:string,start?:number,work:number,care:1|2|4}
export type State='standing'|'down'|'unconscious'|'critical'|'dead'
export type Body=Registration & {
  hp:number,revision:number,state:State,wounds:Wound[],due:number|null,grace:number,regen:number,
  last:null|{incident:string,event:string,cause:Cause,actor:string,zone:Zone,point:Vec,normal:Vec,time:number,dose:number}
}
export type Request={producer:string,serial:number,incident:string,target:string,actor:string,revision:number}
export type Contact=Request & {cause:Cause,event:string,point:Vec,normal:Vec,zone:Zone,time:number,bare?:boolean,
  dose?:number,landing?:{drop:number,speed:number},impact?:{mass:number,speed:number,down:boolean,
    otherMass?:number,episode?:string,step?:number,substep?:number,parts?:[string,string],materials?:[string,string],impulse?:number,instigator?:string}}
export const treatments=['snack','cone','solid','drink','rest','firstAid','professional','veterinary'] as const
export type Aid=Request & {cause:typeof treatments[number],receipt:string,minutes?:number}
export type Operation=Contact|Aid
export const count=(n:number,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max
export const nonnegative=(n:number)=>Number.isFinite(n)&&n>=0
export const key=(s:string)=>typeof s==='string'&&s.length>0
export const vector=(v:Vec)=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
export const validRegistration=(r:Registration)=>key(r.owner)&&key(r.key)&&(
  r.key===player?r.kind==='player'&&r.maximum===100:
  r.kind==='resident'?[60,80,100].includes(r.maximum):r.kind==='animal'&&[40,60,100].includes(r.maximum))
export const fresh=(r:Registration):Body=>({key:r.key,owner:r.owner,kind:r.kind,maximum:r.maximum,hp:r.maximum,
  state:'standing',wounds:[],revision:0,due:null,grace:0,regen:0,last:null})
export const view=(b:Body)=>({...b,injured:!!b.wounds.length,low:b.hp>0&&b.hp<=b.maximum/4,
  healthy:b.hp===b.maximum&&!b.wounds.length,fraction:b.hp/b.maximum})
export function landingDose(drop:number,speed:number){
  if(!nonnegative(drop)||!nonnegative(speed))throw RangeError('Invalid landing')
  return speed<7||drop<9?0:drop<12?30:drop<18?60:100
}
export function impactDose(mass:number,speed:number){
  if(!nonnegative(mass)||!nonnegative(speed))throw RangeError('Invalid impact')
  return speed<.75?0:Math.min(200,Math.floor(Math.min(40,speed)*Math.sqrt(Math.min(4000,mass)/60)))
}
export function severity(q:Contact){
  if(q.bare!==undefined&&typeof q.bare!=='boolean'||!key(q.event)||!vector(q.point)||!vector(q.normal)||!zones.includes(q.zone)||!nonnegative(q.time)||
    !causes.includes(q.cause)||[q.dose,q.landing,q.impact].filter(v=>v!==undefined).length>1)return
  if(q.landing!==undefined)return q.cause==='landing'?landingDose(q.landing.drop,q.landing.speed):undefined
  if(q.impact!==undefined){
    const {mass,speed,down,otherMass,episode,step,substep,parts,materials,impulse,instigator}=q.impact
    if(q.cause!=='impact'||typeof down!=='boolean'||otherMass!==undefined&&!nonnegative(otherMass)||
      episode!==undefined&&!key(episode)||step!==undefined&&!count(step)||substep!==undefined&&!nonnegative(substep)||
      impulse!==undefined&&!nonnegative(impulse)||instigator!==undefined&&!key(instigator)||
      [parts,materials].some(pair=>pair!==undefined&&(!Array.isArray(pair)||pair.length!==2||!pair.every(key))))return
    return impactDose(mass,speed)
  }
  if(q.dose!==undefined)return count(q.dose,200)?q.dose:undefined
  if(Object.hasOwn(doses,q.cause))return doses[q.cause as keyof typeof doses]
}
function injure(b:Body,q:Contact,dose:number,minute:number){
  const {zone,cause,incident}=q
  if(zone==='systemic')return
  const kind=cause==='fire'?'burn':['bite','glass','projectile'].includes(cause)?'cut':
    dose>=30&&/(Leg|Arm)$/.test(zone)?'fracture':'bruise'
  const old=b.wounds.find(w=>w.zone===zone&&w.kind===kind)
  const work=kind==='fracture'?20160:dose>=30?10080:dose>=10?2880:360
  const wound:Wound={zone,kind,incident,start:old?.start??minute,work,grade:dose>=30?'severe':dose>=10?'moderate':'light',care:1}
  if(!old)b.wounds.push(wound)
  else{
    if(old.grade==='severe'||old.grade==='moderate'&&wound.grade==='light')wound.grade=old.grade
    wound.work=Math.max(old.work,work)
    Object.assign(old,wound)
  }
}
export function strike(b:Body,q:Contact,dose:number,ms:number,minute:number){
  const self=b.key===player
  if(!dose||b.state==='critical'&&dose<120||b.state==='dead'||self&&(!b.hp||ms<b.grace))return false
  const {cause,incident,event,actor,zone,point,normal,time}=q
  b.last={cause,incident,event,actor,zone,point,normal,time,dose}
  injure(b,q,dose,minute)
  b.hp=Math.max(0,b.hp-dose)
  if(self)b.regen=ms+5500
  else if(b.hp+dose>=b.maximum||b.regen<=minute)b.regen=minute+60
  if(!b.hp){
    if(self){b.state='unconscious';b.due=ms+4000}
    else if(dose>=120){b.state='dead';b.due=null}
    else if(b.state!=='critical'){
      if(b.state!=='unconscious'&&['fist','counter','shove','slip','bite','kick','runningPunch','charged'].includes(cause)){
        b.state='unconscious';b.due=ms+21000
      }else{b.state='critical';b.due=minute+10}
    }
  }else if(b.state==='standing'&&(cause==='landing'?dose>=60:cause==='impact'?q.impact?.down:dose>=30)){
    b.state='down';b.due=ms+2400
  }
  return true
}
export function stand(b:Body,ms:number,minute:number,hp=25){
  if(!b.hp){
    b.hp=hp
    if(b.key===player){b.grace=ms+1000;b.regen=ms+5500}
    else b.regen=minute+60
  }
  b.state='standing';b.due=null
}
function heal(b:Body,minutes:number,rest=false){
  for(const w of b.wounds)w.work=Math.max(0,w.work-Math.min(minutes,w.work)*(rest?1:w.care))
  b.wounds=b.wounds.filter(w=>w.work)
}
export function treat(b:Body,q:Aid,ms:number,minute:number){
  if(b.state==='dead')return
  const care=q.cause==='firstAid'?2:q.cause==='professional'||q.cause==='veterinary'?4:0
  if(!care&&!b.hp)return
  const amount=care===4?40:care===2?10:q.cause==='rest'?Math.floor(q.minutes!/10)*10:
    q.cause==='drink'?0:q.cause==='solid'?10:5
  if(!b.hp)stand(b,ms,minute,b.key===player?Math.max(25,amount):amount)
  else b.hp=Math.min(b.maximum,b.hp+amount)
  if(care)for(const w of b.wounds)if(w.care<care)w.care=care
  if(q.cause==='rest')heal(b,q.minutes!,true)
}
// Due values use the active clock except for critical condition and nonplayer healing.
export function elapse(b:Body,ms:number,minute:number,minutes:number,held:boolean){
  if(b.state==='dead')return
  if(b.state==='critical'&&minute>=b.due!){
    heal(b,Math.max(0,minutes-(minute-b.due!)))
    b.state='dead';b.due=null
    return
  }
  if(minutes)heal(b,minutes)
  if(b.due!==null&&b.state!=='critical'&&b.due<=ms){
    if(!held)stand(b,b.due,minute,b.key===player?25:Math.ceil(b.maximum/4))
    else if(b.key!==player&&b.state==='unconscious'){
      b.hp=Math.ceil(b.maximum/4);b.regen=minute+60;b.state='down'
    }
  }
  const self=b.key===player,now=self?ms:minute,step=self?500:60,limit=self?50:b.maximum
  if(b.hp>0&&b.hp<limit&&b.regen<=now){
    const n=Math.min(limit-b.hp,1+Math.floor((now-b.regen)/step))
    b.hp+=n;b.regen+=n*step
  }
}
