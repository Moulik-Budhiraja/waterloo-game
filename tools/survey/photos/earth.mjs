import {observations} from './controls.mjs'
import {earthOrigin,museum,earthWorld} from '../../../src/eng-east-plan.ts'
import {dcYaw} from '../../../src/davis-plan.ts'

const origin=[earthOrigin[0],museum.base+.025,earthOrigin[1]]
const section=({replay,rig,index,...a})=>({replay,rig,index,...observations({source:'1wJKBcr-ZCU',ref:'EIT',...a,origin,yaw:dcYaw})})
const gallery={inside:"EIT",spawn:[...earthWorld(-28.177,89.823),0,.05]}

function underground(x,z){
  const [a,b]=earthWorld(x,z)
  return {...gallery,floor:[a,origin[1],b,Math.PI/2+dcYaw]}
}

// Northeast outside corner above the main entrance. Survey levels
// refer to the first floor datum, optical pixels to the 720p frames.
const P=(x,y,z)=>[x,y-museum.base-.025,z]
const eitFace=section({
  tag:'eitFace',source:'PS1OtkkLoSc',start:248215,test:249416,checks:{rms:7.2,heldRms:8.95},
  anchors:{
    bottom:P(.424,8.052,55.77),reveal:P(.424,8.052,59.25),
    low:P(.424,10.352,55.77),head:P(.424,12.157,55.77),band:P(.424,14.016,55.77),high:P(.424,20.155,55.77),
    bend:P(-16.51,8.052,54.79),bendHead:P(-16.51,14.016,54.79),
    l1:P(-1.947,12.157,55.77),l2:P(-4.865,12.157,55.77),
    side:P(.424,12.157,60.525),sideLow:P(.424,10.352,60.525),sideBand:P(.424,20.155,60.259),
    end:P(-45.02,10.439,54.78),
  },
  obs:{
    247013:{bottom:[697,440],head:[693,324],high:[687,130],reveal:[616,452],side:[594,351],sideLow:[594,401],sideBand:[598,174],l2:[772,360],bend:[873,484],bendHead:[861,378]},
    248215:{bottom:[689,443],reveal:[606,457],low:[685,373],head:[682,319],side:[583,351],sideLow:[583,404],sideBand:[589,166],l1:[725,335],l2:[771,358],band:[684,268],high:[674,119],bend:[893,489],bendHead:[875,372],end:[1020,490]},
    249416:{bottom:[677,436],head:[674,304],high:[669,94],low:[676,361],band:[681,249],reveal:[595,452],side:[572,342],sideLow:[572,396],sideBand:[582,154],l1:[721,322],l2:[774,347],bend:[909,483],bendHead:[891,365],end:[1064,492]}
  }
})

// Return past 2024 and 2023 at the head of the timeline, with a
// sightline down the west side of the museum and across the exhibits.
const eitCourt=section({
  tag:'eitCourt',replay:gallery,start:1057707,test:1058691,checks:{rms:4.6,heldRms:6.2},
  anchors:{
    left:[-21.477,3.935,94.777],inside:[-21.477,3.935,95.772],out:[-21.477,3.935,96.224],right:[-21.477,3.935,97.162],
    leftH:[-21.477,6.054,94.777],insideH:[-21.477,6.054,95.772],outH:[-21.477,6.054,96.224],rightH:[-21.477,6.054,97.162],
    rail:[-24.161,5.005,103.688],toe:[-24.039,3.935,103.775],corner:[-24.958,0,97.211],
    west:[-29.398,3.164,95.286],spandrel:[-28.684,5.005,92.519],
    north:[-27.623,5.005,74.461],east:[-23.76,5.005,74.461],
    fire:[-18.26,3.935,107.342],fireH:[-18.26,6.054,107.342],fireR:[-18.26,6.054,108.33],
  },
  obs:{
    1061444:{west:[568,399],spandrel:[644,214],north:[706,187],east:[799,187]},
    1055705:{fireH:[371,158],fire:[373,311],fireR:[439,158],pillar:[501,439]},
    1057206:{left:[82,300],inside:[140,305],out:[169,307],right:[230,312],leftH:[46,127],insideH:[111,127],outH:[139,126],rightH:[208,126],rail:[777,279],toe:[773,430],post:[254,251],column:[331,85],fire:[1087,311],fireH:[1124,138],fireR:[1212,138]},
    1057707:{left:[276,297],inside:[321,302],out:[347,304],right:[400,309],leftH:[258,138],insideH:[311,137],outH:[333,137],rightH:[391,136],rail:[950,299],toe:[943,469],post:[423,257],column:[499,97]},
    1058691:{leftH:[546,169],insideH:[593,169],outH:[606,168],rightH:[660,168],post:[690,293],column:[783,125]}
  },edges:{
    1057707:{corner:[104,266,170,671]},1058691:{corner:[416,459,423,685]}
  }
})

// The last plaque is independently triangulated in eitCourt. Use the
// plaque and the corner of a poster on the far pier as scale references
// only for the close pass at the top. The distant lower gallery drifts.
const eitStairs=section({
  tag:'eitStairs',replay:gallery,start:1049382,test:1049065,checks:{rms:4.1,heldRms:5.8},
  seed:{eye:[-30.031,4.807,101.45],yaw:1.18,pitch:.108,roll:.013},
  anchors:{
    qL:[-30.875,4.951,101.211],qR:[-30.832,4.951,101.071],
    qF:[-30.875,4.297,101.211],qB:[-30.832,4.297,101.071],
    sign:[-33.598,5.661,101.219],
  },
  obs:{
    1048748:{qL:[238,126],qR:[354,127],qF:[262,614],qB:[369,609],sign:[206,99]},
    1049065:{qL:[395,160],qR:[502,160],qF:[404,629],qB:[518,623],sign:[279,99]},
    1049382:{qL:[548,158],qR:[658,159],qF:[554,641],qB:[659,640],sign:[353,82]}
  }
})
// The west approach in Arch Eng's MC / CPH / EC5 tour. Axes are the
// CPH construction grid, y is relative to the campus survey datum.
const cphPrime=observations({
  tag:'cphPrime',source:'JvoNvEyklbY',ref:'CPH',origin:[earthOrigin[0],0,earthOrigin[1]],yaw:dcYaw,
  start:136003,test:125025,noise:5.3,checks:{rms:7,heldRms:11},
  seed:{eye:[108.772,3.222,280.922],yaw:-1.538,pitch:-.159,roll:-.056},
  anchors:{
    n:[120.942,2.86,269.743],s:[120.942,2.86,275.164],
    c:[132.018,1.536,286.247],C:[132.018,6.057,286.247],
    b:[134.318,1.536,287.21],B:[134.318,12.424,287.21],
    p:[134.318,1.536,288.105],P:[134.318,12.424,288.105],
    J:[133.107,12.487,300.136],
    a:[132.452,18.286,281.04],f:[133.1,1.536,300.136],j:[133.112,12.419,281.04],
    door:[112.271,3.55,278.411],rim:[113.786,3.575,278.411],plate:[120.788,6.437,272.204]
  },
  obs:{
    112012:{door:[110,264],rim:[251,277],plate:[100,128]},
    93026:{J:[800,207],b:[488,483],B:[501,174],p:[519,483],P:[523,182],c:[484,482],C:[485,336]},
    136003:{door:[146,400],rim:[285,402],plate:[157,246],c:[736,485],C:[739,352],b:[748,481],B:[756,209],p:[772,482],P:[777,210]},
    125025:{door:[229,435],rim:[350,437],plate:[207,303],c:[793,516],C:[787,377],b:[803,507],B:[795,228],p:[827,508],P:[816,229]},
    144011:{J:[777,263],c:[411,576],C:[418,398],b:[426,569],B:[451,213],p:[459,566],P:[477,219]}
  },
  edges:{
    136003:{n:[82,1,34,228],s:[331,3,288,316],f:[1101,210],"a:z":[553,37,898,54,1114,61],"j:z":[630,192,847,201,1048,209]},
    125025:{n:[141,2,91,310],s:[368,5,342,363],"a:z":[625,71,866,64,1110,56],"j:z":[674,218,992,214]},
    144011:{"a:z":[336,4,619,81,823,133]}
  }
})

// Looking west along 1820, the dimensions of the pinch point and the
// double leaf at the return come from EIT-01. Use both corners of both
// leaves and reserve a moving view between the two approaches.
const eitCart=section({
  tag:'eitCart',start:960877,noise:5,checks:{rms:7,heldRms:8},test:958658,replay:underground(-66.531,109.427),
  seed:{eye:[-65.608,1.511,109.929],yaw:1.612,pitch:.249,roll:0},
  anchors:{
    rail:[-68,.89,108.788],base:[-68,0,108.788],wall:[-68,0,110.529],
    l:[-72.014,0,110.348],m:[-72.014,0,109.461],r:[-72.014,0,108.574],
    L:[-72.014,2.077,110.348],M:[-72.014,2.077,109.461],R:[-72.014,2.077,108.574]
  },
  obs:{
    951984:{l:[795,375],L:[795,223],R:[940,222],post:[1034,646]},
    957924:{L:[578,207],M:[656,206],R:[740,205],l:[582,381],m:[657,381],r:[733,378]},
    958658:{L:[389,158],M:[478,153],R:[568,159],l:[399,353],m:[488,350],r:[564,346]},
    959392:{L:[238,106],M:[340,99],R:[441,105],l:[257,326],m:[361,320],r:[442,315]},
    960877:{L:[589,95],M:[695,94],R:[804,96],l:[605,321],m:[697,320],r:[797,318]},
    961244:{L:[852,94],M:[965,93],R:[1084,93],l:[833,334],m:[941,341],r:[1046,345]}
  },edges:{
    951984:{"wall:x":[660,550],"rail:x":[916,324,1040,443],"base:x":[1034,646]},
    957924:{"wall:x":[302,715],"rail:x":[715,321,782,408,984,673],"base:x":[718,429,739,489,782,602]},
    958658:{"rail:x":[548,285,655,401],"base:x":[556,399]},
    959392:{"rail:x":[433,246,544,352,726,526],"base:x":[447,375,483,449,554,588]},
    960877:{"rail:x":[784,251]},961244:{"rail:x":[1060,266]}
  }
})

// The empty and loaded tubs provide the scale at the turn in the
// tunnel. Their rim corners are independently triangulated in eitCart.
const eitLoad=section({
  tag:'eitLoad',rig:'eitCart',index:1,start:970503,test:971254,noise:5,checks:{rms:8,heldRms:10},replay:eitCart.replay,
  seed:{eye:[-65.559,1.501,109.871],yaw:-.066,pitch:.051,roll:-.033},
  anchors:{
    l:[-72.014,0,110.348],m:[-72.014,0,109.461],r:[-72.014,0,108.574],
    push:[-71.946,.886,109.461],
    ne:[-65.012,1.183,107.853],se:[-64.993,1.172,108.689],
    sw:[-66.182,1.179,108.692],nw:[-66.181,1.192,107.855],
  },
  obs:{
    968284:{l:[414,258],m:[541,253],r:[663,246],push:[538,128],rail:[653,165],post:[676,381]},
    968651:{l:[21,320],m:[197,294],r:[331,274],push:[159,159],rail:[306,192],post:[356,410]},
    969769:{sw:[307,451],nw:[422,265],ne:[944,265],se:[1253,416],s:[41,471],n:[304,269]},
    970503:{sw:[81,532],nw:[262,324],ne:[779,309],se:[1018,458]},
    971254:{sw:[87,528],nw:[270,335],ne:[786,324],se:[1028,469]},
    971988:{sw:[444,466],nw:[506,316],ne:[988,311],s:[207,489],n:[383,314]},
    972355:{sw:[690,477],nw:[687,318],ne:[1223,331],s:[486,462],n:[589,319]},
    972738:{sw:[944,492],nw:[864,324],s:[733,469],n:[778,330]},
    973105:{s:[972,506],n:[962,337],w:[189,421]},
  }
})

// Approach from room 1030 to the same doors. Floor lines use the
// exposed aisle on the north and the foot of the south rock wall.
const eitMine=section({
  tag:'eitMine',start:925708,noise:5,checks:{rms:8,heldRms:9},test:924841,replay:underground(-52.46,109.437),
  seed:{eye:[-50.7,1.511,109.44],yaw:1.52,pitch:.117,roll:0},
  anchors:{
    rail:[-54,.908,109.016],base:[-54,0,108.88],
    bar:[-54,.908,110.14],wall:[-54,0,110.26],
    l:[-72.014,0,110.348],m:[-72.014,0,109.461],r:[-72.014,0,108.574],
    L:[-72.014,2.077,110.348],M:[-72.014,2.077,109.461],R:[-72.014,2.077,108.574]
  },
  obs:{
    924841:{l:[631,320],m:[664,320],r:[692,319],L:[631,253],M:[664,253],R:[692,254]},
    925708:{l:[555,311],m:[587,311],r:[616,311],L:[555,243],M:[587,243],R:[616,243]},
    927009:{l:[577,296],m:[611,296],r:[644,296],L:[577,225],M:[611,225],R:[644,225]},
    928311:{l:[200,310],m:[247,309],r:[285,309],L:[199,226],M:[244,226],R:[285,226]}
  },
  edges:{
    924841:{"wall:x":[499,649,528,543],"bar:x":[336,652,485,474,570,367],"rail:x":[716,350,854,496,1045,696],"base:x":[835,689,761,530]},
    925708:{"wall:x":[427,660,472,530],"bar:x":[267,660,406,483,484,381],"rail:x":[638,343,796,489,960,647],"base:x":[796,711,715,552]},
    927009:{"wall:x":[442,628,483,475],"bar:x":[235,681,392,487,481,368],"rail:x":[685,345,849,504,1002,656],"base:x":[807,700,722,529]}
  }
})

export const earth=[eitFace,eitCourt,eitStairs,cphPrime,eitCart,eitLoad,eitMine]
