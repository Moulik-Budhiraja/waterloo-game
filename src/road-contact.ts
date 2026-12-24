import {random} from './geo.ts'
import type {Car} from './stalls.ts'

export const widths=[.907,.965,.88,.92],lengths=[2.368,2.412,2.145,2.313],roofs=[1.493,1.812,1.603,1.462]
type Body=Pick<Car,'x'|'z'|'a'|'body'|'build'>
const half=(c:Body)=>c.build?.half??widths[c.body],len=(c:Body)=>c.build?.len??lengths[c.body]
// Signed penetration of the two oriented footprints. Negative means clear.
// The minimum translation axis points from b towards a.
export function overlap(a:Body,b:Body){
  const dx=a.x-b.x,dz=a.z-b.z
  const c=Math.abs(Math.cos(a.a-b.a)),s=Math.abs(Math.sin(a.a-b.a))
  let depth=Infinity,nx=0,nz=0
  for(const car of [a,b]){
    const other=car===a?b:a
    const x=Math.cos(car.a),z=-Math.sin(car.a)
    const side=x*dx+z*dz,along=x*dz-z*dx
    const lateral=half(car)+half(other)*c+len(other)*s-Math.abs(side)
    const longitudinal=len(car)+len(other)*c+half(other)*s-Math.abs(along)
    if(lateral<depth){depth=lateral;nx=x*(side<0?-1:1);nz=z*(side<0?-1:1)}
    if(longitudinal<depth){depth=longitudinal;nx=-z*(along<0?-1:1);nz=x*(along<0?-1:1)}
  }
  return {depth,nx,nz}
}
export const handling=(car:Pick<Car,'body'|'coat'|'parking'|'build'>)=>car.build?.tune??family(car)
export function family(car:Pick<Car,'body'|'coat'|'parking'>){
  let hash=car.coat
  for(const ch of car.parking?.key??'')hash=Math.imul(hash^ch.charCodeAt(0),16777619)
  const roll=random(hash),k=car.body,trim=roll()
  const electric=trim<.18,worn=trim>.84&&k!==3,rare=k===3&&trim>.88
  const condition=.93+.14*roll()
  const mass=[1480,1980,1150,1380][k]*(electric?1.16:1)*(.94+.12*roll())
  return {electric,worn,rare,mass,
    top:[51,46,44,69][k]*condition*(rare?1.21:worn?.66:electric?.94:1),
    acceleration:[5.6,4.8,5.1,8.3][k]*condition*(electric?1.58:rare?1.29:worn?.63:1),
    steer:.223*Math.sqrt(1450/mass)*(k===3?1.09:1),
    brake:(k===3?13:10.8)*condition*(worn?.79:1)}
}
