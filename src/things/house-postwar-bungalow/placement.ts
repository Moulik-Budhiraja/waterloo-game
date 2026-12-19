import type {Block} from '../../data.ts'
import {local,random,type Pt} from '../../geo.ts'

export const placement=Object.freeze({
  municipality:'Waterloo',key:219962485,revision:'2026-12-13/hip-1',
  use:'house',status:'built',family:'house-postwar-bungalow',storeys:1,
  era:[1955,1966] as const,confidence:'provisional',
  evidence:'Waterloo archive 1955, 1966, spring 2026 and 272 Sunview listing 2026-06-01',
  inferred:{drive:'right, spring aerial',brick:'blend from seeded palette, veneer confirmed',
    section:'interior heights unavailable, use family defaults',roof:'pitch fit, inferred eave projection'}
})

// This export fits one particular survey. A changed outline needs a fresh bake.
const survey=[[645.16,-596.18],[653.19,-600.25],[647.54,-611.43],[639.51,-607.38]]
export function resolveBungalow(record:typeof placement,b:Block,ground:(x:number,z:number)=>number){
  const form=b.city?.form,front=b.city?.front
  if(record.municipality!==placement.municipality||record.key!==placement.key||
    record.family!==placement.family||record.status!=='built'||record.use!==b.kind||
    record.revision!==placement.revision||!record.confidence||!record.evidence||
    record.era[0]<1950||record.era[1]>1969||record.storeys!==1||b.levels!==1||
    b.id!==record.key||b.city?.style!=='home'||b.city.garage||b.city.wing||b.city.parts||b.lifted||b.holes?.length||b.visit||
    !front||!form||form.w!==12.55||form.d!==9.01||form.yaw!==2.03873||form.hip!==4.46||
    form.rise!==1.5||form.origin[0]!==646.35||form.origin[1]!==-603.81||
    b.p.length!==4||b.p.some(([x,z],i)=>x!==survey[i][0]||z!==survey[i][1]))return
  const plate=b.base+b.h-form.rise,floor=plate-2.62,grade=ground(...front)
  const grades=b.p.map(p=>ground(...p))
  if(!(Math.abs(plate-20.03)<.001&&floor-grade>=.30&&floor-grade<=.90&&grades.every(Number.isFinite)))return
  const [x,z]=form.origin
  const footprint=b.p.map(([a,b]):Pt=>[a-x,b-z])
  const ridge=[-1,1].map(side=>local(0,0,form.yaw,side*(form.w/2-form.hip),0))
  const draw=random(b.id),slots=Array.from({length:6},()=>Math.floor(100*draw()))
  return {key:record.municipality+'/'+b.id,revision:record.revision,record,footprint,grade,grades,
    origin:form.origin,plate,floor,basement:floor-2.5,wall:.25,foundation:.20,
    roof:{...form,ridge,height:plate+form.rise},slots,brick:[0x995843,0x865443,0xaa7354][slots[2]<40?0:slots[2]<75?1:2]}
}
