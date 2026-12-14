import {local,type Ring,type Pt} from './geo.ts'
import {east,green} from './union-plan.ts'

// The new east façade follows one grid from the south corner of the
// marketplace to the climbing gym. Distances refer to the glazing line.
export const lifeColumns=[70.106,63.399,60.917,54.406,51.921,47.436,42.942,39.451,33.946,27.435,24.954,20.458,15.966,10.465,6.976,4.5,-2.008,-6.506,-11.009,-13.485,-19.991,-23.481,-28.981,-31.469,-37.979,-41.454,-45.901]
export const lifeOutline:Ring=[
  [-6.492,76.344],[-6.492,70.218],[0,70.218],[0,33.946],[0,27.435],
  [0,4.5],[0,-31.469],[0,-45.901],[-2.752,-45.901],[-2.752,-60.124],[-6.428,-60.124]
]
export const lifeFace=lifeOutline.map(p=>green(...p))
export const lifeGates:[number,number,number][]=[
  [19,-3.096,2.068],[20,66.266,2.065],[21,30.688,2.057],[23,1.247,2.057],[24,-34.718,2.057]
]
export const lifeDoors=lifeGates.map(([i,v,w])=>[i,Math.abs(v-lifeOutline[i-18][i===19?0:1]),w])
export const lifeAxis=30.689
export const lifeSupports=[10.825,20.845,30.865,40.885]
export const lifeTop=14.772
export const lifeRoof=5.821
export const lifeSill=6.032
export const lifeHead=4.908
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
  [-6.492,67.926],...lifeCurve(16.968,1.491,.792,8),[-20.851,62.008],[-35.951,46.672],
  [-37.284,44.158],[-35.752,40.149],[-32.813,37.078],[-28.44,39.303],
  ...lifeCurve(24.343,-.525,-Math.PI/2,16)
]
export const lifeReturn:Ring=[[-6.492,34.284],[0,34.284]]
export const lifeGallery=(outer:Ring):Ring=>[
  ...outer.slice(0,19),...lifeRing([...lifeRail,...lifeReturn]),...outer.slice(21)
]
export const lifeAtrium=lifeRing([...lifeRail,...lifeGarden.slice(1).reverse()])
export const lifeWindow=lifeCurve(21.637,.216,-1.319,19)
export const lifeWest:Ring=[
  [-40.518,31.741],[-38.679,33.601],[-47.211,42.495],[-44.997,44.641],
  [-49.421,49.061],[-46.539,52.018],[-46.865,54.011],[-42.88,57.973],
  [-35.974,65.49],[-30.634,70.906],[-24.793,65.029],[-30.986,58.614],
  ...lifeWindow,[-13.631,27.057],[-6.348,27.057],[-6.348,lifeEnd]
]
export const lifeUpper:Ring=[
  [lifeProjection,lifeEnd],[lifeProjection,lifeNorth],[-2.752,lifeNorth]
]
export const lifeThird=(p:Ring):Ring=>[
  ...lifeRing(lifeUpper),...p.slice(27,36),...lifeRing(lifeWest)
]
export const lifeOldRoof=(p:Ring):Ring=>[
  ...p.slice(35),...p.slice(0,19),...lifeRing([...lifeGarden,[-6.492,30.056],...lifeWindow.slice().reverse(),...lifeWest.slice(0,12).reverse()])
]
