import {local,type Pt,type Ring} from './geo.ts'

// The western court meets the 300s, the two lower approaches and the
// Engineering 2 and Douglas Wright links meet the 200s. The bottom of
// Theatre 101 is a further level down.
export const couttsOrigin:Pt=[103.1810566,-30.3036775],couttsYaw=.45914
export const couttsWorld=(x:number,z:number)=>local(...couttsOrigin,couttsYaw,x,z)
export const couttsLocal=(x:number,z:number)=>local(0,0,-couttsYaw,x-couttsOrigin[0],z-couttsOrigin[1])
export const couttsLevel=[-10.833,-7.064,-3.556,0,4.722]
export const couttsGrade=5.011,axis=-.756

const back:Ring=[]
for(let j=0;j<=18;j++){
  const a=.9943-1.9886*j/18
  back.push([10.702+21.235*Math.cos(a),axis+20.485*Math.sin(a)])
}
const end:Ring=[]
for(let j=0;j<=10;j++){
  const a=Math.PI*(j/10-.5)
  end.push([-29.08-3.265*Math.cos(a),axis+3.287*Math.sin(a)])
}
// The two doors either side of the rounded bay sit back under the end
// landings of the stair towers. They open into the transverse passages.
export const couttsOutline:Ring=[
  [-21.733,-19.622],[-21.733,-12.246],[-26.872,-12.246],[-26.872,-9.021],
  [-25.174,-9.021],[-25.174,-7.005],[-29.303,-7.005],[-29.303,-4.043],
  ...end,[-29.303,2.531],[-29.303,5.493],[-25.174,5.493],[-25.174,7.509],
  [-26.872,7.509],[-26.872,10.734],[-21.733,10.734],[-21.733,18.11],
  [-9.78,18.11],[-9.78,20.804],[-5.801,20.804],[-5.801,18.11],[8.747,18.11],
  [8.747,17.126],[19.526,17.126],[20.036,18.094],[20.866,18.401],[21.883,17.995],
  ...back,[21.883,-19.507],[20.866,-19.913],[20.036,-19.606],[19.526,-18.638],
  [8.747,-18.638],[8.747,-19.622],[-5.801,-19.622],[-5.801,-22.316],[-9.78,-22.316],[-9.78,-19.622]
]
// The two ground-level entry recesses bridge over the lower stairs.
// Both basement plans have continuous landings right under those doors.
export const couttsBelow:Ring=[
  ...couttsOutline.slice(0,3),[-26.872,-6.713],[-29.303,-6.713],[-29.303,-4.043],
  ...end,[-29.303,2.531],[-29.303,5.201],[-26.872,5.201],...couttsOutline.slice(end.length+12)
]
export const aboveLanding=(edge:number)=>edge>=3&&edge<=5||edge>=end.length+9&&edge<=end.length+11
export const couttsDoors:[number,number,number][]=[
  [4,1.115,1.537],[couttsOutline.length-2,1.211,1.856],
  [end.length+10,.898,1.537],
  [end.length+16,1.481,1.856]
]
export const couttsLift:Pt=[7.32,4.292]
