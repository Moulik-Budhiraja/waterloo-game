import type {WorkAdapter,WorkReceipt} from './types.ts'

// Localhost acceptance owner. The ledger and its receipt IDs are one write.
// No service schedule, vehicle, or artificial weather is added to the game.
export function fixtureLedger(){
 const key='waterloo.qa.city-services.target'
 const read=():WorkReceipt[]=>JSON.parse(localStorage.getItem(key)??'[]')
 let fault='',revision=1,denied:string|undefined,writes=0
 const weather=key+'.snow'
 const snow=():{at:number,mm:number}[]=>JSON.parse(localStorage.getItem(weather)??'[]')
 const adapter:WorkAdapter={
  readTarget:target=>({revision,receipts:read().filter(r=>r.target===target)}),
  validateWork:()=>denied,
  draftEffect:({call,spans})=>({count:1,payload:call.payload??null,
   metres:spans?.reduce((n,p)=>n+Math.abs(p.to-p.from),0)??0}),
  applyReceipt(r){
   if(fault==='write')return false
   const prior=read()
   if(!prior.some(q=>q.id===r.id)){
    localStorage.setItem(key,JSON.stringify([...prior,r]))
    writes++
   }
   return fault!=='ack'
  }
 }
 return {adapter,get fault(){return fault},storage(value:string){fault=value},
  change(value:number,reason?:string){revision=value;denied=reason},
  add(at:number,mm:number){localStorage.setItem(weather,JSON.stringify([...snow(),{at,mm}]))},
  clear(){localStorage.removeItem(key);fault='';revision=1;denied=undefined;writes=0;localStorage.removeItem(weather)},
  read(target:string,work:WorkReceipt[],through:number){
   const events=snow()
   function depth(lane:number,at:number){
    let pass=-Infinity
    for(const r of work){
     if(r.blade?.support!=='lane:'+lane||r.blade.row!==lane||r.blade.treatment!=='clear')continue
     for(const p of r.spans??[]){
      if(p.initial){if(at===p.from)pass=Math.max(pass,p.start);continue}
      const f=(at-p.from)/(p.to-p.from)
      if(f>0&&f<=1)pass=Math.max(pass,p.start+f*(p.end-p.start))
     }
    }
    return events.reduce((mm,s)=>mm+(s.at>pass&&s.at<=through?s.mm:0),0)
   }
   return {work,writes,revision,durable:read().filter(r=>r.target===target),
    depths:[9,8].map(lane=>[850,855,860,865,870,871].map(at=>depth(lane,at)))}
  }}
}
