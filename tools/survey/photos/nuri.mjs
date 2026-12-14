// Five views of 160 University W, suites 7 and 8 (Waterloo listing 40839688).
// +x points to the service counter, +z toward the storefront.
// Image numbers follow the property gallery. Coordinates use its 1024x768 copies.
import {ray,project} from '../pose.mjs'
import {refine} from '../bundle.mjs'

export const nuriSources={
  7:'https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f280403882r.jpg',
  8:'https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f470974312r.jpg',
  9:'https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f504574125r.jpg',
  10:'https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f3685467471r.jpg',
  11:'https://lh.rdcpix.com/62e58c9e66fc5f32e5318850c320f685l-f1410101168r.jpg'
}
// Manual picks along orthogonal building and furniture edges, in pixel space.
const lines={
  7:[
    [39,514,715,680,479,410,811,445,400,438,784,492,558,120,986,98,672,73,1019,45,568,322,649,323,729,333,856,329,771,251,851,256,892,225,975,229],
    [348,209,359,487,514,200,517,379,611,213,607,343,888,232,873,380,972,230,957,371,799,456,770,637,1020,349,991,449,850,265,846,318,562,145,561,328,85,386,93,480,957,337,934,434],
    [0,31,696,224,0,152,652,228,0,186,658,239,0,360,546,308,209,446,526,374,0,450,125,400,372,17,699,163,184,389,306,370,351,183,641,233,994,462,953,692,188,394,316,370]
  ],
  8:[
    [284,468,544,405,382,543,682,448,34,329,148,319,293,351,393,338,0,132,210,137,2,220,203,226,68,383,229,360,766,342,913,352,633,654,1000,550],
    [850,9,800,507,515,133,514,396,365,126,371,321,272,139,281,263,210,141,223,253,126,129,140,257,282,468,306,649,399,542,402,762,678,449,664,566,890,182,880,271,149,75,163,134],
    [192,150,648,3,217,166,948,91,208,166,839,111,344,237,1002,290,350,73,536,5,324,39,540,2,567,311,680,335,290,351,349,386,78,380,98,415,285,467,384,545,539,410,684,450,436,325,573,368,801,500,1020,598]
  ],
  9:[
    [0,55,214,80,139,226,224,227,32,356,180,345,82,482,476,435,126,536,557,465,291,336,643,399,22,346,157,337,0,83,230,100],
    [989,214,974,496,809,217,796,296,768,470,773,570,700,0,687,122,522,0,523,149,403,98,406,175,142,225,146,354,86,490,117,736,116,538,137,721,563,456,553,602],
    [263,312,664,375,272,329,654,389,330,163,771,65,459,194,1018,122,812,211,1022,216,646,525,349,387,643,449,773,478,225,420,381,413]
  ],
  10:[
    [133,191,444,197,257,204,633,214,260,282,630,284,221,169,510,174,0,438,253,442,0,488,201,490,692,496,955,501,295,376,389,381,1,752,530,756],
    [25,0,23,138,179,219,190,349,211,108,220,373,261,201,266,331,355,204,357,314,449,206,450,318,606,55,587,630,556,163,543,432,530,197,524,401,0,200,9,295,379,397,378,484],
    [396,1,482,219,481,217,660,7,486,239,797,64,523,240,898,32,627,301,1023,400,695,496,866,691,183,487,253,440,34,394,121,376,0,331,129,312,60,749,311,436,643,694,539,410]
  ],
  11:[
    [219,437,611,543,369,415,717,492,80,363,315,370,512,385,600,368,870,232,958,235,478,486,659,510],
    [250,138,267,427,510,179,515,392,659,208,650,352,749,208,729,343,863,231,852,324,960,238,942,337,715,492,686,656,223,431,247,608,612,546,592,741],
    [0,26,772,207,0,114,728,213,0,155,729,228,0,333,614,298,116,390,713,324,221,436,357,410,612,546,717,492,91,386,238,356,235,379,442,353]
  ]
}
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const make=([yaw,pitch,roll=0,focal=461,k1=0],eye=[0,0,0])=>({eye,width:1024,height:768,yaw,pitch,roll,focal:Math.max(340,focal),k1:Math.max(-.031,Math.min(.053,k1))})
// The cross product of two camera rays is normal to their sight plane.
// If the building edge is parallel to the chosen axis the axis lies in
// the same plane. Weight the residual by focal length and viewing angle.
function lineErrors(pose,j){
  return lines[j].flatMap((data,k)=>{
    const axis=[0,1,2].map(i=>k===i?1:0),out=[]
    for(let i=0;i<data.length;i+=4){
      const a=data.slice(i,i+2),b=data.slice(i+2,i+4)
      const c=cross(ray(pose,a),ray(pose,b))
      const h=Math.hypot(...cross(axis,ray(pose,[.5*(a[0]+b[0]),.5*(a[1]+b[1])])))
      out.push([dot(c,axis)*pose.focal/Math.max(.092,h)])
    }
    return out
  })
}
const seeds={7:[.52,.2,0],8:[2.57,.2,0],9:[-.66,.221,0],10:[3.082,.193,0],11:[.918,.207,0]}
function joint(){
  const params=refine([550,0,...Object.values(seeds).flat()],([f,k,...arr])=>Object.keys(seeds).flatMap((i,j)=>{
    const z=arr.slice(j*3,j*3+3)
    return [...lineErrors(make([...z,f,k]),i),[z[2]*39],[k*55]]
  }),2.2)
  const [f,k,...arr]=params
  return Object.fromEntries(Object.keys(seeds).map((i,j)=>[i,[...arr.slice(j*3,j*3+3),f,k]]))
}

// Table griddles, post feet, and door edges. The long and short sets are
// numbered from the storefront towards the rear. Photos 8 and 10 face out.
const picks={
  7:{wall:[[66,424],[275,380],[414,357],[498,341],[562,335],[604,326]],long:[[45,578],[382,691],[530,429],[715,451]],short:[[628,384],[766,395],[694,356],[808,364],[784,348]],post:[[361,488]],door:[[890,230],[973,231],[875,379],[959,387]]},
  8:{wall:[[853,349],[658,320],[521,297],[425,279],[354,267],[287,257]],long:[[56,297],[169,291]],short:[[179,383],[367,354],[114,329],[254,315],[482,458]],post:[[798,504]]},
  9:{long:[[962,653],[255,483],[445,451]],short:[[137,413],[312,400],[98,379],[217,362],[112,352]],door:[[145,228],[217,231]]},
  10:{wall:[[890,563],[736,452],[663,397],[615,361]],long:[],short:[[61,458],[141,386],[303,388],[239,354],[353,354]],post:[[591,634]],door:[[141,220],[206,222],[143,344],[211,345]]},
  11:{wall:[[213,372],[400,352],[514,334],[588,326],[640,319]],long:[[379,443],[572,484]],short:[[602,384],[755,405],[725,356],[859,369],[847,343]]}}
const seq={
  7:{w:[1,2,3,4,5,6],lg:[0,1,2,3],sm:[0,1,2,3,4]},
  8:{w:[5,4,3,2,1,0],lg:[3,2],sm:[3,2,1,0,4]},
  9:{lg:[1,2,3],sm:[0,1,2,3,4]},
  10:{w:[6,5,4,3],lg:[],sm:[4,3,2,1,0]},
  11:{w:[2,3,4,5,6],lg:[2,3],sm:[0,1,2,3,4]}}
const init={7:[.734,1.608,7.431],8:[.32,1.626,-4.352],9:[-2.063,1.606,6.756],10:[-2.233,1.637,-5.814],11:[1.41,1.623,6.03]}
const images=Object.keys(picks)
// The two visible door jambs constrain scale with the paired front window.
// Griddle height is assumed, based on a 75 cm dining table. Furniture pitch
// is unknown. A uniform pitch would miss the narrow rear table by 0.5 m.
const survey={
  f:763,k:-.01,x:-3.326,cv:3.547,fv:6.071,cx:-.553,fx:-.514,span:1.16,innerX:-.33,innerSpan:.946,
  vest:1.676,vestX:2.67,vestH:2.008,top:2.35,w0:7.546,w1:5.872,w2:4.196,w3:2.611,w4:.89,w5:-.57,w6:-1.879,wx:-3.348,
  small0:1.667,small1:-.331,smallGap:1.2,smallX:-.65,smallX1:-.532,gap1:1.024,backX:-.636,backZ:-2.415,
  backDoor:.662,back:-5.42,wide:2.326,depth:.747,px:-2.69,post2:2.758,post4:-1.617
}
const unpack=p=>Object.fromEntries(Object.keys(survey).map((k,j)=>[k,p[j]]))
const n=Object.keys(survey).length
const camera=(p,i)=>{const k=n+images.indexOf(String(i))*6;return make([...p.slice(k+3,k+6),p[0],p[1]],p.slice(k,k+3))}

// Reserved features by photo. These pixels only measure the result.
const checks={
  7:['w3','l2','s2','d3','c3'],8:['w1','l2','s3','fw1'],9:['s4','c3'],
  10:['s0','d3'],11:['w6','l3','s1','c3']
}
const corners={
  7:[[481,409],[808,445],[398,438],[783,492]],
  9:[[89,482],[480,431],[122,541],[561,464]],
  11:[[362,411],[725,490],[220,439],[610,546]]
}

function measure(p,archive){
  const P=unpack(p),errors=[]
  const penalty=(d,s)=>errors.push([2*d/s])
  penalty(P.vestH-2.015,.069)
  penalty(P.vestX-2.548,.14)
  penalty(P.wx-P.x,.08)
  penalty(P.top-2.356,.078)
  penalty(P.smallX1-P.smallX,.112)
  penalty(P.gap1-P.smallGap,.089)
  penalty(P.k,.02)
  penalty(P.f-800,75)
  penalty(P.x+3.462,.186)
  penalty(P.span-1.15,.172)
  penalty(P.wide-1.936,.146)
  penalty(P.vest-1.614,.285)
  penalty(P.innerSpan-.952,.062)
  penalty(P.depth-.765,.084)
  for(const k of images){
    const pose=camera(p,k),M=picks[k],{w,lg,sm}=seq[k]
    const add=(key,xyz,pixel)=>{
      const held=checks[k].includes(key)
      if(!archive&&held)return
      const [u,v]=project(pose,xyz),r=[u-pixel[0],v-pixel[1]]
      if(!held)errors.push(r)
      if(archive)archive.push({k,key,xyz,pixel,held,error:Math.hypot(...r)})
    }
    const at=(label,x,z,pixel)=>add(label,[x,.754,z],pixel)
    penalty(pose.eye[1]-1.599,.162)
    if(w)for(const [i,j]of w.entries())at('w'+j,j===6?P.wx:P.x,P['w'+j],M.wall[i])
    for(const [i,j]of lg.entries()){
      const x=(j<2?P.fx:P.innerX)+(j%2-.5)*(j<2?P.span:P.innerSpan)
      at('l'+j,x,j<2?P.fv:P.cv,M.long[i])
    }
    for(const [i,j]of sm.entries()){
      const x=(j<2?P.smallX:P.smallX1)+(j%2-.5)*(j<2?P.smallGap:P.gap1)
      at('s'+j,j===4?P.backX:x,j===4?P.backZ:j<2?P.small0:P.small1,M.short[i])
    }
    if(M.door){
      const front=k==='10',x=front?P.vestX:P.backDoor,z=front?9.19-P.vest:P.back
      for(const [i,pixel]of M.door.entries())add('d'+i,[x+(i%2-.5)*(front?-.974:.974),i<2?(front?P.vestH:2.131):0,z],pixel)
    }
    if(k==='8')add('fw1',[-1.47,P.top,9.19],[123,136])
    if(M.post)add('post',[P.px,0,k==='7'?P.post2:P.post4],M.post[0])
    if(k==='10'){
      add('tl',[-4.51,P.top,9.19],[625,216])
      add('tr',[1.627,P.top,9.19],[259,207])
    }
    if(k==='8')add('fwr',[-4.51,P.top,9.19],[329,153])
    if(corners[k])for(const [j,pixel]of corners[k].entries()){
      at('c'+j,P.cx+(j%2-.5)*P.wide,P.cv+(j<2?-.5:.5)*P.depth,pixel)
    }
    for(const [v]of lineErrors(pose,k))errors.push([v*.6])
  }
  return errors
}

export function rms(list){
  return Math.sqrt(list.reduce((acc,q)=>acc+q.error*q.error,0)/list.length)
}
export function fitNuri(){
  const opts=joint(),marks=[]
  const poses=images.flatMap(i=>[...init[i],...opts[i].slice(0,3)])
  const result=refine([...Object.values(survey),...poses],measure,4)
  measure(result,marks)
  const cameras=Object.fromEntries(images.map(k=>[k,camera(result,k)]))
  return {fit:unpack(result),cameras,marks,err:rms(marks.filter(q=>!q.held)),held:rms(marks.filter(q=>q.held))}
}
if(import.meta.main){
  const {fit,marks,err,held}=fitNuri()
  console.log(fit,marks.length,err,held)
}
