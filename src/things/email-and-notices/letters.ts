import {literal,ref,type Reference} from '../localized-text-system/index.ts'
import {fixed,wording} from '../localized-text-system/screen.ts'
import {verbatim} from '../localized-text-system/city.ts'
import {iso,offset} from '../game-clock/calendar.ts'
import {localKey} from '../game-clock/schedule.ts'
import type {Fact} from './facts.ts'
import type {Row,View} from './mailbox.ts'

const minute=(t:number)=>(Math.floor(t/60000)+offset(t))%1440
export const when=(t:number)=>({date:t,time:minute(t)})
// Names of people and places keep their own language inside a translated line.
function words(field:Reference){
  const {text,runs,locale}=wording(field)
  return literal(text,runs.length===1?runs[0].lang:locale)
}
type Letter={sender:Reference,subject:Reference,body:Reference[]}
export function compose(f:Fact):Letter{
  if(f.category==='course'){
    const room=verbatim(f.room),start=minute(f.start),end=minute(f.end),checkIn=fixed('email-and-notices.course.check-in')
    return f.previous?{
      sender:fixed('email-and-notices.sender.course'),subject:ref('email-and-notices.subject.moved',{room}),
      body:[ref('email-and-notices.course.moved',{previous:verbatim(f.previous),room}),
        ref('email-and-notices.course.daily',{date:f.start,start,end}),checkIn]
    }:{
      sender:fixed('email-and-notices.sender.course'),subject:ref('email-and-notices.subject.assigned',{room}),
      body:[fixed('email-and-notices.course.enrolled'),ref('email-and-notices.course.first',{date:f.start,start,end,room}),checkIn]
    }
  }
  const employer=verbatim(f.employer),sender=ref('city.dialog.original',{value:employer})
  if(f.category==='interview'){
    const application=verbatim(f.application)
    return {sender,subject:ref('email-and-notices.subject.interview',{employer}),
      body:[ref('email-and-notices.interview.invite',{role:f.role}),fixed('email-and-notices.interview.open'),
        f.site?ref('email-and-notices.interview.details',{site:verbatim(f.site),application}):ref('email-and-notices.interview.application',{application})]}
  }
  const site=f.site?[ref('email-and-notices.letter.site',{site:verbatim(f.site)})]:[]
  if(f.category==='hire')return {sender,subject:ref('email-and-notices.subject.hire',{employer}),
    body:[ref('email-and-notices.hire.welcome',{role:f.role}),
      ref('email-and-notices.hire.training',{count:f.lessons,amount:f.cents}),fixed('email-and-notices.hire.next'),...site]}
  return {sender,subject:ref('email-and-notices.subject.cover',{date:f.start,start:minute(f.start),end:minute(f.end)}),
    body:[ref('email-and-notices.cover.ask',{employer,role:f.role,amount:f.cents,rate:f.lead?'lead':'regular'}),
      ref('email-and-notices.cover.answer',{time:minute(f.until)}),...site]}
}
export const senderName=(f:Fact)=>words(compose(f).sender)
export function rowText({fact,read}:Row){
  const {sender,subject}=compose(fact)
  return ref('email-and-notices.list.row',{state:read?'read':'unread',sender:words(sender),subject:words(subject),
    date:literal(iso(localKey(fact.effective))),time:minute(fact.effective)})
}
export const header=(f:Fact)=>ref('email-and-notices.letter.header',{sender:senderName(f),...when(f.effective)})

/** What the player can still do, kept apart from what the sender wrote. */
export function standing({fact,correction,status}:View):Reference|undefined{
  if(correction)return fixed('email-and-notices.status.updated')
  if(!status)return fixed('email-and-notices.status.offline')
  const {state}=status
  if(state==='unconfirmed')return fixed('email-and-notices.status.unconfirmed')
  if(fact.category==='interview'&&(state==='open'||state==='done'))return ref('email-and-notices.status.interview',{state})
  if(fact.category==='hire'&&(state==='open'||state==='done'))return ref('email-and-notices.status.hire',{state})
  if(state==='accepted'||state==='declined')return ref('email-and-notices.status.answer',{state})
  if(fact.category==='cover'&&state!=='done')return ref('email-and-notices.status.cover',{state,time:minute(fact.until)})
}
