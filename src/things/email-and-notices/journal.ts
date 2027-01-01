import type {Save} from '../../city-state.ts'
import type {Roster} from '../../shifts.ts'

// Saved with the decision it records, so a letter lost with the mailbox can be
// written again from its sender. Times are the owners' day × 1440 + minute.
type Event=
  {kind:'enrolled',at:number,first:number}|
  // An elective taken before there was a mailbox. Only its later move is known.
  {kind:'enrolled-earlier',at:number,first:number}|
  {kind:'interview'|'hired',at:number}|
  {kind:'cover',at:number,lead:boolean,answer?:'accepted'|'declined'}
export type Notice=Event&{serial:number}
export type Journal=Notice[]

const write=(log:Journal,event:Event)=>{log.push({serial:(log.at(-1)?.serial??0)+1,...event})}
/** Starts the record. Nothing that happened before it is guessed at. */
export function begin(d:Save){
  if(d.notices)return
  const s=d.learning,log:Journal=d.notices=[]
  if(s&&s.now<s.first)write(log,{kind:'enrolled-earlier',at:s.now,first:s.first})
}
export function enrolled(d:Save){
  const s=d.learning
  if(d.notices&&s)write(d.notices,{kind:'enrolled',at:s.now,first:s.first})
}
/** Call once a roster choice and any wait it started have settled. */
export function decided(d:Save,before:Roster['phase']){
  const s=d.employment,log=d.notices
  if(!log||!s||s.phase===before)return
  const at=s.day*1440+s.minute
  if(before==='apply'&&s.phase==='interview')write(log,{kind:'interview',at})
  // Someone who comes back to unfinished lessons still has the first letter.
  if(before==='interview'&&s.phase==='training'&&!s.modules)write(log,{kind:'hired',at})
  if(before==='vacancy'&&s.phase==='offer')write(log,{kind:'cover',at,lead:s.lead})
  if(before==='offer'){
    for(const n of log)if(n.kind==='cover'&&Math.floor(n.at/1440)===s.day)
      n.answer=s.phase==='booked'?'accepted':'declined'
  }
}
