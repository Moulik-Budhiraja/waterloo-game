import type {Wear} from '../material-library/catalog.ts'
import {ShapeUtils,Vector2} from 'three'
export type Point=[number,number]
export type Polygon=Point[]
export type Vec=[number,number,number]
export const floors=['hardwood','carpet','vinyl','linoleum','ceramic','concrete'] as const
export const profiles=[[184,19,89,19,100],[70,12,57,12,38],[89,14,64,14,76],[114,12,70,12,50]]
export const rect=(x:number,y:number,w:number,h:number):Polygon=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]
const mm=(p:Polygon)=>p.map(([x,y]):Point=>[x*1000,y*1000])
const cross=([x,y]:Point,[a,b]:Point,[u,v]:Point)=>(a-x)*(v-y)-(b-y)*(u-x)
export const area=(p:Polygon)=>p.reduce((s,a,i)=>s+cross([0,0],a,p[(i+1)%p.length]),0)/2
function valid(p:Polygon,key:string){
 if(p.length<3||Math.abs(area(p))<1e-7)throw Error(key)
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length]
  if(a[0]===b[0]&&a[1]===b[1])throw Error(key)
  for(let j=i+2;j<p.length;j++){
   if(!i&&j===p.length-1)continue
   const c=p[j],d=p[(j+1)%p.length]
   if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&
    [0,1].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))))throw Error(key)
  }
 }
 return area(p)<0?p.slice().reverse():p
}
export function convex(p:Polygon){
 if(p.every((a,i)=>cross(a,p[(i+1)%p.length],p[(i+2)%p.length])>=-1e-7))return [p]
 return ShapeUtils.triangulateShape(p.map(v=>new Vector2(...v)),[]).map(t=>t.map(i=>p[i]))
}
function half(p:Polygon,a:Point,b:Point){
 const out:Polygon=[]
 p.forEach((u,i)=>{
  const v=p[(i+1)%p.length],s=cross(a,b,u),t=cross(a,b,v)
  if(s>=-1e-7)out.push(u)
  if(s>1e-7&&t< -1e-7||s< -1e-7&&t>1e-7)out.push([u[0]+(v[0]-u[0])*s/(s-t),u[1]+(v[1]-u[1])*s/(s-t)])
 })
 return area(out)>1e-7?out:[]
}
function intersection(p:Polygon,c:Polygon){return c.reduce((q,a,i)=>half(q,a,c[(i+1)%c.length]),p)}
export function subtract(p:Polygon,c:Polygon){
 if(!intersection(p,c).length)return [p]
 const result:Polygon[]=[]
 c.forEach((a,i)=>{
  const b=c[(i+1)%c.length],outer=half(p,b,a)
  if(outer.length)result.push(outer)
  p=half(p,a,b)
 })
 return result
}
export function split(length:number,stock=3657.6){
 if(!Number.isFinite(length)||length<50)throw Error('short run')
 const n=Math.floor(length/stock),left=length-n*stock,r=Array<number>(n).fill(stock)
 if(left>1e-7&&left<50-1e-7)r.splice(-1,1,(stock+left)/2,(stock+left)/2)
 else if(left>=50-1e-7)r.push(left)
 return r
}
type Substrate='plaster'|'drywall'
type Cover='neutral'|'sage'|'clay'|'paper'
export type Run='wall'|'back'|'floor'|'ceiling'|'trim'|'door'
export type Plan={
 wearByRun?:Partial<Record<Run,Wear>>,runIds?:Partial<Record<Run,string>>,
 revision?:string,city:string,building:string,level:string,room:string,edge:string,neighbour?:string,origin:Vec,yaw:number,
 outline:Polygon,holes:Polygon[],length:number,height:number,plenum:number,use:string,year?:number,seed:number,
 surfaces:('floor'|'wall'|'ceiling')[],openings:{x:number,type:'large'|'compact'|'fold',hand:'left'|'right',swing:'in'|'out',height?:number,leaf?:'panelled'|'flush'|'bifold',painted?:boolean}[],
 corners?:{front?:Point,back?:Point},wallCuts?:Polygon[],lights?:Polygon[],frame?:string[],support?:number,transition?:Polygon,traffic?:[Point,Point],
 floor:typeof floors[number],ceiling:'rect'|'square'|'smooth'|'popcorn',era:0|1|2|3,crown:boolean,
 substrate:Substrate,back?:Substrate,cover:Cover,backCover?:Cover,wear:'used'|'clean'|'worn'
}
export function fixture():Plan{
 return {city:'Waterloo',building:'fixture',level:'ground',room:'bay',edge:'north',origin:[57.8,5.407,55.1],yaw:0,
 outline:rect(-1.8288,0,3.6576,2.4384),holes:[],length:3.6576,height:2.4384,plenum:.2,use:'home',year:1938,seed:37,
 surfaces:['wall','floor','ceiling'],openings:[{x:.8128,type:'large',hand:'left',swing:'in'}],support:.2,
 floor:'hardwood',ceiling:'rect',era:0,crown:true,substrate:'drywall',cover:'neutral',wear:'used'}
}
function freeze<T>(v:T):T{
 if(v&&typeof v==='object'){for(const x of Object.values(v))freeze(x);Object.freeze(v)}
 return v
}
export type Solid={key:string,id:string,finish:string,polygon:Polygon,lo:number,hi:number,horizontal:boolean,mass:number}
export type Trim={id:string,kind:'base'|'crown'|'casing',side:number,start:Point,along:Point,across:Point,length:number,ma:number,mb:number}
export function planShell(input:Plan){
 const p=structuredClone(input)
 JSON.stringify(p,(_,v)=>{if(typeof v==='number'&&!Number.isFinite(v))throw Error('nonfinite part');return v})
 if(![p.city,p.building,p.level,p.room,p.edge,p.use,p.neighbour??p.room].every(x=>x?.trim()&&!x.includes('\0'))||p.seed!==(p.seed>>>0)||p.origin.length!==3||
  p.room===p.neighbour||!p.surfaces.length||new Set(p.surfaces).size!==p.surfaces.length||!floors.includes(p.floor)||!profiles[p.era])throw Error('identity or assignment')
 if(![p.length,p.height,p.yaw,p.plenum,...p.origin].every(Number.isFinite)||!['rect','square','smooth','popcorn'].includes(p.ceiling)||
  ![p.substrate,p.back??p.substrate].every(k=>['plaster','drywall'].includes(k))||![p.cover,p.backCover??p.cover].every(k=>['neutral','sage','clay','paper'].includes(k))||
  !p.surfaces.every(k=>['wall','ceiling','floor'].includes(k))||!['clean','used','worn'].includes(p.wear))throw Error('finish or dimension')
 for(const pair of [p.corners?.front,p.corners?.back])if(pair&&pair.some(angle=>angle<=0||angle>Math.PI))throw Error('invalid inside corner')
  if(Object.values(p.wearByRun??{}).some(w=>!['clean','used','worn'].includes(w))||
  Object.values(p.runIds??{}).some(r=>!r?.trim()||r.includes('\0')))throw Error('invalid surface run')
 const owner=[p.city,p.building,p.level,p.neighbour&&p.neighbour<p.room?p.neighbour:p.room,p.edge].map(encodeURIComponent).join('/')
 const L=p.length*1000,H=p.height*1000,X=-L/2,runs=split(L),courses=split(H,2438.4)
 const outline=convex(valid(mm(p.outline),'outline')),holes=p.holes.flatMap(v=>convex(valid(mm(v),'hole')))
 const wells=(p.lights??[]).flatMap(v=>convex(valid(mm(v),'light')))
 for(const region of [holes,wells])region.forEach((q,i)=>{
  if(region.slice(0,i).some(c=>intersection(q,c).length))throw Error('overlapping cut')
 })
 const width=(s:Substrate)=>s==='plaster'?22:12.7
 const near=width(p.substrate),depth=near+89+width(p.back??p.substrate)
 const openings=p.openings.map(o=>{
  if(!p.surfaces.includes('wall')||!Number.isFinite(o.x)||!['left','right'].includes(o.hand)||!['in','out'].includes(o.swing)||!['large','compact','fold'].includes(o.type))throw Error('opening')
  const w=o.type==='compact'?768:o.type==='fold'?812.8:818.8,h=o.height===undefined?(o.type==='compact'?1994.2:2045):1000*o.height
  const leaf=o.leaf??(o.type==='fold'?'bifold':undefined)
  if(leaf&&(!['panelled','flush','bifold'].includes(leaf)||(leaf==='bifold')!==(o.type==='fold')||
    Math.abs(h-(o.type==='compact'?1994.2:2045))>1e-6||!p.surfaces.includes('wall')))throw Error('leaf fit')
  const a=o.x*1000-w/2-19,b=a+w+38,top=h+19
  if(a-X<37.999999||-X-b<37.999999||H-top<37.999999||h<=0)throw Error('framing margin')
  return {...o,leaf,id:'door/'+o.x,w,h,a,b,top,cut:rect(a,0,b-a,top)}
 }).sort((a,b)=>a.a-b.a)
 const cuts=[...openings.map(o=>o.cut),...(p.wallCuts??[]).map(v=>valid(mm(v),'wall cut'))]
 cuts.forEach((v,i)=>{
  if(v.length>8||convex(v).length!==1||cuts.slice(0,i).some(c=>intersection(v,c).length))throw Error('overlapping or invalid cut')
 })
 if(openings.length>runs.length||cuts.length-openings.length>8*runs.length)throw Error('subdivide wall')
 const solids:Solid[]=[],trim:Trim[]=[]
 function add(id:string,finish:string,poly:Polygon,lo:number,hi:number,kg:number,horizontal=false,exclude=cuts){
  if(hi<=lo||area(poly)<=1e-7||p.frame?.includes(id))return
  let pieces=exclude.reduce((ps,c)=>ps.flatMap(q=>subtract(q,c)),[poly])
  // Split fabricated lengths after subtraction so continuous cuts keep their common datum.
  if(!horizontal&&(runs.length>1||courses.length>1)){
   let at=X
   const bays:Polygon[]=[]
   for(const w of runs){
    let bottom=0
    for(const h of courses){bays.push(rect(at,bottom,w,h));bottom+=h}
    at+=w
   }
   pieces=pieces.flatMap(q=>bays.map(c=>intersection(q,c)).filter(c=>c.length))
  }
  for(const polygon of pieces)solids.push({id,key:owner+'/'+id,finish,polygon,lo,hi,horizontal,mass:area(polygon)*1e-6*(kg<0?-kg*(hi-lo)/1000:kg)})
 }
 const [base,,casing]=profiles[p.era],wood='trim'+p.era
 if(p.surfaces.includes('wall')){
  const frame=(id:string,x:number,y:number,w:number,h:number)=>add('frame/'+id,'timber',rect(x,y,w,h),-near-89,-near,-600)
  frame('bottom',X,0,L,38);frame('top',X,H-38,L,38)
  for(let x=X,i=0;x<-X-1e-6;x+=406.4,i++){
   const u=i?x-19:X
   if(u+38>-X-38||openings.some(o=>u<o.b+38&&u+38>o.a-38))continue
   frame('stud'+i,u,38,38,H-76)
  }
  if(!openings.some(o=>o.b+38> -X-38))frame('end',-X-38,38,38,H-76)
  for(const {a,b,top,h} of openings){
   for(const x of [a-38,b])frame('post'+x,x,38,38,H-76)
   frame('header'+a,a,top,b-a,38)
   for(let x=X+406.4;x<-X;x+=406.4)if(x-19>=a&&x+19<=b)frame('short'+x,x-19,top+38,38,H-top-76)
   for(const x of [a,b-19])add('jamb/'+x,wood,rect(x,0,19,h),-depth,0,-600,false,[])
   add('head/'+a,wood,rect(a,h,b-a,19),-depth,0,-600,false,[])
  }
  for(const o of openings)if(o.leaf){
   const fold=o.type==='fold',inward=o.swing==='in'
   const stop=(id:string,x:number,y:number,w:number,h:number,z:number,d:number,steel=false)=>{
    const lo=inward?z-d:-depth-z
    add(o.id+'/'+id,steel?'metal':wood,rect(x,y,w,h),lo,lo+d,steel?-7800:-600,false,[])
   }
   const t=fold?40:12,clear=o.h-(fold?25:12)
   stop('west',o.a+19,0,t,clear,-34.925,fold?12:32)
   stop('east',o.b-19-t,0,t,clear,-34.925,fold?12:32)
   if(fold)stop('track',o.a+19,clear,o.w,25,0,40,true)
   else stop('stop',o.a+19,clear,o.w,12,-34.925,32)
  }
  for(const side of [1,-1]){
   const sub=side===1?p.substrate:p.back??p.substrate,cover=side===1?p.cover:p.backCover??p.cover
   const z=side===1?0:-depth,coat=sub==='plaster'?16:12.7
   const layer=(id:string,f:string,q:Polygon,l:number,r:number,k:number)=>add(side+'/'+id,f,q,z-(side===1?r:-l),z-(side===1?l:-r),k)
   for(let i=0;i*406.4<L-1e-6;i++)for(let j=0;j*406.4<H-1e-6;j++){
    const x=X+i*406.4,y=j*406.4,w=Math.min(406.4,-X-x),h=Math.min(406.4,H-y),id=i+'/'+j
    layer(id+'/face',sub+cover,rect(x,y,w,h),0,coat,sub==='plaster'?24:9)
    if(sub==='plaster')for(let t=Math.floor(y/40)*40;t<y+h;t+=40){
     const start=Math.max(t,y),end=Math.min(t+32,y+h)
     if(end>start)layer(id+'/lath','timber',rect(x,start,w,end-start),16,22,3)
    }
   }
   const rail=(kind:Trim['kind'],start:Point,along:Point,across:Point,length:number,ma=0,mb=0)=>{
    if(length>0)trim.push({id:side+'/'+kind+'/'+start.join('/'),kind,side,start,along,across,length,ma,mb})
   }
   let from=X
   for(const {a,b,h} of openings){
    const left=a+16,right=b-16
    rail('base',[from,0],[1,0],[0,1],left-casing-from)
    from=right+casing
    rail('casing',[left,0],[0,1],[-1,0],h+3,0,1)
    rail('casing',[right,0],[0,1],[1,0],h+3,0,1)
    rail('casing',[left,h+3],[1,0],[0,1],right-left,-1,1)
   }
   rail('base',[from,0],[1,0],[0,1],-X-from)
   if(p.crown)rail('crown',[X,H],[1,0],[0,-1],L)
  }
 }
 const bounds=[0,1].map(k=>p.outline.map(v=>v[k]*1000))
 const [x,y]=bounds.map(v=>Math.min(...v)),[end,last]=bounds.map(v=>Math.max(...v))
 function deck(id:string,f:string,q:Polygon,l:number,r:number,kg:number,extra:Polygon[]=[]){
  for(const piece of outline)add(id,f,intersection(q,piece),l,r,kg,true,[...holes,...extra])
 }
 if(p.surfaces.includes('floor')){
  const i=floors.indexOf(p.floor),t=[19,10,5,2.5,10,0][i],strip=p.transition?[valid(mm(p.transition),'threshold')]:[]
  deck('support','concrete',rect(x,y,end-x,last-y),-(p.support??.1)*1000,-t,0,strip)
  if(t)for(let u=x;u<end-1e-6;u+=406.4)for(let v=y;v<last-1e-6;v+=406.4)
   deck('floor/'+u+'/'+v,p.floor,rect(u,v,406.4,406.4),-t,0,[13,2,8,3,20][i],strip)
  if(strip.length)deck('threshold','metal',strip[0],-(p.support??.1)*1000,0,0)
 }
 if(p.surfaces.includes('ceiling')){
  if(['rect','square'].includes(p.ceiling)){
   if(p.plenum<.2)throw Error('plenum')
   const w=609.6,d=p.ceiling==='rect'?1219.2:w,g=11.90625
   for(let u=x;u<end-1e-6;u+=w)for(let v=y;v<last-1e-6;v+=d)
    deck('panel/'+u+'/'+v,'chalk',rect(u+3,v+3,Math.min(w,end-u)-6,Math.min(d,last-v)-6),H+2,H+17.875,4,wells)
   const inner=wells.map(c=>c.map(([a,b],i):Point=>{
    const prev=c[(i+c.length-1)%c.length],next=c[(i+1)%c.length]
    return [a+Math.sign(prev[0]+next[0]-2*a)*g,b+Math.sign(prev[1]+next[1]-2*b)*g]
   }))
   for(let u=x;u<end+w-1e-6;u+=w)deck('tee/x/'+u,'tee',rect(Math.min(u,end)-g,y,2*g,last-y),H,H+2,-7800,inner)
   for(let v=y;v<last+d-1e-6;v+=d)for(let u=x;u<end-1e-6;u+=w)
    deck('tee/z/'+v+'/'+u,'tee',rect(u+g,Math.min(v,last)-g,Math.min(w,end-u)-2*g,2*g),H,H+2,-7800,inner)
  }else for(let u=x;u<end-1e-6;u+=406.4)for(let v=y;v<last-1e-6;v+=406.4)
   deck('ceiling/'+u+'/'+v,p.ceiling,rect(u,v,406.4,406.4),H,H+12.7,9,wells)
 }
 const sockets=openings.map(o=>({id:o.id,hand:o.hand,swing:o.swing,leaf:o.leaf,plate:[o.hand==='left'?o.b+20:o.a-20,1500,o.swing==='in'?0:-depth],clear:[o.w,o.h],centre:o.x*1000}))
 return freeze({p,owner,depth,base,runs,courses,openings,cuts,solids:solids.sort((a,b)=>a.key.localeCompare(b.key)),trim,sockets,stock:'era'+p.era,datum:[x,y]})
}
export type Bill=ReturnType<typeof planShell>
