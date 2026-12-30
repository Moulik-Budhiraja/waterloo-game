import {tray,type Profile} from '../held-props-and-grips/index.ts'
import {defaults,both} from '../held-props-and-grips/profiles.ts'
import {physical,type Recipe} from './catalogue.ts'

// M4 takes a palm patch, not the centre of a wrist bone. Use its fixed
// student pad rotation, with the tangent point on this particular package.
export function profile(r:Recipe,left:number):Profile{
 const p=physical(r,left),[w,h,d]=p.size.map(mm=>mm/1000)
 const [x,y,z]=p.grip.map(mm=>mm/1000)
 const base=p.under?tray(w,d):defaults[1]
 const shape=p.under?'flat':'cup'
 const paired=r.form==='plate'
 // Reach under the actual foot ring or the triangular sleeve. For soft
 // bags and sloped cups let the fingers settle inside the bounding box.
 const inset=paired||r.form==='bowl'
 const give:Record<string,number>={straw:.0013,produce:.0016,foil:.005,frozen:.0038}
 return {...base,kind:r.key,minimum:paired?2:1,mode:paired?'tray':p.under?'book':'cup',
  centre:paired?[0,-.34,.36]:p.under?[.22,-.32,.34]:[.22,-.32,.29],
  parts:[{part:'serving',size:[w,h,d],centre:[0,h/2,0],cylinder:r.round&&w===d}],
  patches:both(s=>{
   const patch=base.patches[s>0?'R':'L']
   return {...patch,part:'serving',shape,point:[s*x,y,z],
    pad:p.under?[-s*(d<=.045?.0305:r.form==='slice'?.0355:r.form==='wedge'?.0325:Math.min(w,d)<.145?.037:.03975),inset?-.064:-.084,inset?-.020:-.012]:
     [-s*((r.round?.03575:.03975)+w/2-x-(give[r.form]??0)),-.084,-.012],inferred:false}
  })}
}
