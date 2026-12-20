import type {Room} from '../../room.ts'
import type {V} from '../../mesh.ts'

// Record the precise index interval at construction, including nested frames.
// These are authored illustrations. Only Stock may give a facing a sellable ID.
export type Display={key:string,kind:'shelf'|'table',at:V,yaw:number,start:number,end:number}
export type Rest={at:V,yaw:number,width:number,depth:number}
export const illustrations=new WeakMap<Room,Display[]>()
export const supports=new WeakMap<Room,Rest[]>()
function local(r:Room,x:number,y:number,z:number,a:number){
 const at=r.m.world(x,y,z),front=r.m.world(x,y,z+1)
 return {at,yaw:Math.atan2(front[0]-at[0],front[2]-at[2])+a}
}
export function display(r:Room,start:number,kind:Display['kind'],key:string,x:number,y:number,z:number,a=0){
 const rows=illustrations.get(r)??[]
 rows.push({...local(r,x,y,z,a),kind,key,start,end:r.m.indices.length})
 illustrations.set(r,rows)
}
export function table(r:Room,x:number,y:number,z:number,a:number,width:number,depth:number){
 const rows=supports.get(r)??[]
 rows.push({...local(r,x,y,z,a),width,depth})
 supports.set(r,rows)
}
// The one-sided snack artwork in tools/shop-art.mjs has six printed
// packages per occupied span. Keep every authored gap and shelf label.
// Exclude bakery, cereal and other mixed aisles without a product line.
export function snackFacing(r:Room,start:number,x:number,y:number,z:number,w:number,h:number,variant:number){
 if(w<6*.148+.014||h<.208||start===r.m.indices.length)return
 const step=(w-.014)/6
 for(let k=0;k<6;k++){
  const index=(variant*7+Math.floor((k+variant)/(variant+1))*3+6)%10
  display(r,k?r.m.indices.length:start,'shelf','foil-'+(1+index%4),x+(k-2.5)*step,y,z)
 }
}
