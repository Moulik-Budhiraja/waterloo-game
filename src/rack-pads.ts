import {local} from './geo.ts'
import type {Grade,Ground} from './height.ts'
import {rackSites} from './rack-sites.ts'
import {patioGrade} from './languages-patio.ts'
import {doorGrade,westDoorGrade} from './eng-physics-canopy.ts'
import {lawnGrade} from './edge-stones.ts'
import {stepsGrade} from './coutts-steps.ts'
import {cageGrade} from './bike-cage.ts'
import {stepGrade} from './arts-steps.ts'
import {hallGrade} from './south-campus-hall.ts'
import {physicsRow,rackPlace,rackU} from './rack-layout.ts'

// A U module is one welded frame, so its two channels need a flat bearing.
// Each module gets the plane that moves the least earth, level with the ground
// around it. The walking height and the drawn terrain both read it.
type Pad=[number,number,number,number]
// A rack stands on a landing, so a pad never falls more than six in a hundred
// even where the survey smears a flight of steps into a bank.
const side=1.12,past=.3,fade=1,steepest=.06
const ease=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function pads(props:[number,number,string,number][]):Pad[]{
  const out:Pad[]=[]
  for(const [x,z,kind] of rackSites){
    if(kind!=='U')continue
    // These two sites have their own layouts. The patio walk is one plane.
    if(x===-38.35&&z===146.19)continue
    if(x===37.31&&z===-41.68){
      const mid=physicsRow.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]),[a,b,yaw]=physicsRow[0],[c,d]=physicsRow[3]
      out.push([mid[0],mid[1],yaw,Math.hypot(a-c,b-d)+rackU.length]);continue
    }
    const prop=props.find(p=>p[2]==='rack'&&Math.abs(p[0]-x)<.006&&Math.abs(p[1]-z)<.006)
    if(prop)out.push([...rackPlace(x,z),prop[3],rackU.length])
  }
  return out
}
export function padGrade(ground:Ground,[x,z,yaw,length]:Pad):Grade|undefined{
  // Least squares plane under the channels.
  const L=length/2,W=rackU.width/2+.04
  let n=0,mean=0,uu=0,vv=0,uy=0,vy=0
  const seen:[number,number,number][]=[]
  for(let i=-12;i<=12;i++)for(const v of [-W,0,W]){
    const u=L*i/12,y=ground.raw(...local(x,z,yaw,u,v))
    seen.push([u,v,y]);n++;mean+=y;uu+=u*u;vv+=v*v;uy+=u*y;vy+=v*y
  }
  mean/=n
  const fall=Math.hypot(uy/uu,vy/vv),hold=Math.min(1,steepest/Math.max(fall,1e-9))
  const a=uy/uu*hold,b=vy/vv*hold,c=Math.cos(yaw),s=Math.sin(yaw),l=L+past,reach=Math.hypot(l+fade,side+fade)
  // Ground that already bears the rack stays as surveyed. This also keeps the
  // level Davis Centre records off the earth cut away for its sunken halls.
  if(seen.every(([u,v,y])=>Math.abs(mean+a*u+b*v-y)<.0005))return
  return {
    box:[x-reach,z-reach,x+reach,z+reach],
    at(px,pz,y){
      const dx=px-x,dz=pz-z,u=dx*c-dz*s,v=dx*s+dz*c
      const d=Math.hypot(Math.max(0,Math.abs(u)-l),Math.max(0,Math.abs(v)-side))
      return d>=fade?y:y+(mean+a*u+b*v-y)*(1-ease(d/fade))
    },
    fine:()=>8
  }
}
export const campusGrades=(ground:Ground,props:[number,number,string,number][])=>
  [...pads(props).flatMap(p=>padGrade(ground,p)||[]),patioGrade,doorGrade,westDoorGrade(ground),hallGrade,lawnGrade(ground),stepGrade,stepsGrade,cageGrade]
