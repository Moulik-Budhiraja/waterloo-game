import type {Layout,Plan} from './layout.ts'
import {local,type Pt,type Ring} from './geo.ts'
import {entry} from './west-openings.ts'

// The 2023 HS drawings share one survey grid. The original clinic and
// the lobby spine turn thirty degrees from the wing facing the car park.
export const hs=43250611,hsYaw=.190221,hsOrigin:Pt=[-327.174,-28.8],hsBase=.382,hsRise=4.109
export const hsWorld=(x:number,z:number)=>local(...hsOrigin,hsYaw,x,z)
export const hsLocal=(x:number,z:number)=>local(0,0,-hsYaw,x-hsOrigin[0],z-hsOrigin[1])
export const hsAngle=-Math.PI/6
export const pondAt=(u:number,v:number)=>local(0,0,hsAngle,u,v)
export const inPond=(x:number,z:number)=>local(0,0,-hsAngle,x,z)
export const eastEntry=pondAt(-7.911,-24.414),westEntry=pondAt(-24.136,-21.699)
export const hsDoors:[number,number,number][]=[[...eastEntry,2.836],[...westEntry,2.717]]

// The ground floor steps back under the cantilever at both entrances.
// Using the outline of the roof would close the two approach paths.
export const hsGround:Ring=[
  [-29.577,-18.328],[-29.577,-12.187],[-32.357,-12.187],[-32.357,-6.181],
  [-29.577,-6.181],[-29.577,.069],[-22.821,.069],[-22.821,1.999],
  [21.98,1.999],[21.98,.069],[29.587,.069],[29.587,-14.009],
  [1.32,-14.009],[1.32,-23.651],pondAt(-7.911,-21.635),pondAt(-7.911,-28.509),
  pondAt(6.646,-28.509),pondAt(6.646,-33.058),pondAt(7.412,-33.058),pondAt(7.412,-38.48),
  pondAt(8.403,-38.48),pondAt(8.403,-46.091),pondAt(-7.922,-46.091),
  pondAt(-7.922,-52.919),pondAt(-19.423,-52.919),pondAt(-19.423,-46.091),
  pondAt(-39.96,-46.091),pondAt(-39.96,-36.529),pondAt(-35.996,-36.529),
  pondAt(-35.996,-29.613),pondAt(-19.84,-29.613),pondAt(-19.84,-26.078),
  pondAt(-24.136,-26.078),pondAt(-24.136,-17.522),
  [-17.721,-27.242],[-17.721,-18.328]
]

// The second floor south wall stops at the white stair tower. The
// meeting room above the entry court reaches the east face of the wing.
export const hsUpper:Ring=[
  [-29.577,-18.328],[-29.577,-12.187],[-32.357,-12.187],[-32.357,-6.181],
  [-28.515,-6.181],[-28.515,-6.589],[13.746,-6.589],[13.746,-18.328],
  [1.539,-18.328],[1.539,-19.218],pondAt(-7.717,-17.743),pondAt(-7.717,-32.344),
  pondAt(-19.87,-32.344),pondAt(-19.87,-26.078),pondAt(-24.136,-26.078),
  pondAt(-24.136,-17.522),pondAt(-17.346,-17.522),[-6.249,-18.328]
]
export const hsLevels=[1,2]
export function hsEntries(l:Layout,plan:Plan){
  l.origin=hsOrigin;l.yaw=hsYaw
  l.shellLimits=()=>[hsBase-4,hsBase+hsRise]
  for(const [x,z,w] of hsDoors)entry(l,plan,hsWorld(x,z),w)
  return !!l.doors.length
}
