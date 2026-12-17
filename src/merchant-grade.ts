import {smooth} from './geo.ts'
import type {Grade} from './height.ts'

// The grid drops six metres in twelve at Merchant. Anchor the fitted
// junction to the boulevard crests around 36 m either side and tie back
// into the survey at 80 m. Extending the trough up the boulevard had
// pulled the adjacent park loop several metres below its measured level.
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
    const rise=1.64*smooth(0,36,Math.abs(along))-1.49*smooth(38,80,Math.abs(along))
    const target=-2.48+rise+.009*across-1.51*smooth(5,65,Math.abs(across))
    return y+(target-y)*blend
  },
  fine:()=>2
}
