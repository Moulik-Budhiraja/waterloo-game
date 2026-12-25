import {yards,choreTime,pass} from '../../yard-life.ts'
import type {Action,Query,Receipt} from './index.ts'

export const owner='smart-object-actions'
export const circuit=(6+2.5*Math.PI)/.81
export const kitchenOpen=(m:number)=>m>=480&&m<510||m>=765&&m<795||m>=1110&&m<1170
export type Motion={elapsed:number,lift?:number,gaze?:number,bite?:number,toe?:number,rub?:number,deck?:ReturnType<typeof pass>}
export type Evidence={
  valid:(q:Query)=>boolean
  fit:(token:string,motion:Motion)=>{palms:number[],angles:number[],mouth?:number}
  bite?:(token:string,index:number)=>boolean
  result?:(token:string,mode:'query'|'commit')=>Receipt
  stop?:(token:string)=>void
}
const smooth=(x:number)=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
export function motion(name:string,elapsed:number,stay:number,home?:number):Motion{
  const out:Motion={elapsed}
  if(name==='read'){
    out.lift=smooth(Math.min(elapsed,stay-elapsed)/600)
    const t=Math.max(0,elapsed-600)%1600
    out.gaze=out.lift*smooth(t<600?t/600:(1600-t)/1000)
  }else if(name==='eat'){
    const t=elapsed%5000
    out.bite=elapsed>=stay?0:smooth(t<=200?t/200:(500-t)/300)
  }else if(name==='wait'){
    const t=elapsed%15000
    out.toe=elapsed>=15000&&elapsed-t+200<=stay?.1*smooth(1-Math.abs(t-100)/100):0
  }else if(name==='wash')out.rub=smooth(1-Math.abs(elapsed%1000-500)/500)
  else if(name==='mow'){
    const yard=yards.find(y=>!y.wash&&y.home===home)
    if(yard)out.deck=pass(yard,elapsed>=circuit*1000?0:elapsed/1000)
  }
  return out
}
export function benchAction(name:string,stay:number,permit:Action['permit']):Action{
  return {id:owner+'/'+name,stay:[stay,stay],permit,entry:{ms:450,markers:{contact:250}},loop:{ms:1600,markers:{}},exit:{ms:350,markers:{unload:150}}}
}
export function starters(){
  const supplies=new Map<string,Evidence>()
  function supply(actor:string,e:Evidence){
    supplies.set(actor,e)
    return ()=>{if(supplies.get(actor)===e)supplies.delete(actor)}
  }
  function work(name:string,stay:number,permit:Action['permit'],standing=false):Action{
    const a=benchAction(name,stay,permit)
    if(standing){
      a.entry={ms:300,markers:{contact:150}}
      a.exit={ms:300,markers:{unload:150}}
    }
    if(name==='eat')a.loop={ms:5000,markers:{bite:200}}
    if(name==='wait'){a.stay=[1,120000];a.cap=true;a.earlyExit='boarding'}
    if(name==='mow')a.loop={ms:stay,markers:{pass:stay}}
    if(name==='wash')a.loop={ms:1000,markers:{stroke:500}}
    a.available=(q,o)=> {
      if(name==='mow'&&JSON.parse(o)[1]!==q.home)return false
      const e=supplies.get(q.actor)
      return !!e?.valid(q)&&(name!=='eat'||!!e.bite&&!!e.result)&&(!standing||!!e.result)
    }
    a.work=(token,q,o,t,marker,cycle)=>{
      const e=supplies.get(q.actor)
      if(!e)return false
      const m=motion(name,t,o.stay,q.home)
      const fit=e.fit(token,m),n=name==='eat'?1:name==='wait'?0:2
      if(!fit||fit.palms.length<n||fit.angles.length<n||!fit.palms.every(x=>Math.abs(x)<=.005)||!fit.angles.every(x=>Math.abs(x)<=.05236))return false
      if(marker==='bite')return Math.abs(fit.mouth??Infinity)<=.005&&e.bite?.(token,cycle!)===true
      return true
    }
    a.end=(token,q)=>supplies.get(q.actor)?.stop?.(token)
    if(standing||name==='eat')a.result=(token,mode,actor)=>{
      const result=actor&&supplies.get(actor)?.result?.(token,mode)
      if(!result)return 'pending'
      if(typeof result==='string')return result
      if(name==='eat'&&result.meal!==true)return 'rejected'
      return {id:result.id,meal:name==='eat'}
    }
    return a
  }
  const actions=[benchAction('sit',30000,q=>q.hands!==undefined&&Number.isInteger(q.hands)&&q.hands>=0&&q.hands<=2),
    work('read',60000,q=>!!q.book&&q.hands===2),
    work('eat',45000,q=>!!q.portion&&(q.hands===1||q.hands===2)&&q.consume===true),
    work('wait',120000,q=>!!q.trip&&!!q.platform),
    work('wash',20000,q=>q.assigned===true&&kitchenOpen(q.minute??-1),true),
    work('mow',Math.ceil(circuit*1000),q=>{
      const yard=yards.find(y=>!y.wash&&y.home===q.home)
      const c=q.weather
      return !!yard&&q.assigned===true&&!!c&&typeof c.sky==='string'&&typeof c.storm==='boolean'&&
        [c.year,c.month,c.day,c.dayOfWeek,c.minute,c.celsius,c.altitude,c.rain,c.snow].every(Number.isFinite)&&choreTime(yard,c)
    },true)]
  return {actions,supply}
}
