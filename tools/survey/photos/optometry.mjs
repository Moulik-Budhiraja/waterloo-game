import {ray,project} from '../pose.mjs'
import {refine} from '../bundle.mjs'

// University construction report. The full 6000 by 4000 frame contains
// the old brick cube and the new clinic in the same exposure. Pixel
// measurements on the facade use a 1320-wide copy cropped from y=257.4.
// The skyline samples below use the uncropped sensor.
export const opticalSource='https://uwaterloo.ca/optometry-vision-science-newsletter/sites/default/files/uploads/images/wei-progress-banner.jpg'
const axes=[
  [22,116.5,342,36.5,153,155,361,130,153,174,360,150,155,197,374,183,403,148,620,124,
    610,125,927,85,613,164,930,140,631,82,853,49,647,194,967,177,649,236,967,220],
  [108,177,96,303,598,22,600,300,1069,80,1081,291,965,95,970,214,49,134,42,323,
    1108,156,1112,231,855,48,856,88,720,163,724,283],
  [348,36,627,88,369,130,474,139,852,49,945,82,968,105,1109,151,967,176,1112,204,
    967,222,1107,230,965,151,1110,186]
]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function axisErrors(c){
  const errors=[]
  for(const [j,a] of axes.entries()){
    const dir=[0,1,2].map(k=>k===j?1:0)
    for(let i=0;i<a.length;i+=4){
      const [x,z,u,v]=a.slice(i,i+4)
      const h=Math.hypot(...cross(dir,ray(c,[(x+u)/2,(z+v)/2+257.4])))
      const m=cross(ray(c,[x,z+257.4]),ray(c,[u,v+257.4]))
      errors.push([m[j]*c.focal/Math.max(.092,h)])
    }
  }
  return errors
}
const camera=([yaw,pitch,roll,focal,k1,x,y,z])=>({width:1320,height:880,eye:[x,y,z],yaw,pitch,roll,focal,k1})
const error=(c,[x,y,z,u,v])=>{
  const [a,b]=project(c,[x,y,z])
  return [a-u,b-v-257.4]
}

// 2018 laser parapets. A rounded end wall supplies a tangent, not a
// fixed point. Only the extremities enter the camera solution.
const curves=[[1,1,0,273.58,35.536],[2,-1,0,312.291,24.458],
  [2,1,1,481.173,25.471],[3,-1,1,528.816,38.228]].map(([i,s,k,x,y])=>{
  const a=(i*.5-.75)*Math.PI,h=Math.sin(a),c=Math.cos(a)
  const p=Array.from({length:21},(_,j)=>{
    const t=Math.PI*(j/20-.5),u=s*(5.281+1.751*Math.cos(t)),v=9.536+1.751*Math.sin(t)
    return [17.69+c*u+h*v,29.474,.903-h*u+c*v]
  })
  return {k,x,y,p}
})
function tangentErrors(c){
  return curves.map(({x,y,k,p})=>{
    const image=p.map(q=>project(c,q))
    return [((k?Math.max:Math.min)(...image.map(q=>q[0]))-x)*.68,
      (Math.min(...image.map(q=>q[1]))-y-257.4)*.68]
  })
}
function oldCorners(c){
  const [u,v]=project(c,[42.694,23.433,25.927])
  const e=project(c,[-7.226,23.433,25.927]),f=project(c,[42.694,23.433,-19])
  return [[21.91,116.76],[117.14,92.134],[226.63,65.097],[345.113,35.843],[547.74,69.481],[620.1,87.028]].map(([a,b],i)=>{
    const h=i<4?e:f
    return [v+(a-u)*(h[1]-v)/(h[0]-u)-b-257.4]
  })
}
// The laser pass predates the Institute. Use the spring 2026 roof plan
// for those four controls and solve its two heights along with the lens.
export function optometryPhoto(){
  const fit=refine([.661,-.075,.005,944,0,89.29,10.895,56.917,21.36,16.711],p=>{
    const c=camera(p),[k,x,y,z,h,v]=p.slice(4)
    const recent=[[50.21,h,9.799,627.17,83.891],[66.557,h,9.799,854.115,48.947],
      [76.174,v,17.771,967.141,102.583],[76.174,v,-9.387,1109.025,151.732]]
    // Approximate fall away from the drop-off to the outside sidewalk.
    const pavement=7.49-(z-56)*.043-(x-88)*.01
    return [...axisErrors(c),...tangentErrors(c),
      error(c,[-7.287,23.423,25.962,21.8,116.8]),error(c,[42.742,23.423,25.962,348.55,36.47]),
      ...oldCorners(c),[(y-pavement-1.58)*6],[k*241],...recent.map(q=>error(c,q).map(a=>a*.44))]
  },8.82)
  return {pose:camera(fit),plant:fit[8],parapet:fit[9]}
}

// Additional directions on unobscured stretches, excluding work fences,
// lamp standards and the raised equipment. Compare the rendered profile.
export const optometrySky=[
  33,371,56,365,76,361,94,356,112,352,132,346,154,341,171,337,185,333,211,327,237,320,259,315,
  264,313,284,292,293,292,299,293,325,281,332,281,341,281,353,281,363,281,372,281,450,282,
  462,282,469,283,473,283,501,294,515,294,522,295,550,330,567,333,645,338,656,336,671,334,682,332,
  704,329,718,326,735,324,760,320,789,316,810,313,828,310,842,308,858,308,872,314,895,322,
  914,329,936,337,997,370,1011,375,1021,378,1032,382,1103,406
]
export function optometryProfile(skin,pose=optometryPhoto().pose){
  const points=[]
  for(let i=0;i<optometrySky.length;i+=2)points.push({u:optometrySky[i],v:optometrySky[i+1],at:Infinity})
  for(const {m} of skin){
    const screen=[]
    for(let i=0;i<m.positions.length;i+=3)screen.push(project(pose,m.positions.slice(i,i+3)))
    for(let i=0;i<m.indices.length;i+=3)for(let j=0;j<3;j++){
      let a=screen[m.indices[i+j]],b=screen[m.indices[i+(j+1)%3]]
      if(a[0]>b[0])[a,b]=[b,a]
      if(b[0]-a[0]<1e-8)continue
      for(const q of points){
        if(q.u<a[0])continue
        if(q.u>b[0])break
        q.at=Math.min(q.at,a[1]+(b[1]-a[1])*(q.u-a[0])/(b[0]-a[0]))
      }
    }
  }
  return points.map(q=>({...q,error:q.at-q.v}))
}
