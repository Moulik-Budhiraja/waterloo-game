// Register the finished writing surfaces against the university room tours.
// Marks are pixel centres of the table bands on the original 2560 px
// overhead views. A value goes along x for rows facing east or west,
// along y for rows facing north or south. No chairs or code dimensions
// are used for the registration or the reference bands.
import {fileURLToPath} from 'node:url'
import {floor} from '../../tests/routes.mjs'
import {where} from '../../tests/world.mjs'
import {roomAxes} from './tabletops.mjs'
import {BOARD,PAINT,WOOD} from '../../src/mesh.ts'

const coutts=[
  [103,0,[1225,1245,1268,1293,1311,1333,1356,1377,1398,1421]],
  [105,0,[830,850,872,894,916,938,960,982,1003,1025]],
  [106,0,[669,704,737,770]],
  [109,0,[670,701,732,763]],
  [110,0,[854,876,897,919,942,963,985,1007,1029,1052]],
  [112,0,[1202,1224,1246,1269,1290,1313,1336,1358,1381,1403,1426]],
  [204,0,[1243,1271,1297,1325,1354,1383]],
  [205,1,[1088,1118,1149,1181,1213]],
  [206,1,[1082,1117,1151,1180,1215]],
  [207,0,[646,681,716,748]],
  [208,0,[844,883,913,947,980]],
  [209,0,[839,876,910,947,985]],
  [211,0,[875,903,929,957,984,1012,1041,1068,1095]],
  [212,1,[441,477,509,542]],
  [305,0,[1212,1246,1280,1312,1346,1376,1409]],
  [306,1,[1075,1111,1149,1184,1216]],
  [307,0,[733,765,797,828,860,914,945,978,1009]],
  [308,1,[441,470,505,542,579]],
  [309,0,[1212,1245,1277,1310,1342,1374,1406]]
]
// West and east edges of the Coutts classroom wing at the central corridor.
const registration=level=>{
  const v=level===3?827.85:822.85
  return [[-28.813,-.759,8.459,-.759],[612.4,v,1473,v]]
}
export function deskLines(m,bounds,project,axis=0,rangeY=[.716,1.972]){
  const [left,top,right,bottom]=bounds
  const {positions:p,indices:t,normals:n,kinds}=m
  const [X,Z]=project(0,0),[U,V]=project(1,0),ppm=Math.hypot(X-U,Z-V)
  const ranges=new Map()
  for(let i=0;i<t.length;i+=3){
    const a=3*t[i],b=3*t[i+1],c=3*t[i+2],height=p[a+1]
    if(height<rangeY[0]||height>rangeY[1]||n[a+1]<.998||![WOOD,PAINT,BOARD,0].includes(kinds[t[i]]))continue
    const x=[p[a],p[b],p[c]],z=[p[a+2],p[b+2],p[c+2]]
    if(Math.min(...x)<left-.12||Math.max(...x)>right+.12||Math.min(...z)<top-.12||Math.max(...z)>bottom+.12)continue
    const point=x.map((u,j)=>project(u,z[j]))
    const range=f=>{
      const v=point.map(f)
      return [Math.min(...v),Math.max(...v)]
    }
    const [l,h]=range(p=>p[axis]),[lo,hi]=range(p=>p[1-axis])
    if(h-l<.321*ppm||h-l>.693*ppm||hi-lo<.344*ppm)continue
    const key=Math.round((h+l)*5)
    if(!ranges.has(key))ranges.set(key,[])
    ranges.get(key).push([lo,hi,ppm])
  }
  const marks=[]
  for(const [k,list]of ranges){
    let edge=-Infinity,width=0
    for(const [a,b]of list.sort((a,b)=>a[0]-b[0])){
      width+=Math.max(0,b-Math.max(edge,a))
      edge=Math.max(edge,b)
    }
    if(width/list[0][2]>1.986)marks.push(k*.1)
  }
  return marks.sort((a,b)=>a-b)
}

export function matchRows(ref,rooms,registration){
  return rooms.map(([id,axis,observed,n=Math.floor(id/100),rangeY])=>{
    const r=floor(where(ref),n)
    const target=r.plan.data.assembly[ref+'-'+n][4].find(s=>s.id===String(id))
    const project=roomAxes(...registration(n,id))
    const drawn=deskLines(r.m,target.box,project,axis,rangeY)
    const nearest=(a,b)=>a.map(q=>Math.min(...b.map(p=>Math.abs(p-q))))
    const errors=[...nearest(observed,drawn),...nearest(drawn,observed)]
    return {id,n,drawn,observed,mean:errors.reduce((a,b)=>a+b,0)/errors.length,worst:Math.max(...errors)}
  })
}
export const couttsAudit=()=>matchRows('RCH',coutts,registration)
if(process.argv[1]===fileURLToPath(import.meta.url)){
  const rows=couttsAudit()
  for(const q of rows)console.log(q.id,q.drawn.length+'/'+q.observed.length,q.mean.toFixed(2),q.worst.toFixed(2),
    q.worst>4?q.drawn.map(p=>+p.toFixed(1)).join():'')
  console.log(rows.reduce((a,b)=>a+b.drawn.length,0),'table bands, mean',rows.reduce((a,b)=>a+b.mean/rows.length,0).toFixed(2),'px')
}

// Wright spans separate tours within the overhead viewer. Use each back
// wall and its opposite face. The first hall is sunk below the corridor.
// 3522 and 3522A use the wider overhead frame at the eastern end of DWE.
const wright=[
  [1501,0,[1684,1700,1717,1734,1750,1766,1782,1799,1814,1830,1847,1864],1,[.18,.79]],
  [1502,1,[1089,1109,1130,1149,1169],1],
  [1515,1,[1085,1104,1123,1144],1],
  [2527,1,[1045,1088,1130,1169,1204,1244,1286,1325],2],
  [3516,1,[1155,1198,1233,1275,1314,1358],3],
  [3517,1,[1155,1198,1242,1286],3],
  [3518,1,[863,908,946,987,1032],3],
  [3519,1,[936,969,1005,1047],3],
  [3522,1,[545,568,589,609,630,652,671,689,708],3],
  ['3522A',1,[403,427,448,469],3]
]
const wrightWalls={
  1502:[317.049,325.526,1187,1061],
  1515:[317.817,324.931,1179,1068],
  2527:[317.824,332.104,1414,1005],
  3516:[317.831,328.601,1418,1113],
  3517:[321.385,329.541,1320,1085],
  3518:[328.728,339.54,1108,800],
  3519:[329.677,336.921,1083,874],
  3522:[347.026,361.24,724,505],
  '3522A':[361.376,368.92,500,384]
}
export const wrightAudit=()=>matchRows('DWE',wright,(_n,id)=>{
  if(id===1501)return [[2.955,307.68,18.964,307.68],[1898.5,1338,1665.5,1338]]
  const [z,v,t,b]=wrightWalls[id]
  return [[0,z,0,v],[0,t,0,b]]
})
