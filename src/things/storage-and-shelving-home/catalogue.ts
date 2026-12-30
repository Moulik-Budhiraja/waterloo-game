import type {Furniture,Extension,Vec,Definition} from '../furniture-asset-contract/index.ts'
import type {readAsset} from '../asset-pipeline/index.ts'

type Asset=ReturnType<typeof readAsset>
type Material='wood'|'glass'|'steel'|'plastic'
type Row=[string,Vec,Vec,Material,string,string|null]
export type Recipe={
  size:Vec,grams:number,cents:number,parts:Row[],
  bays:[string,number,number,Vec,number,number,string|null][],
  files:Record<string,[string,number,Record<string,[number,number,number]>]>
}
export const family='storage-and-shelving-home'
export const mm=(v:number[])=>v.map(n=>n/1000) as Vec
export const rotation:[number,number,number,number]=[0,0,0,1]
const sides=[-1,1]
const sources:Record<string,string>={
 tall:'billy-bookcase-white-20522046',cube:'kallax-shelf-unit-white-20631639',
 bench:'besta-tv-bench-white-70566033',shoe:'grejig-shoe-rack-gray-20620061',
 tub:'samla-box-transparent-30102974',wire:'omar-shelf-unit-galvanized-10069763'
}
const finishes={
 wood:['c99b69','694534','e7e5dd','383939'],steel:['c1c5c8','303237','ded7c0','536477'],
 plastic:['d5dede','454b51','607765','536477'],glass:['c2d8db','c2d8db','c2d8db','c2d8db']
}
export function appearance(edge:number,finish:number){
 if(![edge,finish].every(n=>n>=0&&n<1))throw RangeError('draw')
 return {variant:edge<.5?'square':'soft',index:Math.floor(finish*4)}
}
export function tint(material:Material,index:number){return '#'+finishes[material][index]}

// Split the grommet into convex sectors so a plug can pass through the
// backing in collision space as well as through the visible opening.
function port(pos:Vec):Asset['parts'][number]['shapes']{
 return Array.from({length:16},(_,i)=>{
  const vertices:Vec[]=[]
  for(const j of [i,i+1]){
   const u=Math.cos(j*Math.PI/8),v=Math.sin(j*Math.PI/8)
   for(const r of [20/Math.cos(Math.PI/16),21/Math.max(Math.abs(u),Math.abs(v))])
    for(const z of [-3,3])vertices.push(mm([u*r,v*r,z]))
  }
  return {id:'sector-'+i,center:mm(pos),rotation,type:'hull',vertices}
 })
}
function shares(r:Recipe){
 const weights=r.parts.map(([id,,size,material,form])=>({id,
  weight:size.reduce((a,b)=>a*b)*({wood:1,plastic:1,steel:10,glass:3}[material])*
    (form.length===1?Math.PI/4:1)}))
 const sum=weights.reduce((n,p)=>n+p.weight,0)
 if(weights.length>r.grams)throw Error('Insufficient grams')
 const rows=weights.map(({id,weight})=>{
  const n=weight*(r.grams-weights.length)/sum
  return {id,grams:1+Math.floor(n),fraction:n%1}
 }).sort((a,b)=>b.fraction-a.fraction||a.id.localeCompare(b.id))
 const left=r.grams-rows.reduce((n,a)=>n+a.grams,0)
 return new Map(rows.map(({id,grams},i)=>[id,grams+Number(i<left)]))
}

export function define(api:Furniture,model:string,r:Recipe,variant='square'):Definition{
 const [w,h,d]=r.size,front=d/2,mass=shares(r)
 const board=['study','display'].includes(model),rack=['wire','deep'].includes(model)
 const fixed=board||rack||['tall','cube','china','narrow','wall','console','bench'].includes(model)
 const materials=[...new Set(r.parts.map(p=>p[3]))]
 const sockets:Asset['sockets']=[]
 const parts:Asset['parts']=r.parts.map(([id,pos,size,slot,,parent])=>({
  id,parent,slots:[slot],pivot:id.startsWith('leaf')?mm([Math.sign(pos[0])*(w/2-2),0,front]):[0,0,0],
  mass:mass.get(id)!/1000,anchor:'free',status:'solid',intact:id,replacement:null,
  shapes:id.startsWith('port-')?port(pos):[{type:'box',id,center:mm(pos),size:mm(size),rotation}]
 }))
 const root=parts[0].id
 function socket(id:string,pos:Vec,size:Vec=[1,1,1],part=root){
  sockets.push({id,part,center:mm(pos),size:mm(size),rotation})
  return id
 }
 const bearings:string[]=[],installation:string[]=[]
 for(const s of sides){
  if(!board)for(const t of sides){
   const post=rack?12.5:15,foot=['bench','console'].includes(model)
   const x=foot?w/2-60:model==='tub'?242:w/2-post
   const plinth=['tall','short','low','china','narrow'].includes(model)
   const z=foot?140:model==='tub'?157:front-(plinth?55:post)
   bearings.push(socket('base-'+bearings.length,[s*(plinth?x-20:x),0,t*z]))
  }
  if(fixed){
   const id=socket('fix-'+installation.length,[s*(board?200:w/2-100),board?h/2:h-50,-front-(board?0:20)],[12,12,1])
   installation.push(id);bearings.push(id)
  }
 }
 if(model==='wall')for(const s of sides){
  const id=socket('fix-'+installation.length,[s*620,h-50,-front-20],[12,12,1])
  installation.push(id);bearings.push(id)
 }
 const points:Extension['points']=[],stores:Extension['stores']=[],slots:Extension['slots']=[]
 const types:Record<string,string[]>={shoe:['shoes'],boot:['boots'],study:['book'],cube:['game','keepsake'],
  wire:['tool','tray'],deep:['tool','tray','tub'],display:['display'],low:['game','toy'],tub:['hobby','tool']}
 for(const [i,[support,x,y,size,grams,count,leaf]] of r.bays.entries()){
  const id='bay-'+i,part=leaf??support,side=Math.sign(x),radius=w/2+32
  const hand=socket('hand-'+i,leaf?[side*21,y<800?650:1100,front]:[x,y+50,front],undefined,part)
  const stance=socket('stance-'+i,[leaf?side*21:x,1000-(board?(model==='study'?1125:1200):0),front+350+(leaf?radius:0)],[700,2000,700])
  const anchor=socket('plane-'+i,[x,y,0],[size[0],1,size[2]],support)
  const bounds=socket('bounds-'+i,[x,y+size[1]/2,0],size,support)
  slots.push({id,plane:anchor,bounds,grams})
  const motion=leaf?{part,kind:'hinge' as const,axis:[0,1,0] as Vec,travel:side*Math.PI/2,
   sweep:socket('sweep-'+i,[side*(w/2-2-radius/2),y<800?400:(800+h)/2,front+(radius-18)/2],
    [radius,y<800?800:h-800,radius+18])}:undefined
  points.push({id,part,socket:hand,verb:'use',handler:'storage',profiles:['adult'],entry:[stance],exit:[stance],
   body:stance,required:[...new Set([root,support,part])],spaces:[leaf??id],targets:{hand,stance,facing:hand},
   motion,store:id,slot:id})
  stores.push({id,point:id,anchor,inside:size,opening:size,count,grams,volume:size.reduce((a,b)=>a*b),
   rotations:[0,1],types:leaf?[y<800?'dishes':'saucer']:types[model]??(['console','bench','wall'].includes(model)?
    ['media','paperback','hobby']:['book']),closure:leaf?'moving':'open',lock:null})
 }
 if(['wall','console','bench'].includes(model)){
  const compact=model==='bench',top=compact?380:700
  const patch=(id:string,x:number,width:number,depth:number,grams:number)=>slots.push({id,grams,
   plane:socket(id+'-surface',[x,top,0],[width,1,depth]),bounds:socket(id+'-patch',[x,top+1,0],[width,2,depth])})
  patch('screen',0,compact?1160:1400,360,compact?20000:30000)
  if(!compact){
   patch('left',-400,180,240,15000);patch('right',400,180,240,15000)
   socket('picture',[0,1200,0],[1230,705,80]);socket('button',[0,799,200],[40,40,1])
   socket('control',[0,1000,824],[700,2000,700])
  }
  for(const [i,[,x,y]] of r.bays.entries())if(Math.abs(x)<720)socket('cable-'+i,[x,y+60,-177],[40,40,6])
 }
 if(model==='tub')socket('extract',[0,430,0],[560,300,390])
 const team=r.grams>20000||Math.max(...r.size)>1200
 const ends=sides.map((s,i)=>(team?[-80,80]:[0]).map((z,j)=>socket('grip-'+i+'-'+j,[s*w/2,model==='tub'?255:Math.min(h/2,750),z])))
 const levels=[0,1,2].map(i=>({bounds:mm(r.size),eligible:i===0,maxInstances:1}))
 const asset:Asset={version:1,item:family,model,reference:'campus-bench',origin:board?'underside':'floor',budget:'prop',seed:0,
  sources:[{date:'2026-12-25',url:sources[model]?'https://www.ikea.com/ca/en/p/'+sources[model]+'/':'https://uwaterloo.ca/grebel/',dimensions:mm(r.size)}],
  inputs:[],variants:['square','soft'].map(id=>({id,outputs:levels.map((_,i)=>id+'-l'+i+'.glb'),
   tint:Object.fromEntries(materials.map(k=>[k,tint(k,0)]))})),levels,parts,slots:materials.map(id=>({id})),sockets,joints:[],clips:[],
  files:Object.fromEntries(Object.entries(r.files).map(([file,[sha256,bytes,costs]])=>[file,{sha256,bytes,textureBytes:0,
   parts:Object.fromEntries(Object.entries(costs).map(([id,[,triangles,colourDraws]])=>[id,{triangles,colourDraws,shadowDraws:colourDraws}]))}]))}
 const data:Extension={version:1,variant,revision:1,family,kind:'functional',mount:fixed?'fixed':'free',supports:[board?'wall':'floor'],
  bearings,installation,size:r.size,hands:2,dryGrams:r.grams,cents:r.cents,valuationRevision:1,
  roles:r.parts.map(([id,,,profile])=>({id,component:id,grams:mass.get(id)!,profile,children:[],breakable:true,removable:true})),
  points,stores,slots,grips:[{id:'lift',operators:team?ends:[ends.flat()],rating:team?{grams:120000,size:[2300,2300,2300]}:undefined}],
  levels:levels.map(()=>structuredClone(sockets))}
 const result=api.define(asset,data)
 if(!result.ok)throw Error(JSON.stringify(result.errors))
 return result.definition
}
