import {local,type Pt,type Ring} from './geo.ts'
import {court,seagram,seagramRing,servery} from './park-plan.ts'
import {visitorId} from './park-lake-plan.ts'
export {servery}

export const tennisHall=193325266,curlingHall=151955106,stadiumHall=147781148
export const bubble=court(868.11,30.035,-1.1024875093720456,109.376,31.864)
export const domeSurvey:Ring=[[907.03,71.68],[857.65,-25.91],[829.19,-11.61],[878.56,85.99]]
// The mechanical plant, enclosed passage, arrival lobby and clubhouse
// share the same south wall. Measured from the 2026 aerial in the
// longitudinal frame of the air-supported hall.
export const annex:Ring=[
  [54.688,10.51],[61.62,10.51],[61.62,2.258],[58.477,2.258],
  [58.477,-4.996],[65.59,-4.996],[65.59,-8.36],[68.936,-8.36],
  [68.936,-25.287],[59.08,-25.287],[59.08,-11.459],[54.688,-11.459]
]
export const clubFootprint:Ring=[
  [54.688,-15.932],[-54.688,-15.932],[-54.688,15.932],[54.688,15.932],...annex
].map(([x,z])=>bubble.at(x,z))
export const tennisGate=bubble.at(65.59,-6.682)
export const indoorCourts=Array.from({length:6},(_,i)=>(i-2.5)*17.727)
export const rinkSheet=Array.from({length:6},(_,i)=>-4.665+i*5.135)
export const graniteCenter=4.361
export const stadiumGym=court(...seagram.at(21.477,-89.773),seagram.yaw,32.566,20.794)
export const stadiumWalls=seagramRing([
  [.169,-60.35],[55.337,-60.35],[55.337,-79.376],[37.76,-79.376],
  [37.76,-100.17],[5.194,-100.17],[5.194,-79.376],[-4.429,-79.376],
  [-4.429,-71.966],[.169,-71.966]
])
// Keep the room axes aligned with the intramural court, including the
// west entrance vestibule and team rooms in the low attached wing.
export const stadiumSurvey=seagramRing([
  [5.194,-100.17],[37.76,-100.17],[37.746,-79.376],[5.208,-79.376]
])
export const stadiumDoors=[seagram.at(-4.429,-75.671),seagram.at(27.753,-60.35)]
// Only the kitchen is enclosed. Surveyed eaves extend several metres
// over the open deck, entrances, and picnic tables on three sides.
export const serveryHall=143668911
export const kitchen=court(...servery.at(-4.112,1.392),servery.yaw,6.452,6.112)
export const kitchenWalls:Ring=[
  [-3.226,-3.056],[-3.226,3.056],[.971,3.056],[2.691,3.056],[3.226,3.056],[3.226,-3.056]
].map(([x,z])=>kitchen.at(x,z))
export const kitchenSurvey:Ring=[
  [-3.226,-3.056],[3.226,-3.056],[3.219,3.056],[-3.219,3.056]
].map(([x,z])=>kitchen.at(x,z))
export const kitchenDoor=kitchen.at(1.831,3.056)
export const deck:Ring=[
  [-9.475,-11.041],[15.043,-11.041],[15.043,4.91],[2.594,4.91],
  [2.594,7.706],[-10.142,7.706],[-10.142,-4.724],[-9.475,-4.724]
].map(([x,z])=>servery.at(x,z))
export const clubPlace=(id:number)=>id===tennisHall||id===curlingHall||id===stadiumHall||id===serveryHall||id===visitorId
export function localRoom(p:Pt,origin:Pt,yaw:number):Pt{
  return local(0,0,-yaw,p[0]-origin[0],p[1]-origin[1])
}
