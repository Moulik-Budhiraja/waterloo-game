import {freeze,integer,key} from '../game-clock/calendar.ts'
import type {GameClock} from '../game-clock/index.ts'
import {events} from './events.ts'
import {position} from './orbits.ts'

export type Point=Readonly<{x:number,y?:number,z:number}>
export type Sample=Readonly<ReturnType<typeof position>&{
  date:string,offset:number,fold:number,accuracy:'modelled'|'extrapolated'
}>
export type Day=Readonly<ReturnType<typeof events>>
export type Ephemeris=Readonly<{
  at(point:Point,instant?:number):Sample
  day(point:Point,date:string):Day
  current():Sample
}>

export const campus=Object.freeze({x:-72.828,z:-44.444})
const model='usno-schlyter-1'
export function observer(p:Point){
  if(!p||!Number.isFinite(p.x)||!Number.isFinite(p.z)||p.y!==undefined&&!Number.isFinite(p.y))
    throw RangeError('Invalid observer')
  const latitude=43.47-p.z/111110,longitude=-80.542+p.x/80920
  if(latitude<43||latitude>44||longitude< -81||longitude> -80)throw RangeError('Outside survey')
  return {latitude,longitude}
}

// Keep the published observer independent of the most recent explicit
// lookup. In particular, a query from a second camera never moves it.
export function createEphemeris(clock:GameClock,signal:AbortSignal,owner='sun-moon-ephemeris',initial?:{point:Point,instant:number},projected=false){
  const days=new Map<string,Day>()
  let last:{x:number,z:number,value:Sample}|undefined,published:Sample|undefined
  let point:Point=campus,revision='',evaluations=0,searches=0,closed=false
  function check(){
    if(closed||signal.aborted)throw new DOMException('Stopped ephemeris','AbortError')
  }
  function sync(){
    const next=model+'/'+clock.now().dataRevision
    if(next!==revision){
      days.clear()
      last=undefined
      revision=next
    }
  }
  function at(p:Point,instant?:number):Sample{
    check()
    const {latitude,longitude}=observer(p)
    const t=integer(instant===undefined?clock.now().instant:instant)
    sync()
    if(last&&last.x===p.x&&last.z===p.z&&last.value.instant===t)return last.value
    const now=clock.now()
    const civil=now.instant===t?now:last?.value.instant===t?last.value:clock.at(t)
    const {date,offset,fold}=civil
    const value:Sample=freeze({...position(t,latitude,longitude),date,offset,fold,
      accuracy:date<'2100-01-01'?'modelled':'extrapolated'})
    evaluations++
    last={x:p.x,z:p.z,value}
    return value
  }
  function day(p:Point,date:string){
    check()
    const {latitude,longitude}=observer(p)
    key(date)
    sync()
    const id=p.x+'/'+p.z+'/'+date
    let entry=days.get(id)
    if(entry)days.delete(id)
    else{
      entry=freeze(events(clock,date,latitude,longitude))
      searches++
      if(days.size===16)days.delete(days.keys().next().value!)
    }
    days.set(id,entry)
    return entry
  }
  function publish(p:Point,instant?:number){
    const value=at(p,instant)
    check()
    point={x:p.x,z:p.z}
    published=value
    return value
  }
  const service:Ephemeris=Object.freeze({at,day,current(){check();return published!}})
  publish(initial?initial.point:point,initial?.instant)
  const remove=clock.subscribe(owner,message=>{
    // A skip may deliver many individual effects. Only the final receipt
    // represents a committed clock reading.
    if(closed||signal.aborted||!('reached' in message))return
    // The bridge projects previews, duty and pins independently of the
    // committed cursor. In that mode it also owns observer publication.
    if(projected)sync()
    else publish(point,message.reached)
  })
  function stop(){
    if(closed)return
    closed=true
    remove()
    days.clear()
    published=last=undefined
  }
  function stats(){
    check()
    return {evaluations,searches,dayEntries:days.size,positionEntries:Number(!!last)}
  }
  return {service,publish,stats,stop}
}
