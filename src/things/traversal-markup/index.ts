// Part-local coordinates, +Z towards the approach. Distances in metres.
export type Point=[number,number,number]
export type Triangle=[Point,Point,Point]
export type Socket={id:string,center:Point,size:Point,rotation:number[]}
export type Profile={
  version:1, owner:string, model:string, variant:string, part:string, surface:string,
  material:string, date:string, reason:string, source:string,
  triangles:Triangle[], floor:number|null, posture?:string, sockets?:Socket[], complete?:boolean,
  canCross?:boolean, holes?:Point[][], ceiling?:number, table?:boolean, hazard?:boolean
}
export type Correction={op:'add'|'replace'|'suppress',key:string,revision:string,reason:string,point?:Point}
const eq=(a:Point,b:Point)=>a.every((x,i)=>x===b[i])
function requireFit(ok:unknown,why:string):asserts ok {if(!ok)throw Error(why)}
const vector=(v:Point)=>Array.isArray(v)&&v.length===3&&v.every(Number.isFinite)
const turn=(a:Point,b:Point,c:Point)=>(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])
export function ring(input:Point[],hole=false){
  requireFit(input.length>=4&&input.every(vector)&&eq(input[0],input.at(-1)!),'open ring')
  const points=input.slice(0,-1)
  let area=0
  for(let i=0;i<points.length;i++){
    const a=input[i],b=input[i+1]
    requireFit(!eq(a,b),'zero edge')
    area+=a[2]*b[0]-a[0]*b[2]
    for(let j=i+2;j<points.length;j++){
      if(!i&&j===points.length-1)continue
      const c=input[j],d=input[j+1]
      if([0,2].some(k=>Math.max(a[k],b[k])<Math.min(c[k],d[k])||Math.max(c[k],d[k])<Math.min(a[k],b[k])))continue
      requireFit(turn(a,b,c)*turn(a,b,d)>0||turn(c,d,a)*turn(c,d,b)>0,'self intersection')
    }
  }
  requireFit(area,'zero area')
  if((area<0)!==hole)points.reverse()
  const first=points.indexOf([...points].sort(compare)[0])
  return [...points.slice(first),...points.slice(0,first),points[first]]
}
const compare=(a:Point,b:Point)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]
export function readProfile(value:unknown,source:string):Profile{
  const p=structuredClone(value) as Profile
  requireFit(p?.version===1&&p.source===source&&typeof source==="string"&&source.trim(),'stale or incompatible profile')
  for(const v of [p.owner,p.model,p.variant,p.part,p.surface,p.material,p.date,p.reason])
    requireFit(typeof v==='string'&&v.trim(),'missing provenance or parent')
  requireFit(p.floor===null||Number.isFinite(p.floor),'floor')
  requireFit(p.ceiling===undefined||Number.isFinite(p.ceiling),'ceiling')
  requireFit(p.triangles.length&&p.triangles.every(t=>t.length===3&&t.every(vector)&&turn(...t)!==0),'invalid top')
  p.holes=(p.holes??[]).map(h=>ring(h,true)).sort((a,b)=>compare(a[0],b[0]))
  for(const flag of [p.canCross,p.hazard,p.complete,p.table])
    requireFit(flag===undefined||typeof flag==='boolean','invalid flag')
  requireFit(!p.complete||p.table||p.sockets?.length,'missing socket set')
  const keys=new Set()
  for(const s of p.sockets??[]){
    requireFit(typeof s.id==="string"&&s.id.trim()&&!keys.has(s.id)&&vector(s.center)&&vector(s.size)&&s.size.every(n=>n>0)&&
      s.rotation.every(Number.isFinite)&&s.rotation.length===4&&Math.abs(Math.hypot(...s.rotation)-1)<=1e-5,'invalid socket')
    keys.add(s.id)
  }
  return p
}
export function slab(left:number,right:number,front:number,depth:number,top:number,slope=0):Triangle[]{
  requireFit(right>left&&depth>0,'empty slab')
  const a:Point=[left,top,front],b:Point=[right,top,front],
    c:Point=[right,top+depth*slope,front-depth],d:Point=[left,c[1],c[2]]
  return [[a,b,c],[a,c,d]]
}
const eps=1e-10
export function slots(width:number){
  const n=Math.floor(width/.6)
  return Array.from({length:n},(_,i)=>(width-n*.6)/2+(i+.5)*.6)
}
const mm=(p:Point)=>p.map(x=>Math.round(1000*x)).join(',')
export function extract(input:Profile,revision:string,layers:Correction[][]=[]){
  const p=readProfile(input,revision)
  const {owner,model,variant,part,material,date,source,reason,surface,floor}=p
  const meta={owner,model,variant,part,material,date,source,reason,surface,parts:[part],
    states:['intact'],confidence:'interpreted',side:'+Z',rotation:[0,0,0,1]}
  // Structural patches are directed in their own frame. Split at every
  // opening, support boundary or gap before finding the usable front row.
  const vertices:Point[]=[]
  for(const v of p.triangles.flat().sort(compare))
    if(!vertices.some(q=>Math.hypot(...q.map((x,i)=>x-v[i]))<=.001))vertices.push(v)
  const weld=(v:Point)=>vertices.find(q=>Math.hypot(...q.map((x,i)=>x-v[i]))<=.001)!
  const faces=p.triangles.map(t=>t.map(weld).sort(compare) as Triangle)
    .sort((a,b)=>compare(a[0],b[0])||compare(a[1],b[1])||compare(a[2],b[2]))
  const patches:Array<{start:number,end:number,front:number,top:number,width:number,depth:number,grade:number,polygon:Point[],point:(x:number,d?:number)=>Point}>=[]
  while(faces.length){
    const seed=faces.shift()!, [a,b,c]=seed
    const slope=(t:Triangle)=>{
      const [u,v,w]=t
      return ((v[1]-u[1])*(w[0]-u[0])-(w[1]-u[1])*(v[0]-u[0]))/turn(...t)
    }
    const grade=slope(seed),height=(z:number)=>a[1]+grade*(a[2]-z)
    requireFit(Number.isFinite(grade)&&[b,c].every(q=>Math.abs(q[1]-height(q[2]))<=.003),'align profile to contour')
    const group=[seed]
    for(let i=0;i<group.length;i++)for(let j=faces.length-1;j>=0;j--){
      const t=faces[j]
      if(t.filter(q=>group[i].includes(q)).length>=2&&Math.abs(Math.atan(slope(t))-Math.atan(grade))<=Math.PI/90&&
        t.every(q=>Math.abs(q[1]-height(q[2]))<=.003))group.push(...faces.splice(j,1))
    }
    const points=group.flat(),front=Math.max(...points.map(q=>q[2])),back=Math.min(...points.map(q=>q[2]))
    const left=Math.min(...points.map(q=>q[0])),right=Math.max(...points.map(q=>q[0]))
    // Refuse nonrectangular profiles rather than filling missing triangles.
    requireFit(Math.abs(group.reduce((s,t)=>s+Math.abs(turn(...t))/2,0)-(right-left)*(front-back))<eps,'split structural patch')
    // Area alone cannot distinguish an omitted half from a duplicated half.
    const edges=new Map<string,{a:Point,b:Point,count:number}>()
    for(const face of group)for(const [i,j] of [[0,1],[1,2],[0,2]]){
      const a=face[i],b=face[j],key=JSON.stringify([a,b])
      const edge=edges.get(key)??{a,b,count:0}
      edges.set(key,edge)
      edge.count++
    }
    for(const {a,b,count} of edges.values()){
      const boundary=a[0]===b[0]&&(a[0]===left||a[0]===right)||
        a[2]===b[2]&&(a[2]===front||a[2]===back)
      requireFit(count===(boundary?1:2),'nonmanifold structural patch')
    }
    const cuts=(p.holes??[]).filter(h=>h.some(q=>q[2]>=back)&&h.some(q=>q[2]<=front))
      .map(h=>[Math.min(...h.map(q=>q[0])),Math.max(...h.map(q=>q[0]))]).sort((a,b)=>a[0]-b[0])
    let start=left
    for(const [lo,hi] of [...cuts,[right,right]]){
      const end=Math.min(lo,right)
      if(end>start){
        const top=height(front),depth=front-back,width=end-start
        const point=(x:number,d=0):Point=>[x,height(front-d),front-d]
        const polygon=ring([point(start),point(end),point(end,depth),point(start,depth),point(start)])
        patches.push({start,end,front,top,width,depth,grade,polygon,point})
      }
      start=Math.max(start,hi)
    }
  }
  const marks:Array<typeof meta & {kind:string,key:string,point:Point,rule:string,[field:string]:unknown}>=[]
  function put(m:typeof marks[number]){
    requireFit(vector(m.point)&&!marks.some(q=>q.key===m.key||q.kind===m.kind&&
      Math.hypot(...q.point.map((x,i)=>x-m.point[i]))<=.001),'duplicate contact')
    marks.push(m)
  }
  function seat(at:Point,key:string,rule:string){
    requireFit(vector(at),'missing contact')
    const [x,y,z]=at
    const r=patches.find(r=>x>=r.start&&x<=r.end&&z<=r.front&&z>=r.front-r.depth&&
      Math.abs(r.point(x,r.front-z)[1]-y)<=.003)
    requireFit(r&&!p.table&&!p.hazard&&Math.abs(Math.atan(r.grade))<=Math.PI/15+eps,'unsupported seat')
    const angle=Math.atan(r.grade)
    put({...meta,rotation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],key,kind:'seat',point:at,rule,posture:p.posture||'low wall',front:r.front,
      polygon:r.polygon,facing:[0,0,1],normal:normal(r.grade),
      feet:floor===null?[]:[-.1,.1].map(dx=>[x+dx,floor,r.front+.2])})
  }
  for(const r of patches){
    const {start,end,depth,width,top,grade,point,polygon,front}=r
    const rise=floor===null?null:top-floor
    if(p.hazard||Math.abs(Math.atan(grade))>Math.PI/15+eps||rise!==null&&rise<=0)continue
    const x=(start+end)/2,at=point(x),edge=[point(start),point(end)]
    const angle=Math.atan(grade)
    const lip={...meta,rotation:[Math.sin(angle/2),0,0,Math.cos(angle/2)],point:at,edge,width,rise,depth,polygon,normal:normal(grade),outward:[0,0,1],
      hands:[point(x-.2,.02),point(x+.2,.02)],rule:'exposed front'}
    const key=surface+':+Z:'+edge.map(mm).join('/')
    if(width>=.5&&depth>=.04)put({...lip,kind:'ledge',key:'ledge:'+key,interval:[start+.25,end-.25],
      stand:width>=.6&&depth>=.6&&(p.ceiling===undefined||p.ceiling-point(x,.3)[1]>=1.74)?point(x,.3):null})
    if(p.canCross!==false&&width>=.6&&depth>=.04&&floor!==null&&p.ceiling===undefined)
      put({...lip,kind:'vault',key:'vault:'+key,exit:point(x,depth),crest:Math.max(top,point(x,depth)[1]),
        landing:[x,floor,front-depth-.3]})
    if(p.table||p.complete||depth<.3||!p.posture&&(rise===null||rise<.3||rise>.6))continue
    for(const d of slots(width)){
      const q=point(start+d,.15)
      if(!p.sockets?.some(s=>[0,2].every(i=>Math.abs(q[i]-s.center[i])<=s.size[i]/2)))
        seat(q,'seat:'+surface+':+Z:'+mm(q),'pitch')
    }
  }
  for(const s of p.sockets??[])seat(s.center,s.id,'socket')
  for(const layer of layers){
    const seen=new Set()
    for(const op of layer){
      requireFit(op.revision===revision&&op.reason.trim()&&!seen.has(op.key)&&op.key,'stale or duplicate operation')
      seen.add(op.key)
      const i=marks.findIndex(m=>m.key===op.key)
      requireFit(op.op==='add'?i<0:['replace','suppress'].includes(op.op)&&i>=0,'unknown target')
      if(i>=0){
        requireFit(op.op==='suppress'||marks[i].kind==='seat','unsupported replacement kind')
        marks.splice(i,1)
      }
      if(op.op!=='suppress')seat(structuredClone(op.point!),op.key,op.reason)
    }
  }
  return marks.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0)
}
function normal(g:number){const n=Math.hypot(1,g);return [0,1/n,g/n]}

export type {TraversalService,Binding,Contact,Search,Actor,Change} from './service.ts'
export {graphPatch} from './authored.ts'
export {rail} from './rail.ts'
export {readPlacements} from './placements.ts'
export type {Shore,Support} from './world.ts'
