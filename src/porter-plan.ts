import {clamp,local,type Pt,type Ring} from './geo.ts'

// All plates share one 27-foot structural grid. On the entry floor
// the glazing is one bay narrower than the reading floor it carries.
export const pitch=8.2296,porterOrigin:Pt=[-21.247,31.38],porterYaw=.46342
export const porterPoint=(x:number,z:number)=>local(...porterOrigin,porterYaw,x,z)
export const porterLocal=(x:number,z:number)=>local(0,0,-porterYaw,x-porterOrigin[0],z-porterOrigin[1])
// Circulation desk: twelve straight sections on a quarter circle.
export const deskRadius=4.88
export const porterDesk=(a:number,out=0)=>({
  x:-10.966+(deskRadius+out)*Math.sin(a),z:3.817+(deskRadius+out)*Math.cos(a)})
export const podium=pitch*3,inside=pitch*2.5,tower=pitch*2
export const sill=18.84
export const lobby:Ring=[[-inside,inside],[-pitch/2,inside],[-pitch/2,sill],[0,sill],[pitch/2,sill],
  [pitch/2,inside],[inside,inside],[inside,-inside],[-inside,-inside]]
export const porterDoors=[[2,pitch/2-1.499,1.778],[3,1.499,1.778]]
export const porterStops=[1,2,3,6,7,8,9,10]
export const libraryLevel=[-8.47,-4.174,0,4.374,8.013,11.615,15.243,18.871,22.499,26.127,29.755,33.383]
// Median height on the quad beyond the stairs. A model sampled under
// this building contains the basement excavation, not the public walk.
export const forecourt=5.472,porterGrade=forecourt+1.291
export const apron=28.167,steps=8,tread=.354,rise=(porterGrade-forecourt)/steps
export const stairBottom=apron+tread*steps
export const rampStart=4.211,rampBend=13.888,rampEnd=34.633,rampRadius=.752,rampZ=27.038
const slope=(porterGrade-forecourt)/(rampBend-rampStart+rampEnd-rampZ)
export const rampGrade=(x:number,z:number)=>porterGrade-slope*(clamp(x-rampStart,0,rampBend-rampStart)+clamp(z-rampZ,0,rampEnd-rampZ))
export const terrace=(x:number,z:number)=>Math.abs(x)<=podium&&Math.abs(z)<=podium||
  Math.abs(x)<4.214&&z>=podium-.04&&z<=stairBottom
export function porterFloor(x:number,z:number){
  if(x< -57||x>16||z< -5||z>69)return
  const [u,v]=porterLocal(x,z)
  if(terrace(u,v))return porterGrade-rise*clamp((v-apron)/tread,0,steps)
  // The ramp along the east side reaches the quad from the walkway.
  if(u>rampStart&&u<=rampBend+rampRadius&&Math.abs(v-rampZ)<rampRadius||
     Math.abs(u-rampBend)<rampRadius&&v>=rampZ&&v<=rampEnd)
    return rampGrade(u,v)
}
