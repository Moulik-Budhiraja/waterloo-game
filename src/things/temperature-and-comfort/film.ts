import type {Environment} from '../environment-state/index.ts'
import {integer} from '../game-clock/calendar.ts'
import {derive,saturation} from './air.ts'

type Water={liquidMm:number,iceMm:number}
export type FilmStep=Water & {contactC:number|null,hours:number}
function checkWater({liquidMm,iceMm}:Water){
  if(!Number.isFinite(liquidMm)||!Number.isFinite(iceMm)||liquidMm<0||iceMm<0||liquidMm+iceMm>1000)
    throw RangeError('Invalid film water equivalent')
}

// No lookups here. A surface reader can supply its input directly, before
// the environment has finished resolving its wetness and ice channels.
export function film(sample:Environment,step:FilmStep){
  if(!step)throw RangeError('Missing film step')
  checkWater(step)
  const {liquidMm,iceMm,hours,contactC}=step
  const inferred=contactC===null,c=inferred?sample.celsius:contactC
  if(!Number.isFinite(c)||c< -70||c>70||!Number.isFinite(hours)||hours<0||hours>1)
    throw RangeError('Invalid film temperature or interval')
  const {vapourHPa,dewPointC,precipitation}=derive(sample)
  const condensation=dewPointC===null||c>dewPointC?null:c<0?'frost':'dew'
  const frozenMm=Math.min(liquidMm,.25*Math.max(0,-c)*hours)
  const thawedMm=Math.min(iceMm,.25*Math.max(0,c)*hours)
  const liquid=liquidMm-frozenMm+thawedMm
  const driedMm=c>0&&precipitation==='none'&&!condensation?
    Math.min(liquid,.02*Math.max(0,saturation(c)-vapourHPa)*hours):0
  let remaining=Math.max(0,liquid-driedMm),ice=Math.max(0,iceMm-thawedMm+frozenMm)
  // Opposite transfers can round up to 1000.0000000000001. Correct the
  // larger reservoir so a valid step always feeds another valid step.
  if(remaining+ice>1000){
    if(remaining>ice)remaining=1000-ice
    else ice=1000-remaining
  }
  return Object.freeze({contactC:c,inferred,condensation,frozenMm,thawedMm,driedMm,liquidMm:remaining,iceMm:ice})
}

export type FilmState=Water & {instant:number}
export type FilmReading={sample:Environment,contactC:number|null,nextChange:number|null}
const hour=3600000

// The coating owner supplies the earlier of the next weather/contact changes
// and keeps the original state until its transaction commits. Hour boundaries
// follow elapsed time, including both occurrences of Toronto's repeated hour.
export function filmThrough(start:FilmState,through:number,read:(instant:number)=>FilmReading){
  checkWater(start)
  let {instant,liquidMm,iceMm}=start
  integer(through,integer(instant))
  let frozenMm=0,thawedMm=0,driedMm=0
  while(instant<through){
    const {sample,contactC,nextChange}=read(instant)
    if(sample.instant!==instant)throw RangeError('Stale film reading')
    const end=Math.min(through,instant-instant%hour+hour,nextChange===null?through:integer(nextChange,instant+1))
    const result=film(sample,{contactC,liquidMm,iceMm,hours:(end-instant)/hour})
    liquidMm=result.liquidMm
    iceMm=result.iceMm
    frozenMm+=result.frozenMm
    thawedMm+=result.thawedMm
    driedMm+=result.driedMm
    instant=end
  }
  return Object.freeze({instant,liquidMm,iceMm,frozenMm,thawedMm,driedMm})
}
