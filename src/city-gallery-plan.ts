import {clamp,inRing,local,type Pt,type Ring} from './geo.ts'
import type {Block} from './data.ts'
import type {Layout,Plan} from './layout.ts'
import {entry} from './west-openings.ts'

// Patkau's first-floor plan, registered at the colonnade against the
// Region's 2025 and 2026 spring aerials. Positive u runs toward the
// tower, positive v across the forecourt toward Caroline Street.
export const galleryId=109829660,galleryOrigin:Pt=[1285.13,567.934],galleryYaw=1.52,galleryBase=-3.681
export const galleryPublic=(b:Block)=>b.id===galleryId&&b.ref==='CCGG'&&!!b.visit
export const galleryWorld=(u:number,v:number)=>local(...galleryOrigin,galleryYaw,u,v)
export const galleryLocal=(x:number,z:number)=>local(0,0,-galleryYaw,x-galleryOrigin[0],z-galleryOrigin[1])
export const U=(x:number)=>(x-1938)*.027708,V=(z:number)=>(z-1274)*.027708
export const plate=(p:Ring):Ring=>p.map(([x,z])=>[U(x),V(z)])
export const galleryOutline=plate([
  [854,1198],[936,905],[1192,905],[1192,547],[1158,547],[1158,366],[1521,366],[1521,399],
  [1958,399],[1787,502],[1918,720],[2079,626],[2079,495],[2023,399],[2407,399],[2407,366],
  [3158,366],[3158,546],[3126,546],[3126,771],[3159,771],[3322,939],[3322,982],[3140,982],
  [3140,957],[3079,957],[3044,817],[2966,817],[2966,857],[2820,857],[2820,905],[2910,905],
  [2910,1194],[2755,1194],[2755,1274],[1513,1274],[1513,1194]
]).reverse()
export const galleryDoor={u:U(1890),w:2.094,h:2.295}
export const gallerySteps={start:U(1746),end:U(2968),front:7.865,rise:.1385,tread:.32,count:6}
export const gallerySouth={u:-18.95,v:1.023,w:3.858,tread:.315,count:11,rise:.145}
export const galleryPosts=Array.from({length:6},(_,i)=>(i-1)*7.208+.014)
export const galleryLanding:Ring=[
  [-18.95,-2.276],[-11.68,-2.276],[-11.68,-.124],[22.54,-.124],[22.54,-2.316],
  [27.013,-2.316],[27.013,-11.643],[32.11,-11.643],[32.11,-8.69],[37.42,-8.69],
  [39.768,-3.517],[39.768,4.147],[33.57,4.147],[33.57,7.865],[-16.92,7.865],[-16.92,4.03],[-18.95,4.03]
]
export function planGallery(l:Layout,plan:Plan){
  if(!galleryPublic(l.b))return false
  l.origin=galleryOrigin;l.yaw=galleryYaw
  entry(l,plan,galleryWorld(galleryDoor.u,0),galleryDoor.w)
  return true
}
export const galleryRamp=(u:number)=>galleryBase-.64*clamp((u-28.974)/(39.768-28.974),0,1)
export function galleryHeight(u:number,v:number){
  const s=gallerySteps,b=gallerySouth
  // Interpolate the walking plane through the tread centres so the
  // camera and player can travel in either direction without jolts.
  const south=(b.u-u)/b.tread+.5,east=(v-s.front)/s.tread+.5
  if(south>0&&south<=b.count&&Math.abs(v-b.v)<b.w/2)return galleryBase-b.rise*south
  if(east>0&&east<=s.count&&u>=s.start&&u<=s.end)return galleryBase-s.rise*east
  if(inRing(u,v,galleryLanding))return v<=4.04?galleryRamp(u):galleryBase
}
export function galleryFloor(x:number,z:number){
  if(x<1273||x>1298||z<527||z>593)return
  return galleryHeight(...galleryLocal(x,z))
}
