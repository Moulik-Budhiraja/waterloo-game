import {smooth} from '../../geo.ts'
import type {occupancy} from '../vehicle-framework/occupancy.ts'
type Seats=ReturnType<typeof occupancy>
type Move=NonNullable<ReturnType<Seats['reserve']>>
export type Event='reserved'|'tread'|'grip'|'open'|'wide'|'rattle'|'contact'|'inside'|'closed'|'miss'|'cancelled'|'finished'
export function sequence(seats:Seats,move:Move,locked:boolean,clear:(final?:boolean)=>boolean,effect:(commit:()=>boolean)=>boolean,emit:(event:Event,time:number)=>void,steps=0){
  const extra=.24*steps
  if(!clear())return
  const held=locked?null:seats.reserve(move,clear)
  if(!locked&&!held)return
  const markers:[number,Event][]=locked?[[.2,'grip'],[.26,'rattle'],[.38,'rattle'],[.54,'miss']]:
    [[.2,'grip'],[.2,'open'],[.4,'wide'],[.9+extra,'contact'],[1.2+extra,'inside'],[1.58+extra,'closed']]
  if(!locked)for(let i=0;i<steps;i++)markers.splice(3+i,0,[.52+.24*i,'tread'])
  let time=0,committed=false,done=false,returning=false
  emit('reserved',0)
  function cancel(immediate=false){
    if(done)return
    if(held)seats.cancel(held)
    returning=true
    if(immediate||committed||time<=.2){done=true;emit('cancelled',time)}
  }
  return {held,cancel,get time(){return time},get done(){return done},get committed(){return committed},
    get fraction(){return locked?0:smooth(.2,.4,time)*smooth(1.58+extra,1.2+extra,time)},
    get tug(){return locked&&time>.2&&time<.44?.012*Math.sin((time-.2)*Math.PI/.12)**2:0},
    advance(dt:number,authorize:()=>boolean){
      if(done||!(dt>0))return
      if(!returning&&!clear())cancel()
      if(done)return
      if(returning){time=Math.max(0,time-dt);if(!time)cancel(true);return}
      const end=time+dt
      while(markers.length&&markers[0][0]<=end+1e-9){
        const [at,event]=markers.shift()!
        time=at
        if(event==='contact'){
          if(!held||!clear(true)||!effect(()=>seats.commit(held,authorize))){cancel();return}
          committed=true
        }
        emit(event,at)
        if(done||returning)return
      }
      if(!markers.length){done=true;emit('finished',time)}
      else time=end
    }}
}
