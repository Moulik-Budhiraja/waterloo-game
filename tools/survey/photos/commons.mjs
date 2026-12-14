import {porterOrigin,porterYaw,porterGrade} from '../../../src/porter-plan.ts'

// Walk north alongside the sign. Control points use tower and podium
// corners, two lamp footings and the return of the limestone seat.
// All letter and plinth pixels remain available as independent constraints.
const anchors={
  A:[-16.67,33.63,16.67],C:[16.67,33.63,-16.67],
  a:[-16.641,11.614,16.641],b:[16.641,11.614,16.641],c:[16.641,11.614,-16.641],
  PB:[24.922,8.279,24.922],pB:[24.922,4.162,24.922],
  PC:[24.922,8.279,-24.922],pC:[24.922,4.162,-24.922],
  F:[52.211,-1.362,43.23],B0:[54.476,-1.519,55.42],Q:[51.912,-.672,38.107]
}
const mark=(o,w=640)=>Object.fromEntries(Object.entries(o).map(([t,p])=>[t,p.map(n=>+(1280*n/w).toFixed(2))]))
const obs={
  310000:mark({A:[83,11],a:[86,110],C:[280,43],c:[279,123],b:[205,102],T:[318,100]}),
  312600:mark({A:[79,6],a:[82,108],C:[283,38],c:[282,121],b:[202,100],T:[315,86]}),
  317833:mark({B0:[296,210],T:[295,26],F:[367,185],L:[367,106],Y:[255,211]},654),
  321767:mark({A:[171,11],C:[381,26],B0:[247,278],L:[438,87],F:[438,192],sl:[289,201],base:[289,236],sr:[405,183],br:[405,198]},654),
  323067:mark({sl:[261,205],base:[261,252],sr:[425,181],br:[425,197],F:[464,192],L:[466,72],Q:[494,172]}),
  324367:mark({A:[240,17],C:[450,14],c:[448,112],sl:[195,222],base:[195,293],sr:[465,188],br:[465,207],F:[514,199],L:[519,54],Q:[554,175]}),
  325033:mark({sl:[98,244],base:[99,335],sr:[472,191],br:[472,211],F:[528,205],L:[532,41],Q:[573,176],U:[106,40],W:[100,98],w:[143,224]}),
  327000:mark({sr:[470,196],br:[470,225],F:[553,215],L:[556,0],Q:[610,181],O:[444,137],o:[447,191]}),
  329600:mark({sr:[341,226],br:[341,282],F:[507,250],Q:[593,180],O:[250,102],o:[259,224]}),
  330267:mark({A:[224,6],c:[449,112],sr:[260,244],br:[260,321],F:[482,268],Q:[583,182],O:[123,79],o:[124,249]}),
  334833:mark({PB:[138,69],pB:[138,118],PC:[381,130],pC:[381,149],c:[323,106]}),
  340733:mark({PB:[116,49],pB:[116,107],PC:[430,122],pC:[430,148],c:[366,97]}),
  344000:mark({A:[97,24],C:[372,26],c:[372,149],PB:[78,93],pB:[74,156],PC:[443,175],pC:[440,200]})
}
const start=324367,test=344000
const all=Object.entries(obs).flatMap(([ms,row])=>Object.entries(row).flatMap(([key,p])=>key in anchors?[[+ms,...anchors[key],...p,key]]:[]))
const controls=all.filter(([ms,,,,,,name])=>test!==ms&&/^[ACpPFBQ]/.test(name)),held=all.filter(a=>!controls.includes(a))
export const commons={
  tag:'porterSouth',ref:'Arts Quad',source:'NUFqBB2g-CU',
  origin:[porterOrigin[0],porterGrade,porterOrigin[1]],yaw:porterYaw,
  obs,start,test,controls,held,noise:3.4,checks:{rms:6.3,heldRms:8.7},
  frames:[310000,317833,323067,324367,325033,327000,329600,330267,334833,340733,test],
  comparisons:{
    323067:{mask:[[445,159],[881,254],[878,427],[448,544]],tolerance:8},
    324367:{mask:[[309,95],[954,232],[952,436],[301,626]],tolerance:8},
    325033:{mask:[[107,30],[920,240],[970,451],[116,704]],tolerance:8},
    327000:{mask:[[0,0],[963,197],[954,501],[0,703]],tolerance:8},
    329600:{mask:[[0,98],[715,159],[718,616],[0,720]],tolerance:8}
  }
}

// A near frontal independent still of the commons, 2000 x 800. The
// extrema of both rows of lettering are left out of the fit, as are all seats.
// https://uwaterloo.ca/hart-lab/sites/default/files/uploads/images/scgstocknarrow.jpg
export const terraceStill={width:2000,height:800,points:[
  [53.421,-.873,53.629,381,723],[51.85,-.873,45.727,1106,725],
  [53.421,-1.461,53.629,382,775],[51.85,-1.442,45.727,1106,777],
  [52.211,-1.362,43.23,1318,793],[54.476,-1.519,55.42,168,794],
  [52.211,3.111,43.23,1327,376],[54.476,2.811,55.42,146,386],
  [42.367,-.705,55.266,641,546],[36.08,-.666,34.361,1854,524]
]}
