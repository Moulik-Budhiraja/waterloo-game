import {local,winding,type Pt,type Ring} from './geo.ts'
import type {Block} from './data.ts'
import type {Layout,Plan,Entrance} from './layout.ts'
import {entry,exteriorOpening} from './west-openings.ts'

// In the OPT drawings +v is towards Columbia Street. Keep this frame
// independent of the new clinic wing and the setback under the old hall.
// Main parapet lines in the 2018 point survey, one point per metre.
export const optOrigin:Pt=[-300.482108,-646.303913],optYaw=.45672
export const optPoint=(u:number,v:number)=>local(...optOrigin,optYaw,u,v)
export const optLocal=(x:number,z:number)=>local(0,0,-optYaw,x-optOrigin[0],z-optOrigin[1])
export const optGrade=8.143,optSection=[0,3.81,7.503,11.211,14.941]
export const optometry=(b:Block)=>b.ref==='OPT'&&!!b.survey&&b.levels===4
export const optFront:Pt=[32.476,20.947],optCafe:Pt=[18.247,29.087],optX:Pt=[-46.675,30.076]
export const optDoorways:[Pt,number][]=[[optFront,2.076],[optCafe,1.916]]
export const optAuditorium:Ring=[[15.942,-8.697],[19.438,-8.697],[27.317,-.813],[27.317,2.616],
  [19.452,10.475],[15.936,10.475],[8.069,2.62],[8.069,-.832]]
export function optPlate(n:number):Ring{
  // Return the structural line of the wall. Louvres, roof overhangs
  // and the porte-cochère do not form part of the walking boundary.
  const p:Ring=[]
  if(n<=2){
    p.push([-48.783,24.577],[-48.783,30.076],[-44.708,30.076],[-44.708,52.027],
      [25.738,52.027],[25.738,32.638],[18.247,32.27],[18.247,25.814])
  }
  if(n<=3){
    p.push([25.251,25.814],[26.029,25.608],[26.604,25.033],[26.809,24.259],[26.809,20.947],
      [34.55,20.947],[34.55,20.484],[41.158,20.484],[42.581,19.062])
    if(n<=2){
      if(n===1)p.push([42.581,17.48],[56.628,17.48],[56.628,14.989],[72.685,14.989],
        [72.685,-6.736],[46.708,-6.736],[46.708,-14.244],[42.581,-14.244])
      else p.push([51.375,19.061],[51.375,18.141],[59.48,18.141],[59.48,17.772],
        [76.124,17.772],[76.124,-9.387],[53.509,-9.387],[53.509,-11.925],[46.897,-11.925],[46.897,-14.417],[42.581,-14.417])
    }
    p.push([42.581,-15.44],[48.903,-15.44],[49.896,-15.861],[50.299,-16.861])
    if(n<=2)p.push([50.846,-18.326],[50.846,-29.691],[50.447,-30.511],[49.414,-30.819],
      [42.601,-30.819],[42.601,-39.247],[35.091,-39.247])
    else p.push([50.394,-24.617],[49.311,-25.754],[33.668,-25.754],[33.668,-28.128],[35.091,-29.719])
    p.push([35.091,-49.124],
      [34.606,-50.324],[33.421,-50.809],[-9.179,-50.809],[-10.151,-50.406],
      [-10.555,-49.429],[-10.555,-42.244],[-9.984,-41.213],[-9.032,-40.921],
      [-9.032,-30.217],[-8.516,-29.124],[-7.221,-28.646])
  }else{
    p.push([-7.221,-22.326],[-7.221,24.235],[-6.811,25.357],[-5.682,25.814],[41.045,25.814],[42.132,25.361],[42.581,24.275],
      [42.581,-22.448],[42.127,-23.519],[41.06,-23.966],[32.351,-23.966],
      [32.351,-25.818],[30.895,-25.818],[30.895,-23.966],[-5.583,-23.966],[-6.746,-23.491])
  }
  if(n<=2)p.push([-7.221,24.577])
  if(n===3)p.push([-7.221,11.331],[-6.807,12.356],[-5.774,12.775],[-2.394,12.775],
    [-2.394,14.984],[5.818,23.196],[5.818,24.35],[6.204,25.371],[7.224,25.814])
  if(winding(p)>0)p.reverse()
  return p
}
export function optEntries(l:Layout,plan:Plan){
  if(!optometry(l.b))return false
  for(const [p,w] of optDoorways){
    const d:Entrance|undefined=entry(l,plan,optPoint(...p),w)
    if(!d)throw Error('OPT door misses the plan at '+p)
    d.height=2.361
  }
  const y=optGrade+optSection[1]+.025
  const upper=exteriorOpening(l,plan,optPoint(...optX),1.895,2,y,'LOT X')
  if(!upper)throw Error('OPT upper entrance')
  upper.height=2.263
  l.shellLimits=()=>[optGrade-12,optGrade+optSection[1]-.137]
  return true
}

// Corridors serving lecture rooms, the student centre and the open
// galleries. Areas beyond the clinic doors are outside these plates.
export function optWalkPlate(n:number):Ring{
  let p:Ring
  if(n<=2){
    p=n===1?[[-44.708,25.79]]:[[-48.783,24.577],[-48.783,30.076],[-44.708,30.076]]
    p.push([-44.708,52.027])
    if(n===1)p.push([2.822,52.027],[2.822,31.926])
    else p.push([25.738,52.027],[25.738,32.638])
    p.push([18.247,32.27],[18.247,25.814])
    if(n===1)p.push([25.251,25.814],[26.029,25.608],[26.604,25.033],[26.809,24.259],[26.809,20.947],
      [34.55,20.947],[34.55,20.484],[36.35,20.484],[36.35,10.166],[34.884,10.166],
      [34.884,5.923],[.392,5.923],[.392,25.79])
    else p.push([18.247,18.194],[32.677,18.194],[35.123,15.749],[35.123,-10.718],[30.623,-15.251],
      [.389,-15.251],[.389,25.786],[-7.221,25.786],[-7.221,24.577])
  }else if(n===3){
    p=[[-7.221,-14.371],[-7.221,-2.012],[1.469,-2.012],[1.469,12.613],[-2.394,12.613],
      [-2.394,14.984],[.083,17.465],[9.412,17.465],[9.412,25.814],[17.716,25.814],
      [17.716,17.302],[29.579,17.302],[31.132,15.729],[33.995,13.676],[33.995,-15.254],
      [1.412,-15.254],[1.412,-14.371]]
  }else{
    p=[[-7.221,-8.681],[-7.221,3.672],[-6.788,4.715],[-5.763,5.153],[2.211,5.153],
      [13.518,16.474],[11.461,16.474],[9.528,17.894],[9.528,25.814],[17.705,25.814],
      [17.705,18.808],[31.35,5.163],[32.506,5.163],[32.506,-4.118],[21.912,-14.701],
      [14.093,-14.701],[8.071,-8.681]]
  }
  if(winding(p)>0)p.reverse()
  return p
}

export const optPiers:[number,number,number,number][]=[
  [33.076,23.673,.289,14.737],[40.716,23.673,.289,14.737],[66.197,22.158,.436,14.792]
]
