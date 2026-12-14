import {boxRing,clamp,local,type Ring,type Pt} from './geo.ts'
import {east,green,inEast,pacAt,unionLocal,unionGrade,third} from './union-plan.ts'

// The new east façade follows one grid from the south corner of the
// marketplace to the climbing gym. Distances refer to the glazing line.
export const lifeColumns=[70.106,63.399,60.917,54.406,51.921,47.436,42.942,39.451,33.946,27.435,24.954,20.458,15.966,10.465,6.976,4.5,-2.008,-6.506,-11.009,-13.485,-19.991,-23.481,-28.981,-31.469,-37.979,-41.454,-45.901]
export const lifeOutline:Ring=[
  [-6.492,77.865],[-6.492,70.218],[0,70.218],[0,33.946],[0,27.435],
  [0,4.5],[0,-31.469],[0,-45.901],[-2.752,-45.901],[-2.752,-60.124],[-6.428,-60.124]
]
export const lifeCorner:Ring=[[-11.619,77.657],[-10.234,78.917],[-9.171,77.865]]
export const lifeFace=lifeOutline.map(p=>green(...p))
export const lifeGates:[number,number,number][]=[
  [19,-3.096,2.068],[20,66.266,2.065],[21,30.688,2.057],[23,1.247,2.057],[24,-34.718,2.057]
]
export const lifeDoors=lifeGates.map(([i,v,w])=>[i,Math.abs(v-lifeOutline[i-18][i===19?0:1]),w])
// The plaza has a surveyed row of lighted bollards by the glazed bays.
// Keep procedural path lights out of this small area, including the bridge.
export function lifeWalk(x:number,z:number){
  if(x< -285&&x> -398&&z< -156&&z> -242){
    const [u,v]=pacAt(x,z)
    if(u> -86&&u< -43&&v>=11&&v<47)return true
  }
  if(x< -294||x> -167||z< -338||z> -150)return false
  const [u,v]=inEast(...unionLocal(x,z))
  return u>-.37&&u<41&&v> -60&&v<101
}
export const lifeAxis=30.689
export const lifeSupports=[10.825,20.845,30.865,40.885]
export const lifeTop=14.772
export const lifeRoof=5.821
export const lifeSill=6.032
export const lifeHead=4.908
// Each fin straddles the window line. Depths shorten around the bridge.
export const lifeFin=(v:number)=>({
  out:.75,d:v>33.9&&v<43?1.178:1.496,w:v===lifeColumns[0]?.419:.404,
  bottom:-.84,h:v>34?lifeHead:lifeSill
})
export const lifeProjection=2.691
export const lifeEnd=35.763
export const lifeNorth=-46.806
export const lifeArc:Pt=[-6.492,51.105]
export const lifeCentre=(r:number,a:number)=>local(...lifeArc,a,-r,0)
export const lifeCurve=(r:number,a:number,b:number,n:number):Ring=>
  Array.from({length:n+1},(_,i)=>lifeCentre(r,a+(b-a)*i/n))
export const lifeRing=(p:Ring)=>p.map(v=>east(...v))

// The green roof covers only the lower semicircular dining room. Behind it
// a crescent of double-height seating opens into the gallery above.
export const lifeGarden=lifeCurve(16.821,Math.PI/2,-Math.PI/2,36)
export const lifeLow=lifeRing([...lifeGarden,[0,34.284],[0,70.218],[-6.492,70.218]])
export const lifeRail:Ring=[
  [-6.492,67.926],...lifeCurve(16.968,1.491,.792,8),[-20.851,62.008],[-38.966,44.569],
  [-36.8,42.288],[-35.5,40.924],[-31.853,37.119],[-27.995,39.197],
  ...lifeCurve(24.343,-.525,-Math.PI/2,16)
]
export const lifeReturn:Ring=[[-6.492,34.284],[0,34.284]]
// The original offices form two parallel strips around the Great Hall.
// Its high windows and the flat roof outside them are not a second floor.
export const hallX=-58.12,hallZ=2.078
export const hallCut=boxRing(hallX,hallZ,18.596,19.926,0)
export const westStrip:Ring=[
  [-48.419,-12.067],[-44.324,-12.067],[-44.324,17.231],
  [-75.318,17.231],[-75.318,32.086],[-63.744,32.086],[-63.744,30.034],
  [-51.175,30.034],[-51.175,31.281],[-46.898,31.281],[-46.898,27.692],[-34.533,27.692]
]
export const officeStart=-34.469,officeEnd=-42.834,officeFall=-1.193
export const officeBlend=(x:number)=>clamp((officeStart-x)/(officeStart-officeEnd),0,1)
export const hallCover=(outer:Ring):Ring=>[
  ...outer.slice(44),...outer.slice(0,15),...westStrip.slice().reverse()
]
export const galleryFirst=14
export const lifeGallery=(outer:Ring):Ring=>[
  ...outer.slice(galleryFirst,19),...lifeRing([...lifeRail,...lifeReturn]),...outer.slice(21,45),...westStrip
]
export const lifeAtrium=lifeRing([...lifeRail,...lifeGarden.slice(1).reverse()])
export const lifeWindow=lifeCurve(21.637,.216,-1.319,19)
// The original third floor by Lounge on 3 retained its lower roof
// and two short returns behind the curved window. The tall glazed wing
// over the green was built later. The two meet just inside the Nest.
export const loftDeck=14.934-unionGrade
export const loftClear=loftDeck-third-.226
const loftBack:Ring=[
  [-33.389,-20.057],[-33.389,-12.392],[-42.627,-12.392],[-42.627,-7.121],
  [-44.227,-7.121],[-44.227,14.194],[-42.375,14.194],[-42.375,18.471],
  [-33.612,18.471],[-33.612,9.97]
]
const westEdge:Ring=[...loftBack,...lifeRing(lifeWindow)]
const tie=lifeRing([[-13.631,27.057],[-6.348,27.057],[-6.348,lifeEnd]])
export const lifeUpper:Ring=[
  [lifeProjection,lifeEnd],[lifeProjection,lifeNorth],[-2.752,lifeNorth]
]
const corner=lifeRing(lifeUpper)
export const lifeLoft=(p:Ring):Ring=>[...p.slice(34,42),...westEdge]
export const lifeTower=(p:Ring):Ring=>[...corner,...p.slice(27,35),westEdge.at(-1)!,...tie]
export const lifeThird=(p:Ring):Ring=>[...corner,...p.slice(27,42),...westEdge,...tie]
export const lifeOldRoof=(p:Ring):Ring=>[
  ...p.slice(41,45),...westStrip,...p.slice(galleryFirst,19),
  ...lifeRing([...lifeGarden,[-6.492,30.056]]),...westEdge.slice().reverse()
]
