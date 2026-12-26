import {density,S,type Field} from '../../../src/things/clouds/field.ts'
import {solar,type Emit} from '../../../src/things/clouds/transport.ts'
import {ambient,gain,type Model} from '../../../src/things/sky-and-atmosphere/transport.ts'
import {diffuse} from '../../../src/things/sky-and-atmosphere/diffuse.ts'
import {dot,phase,rgb,sunlight,type Point,type RGB} from '../../../src/things/sky-and-atmosphere/optics.ts'

// Independent, uniform finite-segment quadrature. No shell pruning,
// production interval partition, optical-depth accumulator or GPU lookup.
export function reference(f:Field,model:Model,o:Point,d:RGB,length:number,emit?:Emit){
  const {sun,table,m}=model,g=gain(sun[1]),fill=ambient(model),mie=phase(dot(d,sun)).mie
  function integrate(step:number){
    const n=Math.ceil(length/step),ds=n?length/n:0,I=[0,0,0]
    let T=1
    for(let i=0;i<n;i++){
      const t=(i+.5)*ds,q={x:o.x+d[0]*t,y:o.y+d[1]*t,z:o.z+d[2]*t}
      const {d:fractions,k}=density(f,q)
      if(!k)continue
      const pass=Math.exp(-ds*k*(1-S((t*Math.hypot(d[0],d[2])-48000)/16000)))
      const J=f.slab?1:solar(f,q,sun,step),L=sunlight(q.y,sun[1],m),A=diffuse(table,q.y,sun[1])
      const extra=emit?.(q,d,fractions)
      for(let c=0;c<3;c++){
        const Q=f.slab?1:.995*(L[c]*g[c]*J*mie+(.35+.65*Math.sqrt(J))*(A[c]*g[c]+fill[c]))
        I[c]+=T*(1-pass)*(Q+(extra?.[c]??0)+(f.emission?.[c]??0))
      }
      T*=pass
    }
    return {I:rgb(i=>I[i]),T:rgb(()=>Math.max(Math.exp(-80),T)),steps:n,step}
  }
  let prior=integrate(8)
  for(let step=4;step>=.0625;step/=2){
    const next=integrate(step)
    if(next.I.every((v,i)=>Math.abs(v-prior.I[i])<=.001&&Math.abs(next.T[i]-prior.T[i])<=.001))return next
    prior=next
  }
  throw RangeError('Cloud reference did not converge')
}
