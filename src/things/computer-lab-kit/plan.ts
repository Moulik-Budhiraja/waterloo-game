import type {Room} from '../../room.ts'
import {InstancedMesh,Matrix4} from 'three'

export const owner='computer-lab-kit'
const base=owner+'/CPH/1/1346/'
const cycle=['cad','code','terminal','idle','cad','terminal','code','cad','idle','code']
export const tiles=['code','terminal','cad','chart','orders']
function pollock(){
 const items=[],yaw=-Math.PI/2
 let fixed=0
 for(const [bank,z,n] of [['north',238.079,3],['centre',245.454,10],['south',252.829,3]] as const){
  for(let row=0;row<10;row++){
   const id=base+bank+'/'+row+'/',x=131.315-(row+.5)*1.527,y=row*.253
   items.push({id:id+'row',model:'row'+n,x,y,z,yaw})
   for(let j=0;j<n;j++){
    const laptop=n===10&&row<4
    const screen=laptop?'':cycle[fixed%10],tile=tiles.indexOf(screen)*2+(Math.floor(fixed/10)%2)
    items.push({id:id+j,model:laptop?'portable':'fixed',x,y,z:z+(j-(n-1)*.5)*.946,yaw,screen,tile})
    if(!laptop)fixed++
   }
  }
 }
 items.push({id:base+'front/roll',model:'roll',x:134.901,y:0,z:245.454,yaw})
 for(const offset of [-.458,.458])items.push({id:base+'front/'+(offset<0?'left':'right'),model:'projector',x:134.901-3.896,y:0,z:245.454+offset,yaw})
 return Object.freeze({building:'CPH',level:1,room:'1346',fixed,portable:40,confidence:'survey layout, inferred equipment',
  evidence:'https://uwaterloo.ca/engineering-computing/computer-labs/rooms/multi-media-carl-pollock-hall-1346',
  items:Object.freeze(items.map(item=>Object.freeze(item)))})
}
export const plan=pollock()
export type Placement=typeof plan.items[number]
export function labPlan(building:string,level:number,room:string){
 if(building==='CPH'&&level===1&&room==='1346')return plan
}

// Vertex IDs survive relocation of sign indices. No survey matrix is modified.
type Legacy={ranges:[number,number][],displays:Matrix4[],available:boolean,sync?:()=>void}
export const legacy=new WeakMap<Room,Legacy>()
export function tag(room:Room){
 let data=legacy.get(room)
 if(!data){data={ranges:[],displays:[],available:true};legacy.set(room,data)}
 const start=room.m.kinds.length
 return ()=>data.ranges.push([start,room.m.kinds.length])
}
export function swap(room:Room){
 const data=legacy.get(room)!,index=room.body?.index
 const mesh=room.group.children.find(m=>m.name==='display')
 if(!(mesh instanceof InstancedMesh)||!index||data.displays.length!==120)throw Error('Missing Pollock originals')
 const saved=new Map<number,Matrix4>(),matrix=new Matrix4()
 for(let i=0;i<mesh.count;i++){
  mesh.getMatrixAt(i,matrix)
  if(data.displays.some(m=>m.elements.every((v,j)=>Math.fround(v)===matrix.elements[j])))saved.set(i,matrix.clone())
 }
 if(saved.size!==120)throw Error('Display inventory changed')
 const indices:number[]=[],values:number[]=[]
 const marked=new Uint8Array(room.body!.attributes.position.count)
 for(const [a,b] of data.ranges)marked.fill(1,a,b)
 for(let i=0;i<index.count;i++)if(marked[index.getX(i)]){indices.push(i);values.push(index.getX(i))}
 if(!indices.length)throw Error('No desk ranges')
 const zero=new Matrix4().makeScale(0,0,0)
 const setOriginalDraws=(on:boolean)=>{
  for(const [i,m] of saved)mesh.setMatrixAt(i,on?m:zero)
  mesh.instanceMatrix.needsUpdate=true
  indices.forEach((i,j)=>index.setX(i,on?values[j]:0))
  index.needsUpdate=true
 }
 setOriginalDraws(false)
 return ()=>{setOriginalDraws(true);data.available=true;data.sync?.()}
}
