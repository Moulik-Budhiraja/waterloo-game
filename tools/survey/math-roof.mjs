import {local} from '../../src/geo.ts'
import {register,roofPoints,edges} from './roof-register.mjs'

// Four mechanical roofs measured in the same preliminary frame as the
// unregistered sheets. Split returns before evaluating any edge.
// The check coordinates below are independent of the fit controls.
const initial=[-153.20779817,-229.16786331,.463073791538]
const paper=[[-18.57,-25.302],[18.48,-25.302],[-18.57,11.768],[18.48,11.768]]
const estimate=[[-16.24555,-23.94912],[19.40663,-23.98124],[-16.21534,11.67718],[19.36593,11.54524]]
const check=[[-16.02012,-23.98513],[19.47398,-24.01939],[-15.95222,11.89736],[19.33991,11.6946]]
export function mathRegister(cloud){
  const [x,z,yaw]=initial
  let train=estimate,held=check
  if(cloud){
    const sample=roofPoints(cloud,[x,z],yaw,92,116)
    const marks=data=>paper.map(([u,v])=>edges(data,[u*.965+1.6,v*.965+.3,12.6,12.6,27.59,28.456]).slice(0,2))
    train=marks(sample.train)
    held=marks(sample.held)
  }
  const fit=register(paper.map((p,i)=>p.concat(train[i])))
  const residuals=paper.map(([a,b],i)=>{
    const [u,v]=local(...fit.origin,fit.yaw,a*fit.scale,b*fit.scale)
    return Math.hypot(held[i][0]-u,held[i][1]-v)
  })
  return {...fit,origin:local(x,z,yaw,...fit.origin),yaw:yaw+fit.yaw,held:residuals,
    checkRMS:Math.sqrt(residuals.reduce((sum,r)=>sum+r*r,0)/residuals.length)}
}
