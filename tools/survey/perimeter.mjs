// Teeple Architects' ground plan at 1100 px wide. The dashed projection
// over the promenade is the north face. West and south limits of the
// original building give cross checks independent of that extension.
import {Cloud,quantile} from './cloud.mjs'
import {register} from './edge-register.mjs'
export const lines=[
  [[441.5,51],[441.5,167],1,12.49,13.76,.109],
  [[444,47],[555,47],-1,12.47,13.61,.123],
  [[567,47],[766,47],-1,12.47,13.61,.123],
  [[790,170],[790,231],-1,12.52,13.69,.121],
  [[714,368],[765,368],1,9.6,11.15,.116],
  [[57.3,306],[57.3,366],1,12.38,13.75,.11],
  [[46,369],[633,369],1,12.3,13.78,.112],
  [[52,173],[432,173],-1,11.75,13.7,.158]
]
for(const i of [3,4,5,7])lines[i].hold=true

export function measure(folder){
  return register(new Cloud(folder),lines,{origin:[1147.4,511.5],yaw:.0064,scale:1/6.817,anchor:[441,241]})
}
if(import.meta.main){
  const fit=measure(process.argv[2])
  console.log(fit.origin,fit.yaw,fit.scale,1/fit.scale)
  for(const [i,s] of fit.residuals.entries())console.log(i,lines[i].hold?'check':'input',s.length,
    [.1,.5,.9].map(f=>Math.round(1000*quantile(s.slice(),f))).join('/'))
}
