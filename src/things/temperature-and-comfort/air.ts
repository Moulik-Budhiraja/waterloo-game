import {freeze,validate,type Environment} from '../environment-state/index.ts'

type Air=Pick<Environment,'celsius'|'humidityPct'>
type Weather=Pick<Environment,'sky'|'precipitation'|'rateMmH'>
export type Front=Readonly<{instant:number,outgoing:Weather,incoming:Weather,weight:number}>

// Copy the two endpoints together. A malformed, asynchronous or stale front
// must never replace the single resolved type supplied by the environment.
export function readFront(value:unknown):Front|null{
  if(!value||typeof value!=='object')return null
  try{
    const {instant,weight,outgoing,incoming}=value as Front
    if(!Number.isSafeInteger(instant)||!Number.isFinite(weight)||weight<0||weight>1)return null
    function endpoint({sky,precipitation,rateMmH}:Weather){
      return validate({sky,precipitation,rateMmH}) as Weather
    }
    return freeze({instant,weight,outgoing:endpoint(outgoing),incoming:endpoint(incoming)})
  }catch{return null}
}

function endpoint(air:Air,{sky,precipitation:p}:Weather){
  let {celsius}=air
  if(p==='snow')celsius=Math.min(1,celsius)
  if(p==='freezingRain')celsius=Math.min(0,Math.max(-5,celsius))
  if(p==='rain'||p==='drizzle')celsius=Math.max(.5,celsius)
  const floor=sky==='Fog'?100:p==='none'?0:p==='snow'||p==='icePellets'?85:95
  return {celsius,humidityPct:Math.max(air.humidityPct,floor)}
}

export function constrain(air:Air,s:Environment,front:Front|null){
  if(!front||front.instant!==s.instant||s.origins.precipitation==='pin'||s.origins.sky==='pin')
    return endpoint(air,s)
  const a=endpoint(air,front.outgoing),b=endpoint(air,front.incoming)
  return {celsius:a.celsius+(b.celsius-a.celsius)*front.weight,
    humidityPct:a.humidityPct+(b.humidityPct-a.humidityPct)*front.weight}
}

const inferred=(origin:string)=>origin==='offline'||origin==='preset'||origin==='provider'
export function patch(sample:Environment,air:Air,front:Front|null){
  const result:{celsius?:number,humidityPct?:number}={}
  if(sample.source==='manual')return result
  const pair=constrain(air,sample,front)
  if(inferred(sample.origins.celsius))result.celsius=pair.celsius
  if(inferred(sample.origins.humidityPct))result.humidityPct=pair.humidityPct
  return result
}

// UW station saturation pressure in hPa. The environment already supplies
// the 10 m equivalent wind, including any local shelter or pin.
export const saturation=(t:number)=>6.112*10**(7.5*t/(237.7+t))
export function derive(sample:Environment){
  const {celsius:t,humidityPct:r,wind}=sample
  if(!Number.isFinite(t)||t< -70||t>70||!Number.isFinite(r)||r<0||r>100||
    !Array.isArray(wind)||wind.length!==2||!Number.isFinite(wind[0])||!Number.isFinite(wind[1]))
    throw RangeError('Invalid comfort sample')
  const windKmh=3.6*Math.hypot(...wind)
  if(windKmh>90+1e-11)throw RangeError('Invalid wind')
  let windChill=null
  if(t<=0&&windKmh>0){
    if(windKmh<5)windChill=t+(-1.59+.1345*t)*windKmh/5
    else{
      const v=windKmh**.16
      windChill=13.12+.6215*t-11.37*v+.3965*t*v
    }
  }
  const vapourHPa=saturation(t)*r/100
  let dewPointC=null
  if(r>0){
    // Do not take log of a rounded or underflowed vapour pressure.
    const b=7.5*t/(237.7+t)+(Math.log10(r)-2)
    dewPointC=r===100?t:Math.min(t,237.7*b/(7.5-b))
  }
  const humidex=t>=20&&vapourHPa>=11.8?t+5*(vapourHPa-10)/9:null
  const fields=Object.freeze(['celsius','humidityPct'].filter(k=>inferred(sample.origins[k])))
  return Object.freeze({...sample,inferred:fields,windKmh,vapourHPa,dewPointC,windChill,humidex,
    apparent:windChill??humidex??t})
}
