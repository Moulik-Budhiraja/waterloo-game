import {SLATS,STEEL} from '../../../src/mesh.ts'
import {fitPose,project} from '../pose.mjs'
import {refine} from '../bundle.mjs'
import {universityTurn} from './university-turn.mjs'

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
// sign corners in reading order. fL and fR mark the fixed leaf.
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
    308950:{pseWest:[463,83],pseEast:[1045,36.2],capWest:[544.3,45.2],capEast:[958.9,9],
      pipe:[690,428],cap:[689,315],fan:[707,388],hood:[801,324],silver:[955,315],east:[1316,293],wire:[906,332],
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
    // Photographs locate top centres. A low view sees the front of
    // the cap first. Test that hit against the measured object volume.
    targets:{
      hood:{box:[1.302,.322,1.241],top:.007,surface:SLATS},
      silver:{radius:.529,depth:.462,top:.008,surface:STEEL}
    },
    obs,start,test,controls,held,lines,checkLines,noise:7.2,checks:{rms:4.14,heldRms:8.34},
    frames:[start,test,312283,318717,321617],
    comparisons:{
      309833:{mask:[[62,336],[395,293],[639,307],[1222,312],[1541,289],[1871,237],[1918,261],[1918,477],[62,501]],tolerance:8},
      311167:{mask:[[4,224],[354,205],[684,208],[1207,217],[1501,219],[1525,492],[4,458]],tolerance:8},
      318717:{mask:[[524,355],[1518,130],[1916,71],[1916,442],[1032,464],[632,497],[524,487]],tolerance:8}
    }
  }
})()


// 160 University Avenue W, walking toward the picnic tables. The old
// restaurant at the end of the row has since become Chungchun. Its
// sign is excluded. The jump cut after 288250 is excluded too.
// a–d describe the Shinwa sign, e–h Campus Pizza. The p–t marks are
// the pier heads. The cap and wall corners refer to PSE behind the shops.
export const eastPass=(()=>{
  const obs={
    277000:{west:[848,569],flue:[1494,423],hood:[1596,391],a:[1129,538],b:[1462,480],c:[1128,606],
      d:[1462,579],e:[930,556],f:[1055,534],g:[926,637],h:[1049,627],p:[871,647],
      q:[967,641],r:[1105,629],s:[1309,615],t:[1651,592],top:[860,602],end:[860,647],
      board:[1535,491],notice:[1585,582],lamp:[748,366],pseWest:[1549,404],pseEast:[1887,330],capWest:[1621.6,351.4],
      capEast:[1884,288.7]},
    280000:{west:[699,368],b:[1545,261],d:[1541,377],e:[812,355],f:[978,324],g:[805,447],
      h:[969,436],p:[725,452],q:[854,446],r:[1031,441],s:[1321,424],t:[1788,398],
      shelf:[854,539],top:[714,404],board:[1646,274],notice:[1715,387]},
    281750:{west:[698,245],hood:[1581,62],a:[1143,198],b:[1757,97],c:[1140,291],d:[1746,238],
      e:[828,230],f:[1024,191],g:[821,332],h:[1016,318],p:[728,342],q:[871,339],
      r:[1086,324],s:[1430,302],top:[710,288],end:[710,342],board:[1887,108],lamp:[530,8],
      capWest:[1414.1,69.1],capEast:[1683.3,16.1]},
    283500:{west:[704,270],hood:[1630,65],a:[1237,202],c:[1236,305],e:[858,248],f:[1095,200],
      g:[851,359],h:[1090,339],p:[743,374],q:[908,361],r:[1169,342],s:[1604,311],
      shelf:[908,465],tray:[1165,474],top:[721,315],end:[721,374],lamp:[493,27],capWest:[1373.7,93.6],
      capEast:[1639,37.1]},
    285500:{west:[1025,74],c:[1772,79],e:[1228,35],g:[1218,164],h:[1548,127],p:[1066,200],
      q:[1280,167],r:[1645,132],shelf:[1275,291],tray:[1636,295],foot:[1628,435],top:[1043,124],
      end:[1045,192]},
    286750:{west:[853,181],c:[1663,222],e:[1079,145],g:[1065,284],h:[1431,261],p:[895,304],
      q:[1121,295],r:[1513,265],shelf:[1123,418],tray:[1504,437],foot:[1501,578],top:[871,234],
      end:[870,304]},
    287750:{west:[553,306],hood:[1563,164],a:[1426,243],c:[1420,381],e:[812,292],f:[1204,236],
      g:[799,420],h:[1188,414],p:[598,440],q:[862,434],r:[1279,423],shelf:[849,564],
      tray:[1260,592],foot:[1254,731],top:[570,365],end:[567,439],capWest:[1087.4,205.7],capEast:[1337.1,172.5]}
  }
  const trim={
   277000:[[863,565],[991,539],[1108,515],[1268,483],[1500,436],[1868,364]],
   280000:[[721,363],[887,334],[1044,306],[1414,238],[1847,161]],
   281750:[[720,241],[915,205],[1106,168],[1384,114],[1579,76]],
   283500:[[730,263],[958,217],[1188,171],[1538,99],[1793,47]],
   285500:[[1062,62]],286750:[[891,171],[981,155],[1218,111],[1380,80]],
   287750:[[595,301],[698,288],[959,256],[1336,206],[1597,171]]
  }
  // In the east frame y is absolute. The west lip and exhaust hood
  // are measured from classified roof hits. The smaller vent, panels
  // and one entire frame are kept out of the adjustment.
  const anchors={
    west:[-36.037,12.138,3.368],hood:[-30.351,15.826,-9.865],flue:[-32.693,15.797,-9.519]
  }
  const seed={eye:[-8.02,9.416,13.993],yaw:1.14137,pitch:-.11262,roll:-.03563}
  const start=277000,test=281750,controls=[],held=[],lines=[],checkLines=[]
  for(const [i,row]of Object.entries(obs))for(const [k,p]of Object.entries(row)){
    if(k in anchors){
      const a=+i===test||k==='flue'?held:controls
      a.push([+i,...anchors[k],...p,k])
    }
    if(k==='foot')lines.push([+i,[0,8.267,2.686],[1,0,0],...p,'post'])
    if(k==='e'||k==='f')checkLines.push([+i,[0,11.95,3.786],[1,0,0],...p,'cabinet'])
    if(+i===test&&'pqrst'.includes(k))checkLines.push([+i,[0,10.659,2.99],[1,0,0],...p,'soffit'])
  }
  for(const [i,row]of Object.entries(trim))for(const p of row){
    const target=+i===test?checkLines:lines
    target.push([+i,[0,12.138,3.368],[1,0,0],...p,'eave'])
  }
  return {
    origin:[345,0,-253],yaw:.462,tag:'shopShinwa',ref:'University Shops',source:'yZiZvd6qrBc',
    obs,start,test,controls,held,lines,checkLines,seed,noise:5.3,checks:{rms:2.84,heldRms:4.1},
    frames:[start,test,283500,286750,287750],
    comparisons:{
      277000:{mask:[[814,568],[1551,417],[1864,346],[1877,573],[1354,610],[909,636]],tolerance:8},
      281750:{mask:[[661,238],[1804,33],[1918,25],[1918,276],[1226,314],[815,337],[711,311]],tolerance:8},
      287750:{mask:[[535,301],[1371,171],[1862,133],[1854,429],[1175,469],[814,456],[548,421]],tolerance:8}
    }
  }
})()

export const universityShops=[northPass,eastPass,...universityTurn]
