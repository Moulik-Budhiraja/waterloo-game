import {eastPlacements,eastSurvey} from '../eng-east.mjs'
import {southPlacements,surveySouth} from '../eng-south.mjs'
import {threePlacements,surveyThree} from '../eng-three.mjs'
import {moduleDoors,sectorDoors} from './eng-doors.mjs'
import {seatRows,outlinedSeats} from './eng-seating.mjs'
import {engineeringRooms} from './eng-inventory.mjs'
import {glazing} from './eng-glazing.mjs'
import {structure} from './structure.mjs'
import {extent,placement} from './fitments.mjs'

// Independently fitted from the drawn grids. Both series use the same
// local coordinates. Shared stairs and cores on the north edge of E5
// are also drawn on E7 sheets, so the split is at the same grid line.
export const engineeringPlacements={
  EC5:[
    [1,'EC5-01',11.9965,789.6498,386.4748,-1],
    [2,'EC5-02',11.9571,790.95569,387.99244,-1],
    [3,'EC5-03',11.99742,789.6083,386.47779,-1],
    [4,'EC5-04',11.94392,791.12462,387.13778,-1]
  ],
  ...southPlacements,
  ...threePlacements,
  ...eastPlacements,
  EIT:[
    [0,'EIT-LL',9.20987,1058.37882,-438.134099,0],
    [1,'EIT-01',9.2118,1041.8019,-438.136302,0],
    [2,'EIT-02',9.21175,1043.24505,-437.229333,0],
    [3,'EIT-03',9.21199,1054.13341,-439.959506,0],
    [4,'EIT-04',9.8046,1083.03262,-482.816484,0],
    [5,'EIT-05',9.22025,1060.90319,-425.769977,0]
  ],
  E6:[
    [1,'E6-01',11.659,617.0123,288.2458,0],
    [2,'E6-02',11.37955,613.78098,323.581,0],
    [3,'E6-03',11.38047,650.05606,318.98018,0],
    [4,'E6-04',11.38021,651.24058,318.97131,0],
    [5,'E6-05',11.3799,651.24604,318.98102,0]
  ],
  PSE:[
    [1,'E7-01',9.326,589.2602,167.229,0],
    [2,'E7-02',9.32735,589.3223,167.12836,0],
    [3,'E7-03',9.32629,589.25774,167.17055,0],
    [4,'E7-04',9.32681,589.26359,167.14403,0],
    [5,'E7-05',9.32747,589.31692,166.89391,0],
    [6,'E7-06',9.32726,589.18901,167.13576,0],
    [7,'E7-07',9.32729,589.30515,167.14655,0]
  ],
  E5:[
    [1,'E5-01',9.32642,694.87627,-220.74821,0],
    [2,'E5-02',9.32551,694.82983,-220.71975,0],
    [3,'E5-03',9.32692,699.66576,-220.4029,0],
    [4,'E5-04',9.32729,698.79774,-220.7404,0],
    [5,'E5-05',9.32539,698.11656,-220.88148,0],
    [6,'E5-06',9.32607,695.89852,-218.52081,0]
  ]
}
export function engineeringSurvey(page,b,ref,n){
  if(!engineeringPlacements[ref])return
  if(ref==='EC5'){
    const clip=(x,z)=>Math.abs(x)<28.239&&Math.abs(z)<28.912
    // The two intermediate floors show partitions as paired vector lines.
    const weights=n===2?[.48,.24]:n===3?[.42,.54,.24]:[]
    const out=structure(page,b,{clip,weights,sectors:true})
    out.doors.push(...moduleDoors(out.rect,out.doors))
    return {...out,rows:[],topics:[]}
  }
  if(southPlacements[ref])return surveySouth(page,b,ref,n)
  if(threePlacements[ref])return surveyThree(page,b,ref,n)
  if(eastPlacements[ref])return eastSurvey(page,b,ref,n)
  if(ref==='EIT'){
    const clip=(x,z)=>x> -72.053&&x<3.173&&z>54.51&&z<125.511
    const out=structure(page,b,{clip,sectors:true,weights:n===5?[.3]:[.24]})
    out.doors.push(...moduleDoors(out.rect,out.doors))
    const rows=n===1?outlinedSeats(page,b,(x,z)=>x> -50&&x< -33&&z>86&&z<102):[]
    const topics=n===1?[{id:'1015',capacity:154,layout:'FTSC',box:[-49.664,85.611,-33.137,104.635],
      doors:[[-45.285,86.137,1.779],[-36.941,88.412,1.768]],a:-.213,rows:11,rise:3.006}]:[]
    const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.056})
    return {...out,rows,topics,glazing:panes}
  }
  if(ref==='E6'){
    const clip=(x,z)=>x>=-28.51&&x<28.454&&z> -18.621&&z<18.62
    const out=structure(page,b,{clip})
    const panes=glazing(page,b,{clip,doors:out.doors,traceFrames:true,maxWidth:.06})
    return {...out,rows:[],topics:[],glazing:panes}
  }
  const seven=ref==='PSE'
  const clip=seven
    ?(x,z)=>x>=-46.19&&x<=46.08&&z>=-7.6&&z<=34.775
    :(x,z)=>x>=-68.18&&x<=34.48&&z>34.775&&z<=64.38
  const weights=!seven||n===1||n===3?[]:n===2||n===6?[.24]:[.72,.48]
  const out=structure(page,b,{clip,weights})
  const doors=sectorDoors(page,b,out.doors).filter(([x,z])=>clip(x,z))
  const topics=engineeringRooms(seven,n,doors)
  const panes=glazing(page,b,{doors,clip,traceFrames:!seven||n===6,maxLength:seven?4.8:13.5,maxWidth:seven&&n!==6?.031:.055,
    weights:seven&&n!==6?[n===1?.24:.72]:[.24,.72],skip:(x,z)=>
    seven?(x>4&&x<14.4&&z>2&&z<15||z>23||z< -6.87||x< -45.3||x>45.3):
      (x>3&&x<12&&z>42&&z<56||z>63.84||z<35.1||n===2&&x< -5&&z>49.5)})
  // Hollow column symbols are the jambs of several paired doors and
  // terminate the glass returns in the shared galleries.
  const tr=placement(b),size=seven?.711:.606
  for(const raw of page.vectors){
    if(raw.length!==11||raw[0]<.48)continue
    const pts=tr(raw,1),[x,z,u,v]=extent(pts)
    if(Math.abs(u-x-size)>.029||Math.abs(v-z-size)>.029||!clip(x,z))continue
    if(pts.some(([a,c])=>Math.min(a-x,u-a)>.003||Math.min(c-z,v-c)>.003))continue
    if(!out.rect.some(([a,c,p,q])=>a<x+.05&&c<z+.05&&p>u-.05&&q>v-.05))out.rect.push([x,z,u,v])
  }
  const rows=seven&&n>=3&&n<=5?seatRows(page,b):[]
  // Operable dividers are shown as thin paired folds, separate from
  // the fixed wall layer and the door leaves. Deploy them for classes.
  const dividers=seven?{
    1:[[-32.73,14.65,-23.45,14.9],[36.23,.5,36.39,15.08]],
    2:[[-45.72,7.38,-35.23,7.61],[-18.51,.09,-18.31,8.02]],
    4:[[31.07,7.38,42.95,7.61]],
    7:[[-18.05,7.98,-4.14,8.25]]
  }:{3:[[23.03,42.02,23.41,58.15]]}
  if(dividers[n])out.rect.push(...dividers[n])
  return {...out,doors,rows,topics,glazing:panes}
}
