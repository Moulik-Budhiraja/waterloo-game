import {boxRing,local,type Pt} from './geo.ts'

// The lines and posts at the north end are clear in the Region's summer
// 2025 flight. All three share a sand bed and are offset towards the east
// edge of their old pitches. The other two lie along the creek.
export const sandCourts=[
  {centre:[-229.488,94.643] as Pt,yaw:-.144,grade:-.258},
  {centre:[-230.002,355.807] as Pt,yaw:.313,grade:-.312},
  {centre:[-725.375,-553.988] as Pt,yaw:-1.128,grade:15.244},
  {centre:[-718.025,-539.765] as Pt,yaw:-1.128,grade:15.244},
  {centre:[-711.237,-525.451] as Pt,yaw:-1.128,grade:15.244}
].map(({centre,yaw,grade},index)=>{
  const point=(u:number,v:number)=>local(...centre,yaw,u,v)
  const plays=[-1,1].map(side=>({
    kind:'volleyball' as const,origin:point(.763*side,8.477*side),
    yaw:side>0?yaw+Math.PI:yaw,range:14.46,flight:1.458,side
  }))
  return {centre,yaw,grade,point,index,plays}
})
export const sandBeds=[
  {centre:sandCourts[0].centre,yaw:-.144,grade:-.258,w:9.113,d:17.946},
  {centre:sandCourts[1].centre,yaw:.313,grade:-.312,w:13.336,d:20.826},
  {centre:[-718.102,-539.712] as Pt,yaw:-1.128,grade:15.244,w:47.56,d:23.435}
].map(q=>({...q,p:boxRing(...q.centre,q.w,q.d,q.yaw)}))
