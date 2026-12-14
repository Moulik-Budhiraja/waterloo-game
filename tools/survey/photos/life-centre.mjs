import {gridAngle,lifeOrigin,lifeYaw,unionOrigin} from '../../../src/union-plan.ts'

// Registered timestamps are in milliseconds. Measurements in the east
// frame are independent of the rendered dimensions and the floor plates.
const site={origin:[lifeOrigin[0],3.14,lifeOrigin[1]],yaw:lifeYaw,ref:'SLC',source:'rloOn-I560A'}
function fit(observations,anchors,vertices,test){
  const controls=[],held=[],lines=[]
  for(const [frame,marks] of Object.entries(observations)){
    const id=+frame
    for(const [key,p] of Object.entries(marks)){
      if(key in anchors)(id===test?held:controls).push([id,...anchors[key],...p,key])
      else if(key in vertices&&id!==test)lines.push([id,vertices[key],[0,1,0],...p])
    }
  }
  return {test,controls,held,lines,obs:observations,frames:Object.keys(observations).map(Number)}
}
export const pacBridge=(()=>{
  const obs={
   5667:{A:[1128,413],B:[1147,412],a:[1127,184],b:[1146,186],roof:[1101,145],rim:[1095,171],high:[803,150],col:[721,150],road:[949,411]},
   19067:{F:[120,481],G:[155,474],H:[394,421],J:[434,411],L:[481,400],N:[509,394],P:[525,391],R:[543,386],h:[400,144],topA:[381,51],topB:[590,57],lowB:[587,253],legL:[751,398],legR:[767,399],legTl:[751,326]},
   29100:{L:[442,494],M:[454,486],N:[519,442],P:[544,424],R:[568,409],lowB:[644,176],legL:[899,422],legR:[925,423],legTl:[899,305]},
   7900:{A:[865,408],B:[881,407],D:[1112,407],E:[1124,406],F:[1188,405],G:[1199,405],
     a:[865,170],b:[881,172],d:[1112,198],f:[1188,207],dr:[1028,403],dl:[954,403],
     roof:[839,128],rim:[835,153],high:[557,118],col:[461,110],road:[690,409]},
   10133:{A:[569,416],B:[590,414],D:[820,408],E:[830,407],F:[881,405],G:[891,405],H:[1004,402],J:[1039,400],L:[1092,398],N:[1136,396],P:[1162,395],
     a:[571,136],b:[592,141],d:[820,197],f:[882,214],h:[1004,243],dr:[745,406],dl:[671,407],
     roof:[546,83],rim:[536,110],high:[188,31],col:[32,1],road:[348,424],topA:[1030,124],topB:[1242,69],lowB:[1243,258]},
   12367:{A:[310,438],B:[343,436],D:[665,414],E:[676,414],F:[735,409],G:[745,408],H:[859,401],J:[890,399],L:[936,395],N:[971,393],P:[991,391],
     a:[314,34],b:[350,47],d:[665,163],f:[736,189],h:[858,235],dr:[575,414],dl:[474,418],
     topA:[872,123],topB:[1062,82],lowB:[1060,262],deck:[1072,326]},
   22400:{H:[713,455],J:[756,435],L:[799,417],N:[823,407],P:[836,402],R:[850,396],
     h:[716,62],lowB:[902,230],deck:[916,316],legL:[1138,411],legR:[1164,412],legTl:[1138,316]}
  }
  const columns={A:70.003,D:63.4,F:60.92,H:54.41,J:51.92,L:47.44,N:42.94,P:39.45,R:33.94}
  const survey={}
  for(let [k,v] of Object.entries(columns)){
   survey[k]=[.75,0,v+.2]
   survey[String.fromCharCode(k.charCodeAt(0)+1)]=[.75,0,v-.2]
  }
    // Ground-level corners, including both sides of the return at the
  // southmost bay. Leave the extreme foreground out of the 22400 view.
  survey.A[2]=70.316
  survey.B[2]=69.897
  survey.dl=[0,0,67.276]
  survey.dr=[0,0,65.218]
  const lines={topB:[2.69,0,35.749],lowB:[2.69,0,35.749]}
  for(const letter of ['a','b','d','f','h'])lines[letter]=survey[letter.toUpperCase()]
  return {...site,tag:'pacBridge',start:10133,noise:8,
    seed:{eye:[10.73,.807,76.55],yaw:.905,pitch:-.013,roll:-.012},
    ...fit(obs,survey,lines,12367),
    comparisons:{
      12367:{mask:[[282,3],[871,206],[871,122],[1063,82],[1143,210],[1261,208],[1267,331],[990,390],[285,450]],tolerance:7},
      19067:{mask:[[4,1],[287,1],[389,122],[389,52],[592,57],[619,214],[1270,237],[1267,332],[605,344],[550,390],[2,490]],tolerance:6}
    },
    checks:{rms:4.01,heldRms:4.64}}
})()

export const slcFront=(()=>{
  const obs={
   37700:{P:[539,633],Q:[567,606],r:[637,466],R:[697,468],side:[702,456],bollard:[1007,482],sup:[637,77],deck:[781,217]},
   46667:{A:[1025,517],B:[1104,523],C:[1132,518],a:[1030,145],b:[1104,144]},
   48533:{A:[680,551],B:[758,558],C:[789,539],F:[1173,593],G:[1206,633],a:[680,84],b:[762,86],
     D:[900,442],E:[930,442],H:[1055,456],I:[1094,459],d:[901,262],e:[930,264],h:[1057,256],i:[1097,256],
     J:[944,419],K:[961,420],L:[1035,426],M:[1056,426]},
   53733:{D:[586,475],E:[633,475],df:[639,471],hb:[812,474],H:[821,484],I:[871,489],d:[589,185],e:[633,183],h:[823,177],i:[871,176],
     J:[660,426],K:[678,427],L:[759,438],M:[772,438],j:[661,279],k:[682,278],l:[760,274],m:[779,277]},
   55633:{D:[549,508],E:[612,506],df:[626,500],hb:[863,508],H:[883,523],I:[957,530],d:[550,107],e:[614,105],h:[885,84],i:[955,82],
     J:[665,439],K:[686,438],L:[778,444],M:[798,445],j:[664,264],k:[687,264],l:[782,261],m:[807,260]},
   57500:{D:[186,625],E:[311,621],df:[354,584],hb:[721,574],H:[755,606],I:[858,611],
     J:[465,452],K:[495,453],L:[600,458],M:[622,458],j:[465,250],k:[496,250],l:[604,251],m:[632,251]}
  }
    // The four station lines are laid out at a 10.02 m pitch. Measure
  // concrete faces inside the plan's wider beam and cap outlines.
  const anchor={},vertical={}
  const pairs=[['A','B','F','G',null,'C'],['D','E','hb','H','I','df'],['J','K',null,'L','M']]
  for(const [i,labels] of pairs.entries()){
    const x=10.456+10.02*i,y=-.087-.059*i
    const corners=[[x,y,29.035],[x,y,29.595],[x+.74,y,31.785],[x,y,31.785],[x,y,32.345],[x+.74,y,29.595]]
    labels.forEach((key,j)=>{
      if(!key)return
      anchor[key]=corners[j]
      if(key.length===1)vertical[key.toLowerCase()]=corners[j]
    })
  }
  return {...site,tag:'slcFront',start:53733,noise:6,
    seed:{eye:[11.91,1.29,30.803],yaw:-1.422,pitch:0,roll:.014},
    ...fit(obs,anchor,vertical,55633),
    comparisons:{
      55633:{mask:[[472,1],[1054,1],[963,99],[958,532],[867,530],[779,448],[675,455],[609,515],[546,522],[547,95]],tolerance:7},
      48533:{mask:[[577,1],[1277,1],[1277,623],[1189,623],[1162,512],[1038,416],[834,458],[754,568],[669,565],[669,95]],tolerance:7}
    },
    checks:{rms:6.01,heldRms:8.14}}
})()

export const slcLounge=(()=>{
  const obs={
   630433:{A:[849,315],B:[1206,293],C:[848,363],D:[1208,364],I:[937,361],J:[1083,361],U:[912,324],V:[1174,315],edge:[790,287],T:[819,483],S:[983,501],t:[818,392],s:[981,397],r:[691,374],K:[1042,493]},
   631700:{A:[650,304],B:[1003,292],C:[650,360],D:[1003,358],I:[741,357],J:[883,357],U:[711,315],V:[987,311],edge:[586,257],T:[605,515],S:[798,534],t:[605,393],s:[797,398],r:[443,370],K:[836,514],M:[902,515]},
   633000:{A:[443,286],B:[848,279],C:[443,355],D:[848,356],I:[554,352],J:[721,353],a:[443,546],b:[849,566],i:[555,578],j:[720,583],U:[527,306],V:[825,300],u:[527,502],v:[822,511],edge:[345,214],T:[324,593],S:[615,617],t:[324,405],s:[617,414],r:[56,368],K:[663,526],M:[742,530],poster:[753,364]},
   634300:{A:[328,265],B:[843,255],C:[328,355],D:[846,354],I:[469,352],J:[684,351],a:[328,597],b:[842,619],i:[464,639],j:[679,650],U:[450,294],V:[807,290],u:[450,539],v:[808,551],edge:[155,157],s:[479,452],K:[630,560],M:[703,562],poster:[718,365]},
   635567:{A:[197,242],B:[858,227],C:[196,355],D:[856,357],I:[378,348],J:[653,347],a:[199,673],b:[853,698],U:[388,287],V:[803,281],u:[388,565],v:[802,576],K:[586,598],M:[679,599],poster:[701,366]},
   636867:{A:[68,134],B:[904,111],C:[68,284],D:[905,279],I:[296,276],J:[636,277],a:[85,663],b:[889,709],U:[341,219],V:[826,210],u:[342,538],v:[824,554],K:[571,582],M:[677,585],poster:[704,312]},
   637500:{C:[0,176],D:[933,158],I:[226,167],J:[624,159],a:[8,609],b:[912,669],i:[252,679],j:[610,712],U:[309,145],V:[844,129],u:[319,487],v:[835,506],K:[568,526],M:[684,532],poster:[703,248]},
   638167:{D:[1032,4],I:[153,52],J:[632,23],b:[982,646],i:[190,650],j:[609,697],V:[897,29],u:[318,442],v:[888,463],K:[577,491],M:[697,493],poster:[732,178]}
  }
  const inner=-81.125,south=17.129,north=13.075,y=1.805,mid=1.109
  const a={
   A:[inner,y,south],B:[inner,y,north],C:[inner,mid,south],D:[inner,mid,north],
   I:[inner,mid,15.962],J:[inner,mid,14.24],
   a:[inner,-.875,south],b:[inner,-.875,north],
   U:[-83.492,y,south],u:[-83.492,-.875,south],
   T:[-77.173,0,15.746],S:[-77.173,0,14.378]
  }
  // The inner and outer transoms are different lines in plan. Two stair
  // rail bases locate the upper landing, level with the Great Hall.
  return {...site,origin:[unionOrigin[0],3.14,unionOrigin[1]],yaw:gridAngle,
    tag:'slcLounge',start:633000,noise:4,
    seed:{eye:[-75.58,1.33,15.517],yaw:1.56,pitch:-.034,roll:.003},
    ...fit(obs,a,{},634300),replay:{inside:'SLC'},
    comparisons:{
      634300:{mask:[[133,167],[311,221],[942,213],[1031,584],[891,693],[204,640],[121,455]],tolerance:8},
      633000:{mask:[[307,211],[871,214],[994,398],[852,597],[347,580]],tolerance:8}
    },
    checks:{rms:6.45,heldRms:4.5}}
})()

export const lifeCentre=[pacBridge,slcFront,slcLounge]
