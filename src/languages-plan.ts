import {boxRing,clamp,local,type Pt,type Ring} from './geo.ts'
import type {Layout,Plan} from './layout.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// The teaching wing is an independent rectangle on level 3. The neck
// leading into the theatre and its stepped brick shell end one storey below.
export const mlOrigin:Pt=[-79.63003,121.43829],mlYaw=2.03248
export const mlPoint=(x:number,z:number)=>local(...mlOrigin,mlYaw,x,z)
export const mlLocal=(x:number,z:number)=>local(0,0,-mlYaw,x-mlOrigin[0],z-mlOrigin[1])
export const mlBase=1.154,mlStops=[0,3.973,7.541,11.154],mlCentre=-.96
export const mlPorch=32.934,mlTop=mlBase+mlStops[1]+.025,mlCourt=4.475
const side:Ring=[[-5.749,-3.617],[-7.77,-3.617],[-7.77,-4.525],[-9.6,-4.525],[-9.6,-5.44],[-11.43,-5.44],[-11.43,-6.35],[-13.25,-6.35],[-13.25,-7.268],[-15.08,-7.268],[-15.08,-8.185],[-16.91,-8.185],[-16.91,-9.1],[-18.658,-9.1],[-18.658,-23.04],[-16.91,-23.04],[-16.91,-23.96],[-15.08,-23.96],[-15.08,-24.87],[-13.25,-24.87],[-13.25,-25.78],[-11.43,-25.78],[-11.43,-26.69],[-9.6,-26.69],[-9.6,-27.61],[-7.68,-27.61],[-7.68,-32.49]]
export const mlShell:Ring=[...side,...side.map(([x,z]):Pt=>[2*mlCentre-x,z]).reverse()]
export const mlTower=boxRing(mlCentre,24.436,61.682,19.52,0).reverse()
export function mlPlate(n:number):Ring{
  if(n===3)return mlTower
  const [x,X,z,v]=n===1?[-30.216,28.297,16.104,mlPorch]:[-31.801,29.881,14.676,34.196]
  const south:Ring=n===1?[]:[[-5.218,v],[-5.218,mlPorch],[3.298,mlPorch],[3.298,v]]
  const east:Ring=n===1?[[24.372,z],[24.372,14.886],[19.214,14.886],[19.214,z],[6.626,z],[6.626,14.916],[3.829,14.916]]:[[3.829,z]]
  const west:Ring=n===1?[[-5.749,14.845],[-6.243,14.845],[-6.243,z],[-21.225,z],[-21.225,14.873],[-26.331,14.873],[-26.331,z]]:[[-5.749,z]]
  return [[x,z],[x,v],...south,[X,v],[X,z],...east,...mlShell.slice().reverse(),...west]
}
export const mlLower:[number,number,number][]=[
  [-30.216,24.497,2.287],[-5.749,13.212,2.255],[3.829,13.212,2.255],[-20.023,16.104,1.606],[18.126,16.104,1.604]
]
export function mlEntries(l:Layout,plan:Plan){
  l.shellLimits=e=>{
    const [u,v]=mlLocal(e.x,e.z)
    return [mlBase-8,v>32?mlTop+3.197:v>=16.09?mlTop-.142:9.596]
  }
  for(const [x,z,w] of mlLower)if(!entry(l,plan,mlPoint(x,z),w))throw Error('ML-01 threshold off perimeter')
  if(!exteriorOpening(l,plan,mlPoint(mlCentre,mlPorch),4.247,2,mlTop))throw Error('ML-02 threshold off perimeter')
}
export const mlSteps={left:-4.048,right:3.765,start:39.74,end:41.185,n:4}
export const mlRamp:Pt[]=[[3.531,38.841],[7.924,38.841],[9.007,41.852],[5.059,44.03]]
export const mlLanes=[0,...mlRamp.slice(1).map((p,i)=>Math.hypot(p[0]-mlRamp[i][0],p[1]-mlRamp[i][1]))]
for(let i=1;i<mlLanes.length;i++)mlLanes[i]+=mlLanes[i-1]
export const mlRampLevel=(s:number)=>mlTop-(mlTop-mlCourt)*clamp((s-.344)/(mlLanes.at(-1)!-.514),0,1)
export function mlGrade(u:number,v:number){
  const {left,right,start,end}=mlSteps
  if(v>=mlPorch-.02&&v<=end+.126&&u>=left-.132&&u<=right+.086){
    return mlTop-(mlTop-mlCourt)*clamp((v-start)/(end-start),0,1)
  }
  if(u<3.37||u>10.2||v<37.7||v>45.42)return
  let closest=1.024,at:number|undefined
  for(let i=1;i<mlRamp.length;i++){
    const [x,z]=mlRamp[i-1],[a,b]=mlRamp[i],len=mlLanes[i]-mlLanes[i-1]
    const along=clamp(((u-x)*(a-x)+(v-z)*(b-z))/(len*len),0,1)
    const d=Math.hypot(u-x-along*(a-x),v-z-along*(b-z))
    if(d<closest){closest=d;at=mlLanes[i-1]+along*len}
  }
  if(at!==undefined)return mlRampLevel(at)
}
export function mlGround(x:number,z:number){
  if(x< -55||x> -37||z<90||z>114)return
  return mlGrade(...mlLocal(x,z))
}
