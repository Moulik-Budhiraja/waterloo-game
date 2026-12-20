import type {Driver} from '../../traffic.ts'
import type {Navigation,Handle} from '../navigation/index.ts'
import {fitDriver} from './route.ts'

// Only an explicitly enrolled controller uses a body-specific copy. The
// cached navigation quote and all other cars keep their original sections.
export function guideVehicle(nav:Navigation,driver:Driver,handle:Handle){
 if(!handle.route||handle.status!=='ready'||handle.index!==0||
  handle.request.profile.length!==2*driver.half)throw Error('Expected a fresh route for this body')
 const original=handle.route
 handle.route=fitDriver(original,driver.half)
 try{return nav.drive(driver,handle)}
 catch(error){handle.route=original;throw error}
}
