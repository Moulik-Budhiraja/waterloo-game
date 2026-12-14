import {local,type Pt,type Ring} from './geo.ts'

// The glass face and the supermarket wall are not parallel. Keep the
// joints of the tenant units in their surveyed coordinates. The front
// datum is the leading edge of the upper parapet, not the wind screen.
export const officeId=67691661
export const officeCentre:Pt=[376.31568,1001.22687],officeYaw=-.8892163
export const officePoint=(u:number,v:number)=>local(...officeCentre,officeYaw,u,v)
export const officeLocal=(x:number,z:number)=>local(0,0,-officeYaw,x-officeCentre[0],z-officeCentre[1])
export const officeRing=(p:Ring)=>p.map(q=>officePoint(...q))
export const glassLine=-.357,officeSill=-.409
export const roofLip=20.431,officeRoof=20.137,officeWindow=31.047,roofRear=-46.993
export const floorHouse=23.527,houseCap=23.829
export const brickRoof=4.492,officeLow=3.646,terraceTop=15.384,plantTop=10.495
export const officeMain:Ring=[
  [-31.047,0],[31.047,0],[31.047,roofRear],[19.586,roofRear],
  [19.586,-49.016],[-12.582,-49.016],[-12.582,roofRear],[-31.047,roofRear]
]
export const officeBay=(j:number):Pt=>{
  const a=(j-4)*.086
  return [3.807+17.223*Math.sin(a),-58.811+17.223*(1-Math.cos(a))]
}
export const officeHouse:Ring=[
  [-2.688,-45.676],[10.301,-45.676],[10.301,-57.865],
  ...Array.from({length:9},(_,i)=>officeBay(8-i)),[-2.688,-57.865]
]
export const officeLift:Ring=[
  [-12.582,-48.994],[19.586,-48.994],[19.586,-57.922],[-12.582,-57.922]
]
export const officePlant:Ring=[
  [19.586,roofRear],[31.047,roofRear],[31.047,-61.389],[19.586,-61.389]
]
// Independent glass screen on the public walk, 14 modules with the
// central five left open underneath the projecting roof.
export const screenX=-10.892,screenStep=1.551,screenZ=11.325,screenTop=8.986
export const screenCut=(i:number)=>screenX+screenStep*i
export const canopyX=-9.528,canopyEnd=17.117,canopyZ=7.166,canopyY=3.915
export const awningX=-.098,awningEnd=7.662,awningZ=14.593,awningY=5.024
export const gateX=3.787,gateZ=7.069,gateRadius=1.244,accessX=5.742
export const lobbyMin=-2.655,lobbyMax=16.865,lobbyRear=-3.413,lobbyFront=5.236,lobbyHead=3.296
export const lobbyCut:Ring=[
  [lobbyMin,glassLine],[lobbyMin,lobbyRear],[lobbyMax,lobbyRear],[lobbyMax,glassLine]
]
// The tenant plaza and Michaels share the stepped rear wall. Preserve
// the party line, including its kink halfway along the east edge.
export function officeOuter(p:Ring):Ring{
  const q=p.slice()
  q[8]=officePoint(-30.634,glassLine)
  q[9]=officePoint(30.882,glassLine)
  return q
}
export const officeWalls=(p:Ring):Ring=>[...p.slice(0,9),...officeRing(lobbyCut),...p.slice(9)]

export function officeHeadroom(x:number,z:number){
  const [u,v]=officeLocal(x,z)
  if(Math.hypot(u-gateX,v-gateZ)<gateRadius+.273)return officeSill+2.294
  if(Math.abs(v-gateZ)<.364&&Math.abs(u-accessX)<.834)return officeSill+2.251
  if(u>=lobbyMin&&u<=lobbyMax&&v>=lobbyRear&&v<=lobbyFront){
    if(u>11.711&&u<13.484&&v> -1.29&&v<5.11)return officeSill+2.514
    if(u>6.65&&u<8.942&&v>3.97)return officeSill+2.559
    return lobbyHead-.079
  }
  if(u>canopyX&&u<canopyEnd&&v>glassLine&&v<canopyZ)return 3.249
  if(u>awningX&&u<awningEnd&&v>canopyZ&&v<awningZ)return v<9.31?3.309:4.51
}
