import {local,type Pt,type Ring} from './geo.ts'

// M3 1006. A landing twice the typical pitch separates two runs. Follow
// the tread noses from the straight middle section out to the raked ends.
export const centre=.027
const turn=Math.atan(.3831),c=Math.cos(turn),s=Math.sin(turn)
export const riser=.183
export const bankLevels=[
  // x, half-width, north wing end, south wing end and the three seat counts
  [1.136,9.018,13.989,15.218,5,24,6],
  [2.392,8.647,13.989,15.218,5,23,7],
  [3.647,8.275,13.976,15.205,6,22,8],
  [4.902,7.903,13.976,15.192,7,21,9],
  [6.158,7.532,13.963,15.192,8,20,9],
  [7.426,7.161,13.963,15.179,8,19,10],
  [10,7.289,13.989,13.988,8,20,8],
  [11.256,6.918,13.527,13.527,8,19,8],
  [12.511,6.546,13.053,13.053,8,18,8],
  [13.779,6.162,12.58,12.579,8,17,8],
  [15.034,5.791,12.105,12.105,8,16,8]
]
export const m3Stage=-(bankLevels.length-1)*riser
export const edgeX=(row:number,v:number)=>{
  const [x,w]=bankLevels[row]
  return x+Math.max(0,Math.abs(v-centre)-w)*.3831
}
export const hallCut:Ring=[
  [-1.53,-16.942],[-1.53,16.997],[12.38,16.997],[12.38,14.16],[19.819,11.3],
  [22.97,11.3],[22.97,-11.246],[19.819,-11.246],[12.38,-14.106],[12.38,-16.942]
]
export const nose=(j:number):Ring=>{
  const [x,w,north,south]=bankLevels[j]
  const ext=(side:number,reach:number):Pt=>[edgeX(j,centre+side*reach),centre+side*reach]
  const trim=(14.133+.3831*(12.38-x)+w*.3831**2)/(1+.3831**2)
  return j<6
    ?[[edgeX(j,centre-north),-16.942],ext(-1,north),[x,centre-w],[x,centre+w],ext(1,south),[edgeX(j,centre+south),16.997]]
    :[ext(-1,trim),[x,centre-w],[x,centre+w],ext(1,trim)]
}
export type Bank={i:number,side:number,n:number,x:number,z:number,y:number,a:number,w:number}
export const m3Banks:Bank[]=bankLevels.flatMap(([x,w,L,R,nL,N,nR],i)=>{
  const y=-i*riser
  // The front desks have equal lengths as the side wall steps inward.
  // The rear desks taper instead, maintaining a constant clear aisle.
  const wing=(side:number,end:number,n:number):Bank=>{
    const gap=i<6?1.73:(end-w-5.291)/c
    const length=(end-w)/c-gap
    const a=Math.PI/2+side*turn
    const [u,v]=local(x,centre+side*w,a,-side*(gap+.5*length),-.359)
    return {i,side,n,x:u,z:v,y,a,w:length-.147}
  }
  return [wing(-1,L,nL),{i,side:0,n:N,x:x-.353,z:centre,y,a:Math.PI/2,w:2*w-.113},wing(1,R,nR)]
})
