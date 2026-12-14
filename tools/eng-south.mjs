import {structure} from './survey/structure.mjs'
import {tracedLeaves,moduleDoors,pairedLeaves} from './survey/eng-doors.mjs'
import {halfSwings} from './survey/leaves.mjs'
import {glazing} from './survey/eng-glazing.mjs'
import inventory from './survey/inventory.json' with {type:'json'}

// Registration controls on both sets of sheets: the paired doors at
// E2's eastern end, overpass 3529A and the common 1810/3876 stair.
// Both drawings show the stair below 3876. Only one should furnish it.
export const southPlacements={
  CPH:[
    [1,'CPH-01',9.448148,2905.27187,-943.792304,-1],
    [2,'CPH-02',9.451811,2907.667696,-944.321654,-1],
    [3,'CPH-03',9.450741,2907.023692,-944.907809,-1],
    [4,'CPH-04',9.455041,2907.443494,-945.628962,-1]
  ],
  DWE:[
    [1,'DWE-01',6.746046,66.587413,-1868.168848,0],
    [2,'DWE-02',6.743373,76.818454,-1812.393767,0],
    [3,'DWE-03',6.742052,84.830093,-1886.825396,0]
  ]
}

// Front wall, teaching floor, door pair centres, number of rows.
// Door leaves stay separate in the survey, paired here for room signs.
const spaces={
  CPH:{
    1:[['1346',-1,[114.927,235.599,134.84,255.251],[[134.951,236.879],[134.951,254.04]],10]]
  },
  DWE:{
    1:[
      ['1501',1,[2.941,305.791,18.079,314.27],[[1.281,306.682],[17.652,314.379]],11],
      ['1502',0,[-2.427,317.049,4.055,325.526],[[3.51,316.926]],5],
      ['1515',0,[70.974,317.817,80.303,324.931],[[80.406,320.017]],4]
    ],
    2:[['2527',0,[70.967,317.824,80.264,332.104],[[80.354,323.118],[80.354,326.779]],8]],
    3:[
      ['3516',0,[70.966,317.831,80.277,328.601],[[80.371,319.27],[80.371,327.19]],6],
      ['3517',2,[84.335,321.385,93.641,329.541],[[84.223,326.418]],4],
      ['3518',0,[70.966,328.728,80.277,339.54],[[80.371,330.853],[80.371,338.01]],5],
      ['3519',2,[84.335,329.677,93.641,336.921],[[84.223,334.367]],4],
      ['3522',2,[84.335,347.026,93.641,361.24],[[84.223,348.387],[84.223,359.808]],9],
      ['3522A',2,[84.335,361.376,93.641,368.92],[[84.223,366.663]],4]
    ]
  }
}
function teaching(ref,n,marks){
  return (spaces[ref]?.[n]||[]).map(([id,a,box,targets,rows])=>{
    const [capacity,layout]=inventory[ref][id]
    const doors=marks.filter(([x,z])=>targets.some(([u,v])=>Math.hypot(x-u,z-v)<.615))
      .map(([x,z,vertical])=>[x,z,vertical?x<(box[0]+box[2])/2?-1:1:z<(box[1]+box[3])/2?2:0])
    return {id,box,a,rows,capacity,layout,doors}
  })
}
export function surveySouth(page,b,ref,n){
  if(!southPlacements[ref])return
  const clip=ref==='CPH'?(x,z)=>x>108.842&&x<173.138&&z>179.807&&z<305.41&&
    (z>228.287||x>=121.574&&x<153.876)&&(n>=3||z<287.528||z>300.054&&x>150.464):
    (x,z)=>x>=-3.732&&x<153.318&&z<374.243&&z>295.942&&(z>304.92||
      x>69.462&&x<74.564&&n===3||x>89.12&&x<150.58)
  const out=structure(page,b,{clip,sectors:true,weights:[.24]})
  for(const add of [tracedLeaves,pairedLeaves,halfSwings])
    out.doors.push(...add(page,b,out.doors).filter(([x,z])=>clip(x,z)))
  out.doors.push(...moduleDoors(out.rect,out.doors))
  // Door swings into 3801A/B are drawn as a pair of parallel hairlines
  // across the east stair lobby. The stroke ends in the open aisle.
  const skip=(x,z,w)=>ref==='DWE'&&n===3&&Math.abs(x-104.64)<.033&&
    Math.abs(z-322.05)<2.15&&w>.822
  const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.06,skip})
  return {...out,rows:[],topics:teaching(ref,n,out.doors),glazing:panes}
}
