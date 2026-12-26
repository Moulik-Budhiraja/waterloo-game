// Count current model inputs. This is a quarterly sample, not a station record.
import {createClock} from '../../../../src/things/game-clock/index.ts'
import {makePlan,hour} from '../../../../src/things/weather-system/plan.ts'
import {sample} from '../../../../src/things/weather-system/sample.ts'
import {draw} from '../../../../src/things/weather-system/climate.ts'
import {key} from '../../../../src/things/game-clock/calendar.ts'

const clock=createClock(Date.UTC(2025,11,1,5)),seed=17
const counts={hours:0,atLeastHalf:0,full:0}
for(let d=key('2025-12-01');d<key('2026-03-01');d++){
  const plan=makePlan(clock,seed,d,(day,i)=>draw(seed,day,i))
  for(let t=plan.start;t<plan.end;t+=hour){
    const {cloud}=sample(plan,t)
    counts.hours++
    counts.atLeastHalf+=Number(cloud>=.5)
    counts.full+=Number(cloud===1)
  }
}
clock.stop()
console.log(counts)
