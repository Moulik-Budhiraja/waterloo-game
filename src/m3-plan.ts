import {smooth,clamp,local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {entry} from './west-openings.ts'
import type {Block} from './data.ts'

export const m3Origin:Pt=[-168.00344393,-353.82070307],m3Yaw=.470911
export const m3Point=(x:number,z:number)=>local(...m3Origin,m3Yaw,x,z)
export const m3Local=(x:number,z:number)=>local(0,0,-m3Yaw,x-m3Origin[0],z-m3Origin[1])
export const m3Place=(b:Block)=>b.ref==='M3'&&!!b.survey
export const m3Grade=3.754,m3Stops=[0,4.759,9.098,13.437,18.247]
export const m3Y=(n:number)=>m3Grade+.025+m3Stops[n-1]
export const linkX=-5.151,pierZ=33.458
export const m3Rim=19.377,m3Plant=22.616

// The first floor recesses between stair towers on the lawn side. The
// lecture room projects past the upper facade on the other side.
const west:Ring=[[-22.232,-23.406],[-22.232,-16.841]]
const study:Ring=[[-23.345,-1.212],[-23.345,8.062]]
const front:Ring=[[-22.232,16.902],[-22.232,23.464],[-18.605,23.464],[-18.605,21.946]]
const towers:Ring=[[14.439,23.464],[14.439,22.042],[17.251,22.042],[17.251,23.464],[20.864,23.464]]
const back:Ring=[[20.864,-23.406],[17.251,-23.406],[17.251,-21.951],[14.439,-21.951],[14.439,-23.406],
  [-3.769,-23.406],[-3.769,-21.912],[-6.471,-21.912],[-6.471,-23.406],
  [-16.001,-23.406],[-16.001,-21.871],[-18.605,-21.871],[-18.605,-23.406]]
const ground:Ring=[...west,[-20.285,-16.841],[-20.285,-1.212],...study,[-20.285,8.062],[-20.285,16.902],
  ...front,[-11.238,21.946],[-3.745,21.946],[-3.745,23.464],...towers,
  [20.864,17.521],[23.694,17.521],[23.694,-17.47],[20.864,-17.47],...back]
const upper:Ring=[...west,[-22.117,-16.841],[-22.117,-1.212],...study,[-22.117,8.062],[-22.117,16.902],
  ...front,[-16.001,21.946],[-16.001,23.464],[-6.471,23.464],[-6.471,21.946],[-3.745,21.946],
  [-3.745,23.464],...towers,...back]
export const m3Floor=(n:number)=>n===1?ground:upper
export const m3Doors:[number,number,number][]=[
  [-12.529,21.946,1.856],[-9.937,21.946,1.856],[-17.756,-21.871,1.023],
  [-22.232,-17.869,.976],[-22.232,17.927,.976],[20.864,18.054,.975]
]
export function m3Entries(l:Layout,plan:Plan){
  l.shellLimits=()=>[m3Grade-8,m3Y(2)-.171]
  for(const [x,z,w] of m3Doors){
    const d=entry(l,plan,m3Point(x,z),w)
    if(!d)throw Error('No M3 doorway at '+[x,z])
    Object.assign(d,{height:2.203})
  }
}
export function m3Apron(x:number,z:number,y:number){
  if(x< -211||x> -125||z< -394||z> -313)return
  const [u,v]=m3Local(x,z)
  if(v<21.44||v>27.46||u< -17.91||u>3.112)return
  const gain=m3Grade-y,south=smooth(21.41,21.94,v)*smooth(27.45,25.38,v)
  const stair=south*smooth(-17.9,-16.071,u)*smooth(-5.93,-6.454,u)
  const ramp=smooth(-7.06,-6.399,u)*smooth(3.111,1.141,u)*smooth(22.09,23.46,v)*smooth(26.779,25.171,v)
  const rise=.486*clamp((v-24.364)/1.016,0,1)
  const run=.339*clamp((u+6.4)/5.52,0,1)
  return y+stair*(gain-rise)+ramp*(gain-run-stair*(gain-rise))
}
