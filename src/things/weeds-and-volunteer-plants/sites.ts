import {Atlas} from '../ground-surfaces/atlas.ts'
import {streetCurbs} from '../../streets.ts'
import {bounds,CellSurvey,Grid,inRing,nearLine,random,winding,type Pt,type Ring} from '../../geo.ts'
import type {Campus} from '../../data.ts'
import type {Surfaces} from '../ground-surfaces/index.ts'
import {appendHash,hash} from '../material-library/catalog.ts'

const atlasResolve=Atlas.prototype.resolve
export const owner='weeds-and-volunteer-plants'
export const names=['dandelion','plantain','crabgrass','thistle','chicory'] as const
export type Species=typeof names[number]
export type Draws=Partial<Record<'size'|'turn'|'heads'|'form'|'species'|'occupancy',number>>
export type Habitat='crack'|'curb'|'fence'|'lot'
export type Regime='tended'|'ordinary'|'neglected'
export type Site={id:string,x:number,z:number,species?:Species,habitat?:Habitat,owner?:string,regime?:Regime,municipality?:string,date?:string,accuracy?:number|null,irrigationMm?:number,inundated?:boolean,width?:number,length?:number,
 sealed?:boolean,wall?:boolean,deck?:boolean,detached?:boolean,concrete?:boolean,liquidMm?:number,snowDepthM?:number}
export type Hit=NonNullable<ReturnType<Surfaces['groundAt']>>
type Query=(x:number,z:number)=>Hit|null
export const page=(x:number,z:number)=>Math.floor(x/256)+'_'+Math.floor(z/256)
const distribution={crack:[30,65,100],curb:[35,60,90,94,100],fence:[23,40,65,85,100],lot:[18,30,50,75,100]}
const rates={crack:[.03,.15,.45],curb:[.04,.18,.54],fence:[.06,.30,.72],lot:[.08,.40,.80]}
export function occupied(h:Habitat,regime:Regime,u:number){
 return u<rates[h][['tended','ordinary','neglected'].indexOf(regime)]
}
export function typeAt(kind:Habitat|boolean,u:number){
 const h=typeof kind==='boolean'?(kind?'crack':'curb'):kind
 return names[distribution[h].findIndex(n=>u<n/100)]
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

export type Trial=Site & {tuple?:(string|number)[],path?:Ring,reason?:string,interval?:number,normal?:Pt,run?:string,fitHit?:Hit}
function draw(tuple:(string|number)[],purpose:string){return random(hash(...tuple,purpose))()}
const keyOf=(p:Ring)=>p.map(([x,z])=>Math.round(x*1000)+','+Math.round(z*1000)).join(';')
function prefixOf(seed:number,key:string,side=0,city='Waterloo'){return [owner,seed,city,'ground',key,side]}
function intervalDraw(prefix:number,j:number,purpose:string){
 return random(appendHash(appendHash(prefix,j),purpose))()
}
function stations(line:Ring,seed:number,side:number,city='Waterloo',half=.05,source=keyOf(line),crackWidth?:number,center=false){
 const points:number[]=[],offset=side?side*(half+.30):crackWidth!==undefined?0:.412
 // A curb can have hundreds of vertices. Read the shared coordinates
 // once, then append the interval and purpose for each seeded draw.
 const base=prefixOf(seed,source,side,city),prefix=center?0:hash(...base)
 let distance=0,j=0
 const length=line.slice(1).reduce((s,[x,z],i)=>s+Math.hypot(x-line[i][0],z-line[i][1]),0)
 const short=crackWidth!==undefined&&length>=.08&&length<1
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
  while(len&&j<(short?1:Math.floor(length))){
   const s=(short?length/2:j+.3+.4*(center?.5:intervalDraw(prefix,j,'along')))-distance
   if(s>=len)break
   points.push(x+(s*dx-offset*dz)/len,z+(s*dz+offset*dx)/len,-dz/len,dx/len)
   j++
  }
  distance+=len
 }
 const habitat:Habitat=side?'fence':crackWidth!==undefined?'crack':'curb'
 return {points,base,prefix,habitat,city,length,crackWidth,idPrefix:''}
}
function interval(site:ReturnType<typeof stations>,k:number,deferID=false):Trial{
 const {points,base,habitat,city,length,crackWidth}=site
 const j=k/4,tuple=[...base,j]
 // Each interval appends one nonnegative integer to the same JSON array.
 if(!deferID&&!site.idPrefix)site.idPrefix=JSON.stringify(base).slice(0,-1)+','
 const id=deferID?'':site.idPrefix+j+']'
 return {tuple,id,interval:j,habitat,width:crackWidth,length,
  normal:[points[k+2],points[k+3]],municipality:city,x:points[k],z:points[k+1]}
}
export function ringTrials(line:Ring,seed=17,side=0,city='Waterloo',half=.05,source=keyOf(line),crackWidth?:number,center=false,deferID=false){
 const site=stations(line,seed,side,city,half,source,crackWidth,center),trials:Trial[]=[]
 for(let k=0;k<site.points.length;k+=4)trials.push(interval(site,k,deferID))
 return trials
}
export type Parcel={id:string,municipality:string,p:Ring,holes?:Ring[],vacant:boolean,regime?:Regime}
export function lotTrials(lot:Parcel,seed=17,center=false){
 const rows:Trial[]=[]
 if(!lot.vacant)return rows
 const [a,b,c,d]=bounds(lot.p)
 for(let j=Math.floor(b);j<d;j++)for(let i=Math.floor(a);i<c;i++){
  const tuple=[...prefixOf(seed,lot.id,0,lot.municipality),i,j]
  const x=i+.25+.5*(center?.5:draw(tuple,'east')),z=j+.25+.5*(center?.5:draw(tuple,'south'))
  if(inRing(x,z,lot.p)&&!lot.holes?.some(h=>inRing(x,z,h)))
   rows.push({tuple,id:JSON.stringify(tuple),x,z,habitat:'lot',municipality:lot.municipality,regime:lot.regime??'neglected'})
 }
 return rows
}

export function survey(data:Campus,seed=17){
 const reserved=new CellSurvey<(x:number,z:number)=>boolean>(12)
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
   exclude(l.p,l.type==='fence'?.349999:.3+l.w/2,false)
 }
 for(const a of data.areas)if(['pitch','garden','water'].includes(a.type))exclude(a.p,.3,true)
 for(const patch of data.streetPlan?.patches??[])exclude(patch.p,.3,true)
 const runs=(data.streetPlan?.curbs??[]).map((line,i)=>({line,run:String(i),side:0}))
 streetCurbs([], (line,_level,run)=>runs.push({line,run,side:0}))
 for(const l of data.streets)if(l.type==='fence')for(const side of [-1,1])runs.push({line:l.p,run:'fence',side})
 const sources=runs.filter(r=>r.line.length>1).map(r=>({...r,box:bounds(r.line)}))
 const lots=data.areas.filter(a=>['vacant','brownfield'].includes(a.type))
 for(const [x,z] of data.trees)reserved.add((u,v)=>Math.hypot(x-u,z-v)<.4,x,z,.4)
 for(const [x,z,type] of data.props)if(/drain|gate|ramp|tactile|post/.test(type))
  reserved.add((u,v)=>Math.hypot(x-u,z-v)<.6,x,z,.6)
 const obstacles=reserved.finish()
 const blocked=(x:number,z:number)=>obstacles.at(x,z)?.some(test=>test(x,z))
 // Both coordinates vary monotonically along each straight probe line.
 // Four endpoints on the same survey page rule out mesh fallbacks.
 function lastObstruction(pages:Surfaces['pages'],at:(s:number,d:number)=>Pt,start:number,last:number,len:number){
  if(Object.hasOwn(pages,'get')||Object.getPrototypeOf(pages)!==Map.prototype)return
  const end=Math.min(last+.5,len),key=page(...at(start,-.045))
  if(key!==page(...at(start,.045))||key!==page(...at(end,-.045))||key!==page(...at(end,.045)))return
  const plan=pages.get(key)
  if(!plan||Object.hasOwn(plan,'resolve')||Object.getPrototypeOf(plan)!==Atlas.prototype||plan.resolve!==atlasResolve)return
  for(let p=last;p>=start;p-=.5){
   const mid=p+Math.min(.5,len-p)/2
   if(plan.resolve(...at(mid,-.045)).code!==1||
      ![3,4,5].includes(plan.resolve(...at(mid,.045)).code)||blocked(...at(mid,0)))return p
  }
  return -1
 }

 // Keep chainage across vertices of each exterior ring. A change of exposed
 // substrate starts a new run. The polygon order is independent of tile cuts.
 const edges=data.areas.filter(a=>a.type==='paved'||a.type==='parking').map(({p})=>{
  const start=p.reduce((i,[x,z],j)=>x<p[i][0]||x===p[i][0]&&z<p[i][1]?j:i,0)
  return {key:keyOf(p),line:[...p.slice(start),...p.slice(0,start+1)],sign:Math.sign(winding(p)),box:bounds(p)}
 })
 return (ground:Surfaces,keys=[...ground.tiles.keys()],compact=false)=>{
  const boxes=keys.map(k=>k.split('_').map(n=>Number(n)*256))
  const touches=(box:number[])=>boxes.some(([x,z])=>box[0]<=x+257&&box[2]>=x-1&&box[1]<=z+257&&box[3]>=z-1)
  const wanted=new Set(keys)
  const rows:Trial[]=[]
  // Spacing compares against the original fitting list, not survivors.
  // Empty neighbours can veto a root, but never affect a third proposal.
  // Keep exactly that one-hop halo. Cracks have priority over all line
  // trials and are handled below. The survey reader retains every trial.
  const halo=compact?new Grid<Pt>(1):undefined
  const nearby=(x:number,z:number)=>!halo||halo.at(x,z)?.some(p=>Math.hypot(p[0]-x,p[1]-z)<.50)
  // Most stations have no occupied neighbour. Hold just the position
  // and normal until we know which ones need a complete survey row.
  const lines:{site:ReturnType<typeof stations>,run:string}[]=[]
  for(const {line,run,side,box} of sources)if(touches(box)){
   const site=stations(line,seed,side),{points,prefix,habitat}=site
   lines.push({site,run})
   if(halo)for(let k=0;k<points.length;k+=4){
    if(run!=='317'&&!occupied(habitat,'tended',intervalDraw(prefix,k/4,'occupancy')))continue
    const x=points[k],z=points[k+1]
    if(wanted.has(page(x,z)))halo.add([x,z],x,z,.5)
   }
  }
  const parcels:Trial[]=[]
  for(const a of lots)for(const t of lotTrials({...a,id:keyOf(a.p),vacant:true,municipality:'Waterloo'},seed)){
   if(!wanted.has(page(t.x,t.z)))continue
   parcels.push(t)
   if(halo&&occupied(t.habitat!,t.regime!,draw(t.tuple!,'occupancy')))halo.add([t.x,t.z],t.x,t.z,.5)
  }
  for(const {site,run} of lines){
   const p=site.points
   for(let k=0;k<p.length;k+=4)if(nearby(p[k],p[k+1])&&wanted.has(page(p[k],p[k+1]))){
    const t=interval(site,k)
    t.run=run;t.regime='tended';t.date=data.date
    rows.push(t)
   }
  }
  for(const t of parcels)if(nearby(t.x,t.z))rows.push(t)

  const query:Query=(x,z)=>ground.groundAt(x,z)

  // Use the finished section rather than a terrain-height estimate. A
  // station landing or resurfaced drop cannot host a raised-curb root.
  for(const row of rows){
   if(blocked(row.x,row.z)){row.reason='reserved';continue}
   if(row.habitat!=='curb')continue
   const [nx,nz]=row.normal!
   const top=query(row.x-.32*nx,row.z-.32*nz),toe=query(row.x-.55*nx,row.z-.55*nz)
   if(!top||!toe)row.reason='pending'
   else if(!(top.part==='curb-'+row.run||top.part.startsWith('curb-'+row.run+'-'))||top.y-toe.y<.105)row.reason='drop or missing curb'
  }
  const substrate=(x:number,z:number)=>ground.pages.get(page(x,z))?.resolve(x,z)??query(x,z)

  for(const {key,line,sign,box} of edges){
   if(!touches(box))continue
   let span=0,offset=0,run=0
   for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],dx=line[i][0]-x,dz=line[i][1]-z,len=Math.hypot(dx,dz)
    if(!len)continue
    const at=(s:number,d:number):Pt=>[x+(dx*s-sign*dz*d)/len,z+(dz*s+sign*dx*d)/len]
    let checked=-1
    for(let s=0;s<len;s+=.5){
     const step=Math.min(.5,len-s)
     if(compact&&s>checked){
      // No crack can be drawn before the next 8 m mark. Only the
      // last obstruction up to that mark matters. Keep accumulating
      // its clear suffix in the original order, including short ends.
      const limit=8*(Math.floor(span/8)+1)
      let last=s,possible=span
      while(last+.5<len&&(possible+=.5)<limit)last+=.5
      const reset=lastObstruction(ground.pages,at,s,last,len)
      if(reset!==undefined){
       checked=last
       if(reset>=0){s=reset;span=0;run=offset+s+Math.min(.5,len-s);continue}
      }
     }
     if(s>checked){
      const mid=s+step/2,a=substrate(...at(mid,-.045)),b=substrate(...at(mid,.045))
      if(a?.code!==1||!b||![3,4,5].includes(b.code)||blocked(...at(mid,0))){
       span=0;run=offset+s+step;continue
      }
     }
     const j=Math.floor(span/8),local=s-span%8
     span+=step
     if(span<8*(j+1))continue
     const tuple=[...prefixOf(seed,key+'@'+Math.round(run*1000)),j]
     if(draw(tuple,'crack')>=.2)continue
     const start=offset+local+4
     // Recover the tangent at the interval centre, even around a corner.
     let left=start
     for(let k=1;k<line.length;k++){
      const [u,v]=line[k-1],ex=line[k][0]-u,ez=line[k][1]-v,n=Math.hypot(ex,ez)
      if(left>=n){left-=n;continue}
      const path:Ring=[[0,0],[.18,.03],[.36,-.04],[.60,.02]].map(([d,t])=>
       [u+(ex*(left+t)-ez*sign*d)/n,v+(ez*(left+t)+ex*sign*d)/n])
      const [rx,rz]=path[2]
      if(!wanted.has(page(rx,rz)))break
      const part=query(rx,rz)?.part
      const clear=part&&path.slice(1).every(([px,pz],h)=>{
       for(let m=1;m<=12;m++){
        const a=path[h],xx=a[0]+(px-a[0])*m/12,zz=a[1]+(pz-a[1])*m/12
        if(query(xx,zz)?.part!==part||blocked(xx,zz))return false
       }
       return true
      })
      if(clear&&wanted.has(page(rx,rz)))rows.push({id:JSON.stringify(tuple),tuple,x:rx,z:rz,habitat:'crack',width:.012,length:.60,path})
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

export function resolve(rows:Trial[],query:Query,overrides?:Record<string,Draws>){
 const rank=(r:Trial)=>['crack','curb','fence','lot'].indexOf(r.habitat??'curb')
 const seen=new Set<string>(),fits=new Grid<Site>(1)
 // Neighbouring intervals share the whole source prefix.
 let fields:(string|number)[]=[],sourceHash=0
 function tupleHash(tuple:(string|number)[]){
  const n=tuple.length-1
  if(n<1||tuple[n]==null)return hash(...tuple)
  if(fields.length!==n||fields.some((v,i)=>v!==tuple[i])){
   fields=[...tuple];fields.pop();sourceHash=hash(...fields)
  }
  return appendHash(sourceHash,tuple[n])
 }
 return [...rows].sort((a,b)=>Number(!!a.tuple)-Number(!!b.tuple)||
  rank(a)-rank(b)||(a.id<b.id?-1:a.id>b.id?1:0))
 .filter(row=>!seen.has(row.id)&&seen.add(row.id)).map(row=>{
  const {id,x,z,tuple,habitat='curb',regime='tended'}=row
  // Each seeded choice appends one purpose to the same survey key.
  let prefix:number|undefined
  const u=(k:keyof Draws)=>{
   const value=overrides?.[id]?.[k]
   if(value!=null)return value
   if(!tuple)return ['size','form'].includes(k)?.5:0
   if(overrides||!tuple.length)return draw(tuple,k)
   return random(appendHash(prefix??=tupleHash(tuple),k))()
  }
  const hit=row.reason??row.fitHit??fit(row,query)
  const reason=typeof hit==='string'?hit:fits.at(x,z)?.some(r=>Math.hypot(r.x-x,r.z-z)<.50)?'spacing':
   tuple&&!occupied(habitat,regime,u('occupancy'))?'empty':'occupied'
  if(typeof hit!=='string')fits.add(row,x,z,.5)
  const species=row.species??typeAt(habitat,u('species')),form=u('form')<.25?0:u('form')<.75?1:2
  return {...row,habitat,regime,owner:row.owner??owner,reason,page:page(x,z),species,form,group:species+'-'+form,turn:u('turn')*Math.PI*2,
   size:.85+.3*u('size'),heads:u('heads'),hit:typeof hit==='string'?null:hit}
 })
}
export type Root=ReturnType<typeof resolve>[number]
