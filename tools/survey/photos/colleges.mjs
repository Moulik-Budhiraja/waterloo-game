import {local} from '../../../src/geo.ts'

// The north frame follows the original Health Services wing. Roof and
// parapet heights are in the laser datum. L, M, N, R are the two pairs
// of clerestory jambs. F is the underside of the projecting fascia.
// Those marks only triangulate details after the camera fit.
export const pond=(()=>{
  const obs={
    1441133:{E:[679,335],F:[680,375],T:[703,282],S:[685,295],L:[745,315],M:[801,312],N:[837,309],R:[899,305]},
    1442533:{E:[626,272],W:[878,230],F:[628,314],T:[628,217],S:[609,234],L:[686,241],M:[742,234],N:[778,229],R:[841,223],
      D:[873,185],A:[656,229],I:[731,188],P:[913,151],Y:[894,367]},
    1443933:{E:[608,292],W:[857,246],F:[612,332],T:[593,238],S:[571,257],L:[665,264],M:[724,257],N:[759,247],R:[821,239],
      D:[854,199],A:[635,247],I:[700,208],P:[882,172],Y:[879,376]},
    1445367:{E:[730,189],W:[1001,140],F:[733,229],T:[697,132],L:[790,157],M:[854,147],N:[890,139],R:[959,127],
      D:[998,88],A:[755,142],I:[818,103],P:[1016,61],Y:[1018,278]},
    1449567:{E:[784,301],F:[786,342],T:[704,252],S:[669,269],L:[837,275],M:[902,273],N:[940,265],R:[1002,261],
      D:[1046,227],A:[802,256],I:[836,230],P:[1036,206],Y:[1066,413]},
    1451000:{E:[1020,383],F:[1023,431],T:[912,331],S:[873,350],L:[1079,360],M:[1154,359],N:[1195,356],A:[1041,338],I:[1068,312]}
  }
  const south=(x,h,z)=>{
    const [u,v]=local(0,0,Math.PI/6,x,z)
    return [u,h,v]
  }
  const anchors={
    E:[-7.841,4.467,-53.594],W:[-19.53,4.467,-53.594],
    T:south(13.895,10.061,-18.375),S:south(13.895,10.051,-6.452),
    I:[-7.656,9.56,-32.424],P:[-19.981,9.56,-32.424],
    A:[-7.89,6.69,-48.41],D:[-19.51,6.69,-48.41]
  }
  const test=1443933,controls=[],held=[]
  for(const [id,marks] of Object.entries(obs)){
    for(const [key,p] of Object.entries(marks))if(key in anchors){
      const list=+id===test?held:controls
      list.push([+id,...anchors[key],...p,key])
    }
  }
  return {tag:'healthPond',rig:'collegeBridge',source:'90kQJHtJmH4',ref:'HS',
    yaw:.190221-Math.PI/6,origin:[-327.174,0,-28.8],
    controls,held,obs,test,frames:Object.keys(obs).map(Number),start:1442533,noise:2,
    seed:{eye:[-26.33,2.14,-102.45],yaw:-2.78,pitch:.038,roll:.16},
    comparisons:{
      1443933:{mask:[[400,365],[396,344],[548,306],[568,287],[564,246],[681,212],[687,185],[960,140],[1103,145],[1120,287],[938,308],[897,378],[571,426],[535,374],[456,372]],tolerance:6},
      1442533:{mask:[[416,381],[404,313],[601,279],[592,221],[722,178],[892,144],[952,170],[932,257],[890,365],[552,409],[535,365]],tolerance:6}
    },
    checks:{rms:4.61,heldRms:3.88}}
})()

export const colleges=[pond]
