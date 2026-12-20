import {ref} from './things/localized-text-system/index.ts'
import {label as words} from './things/localized-text-system/city.ts'
import type {CityState} from './city-state.ts'
import type {Town} from './household.ts'

export const crew=['p0005','p0016','p0006','p0027']
export function reserve(day:number){
  return {day,revision:0,minute:1020,permit:'confirmed',payer:'club',feeCents:7750,
    helper:'',pads:'',liner:'',present:[] as string[],music:0,packed:false,
    loose:0,bag:0,bin:0,covered:0,checked:false,trip:'',train:-1}
}
export type Picnic=ReturnType<typeof reserve>
export function conflict(city:CityState,s:Picnic){
  const d=city.data,w=d.employment
  return !!d.work||!!(w&&w.day===s.day&&['booked','working','meal'].includes(w.phase))
}
export function advance(city:CityState,people:Town['people'],day:number,minute:number,storm:boolean){
  let s=city.data.picnic
  if(!s){
    if(minute<1020||minute>=1230)return
    s=city.data.picnic=reserve(day)
    city.record(words('picnic.history.art-club-paid-for-east-gazebo-setup-17-30-d'))
  }
  const m=Math.floor((day-s.day)*1440+minute)
  if(m<s.minute||s.checked)return s
  const available=(id:string,start:number)=>{
    const person=people.find(p=>p.id===id)
    return !!person&&(!person.shift||person.shift[1]+30<=start||person.shift[0]>=1290)
  }
  const permit=s.permit,before=JSON.stringify(s)
  s.minute=m
  if(s.permit==='confirmed'){
    if(s.helper==='player'&&(!s.pads||!s.liner)&&conflict(city,s))s.helper='Dana'
    if(!available(crew[0],1050)||storm&&m<1230)s.permit='cancelled'
    if(s.permit==='confirmed'&&m>=1065&&(!s.pads||!s.liner)){
      if(available(crew[1],1050)){
        s.helper='Dana'
        s.pads||='Dana'
        s.liner||='Dana'
      }else s.permit='cancelled'
    }
    if(s.permit==='confirmed'&&m>=1080&&!s.present.length){
      s.present=crew.filter((id,i)=>available(id,i<2?1050:1080))
      s.music=2
    }
    if(m>=1145&&s.music===2)s.music=0
    if(m>=1200||s.permit==='cancelled'){
      s.music=0
      s.loose=s.present.filter(id=>id!==crew[0]).length-s.bin-s.bag
    }
    if(m>=1230||s.permit==='cancelled'){
      s.packed=true
      if(s.permit==='confirmed')s.permit='released'
      if(s.present.includes('player'))s.trip='pending'
      s.covered+=s.bag
      s.bag=0
    }
  }
  if(m>=1980&&!storm){
    s.covered+=s.loose+s.bag
    s.loose=s.bag=0
    s.checked=true
  }
  if(JSON.stringify(s)!==before){
    s.revision++
    if(s.checked)city.record(words('picnic.history.dana-inspected-east-gazebo-clean'))
    else if(s.permit==='cancelled'&&permit==='confirmed')city.record(words('picnic.history.jules-cancelled-the-picnic-no-refund'))
    else if(s.permit==='released'&&permit==='confirmed')city.record(ref('picnic.event.inspection-pending',{count:s.loose}))
    else city.save()
  }
  return s
}

export function ride(city:CityState,trains:{boarded:boolean,path:{south:boolean},state:{at:number}}[],onIsland:boolean){
  const s=city.data.picnic
  if(!s||s.trip!=='pending')return
  if(s.train<0){
    const i=trains.findIndex(t=>t.boarded&&!t.path.south&&t.state.at===1)
    if(i>=0)s.train=i
    return
  }
  const train=trains[s.train]
  if(train?.boarded)return
  s.train=-1
  if(train?.state.at===0&&onIsland){
    s.trip='arrived'
    city.record(words('picnic.history.art-club-back-at-uw-by-ion'))
  }
}
