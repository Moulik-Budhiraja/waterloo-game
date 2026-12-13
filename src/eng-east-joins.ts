import {earthWorld,eastSection} from './eng-east-plan.ts'
import {dcYaw} from './davis-plan.ts'
import {half,pi} from './furniture.ts'
import {joinFloors} from './joints.ts'
import type {Plan} from './layout.ts'

export function joinEast(plan:Plan){
  const where=(name:string)=>plan.layouts.find(l=>l.b.ref===name&&l.b.survey)
  const esc=where('ESC'),eit=where('EIT')
  if(esc&&eastSection(esc.b)){
    if(eit&&eastSection(eit.b)){
      joinFloors(esc,1,eit,1,earthWorld(-71.92,109.557),dcYaw+half,1.567)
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
