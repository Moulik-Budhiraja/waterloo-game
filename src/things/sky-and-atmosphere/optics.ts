// Metres, east/up/south, unit incident sunlight and linear RGB.
export type RGB=readonly [number,number,number]
export type Point=Readonly<{x:number,y:number,z:number}>
export type Beam={T:RGB,I:RGB}
export const earth=6360000,top=100000,scaleR=8000,scaleM=1200
export const R:RGB=[5.802e-6,13.558e-6,33.1e-6],black:RGB=[0,0,0],white:RGB=[1,1,1]
export const clamp=(x:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,x))
export const rgb=(f:(i:number)=>number):RGB=>[f(0),f(1),f(2)]
export const dot=(a:RGB,b:RGB)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
export function unit(d:RGB):RGB{
  const n=Math.hypot(...d)
  if(d.length!==3||!(n>0&&Number.isFinite(n)))throw RangeError('Invalid sky direction')
  return rgb(i=>d[i]/n)
}
export function point({x,y,z}:Point){
  if(![x,y,z].every(Number.isFinite))throw RangeError('Invalid sky origin')
  return Object.freeze({x,y,z})
}
export function aerosol(v:number){
  if(!Number.isFinite(v))throw RangeError('Invalid visibility')
  return Math.log(20)/clamp(v,1,200000)-R[1]
}
export function phase(c:number){
  const mu=clamp(c,-1,1)
  return {rayleigh:3*(1+mu*mu)/(16*Math.PI),mie:.36/(4*Math.PI*(1.64-1.6*mu)**1.5)}
}
export function join(a:Beam,b:Beam):Beam{
  return {T:rgb(i=>a.T[i]*b.T[i]),I:rgb(i=>a.I[i]+a.T[i]*b.I[i])}
}
// Factored differences preserve shallow tangents at both shell boundaries.
export function limits(height:number,up:number){
  const h=Math.max(height,0),r=earth+h,b=r*up
  const q=(top-h)*(2*earth+top+h),outer=Math.sqrt(Math.max(0,b*b+q))
  if(h>top&&(b>=0||b*b+q<=0))return {start:0,end:0,ground:false}
  const start=h>top?-b-outer:0
  const inner=h*(2*earth+h),disc=b*b-inner
  if(b<0&&disc>Number.EPSILON*b*b*4)
    return {start,end:inner/(Math.sqrt(disc)-b),ground:true}
  return {start,end:b>0?q/(outer+b):outer-b,ground:false}
}
export function heightAt(h:number,up:number,d:number){
  const r=earth+h,q=d*(2*r*up+d)
  return Math.max(0,h+q/(r+Math.sqrt(r*r+q)))
}
export const density=(h:number,H:number)=>h>top?0:Math.exp(-Math.max(0,h)/H)
// Integral along a straight segment with linearly changing world elevation.
export function column(a:number,b:number,H:number){
  if(a===b)return density(a,H)
  const lo=Math.min(a,b),hi=Math.max(a,b),u=clamp(lo,0,top),v=clamp(hi,0,top)
  return (Math.max(0,Math.min(0,hi)-lo)-H*Math.exp(-u/H)*Math.expm1((u-v)/H))/(hi-lo)
}
export const transmit=(tau:number)=>Math.exp(-Math.min(80,tau))
// Integrate the quadratic expansion h(s) = h + u*s + (1-u²)*s²/2r.
// Rational scaled erfc fit, with exact vertical and tangent limits.
function slant(h:number,u:number,H:number,local:number){
  const a=Math.sqrt(Math.max(0,(1-u*u)*H/(2*(earth+h))))
  const x=Math.abs(u),t=a/(a+.16379555*x)
  const fit=t*(.254829592+t*(-.284496736+t*(1.421413741+t*(-1.453152027+1.061405429*t))))
  const v=a/Math.max(x,1e-9)
  const outward=H*local*(x>10*a?(1-v*v*(2-12*v*v))/x:.886226925*fit/a)
  if(u>=0)return outward
  const tangent=heightAt(h,u,-u*(earth+h))
  return Math.sqrt(2*Math.PI*(earth+tangent)*H)*density(tangent,H)-outward
}
// Quadrature callers can reuse a result and the local densities. Below
// the horizon the ray returns black without touching the scratch colour.
export function sunlight(h:number,u:number,m:number,out:[number,number,number]=[0,0,0],air?:number,haze?:number):RGB{
  if(u<0&&(earth+h)**2*u*u>h*(2*earth+h))return black
  const r=slant(h,u,scaleR,air??density(h,scaleR)),a=m*slant(h,u,scaleM,haze??density(h,scaleM))
  out[0]=transmit(R[0]*r+a)
  out[1]=transmit(R[1]*r+a)
  out[2]=transmit(R[2]*r+a)
  return out
}
