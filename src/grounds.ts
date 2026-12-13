import {clamp,local} from './geo.ts'

// The fence along Columbia Street is the positive z side of the field.
const x=-622.376,z=-472.477,angle=.45477
export const warrior={
  x,z,angle,y:16.271,
  world:(u:number,v:number)=>local(x,z,angle,u,v),
  uv:(u:number,v:number)=>local(0,0,-angle,u-x,v-z)
}
export const grandstand={
  front:-39.432,rows:13,rise:.338,depth:.774,
  middle:.448,aisles:[-16.816,-8.536,9.432,17.712],
  left:-24.958,right:25.854
}
const g=grandstand
export function seatingHeight(x:number,z:number){
  const {front,depth,rows,rise,left,right}=g
  if(x>=left&&x<=right&&z<=front&&z>=front-rows*depth)return Math.min(rise*rows,(front-z)*rise/depth+rise*.49*clamp((front-z)*4,0,1))
  if(Math.abs(x-g.middle)<=9.775&&z<=front-rows*depth&&z> -54.611)return rows*rise
}
export function stadiumFloor(x:number,z:number){
  if(x< -721||x> -533||z< -567||z> -401)return
  const [u,v]=warrior.uv(x,z)
  const h=seatingHeight(u,v)
  if(h!==undefined)return warrior.y+h
  if(Math.abs(u)<=74.8&&Math.abs(v)<=35.761&&Math.abs(u)+Math.abs(v)<107.3)return warrior.y
}

export const icefieldEntrance={
  origin:[-524.991,-602.852],
  angle:.454562,
  world:(x:number,z:number)=>local(-524.991,-602.852,.454562,x,z),
  uv:(x:number,z:number)=>local(0,0,-.454562,x+524.991,z+602.852)
}
