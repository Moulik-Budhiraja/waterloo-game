import {causes,count,key,nonnegative,vector,type Cause,type Contact,type Request,type Vec} from './body.ts'

const ratios={
  glass:[5,1],tempered:[5,1],laminated:[5,2],drywall:[2,1],upholstery:[2,1],
  wood:[1,1],plastic:[1,1],metal:[1,2],masonry:[1,4],steel:[1,4]
}
export type Profile=keyof typeof ratios
const families=['wall','glass','furniture','vehicle','fixture','prop'] as const
export type PartRegistration={
  key:string,owner:string,kind:typeof families[number],profile:Profile,source:string,
  initial?:number,removable?:boolean,essential?:boolean
}
const phases=['booked','covered','working','cancelled','finished'] as const
type Phase=typeof phases[number]
export type Repair=Request & {
  cause:'repair',job:string,phase:Phase,authorizedBy:string,receipt:string,
  amount?:number,replacement?:boolean,clear?:boolean
}
type Job={id:string,producer:string,phase:Phase}
export type Part=PartRegistration & {
  cp:number,revision:number,char:boolean,losses:Partial<Record<Cause,number>>,
  last:null|{actor:string,owner:string,cause:Cause,point:Vec,normal:Vec,time:number,incident:string,event:string,dose:number},
  job:Job|null,repair:null|{job:string,receipt:string,revision:number,amount:number,actor:string}
}
export const bands=['sound','marked','damaged','failing','broken'] as const
export type Stage=typeof bands[number]
export function stage(cp:number):Stage{
  return cp===100?'sound':cp>=75?'marked':cp>=25?'damaged':cp?'failing':'broken'
}
export const glass=(p:Profile)=>p==='glass'||p==='tempered'||p==='laminated'
const combustible=(p:Profile)=>['wood','plastic','drywall','upholstery'].includes(p)
export function loss(profile:Profile,dp:number,heat=false){
  if(!count(dp,200)||!Object.hasOwn(ratios,profile))throw RangeError('Invalid material dose')
  if(heat){
    if(profile==='steel'||profile==='masonry')return 0
    if(glass(profile)||profile==='metal')dp=Math.floor(dp/2)
    if(profile==='wood'||profile==='upholstery')dp=Math.min(200,dp*2)
  }
  const [a,b]=ratios[profile]
  return Math.floor(dp*a/b)
}
export function partRegistration(r:PartRegistration):PartRegistration{
  const {owner,key:id,kind,source,initial=100,removable=false,essential=false}=r
  let {profile}=r
  if(!key(id)||!key(owner)||!key(source)||!families.includes(kind)||!key(profile)||!count(initial,100)||
    typeof removable!=='boolean'||typeof essential!=='boolean'||essential&&kind!=='vehicle')
    throw Error('Invalid part registration')
  if(!Object.hasOwn(ratios,profile)){
    console.warn('Unknown solid, using masonry',id)
    profile='masonry'
  }
  return {owner,key:id,kind,source,initial,removable,essential,profile}
}
export function pristine(r:PartRegistration):Part{
  return {...r,cp:r.initial??100,revision:0,char:false,losses:{},last:null,job:null,repair:null}
}
export function partView(p:Part){
  return {...p,maximum:100,fraction:p.cp/100,state:stage(p.cp),broken:!p.cp,blocking:!!p.cp||!p.removable,
    usable:p.cp>0,driveDisabled:!!p.essential&&!p.cp}
}
export type PartView=ReturnType<typeof partView>
export type PartChange={target:string,before:PartView,after:PartView,crossed:Stage[],broken:boolean,restored:boolean}
export function partChange(a:Part,b:Part):PartChange{
  const before=partView(a),after=partView(b)
  const i=bands.indexOf(before.state),j=bands.indexOf(after.state)
  return {target:a.key,before,after,crossed:i<=j?bands.slice(i+1,j+1):bands.slice(j,i).reverse(),
    broken:!!a.cp&&!b.cp,restored:!a.cp&&!!b.cp}
}
export function matchesPart(p:Part,def:PartRegistration){
  return Object.entries(partRegistration(def)).every(([k,v])=>p[k as keyof Part]===v)
}
export function validPart(p:Part){
  const {job:j,repair:r,last:l}=p
  return matchesPart(p,p)&&count(p.revision)&&count(p.cp,100)&&
    typeof p.char==='boolean'&&(!p.char||combustible(p.profile)&&p.cp<100&&!!p.losses.fire)&&
    !!p.losses&&typeof p.losses==='object'&&!Array.isArray(p.losses)&&
    Object.entries(p.losses).every(([k,v])=>causes.includes(k)&&count(v)&&v>0)&&
    (l===null||key(l.actor)&&key(l.owner)&&key(l.incident)&&key(l.event)&&causes.includes(l.cause)&&
      vector(l.point)&&vector(l.normal)&&nonnegative(l.time)&&count(l.dose,200)&&!!p.losses[l.cause])&&
    (j===null||key(j.id)&&key(j.producer)&&phases.includes(j.phase)&&
      (j.phase==='finished'?r?.job===j.id:j.phase==='cancelled'||p.cp<100))&&
    (r===null||key(r.job)&&key(r.receipt)&&key(r.actor)&&count(r.revision,p.revision)&&r.revision>0&&count(r.amount,100)&&r.amount>0)
}
export function validWork(q:Repair){
  return key(q.job)&&key(q.authorizedBy)&&key(q.receipt)&&phases.includes(q.phase)&&
    (q.phase==='finished'?count(q.amount!,100)&&q.amount!>0&&typeof q.clear==='boolean'&&
      (q.replacement===undefined||typeof q.replacement==='boolean'):
      q.amount===undefined&&q.replacement===undefined&&q.clear===undefined)
}
const unfinished=(j:Job)=>j.phase!=='finished'&&j.phase!=='cancelled'
export function damagePart(p:Part,q:Contact,dose:number){
  const amount=Math.min(p.cp,loss(p.profile,dose,q.cause==='fire'))
  if(!amount)return
  const {actor,cause,point,normal,time,incident,event}=q
  const total=(p.losses[cause]??0)+amount
  if(!count(total))return 'overflow'
  p.losses[cause]=total
  p.cp-=amount
  p.last={actor,owner:p.owner,cause,point,normal,time,incident,event,dose}
  if(cause==='fire'&&combustible(p.profile))p.char=true
  if(p.job&&unfinished(p.job))p.job.phase='cancelled'
}
export function repairPart(p:Part,q:Repair){
  const j=p.job
  if(q.authorizedBy!==p.owner)return 'authorization'
  if(p.cp===100)return 'sound'
  if(q.phase==='booked'){
    if(j&&(unfinished(j)||j.id===q.job))return 'booked'
    p.job={id:q.job,producer:q.producer,phase:'booked'}
    return
  }
  if(!j||j.id!==q.job||j.producer!==q.producer||!unfinished(j))return 'job'
  if(q.phase==='covered'&&j.phase!=='booked'||q.phase==='working'&&j.phase==='working')return 'phase'
  if(q.phase==='finished'){
    if(j.phase!=='working')return 'phase'
    if(!p.cp&&!q.replacement)return 'replacement'
    if(!p.cp&&!q.clear)return 'occupied'
    const amount=Math.min(100-p.cp,q.replacement?100:q.amount!)
    p.cp+=amount
    if(p.cp===100)p.char=false
    p.repair={job:j.id,receipt:q.receipt,revision:p.revision+1,amount,actor:q.actor}
  }
  j.phase=q.phase
}
