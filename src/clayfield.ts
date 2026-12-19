import {inRing,type Pt,type Ring} from './geo.ts'
import type {Paint} from './streets-data.ts'

// Waterloo spring 2026, imagery layer 44. Fit the paired borders to
// the narrower in-game road. u runs across Clayfield, v along its curb.
function crossing(x:number,z:number,slope:number,west:number,east:number,end:number,turn=false){
  const point=(u:number,v=0):Pt=>[x+.8512*u+.52485*(v+slope*u),z-.52485*u+.8512*(v+slope*u)]
  const strip=(a:number,b:number,wa:number,wb:number):Ring=>
    [point(a,-wa),point(b,-wb),point(b,wb),point(a,wa)]
  const walks=[strip(-.45,west+.17,.91,1.14),strip(east-.17,end,1.14,.91)]
  // The southeast lip at Ezra turns into the north sidewalk.
  if(turn)walks[1].splice(2,2,point(16.65,-.8),point(16.65,1.15),point(end,1.5),point(east+.6,1.5),point(east-.17,1.17))
  const road=strip(west,east,1.16,1.16)
  const bars:Paint[]=[-1,1].map(v=>({kind:'white',w:.154,p:[point(west+.36,v),point(east-.36,v)]}))
  return {point,walks,road,bars,west,east}
}
const bricker=crossing(1212.72,-240.05,.023,3.387,11.193,11.97)
const ezra=crossing(1256.91,-166.58,.1744,4.305,12.12,14.78,true)
export const clayfield=[bricker,ezra]

export function clayfieldSurface(x:number,z:number){
  if(x<1211||x>1274||z< -248||z> -164)return
  for(const {walks,road} of clayfield){
    if(walks.some(r=>inRing(x,z,r)))return 3
    if(inRing(x,z,road))return 5
  }
}

// These two runs connect both junctions. Retain the intermediate
// survey vertices and continue the shortened east run to Ezra.
export function clayfieldCurbs(line:Ring){
  const west=line[0][0]===1213.9&&line[0][1]===-244.59
  if(!west&&(line[0][0]!==1262.68||line[0][1]!==-180.31))return
  const side=west?'west':'east'
  const edge=(c:typeof bricker,v:number)=>c.point(c[side],v)
  const [a,b]=west?[bricker,ezra]:[ezra,bricker]
  const sign=west?1:-1
  const start=edge(a,-1.18*sign),from=edge(a,1.18*sign)
  const to=edge(b,-1.18*sign),finish=edge(b,1.18*sign)
  return {
    turn:!west,
    before:west?[line[0],start]:[
      a.point(16.65,1.16),a.point(14.78,1.52),a.point(12.75,1.52),a.point(12.44,1.47),a.point(12.25,1.36),start
    ],
    first:[start,from],
    middle:[from,...line.slice(west?1:0,-2),to],
    last:[to,finish],
    after:[finish,line.at(-1)!]
  }
}
