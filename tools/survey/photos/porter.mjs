import {porterOrigin,porterYaw,porterGrade} from '../../../src/porter-plan.ts'

// The survey uses a pair of offset squares. Letters identify the four
// corners in clockwise order from the west side of the south elevation.
// Lowercase marks identify the underside of the tower, P the podium.
// One complete drone view and the lower eave marks are reserved.
export const orbit=(()=>{
  const anchors={}
  for(const [label,x,z] of [['A',-1,1],['B',1,1],['C',1,-1],['D',-1,-1]]){
    anchors[label]=[x*16.67,33.63,z*16.67]
    anchors[label.toLowerCase()]=[x*16.641,11.614,z*16.641]
    anchors['P'+label]=[x*24.922,8.279,z*24.922]
  }
  const obs={
    0:{A:[460,297],B:[898,288],C:[846,144],D:[537,151],a:[498,526],b:[879,523],PA:[392,620],PB:[987,614]},
    16216:{A:[285,224],B:[505,342],C:[799,209],b:[540,586],c:[800,421],PA:[232,461],PB:[528,730],PC:[908,446]},
    29730:{B:[283,294],C:[715,299],D:[734,145],b:[342,520],c:[719,535],PB:[225,611],PC:[812,634]},
    44611:{B:[329,201],C:[421,344],D:[810,242],c:[471,588],d:[809,461],PC:[410,723],PD:[930,506]},
    58125:{C:[436,239],D:[776,317],A:[943,174],c:[479,450],d:[778,561],a:[931,373],PC:[366,502],PD:[827,695],PA:[1023,384]}
  }
  const start=0,test=58125
  const all=Object.entries(obs).flatMap(([ms,row])=>Object.entries(row).flatMap(([key,p])=>key in anchors?[[+ms,...anchors[key],...p,key]]:[]))
  const controls=all.filter(([ms,,,,,,name])=>test!==ms&&/^[ABCDP]/.test(name)),held=all.filter(a=>!controls.includes(a))
  const section={obs,start,test,controls,held,noise:4.5}
  const frames=Object.keys(obs).map(Number)
  return {...section,frames,ref:'LIB',tag:'porterOrbit',source:'xDUFuETXAiM',
    origin:[porterOrigin[0],porterGrade,porterOrigin[1]],yaw:porterYaw,
    surface:{width:161,range:[-7,47],weight:.3},
    replay:{spawn:[-5,66,porterYaw,0],minute:724,sky:'Overcast'},
    checks:{rms:5.84,heldRms:5.48},
    comparisons:{
      0:{mask:[[385,646],[461,292],[532,143],[851,140],[900,285],[993,627]],tolerance:7},
      16216:{mask:[[220,460],[272,219],[520,120],[813,201],[913,457],[524,745]],tolerance:7},
      29730:{mask:[[209,626],[274,291],[454,120],[750,125],[827,628]],tolerance:7},
      44611:{mask:[[405,747],[313,189],[641,127],[829,232],[946,528]],tolerance:7},
      58125:{mask:[[352,518],[417,223],[657,116],[956,159],[1040,399],[837,716]],tolerance:7}
    }}
})()
