import {clamp,midpoint,local,winding} from '../src/geo.ts'
import {edgeFrame} from '../src/layout.ts'
import {homeEntries} from '../src/city-homes.ts'
import {partition,pitchShape} from './city-pitch.mjs'
import laser from './city-laser.json' with {type:'json'}

export const registered=(p,row,move)=>{
  if(!row)return false
  const [a,b,n]=row.at,[x,z]=midpoint(p),[dx,dz]=move||[0,0]
  return Math.hypot(x-a-dx,z-b-dz)<.018&&Math.abs(Math.abs(winding(p))-n)<.13
}
const round=x=>+x.toFixed(2)
const house=new Set(['home','garage','terrace'])
const flat=new Set(['old','co-op','apartments','midrise','office','lester'])
const levels=(eave,garage=false)=>garage?1:clamp(Math.round(eave/2.741),1,3)

function splitProfile(b,c,[yaw,cut,top,low]){
  const [x,z]=midpoint(b.p)
  const axis=(a,d)=>local(0,0,-yaw,a-x,d-z)[0]
  // Preserve the original sill and jamb locations even when a roof
  // classifier has put the edge of the attached garage through a door.
  let left=cut-.556,right=cut+.556
  for(const e of edgeFrame(b.p))for(const door of homeEntries(b,e)){
    const centre=axis(...local(e.x,e.z,e.yaw,door.x,0))
    const margin=(door.w/2+(door.garage?.115:.448))*Math.abs(Math.cos(e.yaw-yaw))+.076
    if(centre<cut)left=Math.max(left,centre+margin)
    else right=Math.min(right,centre-margin)
  }
  if(left>right)return
  const rings=partition(b.p,yaw,clamp(cut,left,right))
  if(!rings)return
  const [main,p]=rings
  const high=pitchShape(main,b.base,top),wing=pitchShape(p,b.base,low)
  if(high.eave<4.054||high.eave>8.19||wing.eave>5.73||wing.eave<1.932||wing.h>high.h-.671)return
  const {h,form,eave}=wing
  c.wing={main,p,h,form,levels:levels(eave)}
  c.form=high.form;b.h=high.h;b.levels=levels(high.eave)
  return true
}

export function cityProfiles(blocks){
  for(const b of blocks){
    const row=laser[b.id],c=b.city
    if(!row?.y||!c||c.parts||c.ground||b.lifted||b.visit||b.holes?.length||!registered(b.p,row,row.move))continue
    if(house.has(c.style)){
      if(c.style==='home'&&row.s&&splitProfile(b,c,row.s))continue
      if(!row.p||c.style==='garage'&&row.p[0]-b.base>3.413)continue
      const {h,form,eave}=pitchShape(b.p,b.base,row.p)
      if(eave<2.131||eave>8.72||h<2.35||Math.abs(h-b.h)>2.42)continue
      b.h=h;c.form=form;b.levels=levels(eave,c.style==='garage')
    }else if(flat.has(c.style)){
      const [a,y,d]=row.y,h=y-b.base
      // Never flatten later construction to its old roof or excavation.
      if(d-a<1.167&&Math.abs(h-b.h)<1.65&&h/b.levels>2.42&&h/b.levels<5.381)b.h=round(h)
    }
  }
}
