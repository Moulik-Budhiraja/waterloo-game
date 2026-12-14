import {observations} from './controls.mjs'
import {earthOrigin,museum,earthWorld} from '../../../src/eng-east-plan.ts'
import {dcYaw} from '../../../src/davis-plan.ts'

const origin=[earthOrigin[0],museum.base+.025,earthOrigin[1]]
const section=({replay,index,...a})=>({replay,index,...observations({source:'1wJKBcr-ZCU',ref:'EIT',...a,origin,yaw:dcYaw})})
const gallery={inside:"EIT",spawn:[...earthWorld(-28.177,89.823),0,.05]}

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
export const earth=[eitFace,eitCourt,eitStairs]
