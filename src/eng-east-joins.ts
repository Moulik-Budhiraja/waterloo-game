import {entry} from './west-openings.ts'
import {e2Wall} from './eng-physics-plan.ts'
import {cimUpper,machineShop} from './eng-three-plan.ts'
import {couttsWorld,couttsYaw} from './coutts-plan.ts'
import {earthWorld,eastSection} from './eng-east-plan.ts'
import {dcYaw} from './davis-plan.ts'
import {half,pi} from './furniture.ts'
import {joinFloors} from './joints.ts'
import type {Entrance,Plan} from './layout.ts'

export function joinEast(plan:Plan){
  const where=(name:string)=>plan.layouts.find(l=>l.b.ref===name&&l.b.survey)
  const esc=where('ESC'),eit=where('EIT'),phy=where('PHY')
  if(eit&&phy&&eastSection(eit.b)&&eastSection(phy.b)){
    joinFloors(phy,1,eit,2,earthWorld(-35.324,113.433),dcYaw-half,1.348)
    joinFloors(phy,2,eit,2,earthWorld(-34.162,112.531),dcYaw+pi,1.627)
    joinFloors(phy,3,eit,3,earthWorld(-24.058,112.531),dcYaw+pi,1.449)
  }
  const e2=where('E2'),coutts=where('RCH'),e3=where('E3'),cim=where('CIM')
  const dwe=where('DWE'),cph=where('CPH')
  if(cph&&eastSection(cph.b)){
    if(e2&&eastSection(e2.b))for(const n of [1,2,3]){
      joinFloors(e2,n,cph,n,earthWorld(121.795,214.854),dcYaw+half,1.847)
    }
    if(dwe&&eastSection(dwe.b))for(const n of [1,2]){
      joinFloors(dwe,n,cph,n,earthWorld(150.554,301.803),dcYaw+half,1.72)
    }
  }
  if(dwe&&eastSection(dwe.b)){
    if(e2&&eastSection(e2.b))joinFloors(e2,3,dwe,3,earthWorld(71.645,305.12),dcYaw,3.234,9.278)
    if(coutts)joinFloors(coutts,2,dwe,1,couttsWorld(-7.76,20.804),couttsYaw,2.922)
  }
  if(e3&&eastSection(e3.b)){
    // Door 1162 connects the east landing to corridor 2128 on the high
    // side of the grade. Both rooms have the same world elevation here.
    const [south,north]=joinFloors(e3,1,e3,2,earthWorld(87.149,76.291),dcYaw,2.718,machineShop+.025)
    south.label='2128'
    north.label='1162'
    if(e2&&eastSection(e2.b)){
      const court:Entrance|undefined=entry(e2,plan,earthWorld(93.884,173.403),1.792)
      if(!court)throw Error('Missing E2 court entrance')
      court.height=2.119
      joinFloors(e3,2,e2,2,earthWorld(92.964,169.454),dcYaw,1.804)
      joinFloors(e3,2,e2,2,earthWorld(64.646,161.988),dcYaw,1.768)
      joinFloors(e3,2,e2,2,earthWorld(58.371,163.812),dcYaw+half,1.736)
    }
    if(cim&&eastSection(cim.b)){
      joinFloors(cim,1,e3,2,earthWorld(62.684,87.599),dcYaw+half,1.154,machineShop+.025)
      joinFloors(cim,2,e3,3,earthWorld(55.014,84.831),dcYaw+half,1.074,cimUpper+.025)
    }
  }
  if(e2&&eastSection(e2.b)){
    if(phy&&eastSection(phy.b))joinFloors(phy,3,e2,3,earthWorld(e2Wall,214.99),dcYaw+half,2.126,9.705)
    if(coutts)joinFloors(coutts,2,e2,0,couttsWorld(-.5,-19.622),couttsYaw+pi,3.18)
  }
  if(esc&&eastSection(esc.b)){
    if(eit&&eastSection(eit.b)){
      joinFloors(esc,1,eit,1,earthWorld(-71.92,109.461),dcYaw+half,1.774)
      // The upper passage rises slightly between the two landings.
      joinFloors(eit,3,esc,3,earthWorld(-71.92,109.351),dcYaw-half,1.857)
    }
    const biology=where('B1'),chemistry=where('C2')
    for(const n of [2,3]){
      if(biology)joinFloors(esc,n,biology,n,earthWorld(-122.08,109.445),dcYaw-half,2.892)
      if(chemistry)joinFloors(esc,n,chemistry,n,earthWorld(-85.12,20.733),dcYaw+pi,2.041)
    }
  }
}
