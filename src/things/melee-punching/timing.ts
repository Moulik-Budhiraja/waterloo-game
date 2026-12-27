export const guard=[450,300,700,780,900]
export const interrupted=(stroke:{start:number,cut?:number},hurt:number)=>hurt>stroke.start/1000&&hurt!==stroke.cut
export const extension=[100,100,100,180,300]
export const kind=['straight','straight','hook','heavy','run']
export const gain=[.65,.65,.78,1,.85]
export const cause=(style:number)=>style===3?'charged':style===4?'runningPunch':'fist'
export const draw=(ms:number)=>ms<200?12*Math.max(0,ms)/200:12+24*Math.min(1,(ms-200)/460)
export const qualified=(run:boolean,yaw:number,vx:number,vz:number)=>run&&-vx*Math.sin(yaw)-vz*Math.cos(yaw)>=3
export const queued=(style:number,age:number)=>style<2&&age>=guard[style]-150&&age<guard[style]
export const next=(style:number,elapsed:number)=>elapsed<1150&&style<2?style+1:0
export function samples(previous:number,current:number,peak=100){
  const times:number[]=[]
  for(let i=Math.max(peak-50,Math.floor(previous)+1);i<=current&&i<peak+50;i++)times.push(i)
  return times
}
