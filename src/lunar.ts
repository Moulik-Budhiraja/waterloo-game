import {moonPosition} from './things/sun-moon-ephemeris/orbits.ts'

// Compatibility API: latitude in radians and longitude in degrees east.
export function lunarDirection(epoch:number,latitude:number,longitude:number){
  const {direction:[x,y,z],phase}=moonPosition(epoch,latitude,longitude)
  return {x,y,z,phase}
}
