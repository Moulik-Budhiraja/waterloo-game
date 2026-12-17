import {smooth} from './geo.ts'
import type {Grade} from './height.ts'

// Barrel Yards Boulevard crosses Merchant Avenue between two spurious
// ridges in the height grid. Fit a shallow sag through the junction,
// blending out beyond the sidewalks and into the two approach grades.
export const merchantGrade:Grade={
  box:[936,585,1090,792],
  at(x,z,y){
    const dx=x-1010.12,dz=z-691.43
    const along=.5145*dx+.8575*dz,across=.8575*dx-.5145*dz
    // The curved park approach on the northeast corner needs a longer taper.
    const park=smooth(-4,12,across)*smooth(0,15,-along)*(1-smooth(40,64,-along))
    const boulevard=(1-smooth(8+6*park,18+19*park,Math.abs(across)))*(1-smooth(75,97,Math.abs(along)))
    const merchant=(1-smooth(8,19,Math.abs(along)))*(1-smooth(60,73,Math.abs(across)))
    const blend=Math.max(boulevard,merchant)
    if(!blend)return y
    const crossfall=.013*across+1.83*smooth(8,68,across)+1.6*smooth(38,74,-across)
    const target=-5.93+.041*(Math.hypot(along,10)-10)+crossfall
    return y+(target-y)*blend
  },
  fine:()=>2
}
