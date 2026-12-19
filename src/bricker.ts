import {inRing,type Pt,type Ring} from './geo.ts'

// 33 Bricker Ave, Waterloo spring 2026 orthophoto, layer 44. The curb
// opening is narrower than the pad on the house side of the sidewalk.
// The east verge tapers by ~0.4 m from curb to walk (also visible in
// August 2023, layer 8). Hold that width across the sidewalk.
// Carry a 20 cm curb strip past the joint to meet the rasterized asphalt.
function point(u:number,v:number):Pt{
  return [1247.5+.9*u+.435*v,-258.49-.435*u+.9*v]
}
export const brickerDrive:Ring=[
  [-2.77,-3.62],[2.07,-3.62],[2.07,-3.42],[2.47,-1],[2.47,.58],[3.65,.58],
  [3.65,4.62],[-2.54,4.87],[-2.54,.58],[-2.77,.58]
].map(([u,v])=>point(u,v))

export function onBrickerDrive(x:number,z:number){
  return x>1243&&x<1254&&z> -263&&z< -252&&inRing(x,z,brickerDrive)
}

// Continue the Clayfield curb through the opening. Its face at v=-3.26
// puts the gutter toe at the asphalt joint and the ramps outside the drive.
export function brickerEntrance(line:Ring){
  const end=line.at(-1)
  if(!end||end[0]!==1240.58||end[1]!==-258.76)return
  const face=(u:number)=>point(u,-3.26)
  const west=face(-2.77),east=face(2.07)
  return {
    before:[...line,face(-3.89),west],
    flush:[west,east],
    after:[east,face(3.19),face(6),face(10)]
  }
}

export const brickerPanels=`
if(p.x>1242.&&p.x<1254.&&p.y> -263.&&p.y< -252.){
  vec2 uv=mat2(.9,.435,-.435,.9)*(p-vec2(1247.5,-258.49));
  // May 2025 frontage: keep the sidewalk joints continuous across the flare.
  // Sample both courses before blending so derivatives stay local at the joint.
  float crossing=1.-smoothstep(.89,.91,abs(uv.y));
  float panels=concreteSlabs(uv+vec2(.65,.9),1.8);
  float apron=concreteSlabs(vec2(uv.x+.65,abs(uv.y)-.9),2.72);
  float frontage=1.-smoothstep(3.58,3.62,abs(uv.x+.65));
  float weight=max(driveway,frontage*crossing);
  walk=mix(walk,vec3(.578,.564,.527)*mix(apron,panels,crossing),weight);
}
`
