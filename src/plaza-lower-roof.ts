import {BOARD,SLATS,STEEL,type Batch,type V} from './mesh.ts'

// 160 University, south block, in the same grid as the north wing. A
// continuous slope over all three restaurants meets three separate pitches
// on the other side. Each step is visible when walking through the gap.
const slope=.2509,offset=6.012,front=24.216
const roof=0x62514a,trim=0x463934,lap=0xb1a18b
const west=(x:number)=>offset+slope*x

// Ridge coordinates are the intersections of the two fitted planes.
// The narrow flat below the vents is cut out of the rear slope.
const sections=[
  [19.043,24.133,36.139,21.092,.2478],
  [24.133,26.116,41.106,22.302,.246],
  [26.116,26.957,46.312,23.756,.2491],
  [26.957,37.223,40.769,23.756,.2491],
  [37.223,56.162,46.312,23.756,.2491]
]
export const lowerPlates=sections.flatMap(([z,t,back,height,gradient])=>{
  const x=(height-offset)/(gradient+slope),r=west(x),y=height-gradient*back,f=west(front)
  return [
    [[front,f,t],[x,r,t],[x,r,z],[front,f,z]],
    [[x,r,t],[back,y,t],[back,y,z],[x,r,z]]
  ] as [V,V,V,V][]
})
lowerPlates.push([[40.769,12.106,37.223],[46.312,12.106,37.223],[46.312,12.106,26.957],[40.769,12.106,26.957]])
function end(m:Batch,u:number,x:number,z:number,h:number,y:number,side:number,low=12.014){
  const a:V=[u,low,z],b:V=[x,low,z],c:V=[x,y,z],d:V=[u,h,z]
  if(side>0)m.quad(a,b,c,d,lap,SLATS)
  else m.quad(b,a,d,c,lap,SLATS)
  m.tube(d,c,.049,.054,trim,6)
}
export function lowerRoof(m:Batch,near:boolean){
  for(const plate of lowerPlates)m.quad(...plate,roof,28)
  for(const [z,t,back,height,gradient]of sections){
    const x=(height-offset)/(gradient+slope),r=west(x),y=height-gradient*back,f=west(front)
    m.box(x,r,(z+t)/2,.153,.052,t-z,trim)
    m.box(back,y-.061,(z+t)/2,.087,.138,t-z,trim)
    if(y>12.04)m.box(back-.039,(y+12)/2,(z+t)/2,.071,y-12,t-z,lap,SLATS)
    if(z<=26.116){
      end(m,z===19.043?front:z===24.133?30.31:32.794,x,z,z===19.043?f:west(z===24.133?30.31:32.794),r,-1)
      end(m,x,back,z,r,y,-1)
    }
    if(z===37.223)end(m,40.769,back,z,height-40.769*gradient,y,-1)
    if(t===26.957)end(m,40.769,back,t,height-40.769*gradient,y,1)
    if(t===56.162){
      end(m,front,x,t,f,r,1)
      end(m,x,back,t,r,y,1)
    }
  }
  // Perimeter band continues around two successive setbacks above
  // the brick service wall. Both ends cantilever beyond the wall.
  for(const [x,w,z,d]of [[30.19,11.83,18.858,.397],[38.508,5.19,23.535,1.244],
    [43.522,5.541,25.737,.812],[35.379,22.08,55.748,.824]]){
    m.box(x,12.013,z,w,.162,d,lap,BOARD)
  }
  if(!near)return
  for(const [x,y,z,w,d]of [[42.181,13.786,30.171,2.342,2.617],[44.104,13.47,34.021,1.308,4.193],
    [36.87,14.798,25.499,1.043,1.09],[38.427,14.49,25.93,.823,.933],[31.291,14.194,31.781,.714,.934],
    [32.601,14.351,31.926,.717,.812]]){
    m.box(x,(y+12.088)/2,z,w,y-12.088,d,0x8c867d,BOARD)
    m.box(x,y-.174,z,w+.017,.316,d+.017,0x746c63,SLATS)
    m.box(x,y-.042,z,w+.073,.084,d+.072,0xc9c9bf,STEEL)
  }
  for(const [x,y,z,r]of [[37.898,16.28,27.997,.462],[41.557,13.85,33.821,.434],
    [42.78,13.59,28.53,.396],[44.919,13.11,28.342,.284],[41.27,15.094,52.01,.337]]){
    m.post(x,12.04,z,y-12.405,r*.627,trim,10,r*.802)
    m.post(x,y-.38,z,.335,r,0x838589,10,r,STEEL)
    m.post(x,y-.083,z,.088,r*1.067,0xd1cfc3,12,r,STEEL)
  }
}
