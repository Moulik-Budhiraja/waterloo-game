import {busway,entryGrade,crossingGrade} from '../src/rail-line.ts'
import {terminalRoofs} from '../src/terminal-plan.ts'
import {boxRing,smooth} from '../src/geo.ts'

// The mapped outline also supplies the overhead collision boundary. A
// displaced edge on platform 6 used to pass through the upper GO deck.
export function terminalMap(streets,blocks){
  for(const r of terminalRoofs){
    const b=blocks.find(b=>b.id===r.id)
    if(!b)continue
    b.p=boxRing(...busway.world(r.mid,r.v),r.right-r.left,4.81,busway.a)
      .reverse().map(p=>p.map(n=>Math.round(n*1000)/1000))
    b.h=r.high
    b.lifted=r.high-.582
  }
  terminalPaths(streets)
}

// The OSM shared-use ways run down the centre of the waiting bays. Follow
// the clear strip BEHIND each row of piers, keeping all junction nodes with
// the footways and the original lines through the four zebra crossings.
function terminalPaths(streets){
  const at=(u,v)=>busway.world(u,v).map(a=>Math.round(a*100)/100)
  for(const s of streets){
    if(s.type!=='bike')continue
    const p=[s.p[0]]
    for(let j=1;j<s.p.length;j++){
      const a=busway.uv(...s.p[j-1]),b=busway.uv(...s.p[j])
      const reverse=a[0]>b[0],[l,r]=reverse?[b,a]:[a,b]
      const extra=[]
      if(l[0]>-25&&l[0]<5&&r[0]>63&&r[0]<75){
        if(Math.abs(l[1]+2)<1&&Math.abs(r[1]+2)<1)extra.push(at(-17,-2.907),at(61.96,-2.907))
        if(Math.abs(l[1]-22)<1&&Math.abs(r[1]-22)<1)extra.push(at(3.56,24.51),at(59.84,24.51),at(67.55,24.13))
      }
      if(l[0]>85&&l[0]<90&&r[0]>197){
        if(Math.abs(l[1]+2)<1&&Math.abs(r[1]+2)<1)extra.push(at(104.03,-2.991),at(191.58,-3.383),at(204.74,-2.18))
        if(Math.abs(l[1]-22)<1&&Math.abs(r[1]-23)<1)extra.push(at(104.11,25.076),at(190.64,24.96),at(205.02,22.72))
      }
      p.push(...(reverse?extra.reverse():extra),s.p[j])
    }
    s.p=p
  }
}

// Run after path fitting, which can push the ground through the road and
// loading bays. Fit complete terrain triangles, including the outer row of
// vertices. The height grid and the player share centimetre quantisation.
export function gradeTerminal(metres){
  const width=Math.sqrt(metres.length),half=(width-1)/2
  for(let i=2;i<140;i++)for(let j=-281;j< -190;j++){
    const [u,v]=busway.uv(2*i,2*j)
    const edge=u< -7.294?14.602:u<3.658?18.414+(u+7.294)*.734:27.34
    const d=Math.min(Math.max(-25-u,u-198.56,-3.95-v,v-edge),Math.max(-36-u,u+23,4-v,v-8.3))
    const k=(half+j)*width+half+i
    // Bring the asphalt between and beside the tracks up to the crossing
    // panels. Keep it just below their tops, including at grid diagonals.
    const trackU=u-.113*(v-11)
    const crossing=smooth(-55,-50,trackU)*smooth(-30,-33,trackU)*smooth(12,8.3,Math.abs(v-11))
    if(crossing){
      const y=crossingGrade(v)-.009-.007*smooth(-37.5,-36,trackU)
      metres[k]=Math.round(metres[k]*(1-crossing)+y*100*crossing)
    }
    if(d>=6.2||u< -36)continue
    const t=Math.max(0,(d-2.84)/3.36),blend=t*t*(3-2*t)
    const clearance=.015+.009*Math.min(1,Math.max(0,(3.8-v)/2))
    const bridge=smooth(-36,-32.6,u)
    const surface=Math.min(entryGrade(u,v)+clearance-.012*smooth(-32,-35,u),
      crossingGrade(v)-.011+Math.max(0,trackU+35.8)*.06*bridge)*100
    metres[k]=Math.round(surface+(metres[k]-surface)*blend)
  }
}
