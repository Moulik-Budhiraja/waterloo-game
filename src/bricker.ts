import {inRing,type Ring} from './geo.ts'

// 33 Bricker Ave, Waterloo spring 2026 orthophoto, layer 44. The curb
// opening is narrower than the pad on the house side of the sidewalk.
// The east verge tapers by ~0.4 m from curb to walk (also visible in
// August 2023, layer 8). Hold that width across the sidewalk.
// Carry a 20 cm curb strip past the joint to meet the rasterized asphalt.
export const brickerDrive:Ring=[
  [-2.77,-3.62],[2.07,-3.62],[2.07,-3.42],[2.47,-1],[2.47,.58],[3.65,.58],
  [3.65,4.62],[-2.54,4.87],[-2.54,.58],[-2.77,.58]
].map(([u,v])=>[1247.5+.9*u+.435*v,-258.49-.435*u+.9*v])

export function onBrickerDrive(x:number,z:number){
  return x>1243&&x<1254&&z> -263&&z< -252&&inRing(x,z,brickerDrive)
}
