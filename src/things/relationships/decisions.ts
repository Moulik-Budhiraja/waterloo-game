import type {Edge} from '../resident-model/index.ts'

export type Context={
  reachable?:boolean,topic?:boolean,firstHand?:boolean,open?:boolean,qualified?:boolean,
  eligible?:boolean,referral?:boolean,evidence?:boolean,capacity?:boolean,danger?:boolean,
  victim?:string,receipt?:string
}
export type Decision='text'|'vouch'|'hire'|'report'
type View=Edge & {stage:string,revision:number}
const loyal=(e?:View)=>!!e&&e.familiarity>=2&&e.liking>=3&&e.trust>=2
export function evaluate(kind:Decision,c:Context,e?:View,victim?:View){
  const yes=(reason:string)=>({allowed:true,reason}),no=(reason:string)=>({allowed:false,reason})
  if(kind==='report'){
    if(c.capacity!==true)return no('capacity')
    if(c.eligible!==true)return no('eligibility')
    if(c.evidence!==true)return no('evidence')
    if(typeof c.danger!=='boolean')return no('unknown danger')
    if(c.danger)return yes('danger')
    if(loyal(victim))return yes('protect victim')
    if(!e)return yes('unknown offender')
    return loyal(e)?no('loyalty'):yes('report')
  }
  if(!e)return no('unknown person')
  switch(kind){
    case 'text':
      if(c.reachable!==true)return no('address')
      if(c.topic!==true)return no('topic')
      if(!e.familiarity)return no('familiarity')
      if(e.trust<0)return no('trust')
      if(e.liking<2&&!e.favours)return no('interest')
      return e.stage==='rival'?no('rival'):yes('contact')
    case 'vouch':
      if(!e.met)return no('unmet')
      if(c.firstHand!==true)return no('experience')
      if(e.familiarity<2)return no('familiarity')
      if(e.liking<3)return no('liking')
      return e.trust<2?no('trust'):yes('reference')
    case 'hire':
      if(c.open!==true)return no('position')
      if(c.qualified!==true)return no('qualifications')
      if(c.eligible!==true)return no('eligibility')
      if(e.trust<0)return no('trust')
      if(e.liking<=-4)return no('liking')
      if(c.referral===true)return yes('referral')
      if(!e.familiarity)return no('familiarity')
      return e.trust>=1?yes('experience'):no('trust')
    default:return no('unknown decision')
  }
}
