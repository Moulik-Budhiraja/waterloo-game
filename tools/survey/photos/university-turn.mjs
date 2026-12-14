// The walking film pivots about 100 degrees into the gap between the two
// blocks. A single similarity transform of the 111 cameras moved the Nuri
// fascia almost 1.6 m behind the laser roof. Retain two independently fitted
// sections with the same two frames at the turn to measure disagreement.
import {ray} from '../pose.mjs'

function cut(first,last){
  return model=>{
    const views=Object.fromEntries(Object.entries(model.views).filter(([,q])=>{
      const time=parseInt(q.name,10)
      return time>=first&&time<=last
    }))
    const tracks=[]
    for(const [point,color,error,observations]of model.tracks){
      const matches=observations.filter(([i])=>views[i])
      if(matches.length>=2)tracks.push([point,color,error,matches])
    }
    return {views,tracks}
  }
}
const base={origin:[345,0,-253],yaw:.462,rig:'shopNuri',ref:'University Shops',source:'yZiZvd6qrBc'}
// Stationary points at grade shared by the two reconstructions. The
// wheelchair sign and ordinary supports never constrain either fit.
const crossing={
  269400:{blade:[1329,417],firewall:[206,416],home:[615,395],dentist:[898,389],accessible:[835,403]},
  269600:{blade:[1657,424],firewall:[542,413],home:[917,400],dentist:[1174,394],accessible:[1124,413]}
}
const grades={blade:8.271,firewall:8.331,home:8.32,dentist:8.32,accessible:8.31}
const common={blade:[18.978,grades.blade,9.106],firewall:[10.104,grades.firewall,2.842]}
export function groundOverlap(a,b){
  function ground(p,uv,h){
    const v=ray(p,uv),d=(h-p.eye[1])/v[1]
    if(!(d>0))throw Error('Ground ray points above horizon')
    return [p.eye[0]+v[0]*d,p.eye[2]+v[2]*d]
  }
  return Object.entries(crossing).flatMap(([i,row])=>Object.entries(row).map(([mark,pixel])=>{
    const h=grades[mark],first=ground(a[i],pixel,h),second=ground(b[i],pixel,h)
    const gap=Math.hypot(first[0]-second[0],first[1]-second[1])
    return {frame:+i,mark,first,second,gap,held:+i===269600||!(mark in common)}
  }))
}

export const auntyPass=(()=>{
  // Ridge, pitched ends and the column-foot survey are in the east frame
  // with absolute elevations. The dark corner under the Xiang eave is
  // recessed three metres. Keep its whole vertical out of the adjustment.
  const anchors={...common,gable:[30.34,13.605,19.121],north:[24.216,12.092,19.043],
    high:[45.103,17.278,10.46],eave:[25.047,12.151,10.214],corner:[28.014,8.396,9.097]}
  const obs={
    256800:{north:[397,275]},
    257600:{north:[438,251],ac:[1073,214],post:[1048,767],topc:[1047,470]},
    259600:{north:[516,191],ac:[1129,167],post:[1096,694],topc:[1095,403]},
    260800:{north:[625.5,166],high:[231,123]},
    261600:{north:[746,142],high:[364,106]},
    262400:{gable:[830,336],north:[846,370],high:[419,289]},
    265000:{gable:[736,169],north:[761,203],high:[302,111],post:[1138,530],topc:[1137,344]},
    265800:{north:[839,182.5],gable:[815,144.5],high:[399,82]},
    267000:{gable:[930,108],north:[955,147],high:[523,36],eave:[196,106],corner:[198,420],
      postR:[100,430],topR:[98,137],sign:[282,183]},
    268400:{north:[1089,167],gable:[1058,130],high:[660,76],eave:[391,159],corner:[386,444]},
    268800:{gable:[1477,50],north:[1513,91],high:[1063,21],eave:[811,122],corner:[810,397],
      postR:[731,406],topR:[728,145],sign:[876,184],blade:[526,435]},
    269000:{gable:[1777,10],north:[1814,55],eave:[1060,99],corner:[1051,371],
      postR:[981,379],topR:[978,122],sign:[1120,162],blade:[785,407]},
    ...crossing
  }
  const start=267000,test=268800,controls=[],held=[]
  for(const [i,row]of Object.entries(obs))for(const [k,p]of Object.entries(row))if(k in anchors){
    const list=+i===test||k==='corner'||k==='blade'&&+i!==269400||+i===269600?held:controls
    list.push([+i,...anchors[k],...p,k])
  }
  return {...base,tag:'shopAunty',reconstruct:cut(254000,269600),start,test,controls,held,obs,
    seed:{eye:[5.265,9.272,17.34],yaw:-1.679,pitch:.083,roll:-.039},noise:5,
    checks:{rms:3.51,heldRms:5.07},frames:[257600,262400,267000,268400,test,269000,269400,269600],
    comparisons:{
      257600:{mask:[[425,241],[1588,283],[1583,559],[852,494],[425,482]],tolerance:9},
      268800:{mask:[[566,0],[1065,0],[1145,244],[1081,333],[849,400],[487,437],[481,16]],tolerance:9}
    }}
})()

export const nuriPass=(()=>{
  // E7 coping corners, the shared fire separation and blade, and short
  // transfer baselines on the Nuri light box. The latter were estimated
  // by ray intersection with the surveyed front plane, not by LiDAR.
  // The lower returns, jambs, cabinet height and a full exposure are free
  // to check. The black roof above the brown trim changes with the view.
  const anchors={...common,capWest:[-108.2141,42.7175,-93.3471],capEast:[-84.3392,42.7175,-94.1679],
    left:[-6.576,11.837,3.442],right:[.542,11.837,3.442]}
  const obs={
    ...crossing,
    270000:{firewall:[1218,384],home:[1605,370],wok:[188,397],divider:[756,387]},
    270800:{capWest:[206,63],capEast:[443,53]},
    271000:{capWest:[211,236],capEast:[446,227],left:[526,365],right:[1299,350],bottomL:[518,492],
      bottomR:[1295,498],west:[467,498],middle:[894,502],east:[1414,503]},
    271600:{capWest:[166,298],capEast:[402,280]},
    271800:{capWest:[144,273],capEast:[385,259]},
    272200:{capWest:[64,233],capEast:[314,228]},
    272600:{capWest:[69,149],capEast:[323,149],left:[525,268],right:[1449,268],bottomL:[516,416],
      bottomR:[1439,435],west:[454,413],middle:[984,427],east:[1562,447]},
    273200:{capEast:[257,94]},
    273800:{capEast:[124,45],left:[466,165],right:[1464,154],bottomL:[462,326],
      bottomR:[1460,333],west:[387,331],middle:[947,338],east:[1584,342]},
    275600:{left:[683,48],right:[1829,29],bottomL:[677,214],bottomR:[1815,229]}
  }
  const lip={
    271000:[[68,354],[226,350],[452,346],[719,339],[1241,327],[1684,314]],
    272600:[[68,243],[226,243],[452,245],[719,245],[1241,243],[1684,241]],
    273800:[[68,140],[226,140],[452,140],[885,134],[1241,128],[1684,121]]
  }
  const start=271000,test=272600,controls=[],held=[],lines=[],checkLines=[]
  for(const [i,row]of Object.entries(obs))for(const [k,p]of Object.entries(row)){
    if(k in anchors){
      const list=+i===test||+i===269600?held:controls
      list.push([+i,...anchors[k],...p,k])
    }
    if(['west','middle','east'].includes(k)){
      const list=+i===test?checkLines:lines
      list.push([+i,[0,10.659,2.99],[1,0,0],...p,'soffit'])
    }
    if(+i===270000&&k!=='firewall')lines.push([+i,[0,8.316,2.842],[1,0,0],...p,'post'])
  }
  for(const [i,row]of Object.entries(lip))for(const p of row){
    const list=+i===test?checkLines:lines
    list.push([+i,[0,12.056,3.368],[1,0,0],...p,'trim'])
  }
  return {...base,tag:'shopNuri',reconstruct:cut(269400,276000),start,test,controls,held,lines,checkLines,obs,
    seed:{eye:[2.157,9.35,15.692],yaw:.34094,pitch:-.0672,roll:-.04568},noise:6,
    checks:{rms:2.87,heldRms:3.83},frames:[269400,269600,270000,271000,test,273800,275600],
    comparisons:{
      269600:{mask:[[511,0],[1801,0],[1790,368],[1670,402],[730,399],[527,414]],tolerance:9},
      272600:{mask:[[360,221],[1620,209],[1623,506],[1305,484],[445,448]],tolerance:8},
      273800:{mask:[[317,112],[1880,94],[1880,372],[398,334]],tolerance:8}
    }}
})()

export const universityTurn=[auntyPass,nuriPass]
