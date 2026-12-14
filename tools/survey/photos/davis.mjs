import {dcOrigin,dcYaw} from '../../../src/davis-plan.ts'

// Use the laser survey grid, independent of the building's drawing transform.
// The first camera walked toward the three exposed ribs of DC 1350.
// Capital letters mark the heads of the posts and outer roof corners.
// Lowercase letters are the bases of the same features, on sloping paving.
const site={origin:[dcOrigin[0],3.94,dcOrigin[1]],yaw:dcYaw,ref:'DC',source:'yAPat04lKiA'}
export const dcWalls=(()=>{
  const anchors={
   M:[-22.42,63.61,-180.26],
   A:[49.306,7.537,-45.46],B:[53.683,6.872,-46.397],C:[59.348,6.18,-47.57],
   a:[49.306,-.04,-45.46],b:[53.683,-.071,-46.397],c:[59.348,-.079,-47.57],
   D:[45.602,5.624,-45.66],E:[66.119,3.956,-49.615],F:[66.119,3.956,-66.566],
   d:[45.602,-.068,-45.66],e:[66.119,-.147,-49.615],f:[66.119,-.176,-66.566]
  }
  const m=(o,w=965)=>Object.fromEntries(Object.entries(o).map(([t,p])=>[t,p.map(u=>+(u*1280/w).toFixed(2))]))
  const obs={
    9810:m({A:[178,168],B:[249,172],C:[361,172],a:[181,342],b:[251,345],c:[365,349],D:[149,219],E:[558,221],F:[744,247],d:[150,338],e:[560,356],f:[746,325],bend:[346,154],M:[556,77],G:[36,346],H:[38,284]}),
   12980:m({A:[78,208],B:[162,213],C:[297,213],a:[69,410],b:[155,414],c:[297,416],D:[37,268],E:[521,269],F:[692,300],d:[31,406],e:[526,420],f:[695,382],bend:[268,201],M:[479,139],wing:[678,194]}),
   17184:m({A:[5,215],B:[106,223],C:[268,227],b:[79,463],c:[254,470],E:[533,300],F:[682,344],e:[537,478],f:[686,435],bend:[231,225],M:[444,183],wing:[665,238]}),
   20854:m({A:[51,211],B:[156,215],C:[331,211],a:[25,465],b:[137,469],c:[328,475],E:[633,279],F:[761,336],e:[647,483],f:[772,431],bend:[276,223],M:[478,181],wing:[728,221]}),
   22990:{A:[370,309],B:[487,299],C:[709,267],a:[366,612],b:[489,619],c:[730,629],D:[322,404],E:[1199,318],d:[317,606],e:[1258,644],bend:[617,302],M:[866,223],G:[121,626],H:[130,514]}
  }
  const start=9810,test=17184
  const all=Object.entries(obs).flatMap(([ms,row])=>Object.entries(row).flatMap(([key,p])=>key in anchors?[[+ms,...anchors[key],...p,key]]:[]))
  const controls=all.filter(([ms,,,,,,name])=>test!==ms&&/^[ABCabcEeM]$/.test(name)),held=all.filter(a=>!controls.includes(a))
  const section={obs,start,test,controls,held,noise:3.1}
  return {...site,...section,tag:'dcWalls',frames:[9810,12980,17184,20854,22990],
    comparisons:{
      9810:{mask:[[13,32],[744,249],[984,311],[1001,443],[746,484],[193,460],[11,460]],tolerance:6},
      17184:{mask:[[0,102],[527,282],[867,291],[923,420],[915,589],[717,642],[0,611]],tolerance:6},
      22990:{mask:[[29,65],[962,281],[1232,297],[1277,657],[330,620],[35,631]],tolerance:6}
    },
    checks:{rms:2.76,heldRms:3.63}}
})()
// A second walk passes within six metres of the suspended porch. The
// tall pair carries the stays on one side. Neither right post rises above it.
export const dcEntry=(()=>{
  const anchors={
    A:[49.306,7.537,-45.46],a:[49.306,.04,-45.46],D:[45.602,5.624,-45.66],d:[45.602,-.068,-45.66],
    B:[43.815,7.93,-36.763],C:[46.818,7.932,-36.763],b:[43.815,-.013,-36.763],c:[46.818,.096,-36.763],
    e:[43.815,-.034,-40.874],f:[46.818,.026,-40.874],E:[43.815,2.579,-40.874],F:[46.818,2.579,-40.874]
  }
  const m=o=>Object.fromEntries(Object.entries(o).map(([t,p])=>[t,p.map(u=>+(u*1280/972).toFixed(2))]))
  const obs={
   406673:m({A:[800,107],a:[853,486],D:[681,237],d:[698,472],B:[310,98],C:[349,19],b:[282,484],c:[320,503],e:[479,472],f:[558,488],pin:[366,206],end:[569,349],k:[450,151],door:[239,475],l:[454,467],trash:[589,433],R:[775,454],start:[328,336],rib:[455,142]}),
   408375:m({A:[760,92],a:[806,496],D:[628,231],d:[645,476],B:[219,49],b:[170,501],c:[206,533],e:[408,485],f:[497,504],pin:[278,169],end:[512,346],k:[382,116],door:[117,493],l:[381,477],trash:[532,439],R:[743,463],start:[227,327],rib:[387,109]}),
   409376:m({A:[749,54],a:[793,477],D:[609,202],d:[624,463],b:[104,499],c:[140,533],e:[374,472],f:[472,494],pin:[224,123],end:[488,324],k:[346,69],door:[46,499],l:[346,462],trash:[506,423],R:[715,444],start:[164,297],rib:[350,62]}),
   410110:m({A:[754,25],a:[796,471],D:[605,184],d:[614,451],b:[58,490],c:[93,526],e:[354,458],f:[453,484],pin:[190,83],end:[476,301],k:[329,27],l:[319,452],trash:[494,410],R:[716,432],start:[123,270],rib:[331,22]}),
   411111:m({A:[754,54],a:[808,527],D:[600,215],d:[612,502],e:[330,510],f:[434,540],pin:[147,91],end:[462,338],k:[305,44],l:[278,499],trash:[481,458],R:[719,482],start:[54,294],rib:[309,41]})
  }
  const start=406673,test=409376
  const all=Object.entries(obs).flatMap(([ms,row])=>Object.entries(row).flatMap(([key,p])=>key in anchors?[[+ms,...anchors[key],...p,key]]:[]))
  const controls=all.filter(([ms,,,,,,name])=>test!==ms&&/^[ABCacDef]$/.test(name)),held=all.filter(a=>!controls.includes(a))
  const section={obs,start,test,controls,held,noise:2.6}
  return {...site,...section,tag:'dcEntry',frames:[406673,408375,409376,410110,411111],
    comparisons:{
      406673:{mask:[[230,21],[640,10],[1032,108],[1078,644],[193,698]],tolerance:6},
      409376:{mask:[[35,25],[1100,25],[1100,642],[14,695]],tolerance:6}
    },
    checks:{rms:4.6,heldRms:7.2}}
})()
export const davis=[dcWalls,dcEntry]
