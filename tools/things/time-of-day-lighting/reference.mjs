import {position} from '../../../src/things/sun-moon-ephemeris/orbits.ts'
import {observer} from '../../../src/things/sun-moon-ephemeris/index.ts'
import assert from 'node:assert/strict'

// Independent column-wise reference. Compare radiances after weighting,
// without using the game's row interpolation or Three colour conversion.
const heights=[-12,-6,0,6,23,70]
const q=x=>x<=0?0:x>=1?1:3*x*x-2*x*x*x
const blend=(a,b,t)=>a.map((v,i)=>v*(1-t)+b[i]*t)
const scale=(a,w)=>a.map(v=>v*w)
export function expected({sun,moonDirection:m,cloud,snowDepthM},sample){
  const h=180/Math.PI*Math.asin(Math.max(-1,Math.min(1,sun[1])))
  let i=heights.findIndex(x=>x>=h)
  if(i<0)i=5
  if(i===0)i=1
  const t=q((h-heights[i-1])/(heights[i]-heights[i-1]))
  const weights=(...values)=>values[i-1]*(1-t)+values[i]*t
  const c=cloud**2,s=Math.min(1,snowDepthM*20)
  const D=weights(0,0,0,1.5,3,3.44)*(1-c)
  const K=weights(.18,.38,.68,.95,1.35,1.57)*(1+.4*c)
  const G=weights(.07,.14,.31,.55,.93,1.16)*(1-.2*c)*(1+.5*s)
  const sunRGB=scale([1,weights(.30,.30,.30,.46,.79,.86),weights(.09,.09,.09,.17,.58,.63)],D)
  const high=[weights(.31,.32,.53,.50,.72,.69),weights(.48,.53,.65,.68,.72,.69),1]
  const low=[weights(.56,.65,1,1,1,1),weights(.62,.68,.70,.66,.78,.81),weights(1,1,.61,.47,.65,.73)]
  const skyRGB=scale(blend(high,[.81,.88,1],c),K)
  const groundRGB=scale(blend(blend(low,[.9,.91,1],c),[.83,.91,1],s),G)
  const illuminated=Math.max(0,Math.min(1,(1-sun.reduce((v,x,j)=>v+x*m[j],0))/2))
  const gate=.266*q((-h-6)/6)*q(m[1]/.41)*(1-c)
  const bound=sample?.providers.lunar==='bound'
  assert.ok(!sample||bound||sample.providers.lunar==='temporary')
  let scalar=gate*illuminated
  if(bound){
    const {latitude,longitude}=observer(sample.point)
    const r=position(sample.instant,latitude,longitude).moonDistanceEarthRadii
    scalar=gate*Math.pow(10,Math.log2(illuminated))*Math.min(1,3025/(r*r))
  }
  const moonRGB=scale([155,187,234].map(x=>((x/255+.055)/1.055)**2.4),scalar)
  const moonStrength=bound?Math.max(...moonRGB):scalar
  const activeDirection=h<=-3?m:sun
  return {D,K,G,altitudeDeg:h,twilight:1-q((h+10)/15),illuminated,moonStrength,sunRGB,skyRGB,groundRGB,moonRGB,
    activeDirection,incomingRay:D||moonStrength?scale(activeDirection,-1):null}
}
export function near(a,b,tol=1e-6,label='value'){
  if(Array.isArray(b)){
    assert.equal(a.length,b.length)
    b.forEach((v,i)=>near(a[i],v,tol,label+'['+i+']'))
  }else if(b===null)assert.equal(a,null)
  else assert(Math.abs(a-b)<=tol,label+' '+a+' vs '+b)
}
export function verify({sample:s,actual:a},input){
  const ref=expected(input,s)
  for(const [k,v] of Object.entries(ref))near(s[k],v,k.endsWith('RGB')?.0001:1e-6,k)
  near(s.sun,input.sun);near(s.moonDirection,input.moonDirection)
  near(a.axis,ref.activeDirection);near(a.distance,116)
  near(a.power,ref.D+ref.moonStrength)
  near(a.beam,ref.D?ref.sunRGB:ref.moonRGB,.0001,'beam')
  near(a.sky,ref.skyRGB.map(x=>(x+s.flash)*a.gain),.0001,'sky')
  near(a.ground,ref.groundRGB.map(x=>(x+s.flash)*a.gain),.0001,'ground')
}
