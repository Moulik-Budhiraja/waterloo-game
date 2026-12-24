import type {Batch,Location} from './index.ts'
import {campusHours} from './coverage.ts'

/** Pose in the lower level of the building named by `room`, in that room's own metres. */
const at=(i:number)=>({room:'SLC',level:0,x:-9.471+1.431*i,z:-11.088})
const slc={city:'Waterloo',address:'200 University Avenue West',level:0,entrance:'Student Life Centre, lower atrium',
  branch:'laurel-slc',network:'laurel-ledger',
  services:['deposit','withdraw'] as Location['services']}
// The three machines and counter that student-rooms.ts already builds.
// Saves remember these rows, so raise the revision in thing.ts with any change here.
export const campus:Batch={
  networks:[{id:'laurel-ledger',name:'Laurel Ledger Bank',kind:'bank'}],
  locations:[
    ...[0,1,2].map(i=>({...slc,id:'laurel-slc-atm-'+(i+1),kind:'atm' as const,reader:at(i)})),
    {...slc,id:'laurel-slc-teller-1',kind:'teller',hours:campusHours}
  ]
}
export const player={id:'player',age:21,institution:'laurel-ledger',branch:'laurel-slc'}
