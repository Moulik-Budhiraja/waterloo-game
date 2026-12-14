import {healthGrade,healthOrigin,healthYaw,officeYaw,hallmanYaw} from '../../../src/health-plan.ts'

// Reuse one survey datum for all three BMH drawing grids. Pixels refer to
// 1280 by 720 frames of the continuous walk. Test frames are set aside
// entirely, including vertical edges and horizontal lines.
const source='rloOn-I560A'
const origin=[healthOrigin[0],healthGrade+.025,healthOrigin[1]]
function section({tag,ref,angle=0,start,test,anchors,obs,edges={},checks,noise=2.6,seed}){
  const controls=[],held=[],lines=[],checkLines=[]
  for(const [name,xyz]of Object.entries(anchors))for(const [ms,p]of Object.entries(obs))if(name in p){
    const items=+ms===test||xyz.length===4?held:controls
    items.push([+ms,...xyz.slice(0,3),...p[name],name])
  }
  for(const [ms,points]of Object.entries(edges))for(const [name,pixels]of Object.entries(points)){
    const key=name.split(':')[0],axis=name.split(':')[1]||'y'
    const v=['x','y','z'].map(d=>d===axis?1:0)
    const dest=+ms===test?checkLines:lines
    for(let i=0;i<pixels.length;i+=2)dest.push([+ms,anchors[key].slice(0,3),v,pixels[i],pixels[i+1]])
  }
  return {tag,ref,origin,yaw:healthYaw+angle,start,test,source,controls,held,lines,checkLines,obs,checks,noise,seed,
    frames:Object.keys(obs).map(Number)}
}

// North is up the column grid through 1401B. Use the setbacks at both
// edges of the glazed entry, and the jamb axes halfway between the
// 1430 door leaves and the glass returns. The heads are nominal eight
// feet. The upper cap is at the 7.46 m roof return band in the laser data.
const bmhFront=section({
  tag:'bmhFront',ref:'BMH',angle:hallmanYaw,start:188533,test:181900,
  anchors:{
    west:[83.597,-.04,57.225],left:[84.814,-.035,57.223],right:[91.468,-.035,57.181],
    westTop:[83.597,7.46,57.225],eastTop:[92.752,7.46,57.181],
    westDoor:[87.18,.005,56.02],eastDoor:[89.081,.005,55.982],
    westHead:[87.18,2.438,56.02],eastHead:[89.081,2.438,55.982],
    east:[92.752,-.04,57.181],brick:[93.775,-.048,58.208],middle:[88.131,.005,55.99,true]
  },
  obs:{
    179067:{westTop:[553,115],eastTop:[882,98],westDoor:[683,372],eastDoor:[746,372],left:[601,376],right:[829,375],middle:[714,372]},
    181900:{westTop:[519,70],eastTop:[925,39],westDoor:[675,381],eastDoor:[755,381],left:[572,385],right:[859,385],west:[519,385],brick:[1000,386],middle:[715,381],westHead:[675,282],eastHead:[755,281]},
    185233:{westDoor:[636,412],eastDoor:[743,414],right:[893,424],left:[493,414],brick:[1097,428],middle:[689,413],westHead:[636,278],eastHead:[743,277]},
    188533:{westDoor:[550,449],eastDoor:[714,452],left:[306,464],right:[959,477],west:[188,462],middle:[631,450],westHead:[550,243],eastHead:[714,241]}
  },
  edges:{
    179067:{left:[601,163],right:[829,152],westDoor:[681,186],eastDoor:[747,179]},
    181900:{left:[572,123],right:[859,107],west:[519,75],east:[926,45],brick:[1002,140]},
    185233:{left:[494,57],right:[891,35],west:[419,56],east:[981,49],westDoor:[636,85],eastDoor:[747,81]},
    188533:{left:[310,20],right:[955,19],west:[193,30],east:[1104,40],westDoor:[553,27],eastDoor:[717,27]}
  },
  checks:{rms:5.3,heldRms:7.3}
})

// Follow the bronze double door, the pier and glazed returns outside the
// student lounge and the north corridor. The older drawing shows the
// white doors to 1801 off-centre. Their current position and the roundel
// are free landmarks measured after fixing the cameras.
const bmhHall=section({
  tag:'bmhHall',ref:'BMH',angle:officeYaw,start:205600,test:232600,
  anchors:{
    leftDoor:[100.131,0,-29.928],rightDoor:[101.899,0,-29.929],middle:[101.014,0,-29.92],
    leftTop:[100.131,2.235,-29.928],rightTop:[101.899,2.235,-29.929],center:[101.014,2.235,-29.92],
    pier:[104.09,0,-35.12],wing:[104.61,0,-35.12],south:[104.097,0,-37.23],
    near:[104.097,0,-40.422],far:[104.097,0,-42.25],north:[104.097,0,-45.433],
    next:[90.76,0,-49.72],last:[89.57,0,-49.72],
    return:[84.365,0,-49.72],stair:[86.68,0,-49.72]
  },
  obs:{
    205600:{leftDoor:[324,541],rightDoor:[660,525],middle:[500,533],leftTop:[321,101],rightTop:[661,129],center:[500,116]},
    216100:{pier:[1008,511],wing:[1072,515],south:[876,472],near:[790,440],far:[745,429],north:[709,419],service:[601,407],logo:[576,262]},
    219100:{south:[873,595],near:[667,482],far:[608,455],north:[560,430],service:[409,425],logo:[369,217]},
    222100:{far:[963,620],service:[607,458],logo:[536,161]},
    229600:{white:[441,426],pair:[495,426],tie:[550,428],return:[605,435],next:[737,477],last:[698,458]},
    232600:{white:[578,456],pair:[650,458],tie:[719,461],return:[797,467],next:[1215,658],last:[1048,579]},
    234100:{white:[573,479],pair:[666,482],tie:[755,485],return:[866,490],stair:[981,541]}
  },
  edges:{
    216100:{pier:[1011,186],wing:[1074,192],south:[875,250],near:[787,291],far:[747,301],north:[706,316]},
    219100:{south:[866,120],near:[670,238],far:[606,273],north:[560,304],'return:x':[207,426,342,426]},
    222100:{far:[966,166],north:[816,270],'return:x':[212,452,508,457]},
    229600:{return:[610,303],next:[748,297],last:[706,308],'return:z':[408,426,563,428]},
    232600:{return:[800,301],next:[1223,138],last:[1058,214],'return:z':[517,454,650,458,719,461]},
    234100:{return:[884,262],stair:[991,214],'return:z':[497,477,666,482,815,487]}
  },
  checks:{rms:7.8,heldRms:9}
})

// Vestibule 1801. The camera turns from the north exit back towards the
// courtyard. Take the inside of each exterior sill. The west pair uses
// the line and jamb spacing triangulated independently in bmhHall,
// mirrored at the opposite end of this same straight entry vestibule.
const bmhExit=section({
  tag:'bmhExit',ref:'BMH',angle:officeYaw,start:242500,test:243800,noise:3.5,
  anchors:{
    pillar:[79.765,0,-47.058],second:[79.749,0,-49.409],
    courtyardLeft:[76.375,0,-45.036],courtyardRight:[74.57,0,-45.036],courtyardMiddle:[75.47,0,-45.036],
    outside:[76.026,0,-49.963],outsideMiddle:[76.971,0,-49.963],far:[77.845,0,-49.963],
    west:[73.389,0,-46.61],mid:[73.388,0,-47.57],east:[73.387,0,-48.53],
    westHead:[73.389,2.083,-46.61],midHead:[73.388,2.083,-47.57],eastHead:[73.387,2.083,-48.53]
  },
  obs:{
    241633:{pillar:[526,566],courtyardLeft:[345,476],courtyardRight:[399,450],outside:[820,471],mid:[598,443],east:[663,444],midHead:[604,299],eastHead:[665,301]},
    242500:{pillar:[539,638],courtyardLeft:[359,486],courtyardMiddle:[396,470],courtyardRight:[431,457],outside:[905,489],outsideMiddle:[963,512],
      west:[566,450],mid:[640,451],east:[717,452],westHead:[571,283],midHead:[646,284],eastHead:[721,286]},
    243800:{outside:[995,532],outsideMiddle:[1091,579],west:[560,471],mid:[651,473],east:[743,475],westHead:[562,267],midHead:[655,269],eastHead:[746,271]},
    245100:{outside:[827,577],outsideMiddle:[962,646],west:[255,516],mid:[391,509],east:[515,503],westHead:[262,234],midHead:[397,239],eastHead:[520,246]},
    247700:{west:[230,635],mid:[468,624],east:[692,614],westHead:[244,133],midHead:[482,144],eastHead:[701,158]}
  },
  edges:{
    241633:{pillar:[542,54],second:[956,91],outside:[819,269],outsideMiddle:[862,255],courtyardLeft:[348,246],courtyardRight:[400,269]},
    242500:{pillar:[562,17],second:[1144,55],outside:[910,222],outsideMiddle:[966,213],courtyardLeft:[365,248],courtyardRight:[435,271]},
    243800:{outside:[1004,208],outsideMiddle:[1090,168],far:[1231,101]},
    245100:{outside:[827,159],outsideMiddle:[964,99],far:[1195,43]},
    247700:{mid:[487,51]}
  },
  checks:{rms:6.9,heldRms:8.5}
})

// East entrance and inclined walk. Expansion grid coordinates measured
// through the two outer faces of the paired jambs and facade returns.
const healthCourt=section({
  tag:'healthCourt',ref:'HLTH',start:288000,test:285533,noise:3,
  anchors:{
    left:[39.85,.612,31.884],middle:[39.85,.612,30.897],right:[39.85,.612,29.92],
    leftHead:[39.85,2.875,31.884],rightHead:[39.85,2.875,29.92],
    glass:[39.761,.612,38.145],glassTop:[39.761,10.412,38.145],
    leg:[46.1,0,18.48],tower:[32.766,20.12,39.054]
  },
  obs:{
    271833:{left:[725,505],right:[772,505],leftHead:[725,455],rightHead:[772,455],tower:[626,172],joint:[286,307],lamp:[547,558],light:[559,353]},
    279300:{right:[328,398],rightHead:[330,313],leftHead:[254,313],glassTop:[2,13],rail0:[412,361],rail1:[502,365],rail2:[603,364],rail3:[681,362],rail4:[769,371]},
    283033:{left:[357,415],right:[446,415],middle:[401,415],leftHead:[357,313],rightHead:[445,313],glass:[112,412],
      rail0:[537,369],rail1:[620,372],rail2:[698,376],rail3:[793,378],rail4:[951,393],north:[981,424],post:[697,447],landing:[408,431],third:[224,424]},
    285533:{left:[419,431],middle:[470,433],right:[522,435],leftHead:[421,306],rightHead:[522,305],glass:[169,426],
      rail0:[601,377],rail1:[736,384],rail2:[863,391],rail3:[1093,409],landing:[451,458],third:[228,448]},
    288000:{left:[464,455],middle:[523,458],right:[589,462],leftHead:[466,295],rightHead:[589,286],glass:[199,439],
      rail0:[744,386],rail1:[922,398],landing:[456,516],third:[188,486],inside:[496,467],print:[349,321]},
    291733:{left:[581,553],middle:[697,578],right:[855,622],leftHead:[588,231],rightHead:[854,172],glass:[259,465],
      southern:[304,578],railing:[495,413],innerBottom:[496,541]}
  },
  edges:{
    271833:{tower:[627,291],leg:[1103,126,1152,525]},
    279300:{leg:[851,37,857,426]},
    283033:{glass:[118,42],left:[356,275],right:[446,274]},
    285533:{glass:[180,36],left:[419,265],right:[521,259]},
    288000:{glass:[206,15],left:[465,238],right:[590,226]},
    291733:{glass:[271,5],left:[589,111],right:[861,8]}
  },
  checks:{rms:6.5,heldRms:8}
})

// The secondary entrance at the end of the planted bed. The older
// Matthews sheet contains the hinge, door stop and brickwork returns on
// two planes. Glass on this side turns by 1.5 degrees at the joint.
const healthAtrium=section({
  tag:'healthAtrium',ref:'HLTH',angle:officeYaw,start:311200,test:309600,noise:4.3,
  anchors:{
    corner:[66.867,-.027,.596],trim:[67.106,-.032,-.144],
    hinge:[66.593,-.018,.587],stop:[65.647,-.018,.571],
    hingeTop:[66.593,2.022,.587],stopTop:[65.647,2.022,.571],
    west:[55.127,.615,.229]
  },
  obs:{
    301600:{west:[239,503]},304000:{west:[1034,537],corner:[349,451],hinge:[357,452],stop:[375,455]},
    302400:{west:[611,504]},
    303200:{west:[864,531],corner:[256,457],hinge:[264,457],stop:[278,460]},
    305600:{corner:[450,423],brick:[429,423],hinge:[458,423],stop:[475,425],window:[401,371]},
    309600:{brick:[662,450],corner:[697,450],hinge:[709,450],stop:[751,458],hingeTop:[715,254],stopTop:[752,240],
      trim:[626,451],window:[624,364]},
    311200:{corner:[733,470],brick:[686,471],trim:[638,473],hinge:[756,474],stop:[824,493],hingeTop:[760,211],stopTop:[831,183],
      window:[635,358],windowTop:[641,199],cap:[698,90]},
    312800:{corner:[674,533],brick:[608,538],trim:[539,546],hinge:[713,539],stop:[851,593],hingeTop:[716,149],stopTop:[856,92],
      window:[535,374],windowTop:[544,129]},
    314400:{corner:[469,705],window:[147,451]}
  },
  edges:{
    301600:{west:[245,108]},304000:{west:[1045,11],corner:[362,92]},
    302400:{west:[625,36]},303200:{west:[877,19],corner:[267,146]},
    305600:{corner:[466,88],trim:[404,294]},
    309600:{corner:[706,66],trim:[631,251]},
    311200:{corner:[742,14],trim:[645,219]},
    312800:{corner:[687,19],trim:[548,132]},
    314400:{corner:[480,15],hinge:[545,55,531,589],stop:[841,9,839,567]}
  },
  checks:{rms:7,heldRms:8}
})

// Main stair and mezzanine. The pier returns lie on the structural
// grid. Stair nosings and column bases are independent of floor heights
// upstairs, which can be recovered from the upper ends of the rails.
const healthStep=section({
  tag:'healthStep',ref:'HLTH',start:343033,test:341633,noise:5.7,
  seed:{eye:[36.922,2.17,28.812],yaw:.257,pitch:0,roll:0},
  anchors:{
    front:[37.295,.612,24.135],far:[39.021,.612,23.98],
    nearPier:[32.65,.612,23.317],backPier:[32.133,.612,23.317],
    west:[32.65,.612,16.41],
    high:[37.295,5.106,15.717],east:[39.021,5.106,15.717],
  },
  obs:{
    334800:{front:[750,398],nearPier:[540,392],west:[606,381],high:[758,239],east:[819,238],seal:[686,271],stool0:[1027,490]},
    340267:{front:[751,476],nearPier:[407,452],west:[540,414],high:[745,229],east:[816,226],seal:[648,273],middle:[837,302],stool1:[1092,597]},
    341633:{front:[861,510],nearPier:[437,475],west:[600,428],high:[830,207],east:[916,204],seal:[714,260],middle:[960,287]},
    343033:{front:[895,580],far:[1199,586],nearPier:[354,509],west:[590,431],
      high:[845,186],east:[949,181],seal:[719,251],middle:[1018,276],pierHead:[354,193],bridge:[596,284]},
    344400:{front:[756,681],far:[1193,695],west:[467,442],high:[753,158],east:[864,154],
      seal:[606,230],middle:[938,246],bridge:[470,269]},
    345767:{west:[187,463],high:[560,121],east:[691,122],middle:[747,209],bridge:[202,239]},
    349867:{high:[600,117],east:[799,117],seal:[349,230]},
    352600:{high:[590,176],east:[846,176],seal:[267,321]}
  },
  edges:{
    334800:{nearPier:[539,259],west:[599,296],front:[748,345]},
    340267:{nearPier:[409,244],west:[541,313],front:[746,394]},
    341633:{nearPier:[438,224],west:[599,300],front:[856,390]},
    343033:{nearPier:[355,192],backPier:[309,177],west:[590,296],front:[893,448]},
    344400:{west:[465,279],front:[749,482]},
    345767:{west:[189,235]}
  },
  checks:{rms:5.7,heldRms:6.8}
})

// Resolve both runs separately. Level 1 shows the projected stair
// continuing to 25.883 m, but the second-floor drawing and the film
// show only twelve nosings on each side of the landing. Use the dark
// underside of each nosing at the same horizontal pixel in each frame.
// Fitting one rise to these observations puts the upper floor at 5.106.
for(const [ms,u,offset,pixels]of [
  [344400,899,0,[630,567,514,468,429,394,364,337,313,291,272,254]],
  [345767,615,0,[0,0,615,524,454,398,353,315,283,256,233,212]],
  [349867,713,12,[337,299,267,240,217,197,179,164,150,138,127,117]],
  [352600,701,12,[0,628,522,443,383,335,296,264,236,213,194,176]]
]){
  for(const [j,v]of pixels.entries())if(v){
    const z=offset?19.019-3.302*j/11:23.98-3.302*j/11
    healthStep.lines.push([ms,[38,.612+(5.106-.612)*(j+offset+1)/24,z],[1,0,0],u,v])
  }
}

// From the north end of the ramp to the interior vestibule at the
// south end. The court and vestibule face different axes.
const healthLeave=section({
  tag:'healthLeave',ref:'HLTH',start:412900,test:422900,noise:5.9,
  seed:{eye:[31.91,1.92,31.53],yaw:-1.57,pitch:0,roll:0},
  anchors:{
    left:[39.78,.612,29.92],middle:[39.78,.612,30.897],right:[39.78,.612,31.884],
    head:[39.78,2.875,29.92],rightHead:[39.78,2.875,31.884],
    south:[39.251,.612,33.123],
    // The ~310 mm central transom gap is visible even in the near
    // orthogonal approach. The plan has only 100 mm between the pairs.
    east:[38.8,0,51.15],westTop:[32.45,2.548,51.15],
    edge:[32.59,2.727,38.763],
    eastStop:[37.583,0,51.15],eastHead:[37.583,2.027,51.15],eastCenter:[36.683,0,51.15],
    westStop:[33.683,0,51.15],westHead:[33.683,2.027,51.15],westCenter:[34.567,0,51.15],
  },
  obs:{
    411000:{left:[619,411],middle:[686,412],right:[754,414],head:[619,268],rightHead:[754,265],step:[254,399],south:[838,421]},
    412900:{left:[485,478],middle:[574,479],right:[661,478],head:[485,286],rightHead:[661,287],south:[774,479]},
    413367:{left:[369,495],middle:[473,494],right:[571,488],head:[370,273],rightHead:[571,277],south:[689,488]},
    415767:{edge:[892,230],sign:[278,205],last:[618,195]},
    416700:{edge:[865,156],sign:[36,126],last:[498,110],menu:[764,363]},
    420500:{westTop:[814,249],eastStop:[460,420],eastHead:[460,293],westCenter:[663,425],
      westStop:[724,428],westHead:[724,288],roundel:[225,214],menu:[837,315]},
    421467:{westTop:[888,224],eastHead:[475,273],eastCenter:[542,432],
      westStop:[785,440],westHead:[785,266],westCenter:[703,438],roundel:[230,202],menu:[923,302]},
    422900:{east:[398,448],eastTop:[398,227],westTop:[1043,181],eastStop:[496,455],eastHead:[496,266],eastCenter:[569,456],
      westStop:[887,474],westHead:[887,252],westCenter:[784,469],roundel:[222,187],menu:[1153,277]},
    423367:{east:[363,457],eastTop:[363,216],westTop:[1078,161],eastStop:[468,464],eastHead:[468,257],eastCenter:[553,469],
      westStop:[901,486],westHead:[901,241],westCenter:[786,481],roundel:[180,177],menu:[1227,258]},
    424333:{east:[263,485],eastTop:[263,191],westTop:[1164,110],eastStop:[395,494],eastHead:[395,239],eastCenter:[497,496],
      westStop:[936,521],westHead:[936,212],westCenter:[796,516],roundel:[47,140]}
  },
  edges:{
    411000:{south:[842,89]},
    412900:{south:[773,95]},
    413367:{south:[690,105]},
  },
  checks:{rms:7.25,heldRms:6.9}
})

export const health=[bmhFront,bmhHall,bmhExit,healthCourt,healthAtrium,healthStep,healthLeave]
