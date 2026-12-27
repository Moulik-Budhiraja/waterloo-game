import {bounds,Grid,inRing,nearLine,random,winding,type Pt,type Ring} from '../../geo.ts'
import type {Campus} from '../../data.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {hash} from '../material-library/catalog.ts'

export const owner='weeds-and-volunteer-plants'
export const names=['dandelion','plantain','crabgrass','thistle','chicory'] as const
export type Species=typeof names[number]
export type Draws=Partial<Record<'size'|'turn'|'heads'|'form'|'species'|'occupancy',number>>
export type Site={id:string,x:number,z:number,species?:Species,habitat?:'crack'|'curb',width?:number,length?:number,
 sealed?:boolean,wall?:boolean,deck?:boolean,detached?:boolean,liquidMm?:number,snowDepthM?:number}
export type Hit=NonNullable<ReturnType<Surfaces['groundAt']>>
type Query=(x:number,z:number)=>Hit|null
export const page=(x:number,z:number)=>Math.floor(x/256)+'_'+Math.floor(z/256)
export function typeAt(crack:boolean,u:number){
 return names[(crack?[30,65,100]:[35,60,90,94,100]).findIndex(n=>100*u<n)]
}
export function fit(site:Site,query:Query){
 const {x,z,habitat,width=0,length=0}=site,crack=habitat==='crack'
 if(site.sealed||crack&&(width<.01||length<.08))return 'sealed or too small'
 if(site.wall||site.deck)return 'obstructed'
 const hit=query(x,z)
 if(!hit)return 'pending'
 const radius=crack?.004:.025
 for(let i=-1;i<12;i++){
  const a=i*Math.PI/6,h=i<0?hit:query(x+radius*Math.cos(a),z+radius*Math.sin(a))
  if(!h)return 'pending'
  if(h.level!=='ground'||h.slope>30||Math.abs(h.y-hit.y)>.016)return 'grade'
  if(crack?![3,4,5].includes(h.code)||/curb|road|crossing|patch/.test(h.part):h.code!==1)return 'substrate'
 }
 return hit
}

type Trial=Site & {tuple?:(string|number)[],path?:Ring,reason?:string,interval?:number,normal?:Pt}
function draw(tuple:(string|number)[],purpose:string){return random(hash(...tuple,purpose))()}
const keyOf=(p:Ring)=>p.map(([x,z])=>Math.round(x*1000)+','+Math.round(z*1000)).join(';')
function identity(seed:number,key:string,j:number){return [owner,seed,'Waterloo','ground',key,0,j]}
export function ringTrials(line:Ring,seed=17){
 const trials:Trial[]=[],key=keyOf(line)
 let distance=0,j=0
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
  while(len){
   const tuple=identity(seed,key,j),s=j+.3+.4*draw(tuple,'along')-distance
   if(s>=len)break
   trials.push({tuple,id:JSON.stringify(tuple),interval:j++,habitat:'curb',normal:[-dz/len,dx/len],
    x:x+(s*dx-.412*dz)/len,z:z+(s*dz+.412*dx)/len})
  }
  distance+=len
 }
 return trials.slice(0,Math.floor(distance))
}

export function survey(data:Campus,seed=17){
 const reserved=new Grid<(x:number,z:number)=>boolean>(12)
 function exclude(p:Ring,r:number,solid:boolean){
  if(p.length<2)return
  const loop=solid?[...p,p[0]]:p
  reserved.addBox((x,z)=>solid&&inRing(x,z,p)||nearLine(x,z,loop,r),bounds(p),r)
 }
 for(const b of data.blocks){
  exclude(b.p,.3,true)
  for(const [x,z] of b.entries??[])reserved.add((u,v)=>Math.hypot(x-u,z-v)<.6,x,z,.6)
 }
 for(const l of data.streets){
  if(l.cross||['steps','fence','rail','road','service','aisle','approach'].includes(l.type))
   exclude(l.p,.3+(l.type==='fence'?.05:l.w/2),false)
 }
 for(const a of data.areas)if(['pitch','garden','water'].includes(a.type))exclude(a.p,.3,true)
 for(const patch of data.streetPlan?.patches??[])exclude(patch.p,.3,true)
 const blocked=(x:number,z:number)=>reserved.at(x,z)?.some(test=>test(x,z))
 const trials=ringTrials(data.streetPlan?.curbs[317]??[],seed)
 // Keep chainage across vertices of each exterior ring. A change of exposed
 // substrate starts a new run. The polygon order is independent of tile cuts.
 const edges=data.areas.filter(a=>a.type==='paved'||a.type==='parking').map(({p})=>{
  const start=p.reduce((i,[x,z],j)=>x<p[i][0]||x===p[i][0]&&z<p[i][1]?j:i,0)
  return {key:keyOf(p),line:[...p.slice(start),...p.slice(0,start+1)],sign:Math.sign(winding(p)),box:bounds(p)}
 })
 return (ground:Surfaces)=>{
  const query:Query=(x,z)=>ground.groundAt(x,z)
  const rows:Trial[]=trials.map(t=>({...t}))
  // Use the finished section rather than a terrain-height estimate. A
  // station landing or resurfaced drop cannot host a raised-curb root.
  for(const row of rows){
   const [nx,nz]=row.normal!
   const top=query(row.x-.32*nx,row.z-.32*nz),toe=query(row.x-.55*nx,row.z-.55*nz)
   if(!top||!toe)row.reason='pending'
   else if(!top.part.startsWith('curb-317-')||top.y-toe.y<.105)row.reason='drop or missing curb'
  }
  const substrate=(x:number,z:number)=>ground.pages.get(page(x,z))?.resolve(x,z)??query(x,z)
  const boxes=[...ground.tiles.keys()].map(k=>k.split('_').map(n=>Number(n)*256))
  for(const {key,line,sign,box} of edges){
   if(!boxes.some(([x,z])=>box[0]<=x+257&&box[2]>=x-1&&box[1]<=z+257&&box[3]>=z-1))continue
   let span=0,offset=0,run=0
   for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
    if(!len)continue
    const at=(s:number,d:number):Pt=>[x+(dx*s-sign*dz*d)/len,z+(dz*s+sign*dx*d)/len]
    for(let s=0;s<len;s+=.5){
     const step=Math.min(.5,len-s),mid=s+step/2
     const a=substrate(...at(mid,-.045)),b=substrate(...at(mid,.045))
     if(a?.code!==1||!b||![3,4,5].includes(b.code)||blocked(...at(mid,0))){
      span=0;run=offset+s+step;continue
     }
     const j=Math.floor(span/8),local=s-span%8
     span+=step
     if(span<8*(j+1))continue
     const tuple=identity(seed,key+'@'+Math.round(run*1000),j)
     if(draw(tuple,'crack')>=.2)continue
     const start=offset+local+4
     // Recover the tangent at the interval centre, even around a corner.
     let left=start
     for(let k=1;k<line.length;k++){
      const [u,v]=line[k-1],ex=line[k][0]-u,ez=line[k][1]-v,n=Math.hypot(ex,ez)
      if(left>=n){left-=n;continue}
      const path:Ring=[[0,0],[.18,.03],[.36,-.04],[.60,.02]].map(([d,t])=>
       [u+(ex*(left+t)-ez*sign*d)/n,v+(ez*(left+t)+ex*sign*d)/n])
      const [rx,rz]=path[2],part=query(rx,rz)?.part
      const clear=part&&path.slice(1).every(([px,pz],h)=>{
       for(let m=1;m<=12;m++){
        const a=path[h],xx=a[0]+(px-a[0])*m/12,zz=a[1]+(pz-a[1])*m/12
        if(query(xx,zz)?.part!==part||blocked(xx,zz))return false
       }
       return true
      })
      if(clear)rows.push({id:JSON.stringify(tuple),tuple,x:rx,z:rz,habitat:'crack',width:.012,length:.60,path})
      break
     }
    }
    offset+=len
   }
  }
  for(const row of rows){
   if(row.reason)continue
   if(blocked(row.x,row.z))row.reason='reserved'
   else if(ground.supportsAt(row.x,row.z).length>1)row.reason='overhead'
  }
  return rows
 }
}

export function resolve(rows:Trial[],query:Query,overrides:Record<string,Draws>={}){
 const seen=new Set<string>(),fits=new Grid<Site>(1)
 return [...rows].sort((a,b)=>Number(!!a.tuple)-Number(!!b.tuple)||
  Number(a.habitat!=='crack')-Number(b.habitat!=='crack')||(a.id<b.id?-1:a.id>b.id?1:0))
 .filter(row=>!seen.has(row.id)&&seen.add(row.id)).map(row=>{
  const {id,x,z,tuple}=row,crack=row.habitat==='crack'
  const u=(k:keyof Draws)=>overrides[id]?.[k]??(tuple?draw(tuple,k):['size','form'].includes(k)?.5:0)
  const hit=row.reason??fit(row,query)
  const reason=typeof hit==='string'?hit:fits.at(x,z)?.some(r=>Math.hypot(r.x-x,r.z-z)<.50)?'spacing':
   tuple&&u('occupancy')>=(crack?.03:.04)?'empty':'occupied'
  if(typeof hit!=='string')fits.add(row,x,z,.5)
  const species=row.species??typeAt(crack,u('species')),form=u('form')<.25?0:u('form')<.75?1:2
  return {...row,reason,page:page(x,z),species,form,group:species+'-'+form,turn:u('turn')*Math.PI*2,
   size:.85+.3*u('size'),heads:u('heads'),hit:typeof hit==='string'?null:hit}
 })
}
export type Root=ReturnType<typeof resolve>[number]
