// Optional registration for a new owner sheet. Never fit already registered
// map coordinates a second time. Each pair is [sheet XY, game east/south].
export function registerSheet(controls,checks){
 if(controls.length<3||checks.length<2)throw Error('Require three controls and two checks')
 const keys=new Set()
 for(const [p,q] of [...controls,...checks]){
  if(p.length!==2||q.length!==2||![...p,...q].every(Number.isFinite)||keys.has(String(p)))
   throw Error('Invalid or repeated registration point')
  keys.add(String(p))
 }
 const [[a,A],[b,B],[c,C]]=controls
 const dx=b[0]-a[0],dy=b[1]-a[1],ux=c[0]-a[0],uy=c[1]-a[1],det=dx*uy-ux*dy
 if(Math.abs(det)<1e-10||Math.abs((B[0]-A[0])*(C[1]-A[1])-(C[0]-A[0])*(B[1]-A[1]))<1e-10)
  throw Error('Singular registration')
 function transform([x,y]){
  const u=((x-a[0])*uy-(y-a[1])*ux)/det,v=((y-a[1])*dx-(x-a[0])*dy)/det
  return A.map((s,i)=>s+u*(B[i]-s)+v*(C[i]-s))
 }
 const errors=[...controls.slice(3),...checks].map(([p,[x,z]])=>{
  const [a,b]=transform(p)
  return Math.hypot(a-x,b-z)
 })
 return {errors,transform:errors.every(e=>e<=.5)?transform:null}
}
