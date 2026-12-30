import type {Model} from './catalogue.ts'

export type Bay={approved:boolean,levelPad:boolean,noncombustible:boolean,openSky:boolean,sheltered:boolean,
  combustible:number,openings:number,privateFallback:boolean,authorised:boolean,covered:boolean}
export type Delivery={serial:string,container:string,grams:number,kind:'gas'|'charcoal',litEvent?:string}
export type Pan={id:string,slot:string,owner:string,grams:number}
export type Exchange={portion:string,meal:string,actor:string,serial:string}

// One ledger per installation, not per actor or per view. Sources retain their
// partial dose when the control is closed or a different observer takes over.
export function heat(model:Model,bay:Bay,start:number){
 const kettle=model==='kettle',tower=model==='tower',dose=tower?2:1
 const controls=model==='gas'?['knob-0','knob-2']:tower?['knob']:kettle?['vent']:[]
 const active=new Set<string>(),remainder=new Map<string,number>(),deadlines=new Map<string,number>()
 const deliveries=new Map<string,string>(),meals=new Map<string,Exchange>(),pans=new Map<string,Pan>()
 let fuel:Delivery|undefined,now=start,upright=true,vent=false
 function stop(k:string){if(active.delete(k))deadlines.set(k,now+120000)}
 function cutoff(){for(const k of active)stop(k);vent=false}
 function advance(to:number){
   if(!Number.isSafeInteger(to)||to<now)throw Error('Invalid committed time')
   while(fuel&&active.size&&to>now){
     const dt=Math.min(to-now,...Array.from(active,k=>10000-(remainder.get(k)??0)))
     now+=dt
     for(const k of active)remainder.set(k,(remainder.get(k)??0)+dt)
     for(const k of [...active].sort())if(remainder.get(k)===10000){
       remainder.set(k,0);fuel.grams=Math.max(0,fuel.grams-dose)
     }
     if(fuel.grams<dose)cutoff()
   }
   now=to
 }
 function supply(d:Delivery){
   const terms=JSON.stringify(d)
   if(deliveries.has(d.serial))return deliveries.get(d.serial)===terms
   if(!controls.length||!d.serial||!d.container||!Number.isSafeInteger(d.grams)||d.grams<0||
     d.kind!==(kettle?'charcoal':'gas')||tower&&d.grams>9071||fuel||hot())return false
   deliveries.set(d.serial,terms);fuel={...d};return true
 }
 function glow(k:string){return active.has(k)?1:Math.max(0,((deadlines.get(k)??0)-now)/120000)}
 function hot(){return controls.some(k=>glow(k)>0)}
 function permitted(){return upright&&bay.approved&&bay.authorised&&bay.levelPad&&bay.noncombustible&&!bay.covered&&
   bay.openSky&&(!tower||bay.sheltered)&&bay.combustible>=(bay.privateFallback?3:1)&&bay.openings>=3}
 function ready(k:string,open:number){
   return controls.includes(k)&&(active.has(k)||vent||permitted()&&(kettle||!!fuel&&fuel.grams>=dose&&(tower||open===1)))
 }
 function toggle(k:string,open:number){
   if(!ready(k,open))return false
   if(active.has(k)||vent){stop(k);vent=false;return true}
   if(kettle)vent=true
   if(fuel&&fuel.grams>=dose&&(!kettle||fuel.litEvent))active.add(k)
   return true
 }
 const burner=(slot:string)=>kettle?'vent':slot.replace('cook-','knob-')
 function place(p:Pan){
   if(!p.id||!p.owner||!Number.isSafeInteger(p.grams)||p.grams<=0||p.grams>3000||pans.has(p.slot)||
     !/^cook-[012]$/.test(p.slot)||!(kettle?p.slot==='cook-1':controls.includes(burner(p.slot)))||
     [...pans.values()].some(v=>v.id===p.id)||[...meals.values()].some(v=>v.portion===p.id))return false
   pans.set(p.slot,{...p});return true
 }
 function accessible(slot:string,actor:string,open:number){return upright&&open===1&&active.has(burner(slot))&&pans.get(slot)?.owner===actor}
 function exchange(slot:string,actor:string,serial:string,open:number){
   const prior=meals.get(serial)
   if(prior)return prior.actor===actor&&prior.meal===slot+'/'+prior.portion?prior:undefined
   if(!serial||!accessible(slot,actor,open))return
   const portion=pans.get(slot)!.id,result=Object.freeze({portion,meal:slot+'/'+portion,actor,serial})
   pans.delete(slot);meals.set(serial,result);return result
 }
 return {advance,supply,ready,toggle,place,accessible,exchange,cutoff,hot,
   loss(){cutoff();fuel=undefined},tip(){upright=false;cutoff()},
   read(){return {upright,vent,active:[...active].sort(),hot:hot(),glow:Object.fromEntries(controls.map(k=>[k,glow(k)])),
     cooling:Math.max(0,...deadlines.values()),grams:fuel?.grams,source:fuel?.container,kind:fuel?.kind,
     portions:[...pans.keys()],cooked:[...meals.values()].map(m=>m.meal.split('/')[0]),meals:meals.size,remainder:Object.fromEntries(remainder)}}}
}
