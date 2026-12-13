import {surveyGuide} from './streets-survey.mjs'

// Pole positions in the same longitudinal and transverse frames as the
// street sections. The 2018 returns identify heights, overhead spans, arms
// and changes of side. The 2025 / 2026 spring photos anchor the bases at
// grade, including the rebuilt medians. Heights are local to each post.
// The tall Columbia alignment ends at the rail corridor. The distribution
// line east of the rail is along the opposite sidewalk.
const trunk=[
  [38,12.62],[89.95,12.83],[140.33,12.82],[189.8,12.71],[239.64,12.53],
  [286.51,12.68],[330.82,12.36],[371.89,12.47],[410.93,12.22],[447.92,12.15],
  [479.35,12.14],[517.4,12.32],[558.38,11.94],[599.54,11.84],[646.21,11.86],
  [690.52,11.84],[735.21,12.03],[782.64,12.46],[835.17,12.95],[892.05,13.35],
  [942.12,13.08],[991.78,13.34],[1035.51,13.23,17.02],[1072.41,13.24,15.62],[1112.67,13.45,14.01]
]
const north=[
  [38.76,-14.27],[83.84,-14.54],[128.42,-14.4],[173.7,-14.46],[218.28,-14.4],
  [262.89,-14.51],[308.18,-14.44],[353.22,-14.44],[398.54,-14.37],[443.8,-14.64],
  [488.79,-14.62],[533.52,-14.73,12.67]
]
const east=[
  [1190.46,-11.78,13.85],[1226.39,-11.78,14.53],[1264.68,-9.19,14.56],
  [1289.21,-8.39,14.89],[1325.34,-8.89,14.13],[1365.59,-9.61,14.51],
  [1409.61,-10.16,14.59],[1457.4,-10.36,14.38],[1487.39,-10.16,14.71],
  [1519.37,-9.28,14.81],[1557.41,-8.62,14.86],[1590.85,-8.22,14.83],
  [1632.97,-8.17,14.62],[1669.57,-8.37,14.63],[1697.09,-8.55,14.68],
  [1737.09,-8.84,14.68],[1760.5,-9.39,15.47]
]
const lesterCross=[1665.81,-9.02,14.31]
const avenue=[
  [1404.5,-10.87,12.2],[1430.94,-10.54,13.25],[1471.84,-10.55,13.42],
  [1506.98,-10.67,13.29],[1540.82,-10.34,13.69],[1570.59,-10.66,13.95],
  [1600.96,-10.5,13.24],[1634.73,-10.66,13.45],lesterCross,
  [1702.2,-8.98,14.91],[1736.32,-8.61,14.82],[1773.33,-8.84,14.92],
  [1813.41,-9.57,14.16],[1849.64,-9.45,15.92],[1859.69,-8.94,15.23],
  [1885.3,-11.62,14.34],[1914.15,-11.77,13.97],[1944.22,-10.26,13.85],[1974.423,-8.616,14.08]
]

export function streetPoles(key,{pos,forward,edge,mid},plan){
  const post=(s,v,kind)=>{
    const q=pos(s,v)
    const a=forward(s,v<0?-1:1)
    plan.posts.push([...q,+a.toFixed(4),kind])
    return q
  }
  const lamps=(side,stations,d)=>stations.forEach(s=>post(s,edge(s,side)+d*side,'single'))
  const line=(type,list,level,anchor)=>{
    const path=list.map(([s,v])=>post(s,v,'power'))
    const heights=list.map(([,,h])=>h??level)
    if(anchor){
      path.unshift(anchor.p);heights.unshift(anchor.h)
    }
    plan.supplies.push([plan.cables.length,type,heights])
    plan.cables.push(path)
    return path
  }
  if(key==='columbia'){
    line('columbia',trunk,18.44)
    const p=line('triplex',north,13.32)
    line('telephone',[
      [558.27,-13.17],[602.58,-13.09],[646.69,-13.34],[690.57,-13.17],[734.47,-13.34],
      [782.89,-12.72],[834.84,-12.54],[889.9,-12.43],[942.52,-12.52],[989.48,-12.06]
    ],7.656,{p:p.at(-1),h:7.648})
    line('two',east,14.64)
    lamps(-1,[1037,1074.2,1116.8,1140.3],1.13)
    lamps(1,[1176.3,1215.7,1267.3,1288.9,1324.9,1358.8,1396.4,1418.1,1492.9,1527,1558,1592,1632.4,1669.4,1699.2,1738],1.12)
    post(1458.98,12.989,'single')
  }
  if(key==='university'){
    line('avenue',avenue,13.47)
    for(const [s,v] of [
      [1399.91,11.95],[1440.66,11.85],[1498.95,11.88],[1538.9,11.22],
      [1580.29,11.39],[1622.93,11.6],[1708.18,11.3],[1739.56,11.06],
      [1773.76,10.83],[1851.22,12.19],[1890.61,10.33]
    ])post(s,v,'single')
    for(const s of [1022.64,1057.58,1095.12,1135.09,1174.62])post(s,mid(s),'double')
  }
  if(key==='lester'){
    // At the far side of University the same pole carries both arms.
    const [s,v]=lesterCross
    const joint=surveyGuide('university').at(s,v).map(x=>Math.round(100*x)/100)
    line('single',[
      [646.76,-5.34,12.06],[689.6,-5.26,11.69],[739.87,-5.38,13.22],[771.21,-5.54,12.88],
      [807.12,-5.42,11.1],[848.98,-5.62,11.6],[873.89,-5.48,10.92],[887.23,-5.79,11.22]
    ],11.68,{p:joint,h:12.47})
  }
  if(key==='hickory'){
    line('single',[
      [47.2,-5.07,11.31],[81.97,-5.17,12.11],[120.48,-5.39,11.39],
      [159.7,-5.24,11.7],[205.92,-5.39,12.87],[253.74,-6.92,12.41]
    ],11.91)
  }
}

// Remaining runs already have individual OSM pole observations. Keep
// branches attached at their node ids. Heights below follow the laser
// sections, including the lower three-wire stretch in the median.
export function existingSupply(way,path,plan){
  if(path.length<2)return
  const profiles={
    145388254:['single',13.26],148286252:['two',15.53],148286271:['two',14.14],
    911382759:['single',11.58],912574785:['single',11.98],921535549:['two',14.11],
    921535552:['two',14.19],930068545:['two',15.55],930886110:['phillip',15.46],
    932687247:['triplex',15.39],932687260:['phillip',14.18],
    942035937:['tap',12.91],930886100:['triplex',11.67]
  }
  const [kind,h]=profiles[way.id]||(way.tags.cables==='3'?['triplex',12.76]:['two',14.51])
  const heights=path.map(([x,z])=>{
    if(way.id===145388254){
      if(x< -861)return 14.29
      if(x> -487&&x< -313||x> -696&&x< -524)return 11.89
    }
    if(way.id===148286252&&z>899)return 12.79
    if(way.id===930886110){
      if(z> -276)return 12.91
      if(z> -309)return 14.5
      if(z< -746)return 15.72
    }
    return h
  })
  plan.supplies.push([plan.cables.length,kind,heights])
  plan.cables.push(path)
}
