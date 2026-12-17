// Three-stream outdoor stations placed from imagery. Mapped candidates that
// are not listed keep the generic can: no source identifies the model there.
// Evidence and the full survey: tools/world/findings/model-campus-bin/README.md
// from: the mapped candidate this replaces. x, z, yaw: measured from the 2025
// and 2026 aerials, yaw pointing out of the front.
export type WasteSite={id:string,from:[number,number],x:number,z:number,yaw:number,type:'photo'|'inferred'}
export const wasteSites:WasteSite[]=[
  // Corner of the concrete strip outside Tatham Centre entrance 1201. Ground
  // photo of 21 April 2025. The map point is 12.5 m away, by the building.
  {id:'tatham',from:[77.12,120.79],x:88.84,z:125.17,yaw:.472,type:'photo'},
  // Lawn corner on the walk north of Physics. The footprint matches in both
  // aerials. The model and the side it faces are inferred.
  {id:'physics',from:[28.9,-26.01],x:27.9,z:-26.8,yaw:-.48,type:'inferred'}
]
