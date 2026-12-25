import {stock} from './parts.ts'

export const desks=['compact','full','lift','right','left','gaming','secretary'] as const
export const chairs=['task','racer','kitchen'] as const
export type Desk=typeof desks[number]
export type Chair=typeof chairs[number]
// All intervals are in the room owner's work-edge frame, in mm. Open
// interiors make exact contact legal, including the rear edge of the sweep.
export type Box=readonly number[]
export type RoomFit={
  obstacles:readonly Box[], route:(side:number)=>boolean, gap:(x:number,z:number)=>number,
  rear:number, aisle:number, ceiling:number, wallTie?:boolean, trim?:number, pack?:number
}
export const depth={compact:550,full:650,lift:700,left:650,right:650,gaming:650,secretary:826}
export const seats={
  task:{half:250,out:250,pull:500,height:900,radius:225},
  racer:{half:340,out:340,pull:500,height:1240,radius:315},
  kitchen:{half:275,out:280,pull:470,height:850,radius:0}
}
export function overlap(a:Box,b:Box){
  return [0,1,2].every(i=>a[i]<b[i+3]&&b[i]<a[i+3])
}
export function wheels(chair:Chair){
  const {radius}=seats[chair]
  return Array.from({length:radius?5:0},(_,i)=>{
    const yaw=i*2*Math.PI/5,x=-radius*Math.sin(yaw),z=-radius*Math.cos(yaw)
    return {yaw,pivot:[x,75,z],patch:[x,0,z],axis:[Math.cos(yaw),0,-Math.sin(yaw)],allowance:25}
  })
}
export function candidate(desk:Desk,chair:Chair,room:RoomFit){
  const {half,out,pull,height}=seats[chair],axis=desk==='gaming'?200:0
  const parts=stock[desk].parts.map(p=>p.bounds)
  const contacts=parts.filter(b=>b[1]===0).flatMap(([x,,z,X,,Z])=>[[x,z],[x,Z],[X,z],[X,Z]])
  const casters=wheels(chair)
  for(const [x,,z] of casters.length?casters.map(w=>w.patch):[[-255,0,-260],[-255,0,260],[255,0,-260],[255,0,260]])
    contacts.push([x+axis,z-out],[x+axis,z-pull])
  const reasons:string[]=[]
  if(contacts.some(([x,z])=>{const g=room.gap(x,z);return !(g>=0&&g<=1)}))reasons.push('bearing')
  if(!(room.ceiling>=2000&&room.aisle>=900&&room.rear>=pull+out&&(desk==='secretary'?room.wallTie:(room.trim??0)>=20)))reasons.push('room')
  const sweep=[axis-half,0,-pull-out,axis+half,height,0]
  const knee=[axis-350,0,0,axis+350,710,500]
  const body=[axis-245,0,-out-200-(room.pack??0),axis+245,1600,200-out]
  const foot=[axis-180,0,-out,axis+180,155,580-out]
  const keep=[sweep,knee,body,foot,...parts]
  if(desk==='gaming')keep.push([-820,450,430,-600,710,550])
  if(room.obstacles.some(b=>b.length!==6||!b.every(Number.isFinite)||keep.some(k=>overlap(k,b))))reasons.push('occupied')
  if(parts.some(b=>[knee,body,foot].some(k=>overlap(k,b))))reasons.push('profile')
  const sides=(desk==='left'?[1,-1]:[-1,1]).filter(side=>{
    const x=axis+side*(half+350)
    const turn=[x-350,0,-700,x+350,2000,0]
    // The transfer joins the stance to the pan, including the leg swing
    // below the board. Never reserve the missing quadrant of the L.
    const transfer=[Math.min(axis,x)-245,0,Math.min(-700,body[2]),Math.max(axis,x)+245,1800,0]
    const legs=[Math.min(axis,x)-175,0,-530,Math.max(axis,x)+175,150,580-out]
    // Feet turn into the bay only after passing the end panel.
    legs[0]=axis-350; legs[3]=axis+350
    return room.route(side)&&![...parts,...room.obstacles].some(b=>[turn,transfer,legs].some(k=>overlap(k,b)))
  })
  if(!sides.length)reasons.push('exit')
  return {desk,chair,axis,out,half,limit:pull+out,casters,contacts,sweep,knee,body,sides,reasons,ok:!reasons.length}
}
export function catalogue(){
  return Object.keys(stock).sort().map(id=>({id,...structuredClone(stock[id as keyof typeof stock])}))
}
