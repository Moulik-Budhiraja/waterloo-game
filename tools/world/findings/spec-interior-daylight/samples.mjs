// Arithmetic for the five deterministic player pins, independent of the room renderer.
import {observer} from '../../../../src/things/sun-moon-ephemeris/index.ts'
import {position} from '../../../../src/things/sun-moon-ephemeris/orbits.ts'
import {resolveLighting} from '../../../../src/things/time-of-day-lighting/index.ts'
const point={x:338.698588,y:8.34,z:-259.143254}
const {latitude,longitude}=observer(point)
for(const [time,cloud] of [['13:24',0],['13:24',1],['20:45',0],['21:42',0],['23:00',0]]){
  const instant=Date.parse('2026-06-21T'+time+':00-04:00')
  const {sun,moonDirection,moonPhase}=position(instant,latitude,longitude)
  const {altitudeDeg,D,K}=resolveLighting({point,instant,cloud,sun,moonDirection,moonPhase,
    skyGeneration:1,environmentRevision:1,flash:0,snowDepthM:0,zenithRGB:[0,0,0],horizonRGB:[0,0,0]})
  console.log(time,cloud,...[altitudeDeg,D,K,.2*K,.2*K+.12].map(n=>n.toFixed(6)))
}
