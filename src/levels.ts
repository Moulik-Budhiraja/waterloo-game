import {piStops,piRise} from './perimeter-plan.ts'
import {facultySection} from './faculty-plan.ts'
import {wmrcDeck,wmrcPublic} from './city-wmrc-plan.ts'
import {revPublic,revRise} from './city-rev-plan.ts'
import {westHeight,westLevels} from './west-plan.ts'
import {libraryLevel,porterStops} from './porter-plan.ts'
import {couttsLevel} from './coutts-plan.ts'
import {alHeights} from './arts-plan.ts'
import {healthHeight,healthPlace} from './health-plan.ts'
import {sixMapped,sixRise} from './eng-six-plan.ts'
import {eastSection,eastLevel,eastFloors} from './eng-east-plan.ts'
import {qHeights,qStops} from './quantum-plan.ts'
import {mcHeights} from './math-plan.ts'
import {dcElevations,dcPlace} from './davis-plan.ts'
import {studentHeights,athleticHeights,slcPublic} from './union-plan.ts'
import type {Block} from './data.ts'
import type {Layout} from './layout.ts'
import {clamp} from './geo.ts'

export const storyHeight=(b:Block)=>b.ref==='EC5'?4.77:b.ref==='PI'?piRise:facultySection(b)?.stops?.[1]??(b.ref==='LIB'?libraryLevel[3]:b.shop?3.84:b.ref==='SLC'?4.98:b.ref==='PSE'||b.ref==='E5'?5.95:b.ref==='QNC'?qHeights[2]:dcPlace(b.ref)?dcElevations[2]:clamp(b.h/Math.max(b.levels,1),3.45,5.7))
export const entranceLevel=(l:Layout)=>l.b.ref==='RCH'?3:l.b.ref==='LIB'||l.b.ref==='PAC'||l.b.ref==='E5'||l.b.ref==='CGR'&&l.b.levels===4||l.b.ref==='UTD'&&westLevels(l.b.id)?.includes(2)?2:1
export const stopHeight=(l:Layout,floor:number)=>{
  const b=l.b
  if(b.ref==='EC5')return 4.77*(floor-1)
  if(b.ref==='PI')return piStops[floor-1]
  const wing=eastSection(b)
  if(wing)return eastLevel(wing,floor)
  const stops=facultySection(b)?.stops
  if(stops&&floor>=1)return stops[floor-1]
  if(wmrcPublic(b))return floor===1?0:wmrcDeck-b.base
  if(revPublic(b))return floor===1?0:floor===2?revRise:7.391
  const h=westHeight(b.id,floor)
  if(h!==undefined)return h
  if(b.ref==='RCH')return couttsLevel[floor]
  if(b.ref==='AL')return alHeights[floor]
  if(healthPlace(b.ref))return healthHeight(b.ref,floor)
  if(b.ref==='QNC')return qHeights[floor]
  if(b.ref==='MC')return mcHeights[floor]
  if(dcPlace(b.ref))return dcElevations[floor]
  if(slcPublic(b.ref))return (b.ref==='PAC'?athleticHeights:studentHeights)[floor]
  if(sixMapped(l))return (floor-1)*sixRise
  if(b.ref==='E5'||b.ref==='PSE')return (b.ref==='PSE'?4.48:0)+(floor===1?-4.48:4.43*(floor-2))
  if(b.ref==='LIB')return libraryLevel[floor]
  if(floor===0)return -4.25
  return floor===1?0:storyHeight(b)+(b.h-storyHeight(b))*(floor-2)/Math.max(1,b.levels-1)
}
export const storeys=(l:Layout)=>{
  const b=l.b
  const wing=eastSection(b)
  if(wing)return eastFloors(wing)
  const stops=facultySection(b)?.stops
  if(stops)return stops.slice(1).map((_,i)=>i+1)
  if(b.publicLevels)return Array.from({length:b.publicLevels},(_,i)=>i+1)
  const floors=westLevels(b.id)
  if(floors)return floors
  if(b.ref==='AL')return [0,1,2]
  if(b.ref==='QNC')return qStops
  if(b.ref==='LIB')return porterStops
  if(b.ref==='PAC'||b.ref==='CIM')return [1,2,3]
  if(b.ref==='DC'||b.ref==='SLC')return [0,1,2,3]
  if(['MC','EC5','E5','PSE','E6','STC','M3','EIT','HH','EV3','NH','SCH','TC','AL','RCH','DWE','CPH','E2','E3','PHY','B1','B2','C2','ML','PAS','EV1','EV2','ESC','BMH','HLTH','LHI'].includes(b.ref||''))return Array.from({length:Math.max(1,b.levels)},(_,i)=>i+1)
  return [1]
}
