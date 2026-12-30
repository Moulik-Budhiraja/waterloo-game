import type {Vec} from '../furniture-asset-contract/index.ts'

/** All figures are in the cabinet frame, with the rear at zero. */
export function kitchen(side:number,cut:Vec,plates=4){
 const [width,thickness,depth]=cut,centre=290
 const bearing=[(480-width)/2,(400-depth)/2]
 const margins=[(600-480)/2,centre-200,600-centre-200]
 const dirty=side*110,clean=-dirty,radius=100
 const load=320*plates,top=800+20*plates
 const passes=[dirty,clean].map(x=>({
  x,wall:220-Math.abs(x)-radius,slot:Math.abs(x)-radius-8,
  // 20 mm stack headroom allows a plate to lift above the runoff slot.
  headroom:900-top,load
 }))
 const valid=Math.abs(side)===1&&width===450&&depth===370&&thickness===30&&
  Number.isInteger(plates)&&plates>=0&&passes.every(p=>p.wall>=0&&p.slot>=0&&p.headroom>=20&&p.load<=1280)
 return {valid,passes,top,load,bearing,margins,cut,lever:side*140,drain:[0,720,centre],base:[0,900,60]}
}

export function alcove(hand:number){
 return {side:1524-1517.65,back:762-758.825,service:hand,scribe:-hand}
}
