import type {Furniture,Pose,Room,Vec,Definition} from '../furniture-asset-contract/index.ts'
import {matrix} from '../furniture-asset-contract/geometry.ts'
import {Vector3} from 'three'
import {freeze} from '../inventory-and-ownership/graph.ts'
import records from '../../../public/assets/things/soft-furnishings/catalogue.json' with {type:'json'}

export const family='soft-furnishings'
export type Model=keyof typeof records
export const colours=['#E7DECC','#396568','#A75842','#435475','#C69945','#75465A','#788571','#34373C']
export const motifs=['stripe','check','diamond','herringbone','dots','floral','patchwork','scallops','plain']
export const patterns=freeze(colours.flatMap((ground,i)=>motifs.slice(0,8).flatMap((motif,j)=>
 [1,1.5,2].map((scale,k)=>({ground,accent:colours[(i+1)%8],motif,scale,index:24*i+3*j+k})))))
const metric=(...a:number[])=>a.map(x=>x/1000) as Vec
export const origin:Pose={center:[0,0,0],rotation:[0,0,0,1]}
export function stock(api:Furniture,model:Model){
 const rec=records[model], [kind]=model.split('-'), bounds=rec.bounds[0]
 const [w,h,d]=bounds.map(x=>Math.ceil(x*1000-1e-6))
 const rug=kind==='rug',cushion=kind==='cushion',sheet=kind==='sheet',panel=kind==='panel',rail=kind==='drape'
 const fixed=sheet||panel||rail
 const [dryGrams,cents]=rug?[[1100,2000],[2900,5000],[5100,9000],[8400,16000]][[762,1168,1600,2000].indexOf(w)]:
  cushion?[600,2400]:sheet?[450,2000]:panel?[1300,5500]:[900,3500]
 const sockets:Definition['asset']['sockets']=[]
 function socket(id:string,x:number,y:number,z:number){
  sockets.push({id,part:'cloth',center:metric(x,y,z),rotation:origin.rotation,size:metric(1,1,1)})
  return id
 }
 const bearings=[-1,0,1].flatMap((i,a)=>(rail?[0]:[-1,0,1]).map((j,b)=>
  socket('base-'+a+'-'+b,i*w/2,0,j*d/2)))
 const pair=(i:number)=>[-150,150].map((x,k)=>socket('hand-'+(i+1)+'-'+k,x,h/2,i*d/2))
 const grips=fixed?[]:[{id:'lift',operators:cushion?[[socket('seam',0,h,0)]]:d>1200?[pair(-1),pair(1)]:[pair(1)],
  ...(d>1200?{rating:{grams:10000,size:[3100,3100,3100]}}:{})}]
 const center=metric(0,sheet?-h/2:rail?30-h/2:h/2,0)
 const asset={version:1,item:family,model,reference:'campus-bench',origin:'support',budget:Math.max(...bounds)<=.5?'small':'prop',seed:0,
  sources:[{date:'2026-12-25',url:'https://maxsold.com/listing/8836206/floral-and-herringbone-rugs',dimensions:bounds}],inputs:[],
  variants:[{id:'stock',outputs:Object.keys(rec.files),tint:{}}],levels:rec.bounds.map(bounds=>({bounds,maxInstances:56,eligible:true})),
  slots:[{id:'fabric'}],joints:[],clips:[],files:rec.files,sockets,
  parts:[{id:'cloth',parent:null,slots:['fabric'],pivot:[0,0,0],mass:dryGrams/1000,anchor:'free',intact:'cloth',replacement:null,status:'solid',
   shapes:[{id:'envelope',type:'box',center,size:bounds,rotation:origin.rotation}]}]}
 const r=api.define(asset,{version:1,variant:'stock',revision:1,family,kind:fixed?'decorative':'functional',
  reason:'Host owns supported use',mount:fixed?'fixed':'free',supports:rug?['floor']:rail?['rail']:sheet||panel?['mattress']:['shelf','spare'],
  bearings,installation:[],size:[w,h,d],hands:cushion?1:2,dryGrams,cents,valuationRevision:1,
  roles:[{id:'cloth',component:'cloth',grams:dryGrams,profile:'upholstery',children:[],breakable:true,removable:!fixed}],
  stores:[],points:[],slots:[],grips,levels:rec.bounds.map(()=>sockets)})
 if(!r.ok)throw Error(JSON.stringify(r.errors))
 return r.definition
}
export const models=Object.keys(records).sort() as Model[]
export type Support={
 room:Room,capacity:number,extrema:Vec[], // local triangle breaks and interior extrema, metres
 approved:(definition:Definition,pose:Pose)=>boolean,
 rail?:{radius:number,endsClear:boolean}, loaded?:boolean
}
export function supported(api:Furniture,def:Definition,pose:Pose,s:Support){
 if(!s.approved(def,pose)||!(s.capacity>=def.data.dryGrams)||
  def.asset.model==='drape'&&(!s.rail?.endsClear||s.rail.radius!==20))return
 const m=matrix(s.room.support.pose).multiply(matrix(pose))
 const points=def.asset.sockets.filter(x=>def.data.bearings.includes(x.id)).map(x=>x.center)
 for(const p of points.concat(s.extrema)){
  const gap=s.room.support.gap(new Vector3(...p).applyMatrix4(m).toArray())
  if(gap==null||!(gap>=0&&gap<=.0010000001))return
 }
 const fit=api.fit(def,pose,s.room)
 if(fit.ok)return fit
}
export function rugSurface(width:number,length:number,x:number,z:number){
 const edge=Math.min(width/2-Math.abs(x),length/2-Math.abs(z))
 return edge<0?undefined:{height:2+6*Math.min(1,edge/20),lateral:false,footsteps:'floor',friction:'floor'}
}
export function bedding(model:Model,tidiness:number,guest=false,retail=false){
 if(!model.startsWith('sheet-')||!Number.isFinite(tidiness)||tidiness<0||tidiness>1)throw Error('Invalid insert')
 const [,w,d]=model.split('-').map(Number),n=w>=1350?2:1
 const exposed=guest||tidiness>=2/3?0:tidiness>=1/3?250:600
 return freeze({sheet:!retail,panels:retail||w===700?[]:Array.from({length:n},(_,i)=>({
  width:w/n,centre:(i-(n-1)/2)*w/n,exposed,covered:d-(w===820?300:380)-exposed,
  pillow:w===820?[450,300,70]:[600,380,100]}))})
}
export function canUse(p:{surface:number,ceiling:number,stacked:boolean,ladder:boolean,transfer:boolean,
 gap:number,slip:number,penetration:number,hand:number,clear:boolean}){
 return p.clear&&p.transfer&&(!p.stacked||p.ladder&&p.ceiling-p.surface>=1000)&&
  [p.gap,p.slip,p.penetration,p.hand].every((v,i)=>v>=0&&v<=[5,5,2,.05236][i])
}
