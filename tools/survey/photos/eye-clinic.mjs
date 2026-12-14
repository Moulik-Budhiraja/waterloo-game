import {clinicWorld,clinicYaw,clinicBase,clinicDoor,clinicRear} from '../../../src/eye-clinic-plan.ts'

// Public walkthrough of 419 Phillip, 1344 × 756 samples. The edit cuts
// and changes lenses. Each continuous reconstruction has a separate
// similarity transform, and whole frames withheld from fitting.
function sequence({anchors,at,exclude=[],other=[],...record}){
  const {obs,test}=record,controls=[],held=[]
  const [x,z]=clinicWorld(...at)
  for(const [id,row] of Object.entries(obs))for(const [key,[px,py]] of Object.entries(row)){
    if(!anchors[key])continue
    const item=[+id,...anchors[key],px,py,key]
    if(+id===test||exclude.includes(+id)||other.includes(key))held.push(item)
    else controls.push(item)
  }
  return {
    source:'dPKkvZNOKd8',origin:[x,clinicBase+.025,z],yaw:clinicYaw,
    controls,held,frames:Object.keys(obs).map(Number),...record
  }
}

// The end of the west parapet, the change in building width and the
// painted squares on two annual aerials anchor the car park. The door
// jamb, open leaf and tall mast remain independent transfer points.
export const eyePark=sequence({
  tag:'eyePark',ref:'Waterloo Eye Institute entrance lane',at:[0,0],
  start:26800,test:27467,exclude:[26467,29133],noise:4,
  seed:{eye:[63.6,1.404,-16.5],yaw:1.65,pitch:-.007},
  checks:{rms:3.8,heldRms:4.3},replay:{minute:806,sky:'Overcast'},
  comparisons:{
    27467:{mask:[[0,294],[443,410],[447,569],[0,618]],tolerance:9},
    27967:{mask:[[0,286],[388,375],[392,545],[0,610]],tolerance:9}
  },
  anchors:{
    wall:[0,5.446,-.158],edge:[0,-.123,-.06],step:[38.071,5.446,-.158],
    p:[36.57,-.096,-9.15],q:[39.45,-.096,-9.103]
  },
  obs:{
    26133:{wall:[452,435],edge:[450,518],step:[154,349],p:[482,554],q:[459,560],c:[368,522],ct:[370,461],flag:[404,442],d7:[325,528],d7h:[328,465],tower:[676,213],sedan:[636,543]},
    26467:{wall:[437,433],edge:[435,520],step:[91,330],p:[461,564],q:[433,573],c:[342,526],ct:[342,463],flag:[385,442],d7:[298,530],d7h:[298,459],tower:[670,209],sedan:[634,552]},
    26800:{wall:[507,431],edge:[505,524],step:[114,306],p:[511,571],q:[482,579],c:[406,528],ct:[404,461],flag:[444,437],d7:[353,537],d7h:[355,456],tower:[744,203],sedan:[710,558]},
    27133:{wall:[473,427],edge:[473,520],p:[459,579],q:[414,592],c:[355,533],ct:[355,456],flag:[397,431],d7:[296,539],d7h:[298,452],tower:[723,199],sedan:[687,562]},
    27467:{wall:[406,421],edge:[404,524],p:[355,594],q:[281,615],c:[266,535],ct:[268,450],flag:[313,423],d7:[188,539],d7h:[192,444],tower:[676,190],sedan:[636,571]},
    27633:{wall:[397,421],edge:[397,524],p:[319,602],q:[224,630],c:[247,535],ct:[247,446],flag:[294,416],d7:[158,541],d7h:[163,435],tower:[676,188],sedan:[634,573]},
    27967:{wall:[340,410],edge:[336,526],p:[169,632],c:[156,539],ct:[158,442],flag:[216,406],d7:[46,543],d7h:[51,421],tower:[645,178],sedan:[594,581]},
    29133:{wall:[279,397],edge:[277,537],flag:[46,372],tower:[653,161],sedan:[533,653]},
  }
})

// The lower edge of the threshold lies slightly in front of the glazed
// frame. Reserve the unit-door stile and the push plate as cross checks.
export const eyeVest=sequence({
  tag:'eyeVest',ref:'Waterloo Eye Institute · Unit C',at:[clinicDoor.u,0],
  start:52333,test:52867,exclude:[53817,54750],other:['ctl','lc'],noise:6,
  seed:{eye:[.025,1.456,-2.474],yaw:Math.PI,pitch:.04},
  checks:{rms:4.8,heldRms:6.6},replay:{minute:806,sky:'Overcast'},
  replays:{54450:{inside:'WEI',level:1},54750:{inside:'WEI',level:1}},
  comparisons:{
    52333:{mask:[[265,0],[1240,0],[1254,635],[1017,754],[245,710]],tolerance:8},
    52867:{mask:[[251,3],[1289,5],[1289,752],[262,752]],tolerance:8},
    54450:{mask:[[145,18],[1242,15],[1245,728],[139,729]],tolerance:8}
  },
  anchors:{
    l:[.959,0,0],r:[-.959,0,0],lh:[.959,2.138,0],rh:[-.959,2.138,0],
    lt:[.959,3.026,0],rt:[-.959,3.026,0],lc:[.163,2.138,0],ctl:[1.135,1.04,-.073],
    ir:[-.915,0,2.852],il:[1.127,0,2.852],irh:[-.915,2.191,2.967],ilh:[1.127,2.191,2.967],irt:[-.915,2.858,2.967]
  },
  obs:{
    52333:{l:[473,697],r:[896,702],lh:[473,228],rh:[898,228],lt:[473,34],rt:[896,34],ctl:[423,467],lc:[649,228],ir:[776,535],il:[571,533],irh:[778,298],ilh:[571,296],irt:[780,232],inner:[676,526],innerCtl:[824,431]},
    52650:{l:[435,750],lh:[437,190],rh:[942,192],ctl:[372,480],lc:[642,188],ir:[784,543],il:[558,541],irh:[786,294],ilh:[560,294],irt:[786,220],innerCtl:[850,442]},
    52867:{lh:[397,167],rh:[976,169],ctl:[321,501],lc:[632,163],ir:[782,554],il:[543,549],irh:[786,294],ilh:[545,290],irt:[786,213],inner:[664,549],innerCtl:[864,448]},
    53283:{lh:[256,97],rh:[1046,97],ctl:[150,552],lc:[590,95],ir:[773,575],il:[511,573],irh:[778,285],ilh:[511,283],irt:[784,199],inner:[642,573],innerCtl:[881,461]},
    53817:{ir:[788,606],irh:[797,264],irt:[797,165],inner:[636,609],innerCtl:[940,492]},
    53917:{ir:[792,617],irh:[799,262],irt:[799,161],inner:[634,615],innerCtl:[957,503]},
    54450:{ir:[805,666],il:[423,661],irh:[809,243],ilh:[427,241],irt:[814,120],inner:[611,664],innerCtl:[1074,585]},
    54750:{irh:[1027,93],ilh:[175,87]},
  }
})

// Sight along the counter to the door pair set into the demountable
// partition. These five jamb corners set the reception frame. Windows,
// ceiling, corridor return and cabinet corners are free observations.
export const eyeDesk=sequence({
  tag:'eyeDesk',ref:'Waterloo Eye Institute reception',at:clinicRear,
  start:63050,test:60550,noise:6,seed:{eye:[-7.353,1.481,2.34],yaw:-1.231,pitch:.013},
  checks:{rms:2.75,heldRms:2.81},replay:{minute:806,sky:'Overcast',inside:'WEI',level:1},
  comparisons:{
    60550:{mask:[[112,72],[1297,158],[1331,605],[716,699],[318,513],[119,367]],tolerance:8},
    63050:{mask:[[225,125],[1274,82],[1278,559],[411,740],[242,491]],tolerance:8}
  },
  anchors:{
    lt:[0,2.134,-1.047],ct:[0,2.134,0],rt:[0,2.134,1.047],l:[0,0,-1.047],c:[0,0,0]
  },
  obs:{
    58050:{lt:[923,334],ct:[993,332],rt:[1071,330],l:[921,463],c:[993,473],ne:[852,294],se:[1205,262],s:[1194,497],ctop:[993,281],w3l:[738,290],w3r:[797,304],w3bl:[735,423],w3br:[790,421],w2l:[615,247],w2r:[661,262],w1l:[433,216],counter:[911,442]},
    60550:{lt:[923,332],ct:[1004,330],rt:[1101,325],l:[921,490],c:[1004,499],ne:[843,287],se:[1270,237],s:[1272,539],ctop:[1004,266],w3l:[689,279],w3r:[763,292],w3bl:[687,429],w3br:[754,427],w2l:[518,228],w2r:[581,245],w1l:[254,184],counter:[733,484]},
    63050:{lt:[782,332],ct:[856,330],rt:[949,325],l:[778,501],c:[856,507],ne:[706,283],se:[1097,235],s:[1097,541],ctop:[856,268],w3l:[516,260],w3r:[615,283],w3bl:[511,442],w3br:[606,435],w2l:[273,190],w2r:[376,213],counter:[258,503]},
    65550:{lt:[514,330],ct:[592,328],rt:[674,328],l:[511,503],c:[587,509],ne:[431,275],se:[799,251],s:[795,530],ctop:[592,264],w3l:[148,224],w3r:[313,262],w3bl:[139,454],w3br:[298,440]},
  }
})

export const clinicViews=[eyePark,eyeVest,eyeDesk]
