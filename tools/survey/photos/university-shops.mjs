import {fitPose,project} from '../pose.mjs'
import {refine} from '../bundle.mjs'

// The top left 342 × 257 panel is a separate winter exposure. None of
// the signs or doors participate in finding its camera. The vents and
// piers are in plaza coordinates, heights relative to the entrance floor.
export const winterSource='https://img02.restaurantguru.com/c45e-Lazeez-Shawarma-Waterloo-exterior.jpg'
const winterControls=[
  [-4.533,4.63,-.564,70.41,74.09],[-4.533,6.713,-.564,70.48,38.4],
  [-5.428,7.467,-4.385,80.5,44.8],[-4.623,8.212,-9.088,116.4,51.5],
  [-.927,8.242,-9.195,168.15,49.1],[3.102,7.143,-6.971,228.2,54.6],
  [6.939,7.548,-5.803,293.9,41.1],[-2.344,7.935,-9.309,151.98,55.6],
  [-3.535,2.33,-.253,80.32,125.24],[2.47,2.33,-.253,209.13,125.5],
  [2.47,0,-.253,209.11,176]
]
export function winterCamera(){
  const sensor={width:342,height:257}
  const p=fitPose({...sensor,points:winterControls})
  const pose=([x,y,z,yaw,pitch,roll,focal])=>({...sensor,eye:[x,y,z],yaw,pitch,roll,focal})
  return pose(refine([...p.eye,p.yaw,p.pitch,p.roll,p.focal],q=>{
    const view=pose(q)
    const errors=winterControls.map(a=>{
      const [u,v]=project(view,a)
      return [u-a[3],v-a[4]]
    })
    // Two samples along the front roof edge. The snow hides the gutter.
    for(const [u,v]of [[6,85.74],[340,79.77]]){
      const [x,y]=project(view,[-6,3.729,2.128]),[a,b]=project(view,[8,3.729,2.128])
      errors.push([y+(u-x)/(a-x)*(b-y)-v])
    }
    return errors
  },2))
}

// Project both edges at their actual setback. Using the window width
// on screen for a sign 2.5 m in front overestimates its physical span.
export function winterPanels(tenant,face,door,panels,add){
  const pose=winterCamera(),u=(tenant.left+tenant.right)/2
  function check(label,x,y,z,w,left,right){
    const a=project(pose,[x-w/2,y,z])[0]
    const b=project(pose,[x+w/2,y,z])[0]
    const span=260
    add(label+' centre',(a+b)/(2*span),(left+right)/(2*span),4.7/span)
    add(label+' span',(b-a)/span,(right-left)/span,5.4/span)
  }
  check('entrance',tenant.left+door.t,1.14,face,door.w,258,277.5)
  for(const [name,left,right]of [
    ['Lazeez door',125,144],['Lazeez',65.5,178],['FALAFEL  ·  WRAPS  ·  SALADS',192.6,340.3]
  ]){
    const {x,y,z,w}=panels.find(p=>p.title===name)
    check(name,x+u,y,z+face,w,left,right)
  }
}
// The north pass runs from the parking court to Seoul Soul. Frame
// labels are milliseconds from the beginning of the walking tour.
// a–d, e–h and p–s are the left Lazeez, right Lazeez and iPotato
// sign corners in reading order. f is the fixed leaf beside the bin.
// The signs, door jambs and front stack are independent of the fit.
export const northPass=(()=>{
  const anchors={hood:[-4.623,8.212,-9.088],silver:[-.935,8.242,-9.195],vent:[3.099,7.10,-6.96],
    east:[7.217,7.59,-5.836],
    corner:[8.175,3.751,2.108],wire:[-2.344,7.935,-9.309],left:[-19.479,3.729,2.108],peak:[14.818,5.357,2.987]}
  const ledges={
   308950:[[28,481],[485,464],[943,448],[1400,430]],
   309833:[[28,384],[461,385],[894,387],[1327,386]],
   311167:[[28,319],[503,331],[977,343],[1452,353]],
   312283:[[454,450],[931,408],[1408,365],[1885,322]],
   313167:[[624,428],[1044,388],[1465,349],[1885,310]],
   318717:[[568,375],[770,343],[972,310],[1174,276]],
   320283:[[571,394],[784,352],[996,311],[1209,268]],
   321617:[[621,387],[845,337],[1069,287],[1293,235]]
  }
  const obs={
    308950:{pipe:[690,428],cap:[689,315],fan:[707,388],hood:[801,324],silver:[955,315],east:[1316,293],wire:[906,332],
      a:[698,504],c:[699,538],d:[988,530],f:[1396,480],g:[1027,528],h:[1397,518],p:[386,508],
      q:[662,497],r:[387,554],s:[663,545],fL:[849,556],fR:[901,554],fBot:[853,684],fBotR:[906,685],
      doorL:[1198,544],doorR:[1257,542],doorBL:[1207,680],doorBR:[1264,679],logoB:[339,554]},
    309833:{pipe:[578,355],cap:[580,238],fan:[602,323],hood:[702,252],silver:[867,252],vent:[1046,275],east:[1239,248],
      wire:[810,267],corner:[1365,387],peak:[1868,258],a:[587,435],b:[897,438],c:[587,473],d:[897,475],
      e:[938,438],f:[1319,439],g:[938,475],h:[1319,478],p:[242,428],q:[549,428],r:[242,480],
      s:[549,482],fL:[749,501],fR:[804,500],fBot:[749,633],fBotR:[804,633],doorL:[1114,499],doorR:[1174,499],
      doorBL:[1114,641],doorBR:[1172,641],logoB:[192,478]},
    311167:{pipe:[525,299],cap:[527,158],fan:[555,261],hood:[674,191],silver:[862,196],vent:[1075,227],east:[1300,195],
      wire:[802,214],corner:[1478,353],a:[529,395],b:[911,404],c:[529,441],d:[911,450],e:[961,407],
      f:[1427,419],g:[959,455],h:[1427,464],p:[105,373],q:[481,387],r:[105,437],s:[481,449],
      fL:[723,474],fR:[791,476],fBot:[721,635],fBotR:[789,639],doorL:[1166,485],doorR:[1239,487],doorBL:[1163,656],
      doorBR:[1234,658]},
    312283:{pipe:[1305,342],cap:[1305,196],fan:[1325,306],hood:[1462,209],silver:[1688,182],wire:[1610,213],left:[418,454],
      a:[1317,439],c:[1318,487],d:[1779,466],g:[1850,460],p:[933,458],q:[1265,433],r:[933,516],
      s:[1265,499],fR:[1599,503],fBot:[1538,698],fBotR:[1621,700],logoB:[879,514],logoA:[571,524],rL:[432,496],
      rR:[557,486],rB:[557,532],rA:[432,536]},
    313167:{pipe:[1519,313],fan:[1551,275],left:[589,429],a:[1526,415],c:[1526,469],p:[1101,434],q:[1469,413],
      r:[1101,497],s:[1470,480],fL:[1783,501],fR:[1882,498],fBot:[1785,705],fBotR:[1884,706],logoB:[1047,493],
      logoA:[736,502],rL:[602,470],rR:[720,463],rB:[720,508],rA:[602,513]},
    318717:{left:[530,383],a:[1807,293],c:[1807,384],p:[1139,361],q:[1704,293],r:[1139,449],s:[1704,411],
      logoB:[1062,445],logoA:[680,468],rL:[546,433],rR:[675,416],rB:[675,472],rA:[546,483]}
  }
  const start=309833,test=311167,controls=[],held=[],lines=[],checkLines=[]
  for(const [id,row]of Object.entries(obs))for(const [key,p]of Object.entries(row)){
    if(key in anchors){
      const reserved=+id===test||key==='vent'||key==='peak'
      const target=reserved?held:controls
      target.push([+id,...anchors[key],...p,key])
    }
    if(['fBot','fBotR','doorBL','doorBR'].includes(key)){
      const target=+id===test?checkLines:lines
      target.push([+id,[0,.025,-.253],[1,0,0],...p])
    }
  }
  for(const [id,uv]of Object.entries(ledges)){
    const target=+id===test||+id===321617?checkLines:lines
    for(const p of uv)target.push([+id,[0,3.751,2.108],[1,.0007,0],...p])
  }
  return {
    origin:[262,7.73,-255],yaw:.5,tag:'shopNorth',ref:'University Shops',source:'yZiZvd6qrBc',
    obs,start,test,controls,held,lines,checkLines,noise:7.2,checks:{rms:4.14,heldRms:8.34},
    frames:[start,test,312283,318717,321617],
    comparisons:{
      309833:{mask:[[62,336],[395,293],[639,307],[1222,312],[1541,289],[1871,237],[1918,261],[1918,477],[62,501]],tolerance:8},
      311167:{mask:[[4,224],[354,205],[684,208],[1207,217],[1501,219],[1525,492],[4,458]],tolerance:8},
      318717:{mask:[[524,355],[1518,130],[1916,71],[1916,442],[1032,464],[632,497],[524,487]],tolerance:8}
    }
  }
})()

export const universityShops=[northPass]
