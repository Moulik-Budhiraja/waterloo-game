import type {Feeling} from './index.ts'

// Radians added to the finished pose at full strength, a multiplier for the
// arm swing and the walking speed. Milestone 2 eases and draws these.
type Row=[spine:number,chest:number,head:number,swing:number,arm:number,fore:number,speed:number]
const table:Record<Feeling,Row>={
  happy:[.02,.05,.05,1.25,0,0,1.08],
  sad:[-.08,-.14,-.28,.45,.06,0,.82],
  angry:[-.07,.02,-.05,1.2,0,.45,1.12],
  scared:[-.04,-.08,-.04,.55,.05,.6,1.15],
  stressed:[-.06,-.06,-.12,.8,0,.25,1.06],
  bored:[-.04,-.09,-.14,.6,0,0,.9],
  embarrassed:[-.02,-.08,-.24,.6,0,.1,1.05],
  excited:[.03,.06,.08,1.35,0,.2,1.12]
}
/** How strongly a feeling shows. Faint feelings leave a person as they are. */
export const shown=(strength:number)=>Math.min(1,Math.max(0,(strength-.15)/.65))
export function posture(leading:Feeling|undefined,strength:number){
  const e=leading?shown(strength):0
  const [spine,chest,head,swing,arm,fore,speed]=leading?table[leading]:[0,0,0,1,0,0,1]
  return Object.freeze({leading,e,angles:Object.freeze({spine:spine*e,chest:chest*e,head:head*e,
    swing:1+(swing-1)*e,arm:arm*e,fore:fore*e}),speed:1+(speed-1)*e})
}
