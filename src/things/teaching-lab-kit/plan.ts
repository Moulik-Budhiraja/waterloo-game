import {inRing,local,segments,type Pt,type Ring} from '../../geo.ts'
export const sizes={
 pane:[1.411,.01,2.218],cabinet:[1.1,.7,1.94],vice:[.34,.22,.19],fabrication:[1.5,.75,1.09],
 drill:[1.3,.85,2.08],mill:[1.55,1.2,2.18],lathe:[2.35,1.05,1.61],
 microscopy:[1.5,.75,1.546],electronics:[1.5,.75,1.12],wet:[1.5,.75,1.78],'wet-right':[1.5,.75,1.78],
 compact:[1.2,.52,2.18],ducted:[1.5,.85,2.35],filtered:[1.5,.85,2.18],sink:[1.2,.75,1.26],
 shower:[.7,.8,2.35],eyewash:[.46,.46,1.045],
 'sign-eye':[.21,.003,.297],'sign-restricted':[.21,.003,.297],'sign-machine':[.21,.003,.297],'sign-electrical':[.21,.003,.297]
}
export type Model=keyof typeof sizes
export type Rect={x:number,z:number,w:number,d:number}
export function capacity(width:number,requested:number){
 if(!Number.isFinite(width)||width<0||!Number.isSafeInteger(requested)||requested<0)throw RangeError('Invalid wall')
 return Math.min(requested,Math.floor(Math.floor(width*1000)/1600))
}
export function place(id:string,model:Model,x:number,z:number,yaw=0,y=0){
 const [width,depth,height]=sizes[model],side=Math.abs(Math.sin(yaw))>.5
 const machine=['drill','mill','lathe'].includes(model)
 const [u,v]=local(x,z,yaw,model==='eyewash'?-.1:0,depth/2+(machine?.6:.45))
 return {id,model,x,z,yaw,y,height,variant:'standard',source:'inferred',w:side?depth:width,d:side?width:depth,
  approach:{x:u,z:v,w:machine?(side?1.2:width):.9,d:machine?(side?width:1.2):.9},bottles:model.startsWith('wet')?11:0}
}
export type Placement=ReturnType<typeof place>
export function basement(fixture?:Model){
 const base='C2/0/'
 return [...(fixture?[place(base+'060/inspection',fixture,-64,17,Math.PI)]:[
  place(base+'060/west','microscopy',-65.85,18.30,Math.PI),place(base+'060/east','microscopy',-62.10,18.30,Math.PI)]),
  place(base+'072/hood','compact',-53.86,-15.62,Math.PI/2),
  place(base+'060/plate','sign-restricted',-66.135,12.837,Math.PI,1.52),
  place(base+'072/plate','sign-eye',-52.13,-14.337,0,1.52)]
}
export const intersects=(a:Rect,b:Rect)=>2*Math.abs(a.x-b.x)<a.w+b.w-1e-7&&2*Math.abs(a.z-b.z)<a.d+b.d-1e-7
type Request={city:string,building:string,level:number,room:string,polygon:Ring,doors:Rect[],windows:Rect[],
 forbidden:Rect[],holes:Rect[],date:string,use:'shop'|'wet'|'microscopy'|'electronics',inventory:Model[],seed:number,height:number,duct?:boolean}
// Corners alone miss narrow returns that cut into an otherwise clear rectangle.
function contains(poly:Ring,p:Rect){
 const w=p.w/2-1e-6,d=p.d/2-1e-6
 if(!inRing(p.x,p.z,poly))return false
 for(const [a,b] of segments(poly,true)){
  const x=a[0]-p.x,z=a[1]-p.z,u=b[0]-p.x,v=b[1]-p.z
  if(Math.min(x,u)<w&&Math.max(x,u)>-w&&Math.min(z,v)<d&&Math.max(z,v)>-d&&
    Math.abs(x*v-z*u)<w*Math.abs(v-z)+d*Math.abs(u-x))return false
 }
 return true
}
function connected(r:Request,ps:Placement[],obstacles:Rect[]){
 const goals=r.doors.map(({x,z})=>({x,z}))
 for(const p of ps)if(p.model==='shower'||p.model==='eyewash')goals.push(p.approach)
 const solids=[...obstacles,...ps]
 const seen=new Set<string>(),queue:Pt[]=[]
 function visit(i:number,j:number){
  const key=i+','+j
  if(seen.has(key))return
  seen.add(key)
  const cell={x:i/10,z:j/10,w:1.2,d:1.2}
  if(contains(r.polygon,cell)&&!solids.some(p=>intersects(p,cell)))queue.push([i,j])
 }
 const door=r.doors[0]
 for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
  if(Math.hypot(i,j)<=6.1)visit(Math.round(door.x*10)+i,Math.round(door.z*10)+j)
 }
 for(const [i,j] of queue){
  for(let k=goals.length-1;k>=0;k--)if(Math.hypot(i/10-goals[k].x,j/10-goals[k].z)<=.68)goals.splice(k,1)
  if(!goals.length)return true
  visit(i+1,j);visit(i-1,j);visit(i,j+1);visit(i,j-1)
 }
 return false
}
export function planLab(r:Request){
 const key=[r.city,r.building,r.level,r.room].join('/')+'/'
 const template:[Model,number,number,number?][]=r.use==='shop'?[['mill',-2.05,-1.7],['lathe',0,-1.7],['drill',2.1,-1.7]]:r.use==='wet'?[
  [r.duct?'ducted':'filtered',-1.65,-2],['sink',-.15,-2],['wet',1.35,-2],['eyewash',2.65,-2],['shower',2.55,1.9,Math.PI],['wet-right',-1.65,.55,Math.PI]
 ]:[[r.use,-1.6,-2],[r.use,0,-2],[r.use,1.6,-2],[r.use,-1.6,.6,Math.PI]]
 const order=r.inventory.length?r.inventory.map((m,i)=>place(key+i,m,0,0)):template.map(([m,x,z,a],i)=>place(key+i,m,x,z,a))
 const failed={placements:[],rejected:order}
 if(r.height<2.6||r.polygon.length<3||!Number.isFinite(r.height)||!r.doors.length||r.polygon.some(p=>!p.every(Number.isFinite)))return failed
 const obstacles=[...r.holes,...r.forbidden]
 const inside=(p:Rect)=>contains(r.polygon,p)
 const fits=(p:Placement)=>p.height<=r.height&&inside(p)&&inside(p.approach)&&
  !obstacles.some(o=>intersects(p,o)||intersects(p.approach,o))&&!r.doors.some(o=>intersects(p,o))
 const pair=(p:Placement,q:Placement)=>!intersects(p,q)&&!intersects(p,q.approach)&&!intersects(p.approach,q)
 const answer=(ps:Placement[])=>({placements:Object.freeze(ps.map(p=>Object.freeze(p))),rejected:[]})
 const x=r.polygon.map(p=>p[0]),z=r.polygon.map(p=>p[1])
 const grid:Pt[]=[]
 for(let i=Math.ceil(Math.min(...x)*20);i<=Math.max(...x)*20;i++)for(let j=Math.ceil(Math.min(...z)*20);j<=Math.max(...z)*20;j++)grid.push([i/20,j/20])
 grid.sort(([a,b],[c,d])=>a*a+b*b-c*c-d*d||a-c||b-d)
 const door=r.doors[0]
 const angles=[0,Math.PI/2,Math.PI,3*Math.PI/2].sort((a,b)=>
  door.x*(Math.sin(b)-Math.sin(a))+door.z*(Math.cos(b)-Math.cos(a))||a-b)
 if(!r.inventory.length){
  for(const a of angles)for(const [u,v] of grid){
   const ps=order.map(p=>place(p.id,p.model,...local(u,v,a,p.x,p.z),p.yaw+a))
   if(ps.every((p,i)=>fits(p)&&ps.slice(0,i).every(q=>pair(p,q)))&&connected(r,ps,obstacles))return answer(ps)
  }
  return failed
 }
 const options=order.map(p=>angles.flatMap(a=>grid.map(([x,z])=>place(p.id,p.model,x,z,a)).filter(fits)))
 options.sort((a,b)=>a.length-b.length||a[0]?.id.localeCompare(b[0]?.id))
 const chosen:Placement[]=[]
 function solve(i:number):boolean{
  if(i===options.length)return connected(r,chosen,obstacles)
  for(const p of options[i])if(chosen.every(q=>pair(p,q))){
   chosen.push(p)
   if(solve(i+1))return true
   chosen.pop()
  }
  return false
 }
 return solve(0)?answer(chosen):failed
}

export const production=['mill','mill','mill','lathe','drill'] as const
export function gallery(){
 const root='QNC/1/clean/'
 const row=Array.from({length:14},(_,i)=>place(root+'bay'+(i+1),'pane',-16.202+(i+.5)*1.449,-6.354,Math.PI,.951))
 // Clear the two perpendicular returns and the short rear divider.
 const centres=[-14.753,-11.855,-8.04,-3.38,-1.82,-.263,2.635]
 return row.concat(centres.map((x,i)=>place(root+'station'+(i+1),i%2?'electronics':'cabinet',x,
  i%2?-5.429:-5.68,Math.PI)))
}
export const hatch=()=>[place('E3/2/2121/vice','vice',61.773,109.685,Math.PI/2,.95)]
