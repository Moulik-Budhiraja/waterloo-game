// Two independent photos of the customer area looking across the same
// window. Coordinates in metres relative to units 22 and 23, +z towards the plaza.
// Only the top left panel of the contact sheet is one exposure.
import {frame,project} from '../pose.mjs'
import {refine} from '../bundle.mjs'

export const diningPhotos=[
  {key:'dining',width:960,height:540,
    source:'https://s7.localdatacdn.com/on/waterloo/5989497/original/quTMAyiHsn.jpg',
    // Harvey’s across the lot, the verticals, transom, table seam and bin.
    // The neighbouring blade sign projects above its shop centre.
    control:[
      [-27.821,1.886,54.998,697,128],
      [-1.897,2.335,9.572,202,54],[-2.914,2.335,9.572,382,52],
      [-3.889,2.335,9.572,542,51],[-5.706,2.335,9.572,802,47],
      [-2.914,2.067,9.572,391,99],[-3.889,2.067,9.572,542,97],
      [-2.462,.784,8.137,326,380],[-2.462,.784,7.339,333,447],
      [-3.718,1.002,8.843,552,287],[-3.718,1.002,9.41,524,267]
    ],
    // Parallel reveals, jambs and ledges by axis. This rules out views
    // that fit a nearly planar front but miss the rest of the room.
    lines:[
      [0,0,54,802,46],[1,202,52,225,270],[1,382,52,394,248],
      [1,542,51,546,247],[1,802,47,790,248],[0,391,99,530,96],
      [0,104,307,358,286],[2,787,252,830,260]
    ],
    check:{openLeft:[404,255],openRight:[532,247],trayBase:[557,458],bar:[831,258],screen:[890,99],
      aisleFar:[680,339],aisleNear:[787,397]}},
  {key:'side',width:379,height:212,
    source:'https://img02.restaurantguru.com/ce13-Lazeez-Shawarma-Waterloo-design-1.jpg',
    control:[
      [-2.914,2.335,9.572,54.6,37],[-3.889,2.335,9.572,97,51],[-5.706,2.335,9.572,135,64],
      [-2.914,2.067,9.572,54,59],[-3.889,2.067,9.572,96,69],
      [-3.718,1.002,8.843,128,146],[-3.718,1.002,9.41,92,144],[-5.879,3.024,9.467,144,31]
    ],
    lines:[
      [0,3,22,134,65],[1,55,38,54,148],[1,95,52,95,146],[1,135,65,132,121],
      [2,149,32,282,36],[1,307,30,299,156],[2,60,149,115,152]
    ],
    check:{openLeft:[59,141],openRight:[91,134],screen:[176,86],screenTop:[176,41],screenEnd:[250,87],screenEndTop:[254,43],
      frameTop:[344,85],returnWall:[303,32]}}
]

function offsets(p,photo){
  const errors=photo.control.map(q=>{
    const [u,v]=project(p,q)
    return [u-q[3],v-q[4]]
  })
  const axes=frame(p)
  for(const [k,x,y,a,b] of photo.lines){
    const [rx,ry,rz]=axes.map(m=>m[k])
    const dx=rx*p.focal+(p.width/2-x)*rz,dy=ry*p.focal+(p.height/2-y)*rz
    errors.push([((x-a)*dy-(y-b)*dx)/Math.hypot(dx,dy)])
  }
  return errors
}

// Jointly constrain verticals and horizontal field of view, allowing
// different phone tilts, radial distortion and room positions. Edges of
// the pair by the TV, the service door, screen and NOW OPEN are checks.
export function fitDining(){
  const initial=[-2.4,1.746,4.41,2.91,.165,.03,815,0, -.36,1.746,7.58,1.68,.088,-.022,302,0]
  const pose=(arr,i)=>{
    const [x,y,z,yaw,pitch,roll,focal,k1]=arr.slice(i*8)
    const {width,height}=diningPhotos[i]
    return {width,height,eye:[x,y,z],yaw,pitch,roll,focal,k1}
  }
  const solution=refine(initial,v=>{
    const a=pose(v,0),b=pose(v,1)
    return [...offsets(a,diningPhotos[0]),...offsets(b,diningPhotos[1]).map(q=>q.map(k=>k*1.89)),
      [(v[1]-v[9])*86],[(v[6]-v[14]*960/379)*.166],
      ...v.map((k,i)=>[(k-initial[i])*[0,44,0,0,0,25,.024,90,0,35,0,0,0,25,.07,79][i]])]
  },6.8)
  return diningPhotos.map((photo,i)=>{
    const p=pose(solution,i)
    const residual=offsets(p,photo).slice(0,photo.control.length)
    return {...photo,pose:p,rms:Math.sqrt(residual.reduce((s,[dx,dy])=>s+dx*dx+dy*dy,0)/residual.length)}
  })
}
