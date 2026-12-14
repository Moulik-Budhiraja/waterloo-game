import {midLanding,pacLanding} from '../src/life-rises.ts'
import {ringDoor} from '../src/life-gates.ts'
import {lifeAxis,lifeCorner,lifeFace,lifeGates} from '../src/life-centre-plan.ts'
import {unionGrade,unionWorld,pacAt,pacPoint,smallGym,pacSteps,redLower,lowerFlight,redGrade,green,inEast,unionLocal} from '../src/union-plan.ts'

// Both the covered footway and the glass corridor above it meet the
// entrance between the same two piers. Only the upper one turns into MC.
export function lifeCentreMap(slc,streets,pac){
  // Bring the recessed OSM line out to the measured brick plinth.
  const {end,back,front}=smallGym
  pac.p.splice(24,4,...[[-54.823,back],[end,back],[end,front],[-54.379,front]].map(p=>pacPoint(...p)))
  slc.base=unionGrade
  slc.p.splice(15,lifeCorner.length,...lifeCorner.map(p=>green(...p)))
  slc.p.splice(18,lifeFace.length,...lifeFace)
  // The former patio enclosure is now a timber screen and retaining curb.
  const screen=streets.findIndex(line=>line.type==='fence'&&line.p.some(p=>{
    const [x,z]=inEast(...unionLocal(...p))
    return Math.hypot(x+7.94,z-76.34)<.77
  }))
  if(screen>=0)streets.splice(screen,1)
  const access=lifeGates.map(([id,u])=>id===19?green(u,70.218):green(0,u))
  slc.entries=[...(slc.entries??[]).filter(p=>{
    const [a,b]=inEast(...unionLocal(...p))
    return a< -8.67||b>76.4||b< -46
  }),...access]
  const link=streets.find(s=>s.sky&&s.name==='SLC to MC')
  link.p=[access[2],green(41.354,lifeAxis),link.p.at(-1)]
  link.w=3.954
  for(const line of streets){
    if(line.type!=='foot'||line.sky)continue
    const [hu,hv]=unionLocal(...line.p.at(-1))
    if(Math.hypot(hu+83.6,hv-14.7)<.72)line.p[line.p.length-1]=unionWorld(-83.511,ringDoor)
    const [a,b]=inEast(...unionLocal(...line.p[0]))
    if(Math.abs(a-.97)<.5&&Math.abs(b-31.15)<.5){
      line.p=[access[2],green(43.591,lifeAxis),line.p.at(-1)]
      line.w=2.5
    }else if(Math.abs(a-.58)<.5&&Math.abs(b+37.1)<.5){
      line.p=[access[4],green(11.887,-34.718),...line.p.slice(2)]
    }else if(Math.abs(a+4.7)<.5&&Math.abs(b-72.52)<.5){
      line.p=[access[0],green(-3.096,72.711),line.p.at(-1)]
    }
  }
  const path=(p,w=4.17,surface='concrete')=>streets.push({type:'foot',surface,w,p:p.map(pt=>green(...pt))})
  path([[0,1.247],[4.382,1.611],[36.58,1.88],[69.82,1.11]])
  path([[3.775,72.497],[0,75.27],[-.129,107.544]],5.266)
  path([[2.264,71.348],[3.505,70.397],[3.505,-45.874],[1.637,-48.378],[1.637,-59.239]],3.859,'paving_stones')
  path([[0,66.266],[3.505,66.266]],2.845,'paving_stones')
}

import {clamp,local,smooth} from '../src/geo.ts'

// Preserve the measured paver landings, not interpolated mounds from
// returns on the construction fences and equipment in the 2018 flight.
export function lifeCentreGrade(field,ix,trees){
  for(let i=-201;i< -89;i++)for(let j=-166;j< -62;j++){
    const x=i*2,z=j*2,k=ix(i,j)
    const grade=(blend,y)=>{field[k]+=blend*(y-field[k])}
    const hall=unionLocal(x,z)
    const [u,v]=inEast(...hall)
    if(hall[0]< -65){
      // The west lower entrance follows a narrow cut below the adjacent
      // loading dock. At Ring Road the path first meets a half-storey door.
      const [hx,hz]=hall
      if(hz>5&&hz<25){
        const edge=Math.max(-97.923-hx,hx+80.147,12.899-hz,hz-17.495)
        const y=2.069-.062*clamp(-hx-85,0,5.13)-.013*clamp(-hx-90.13,0,8)
        grade(smooth(6.328,.761,edge),y)
      }
      const dist=Math.max(-87.86-hx,hx+69.46,-37.947-hz,hz+16.05)
      if(dist<=3.47){
        const x=hx+clamp(-hz-22,0,10)*.285
        const low=-.493+.103*clamp(-hz-22.204,0,11.536)+.053*clamp(-hz-33.74,0,8)
        const lane=smooth(3.772,.722,Math.max(-84.007-x,x+78.335))
        const side=.971+.013*clamp(-hz-25,0,19)
        grade(smooth(3.464,.124,dist),low*lane+side*(1-lane))
      }
    }
    // The new grading follows the entrance levels down from the PAC.
    // Beyond the colonnade these walks resume the slope of the green.
    if(u>-9&&u<33&&v> -59&&v<23){
      const side=smooth(-9,-3,u)*smooth(33,7,u)*smooth(-59,-49,v)*smooth(23,12,v)
      const h=midLanding*smooth(22,4,v)+(pacLanding-midLanding)*smooth(-3,-26,v)
      const fall=.006*clamp(u-4,0,21)
      grade(side,unionGrade+h-.076-fall)
    }
    if(u>-9&&u<51&&v>19&&v<99){
      const centre=smooth(9.822,2.782,Math.abs(v-lifeAxis))
      const foot=unionGrade-.073-.005*clamp(u-5,0,21)-.022*clamp(u-26,0,14)-.048*clamp(u-40,0,7)
      grade(centre*smooth(-6,0,u)*smooth(50,43,u),foot)
      const south=smooth(-9,-2,u)*smooth(32,19,u)*smooth(56,67,v)*smooth(99,86,v)
      const low=clamp((v-71)/16,0,1)
      grade(south,unionGrade-.077-low*.249-clamp(u,0,31)*(.005+low*.029))
    }
    if(u>-39&&u<8&&v>73&&v<117){
      const ground=3.071-.016*clamp(v-73,0,11)-.051*clamp(v-84,0,16)
      const blend=smooth(5.718,.541,Math.max(-7.461-u,u-2.627,76.661-v,v-105.337))
      grade(blend,ground)
      grade(smooth(4.356,.751,Math.max(-35.997-u,u+10.391,84.577-v,v-105.721)),2.042)
    }
    const [a,b]=pacAt(x,z)
    if(a>-78&&a< -35&&b>9&&b<52){
      grade(smooth(7.014,0,Math.max(-63.5-a,a+43.46,16.89-b,b-41.51)),3.072)
      grade(smooth(6.19,.66,Math.max(-69.34-a,a+67.385,17.019-b,b-40.473)),1.429)
    }
    if(a>-86.52&&a< -43&&b>30&&b<52){
      // The upper plaza continues to the side of the Ring Road service
      // lane. Its lower two flights have a continuous, mitred corner.
      const edge=Math.max(-84.102-a,a+52.67,42.239-b,b-47.576)
      grade(smooth(2.41,.1,edge),3.072)
      const dist=Math.max(-84.133-a,a+63.723,38.439-b,b-42.239)
      const d=Math.min(-63.723-a,42.239-b)
      const top=redGrade(d,redLower)-.081-.415*smooth(-.805,.455,d)*smooth(4.385,2.888,d)
      grade(smooth(1.666,.123,dist),top)
    }
    if(a>-58&&a< -33&&b< -39){
      const f=smooth(5.55,0,Math.max(-52.68-a,a+39.069,-43.897-b,b+40.744))
      grade(f,4.921)
    }
    for(const s of pacSteps){
      if(lowerFlight(s)&&a< -63.723&&b>38.439||lowerFlight(s)&&s!==redLower)continue
      const [u,v]=local(0,0,-s.yaw,x-s.x,z-s.z)
      const end=s.platform+s.tread*s.count,dist=Math.max(Math.abs(u)-s.w/2,-v,v-end-.56)
      if(dist>3.25)continue
      if(s===redLower&&u>s.w/2-Math.max(0,v))continue
      const skin=.081+smooth(-.805,.455,v)*smooth(end+.61,end-.912,v)*.389
      const target=redGrade(v,s)-skin
      const near=smooth(3.228,.138,dist)*smooth(s===redLower?-2.286:-1.733,-.042,v)
      grade(near,target)
    }
  }
  for(let i=trees.length-1;i>=0;i--){
    const [x,z]=trees[i]
    if(pacSteps.some(s=>{
      const [u,v]=local(0,0,-s.yaw,x-s.x,z-s.z)
      return Math.abs(u)<s.w/2+.556&&v>-.432&&v<s.platform+s.tread*s.count+1.028
    }))trees.splice(i,1)
  }
}
