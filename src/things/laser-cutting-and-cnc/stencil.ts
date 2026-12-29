import type {Crafting,Product,Route} from '../crafting-system/index.ts'
export const fixture='sedra-fixture-laser',rpc='waterloo/rpc/2/2002/laser-1'
export const bed=Object.freeze([736.6,431.8])

export const product='layout-stencil',wide='sedra-fixture-long',long=rpc.slice(0,-1)+'2'
export const cph=['waterloo/cph/1/1320/laser-1','waterloo/cph/1/1320/laser-2']
export const routerFixture='sedra-fixture-router',compactFixture='sedra-fixture-compact'
export const woodshop='waterloo/woodshop/1/1/router-1'
export const dwe='waterloo/dwe/3/3508/',ech='waterloo/ech/1/1101/laser-1'
export const innovation='kitchener/innovation/1/1/',kwartz='kitchener/kwartzlab/2/1/'
export const hosts=[rpc,long,...cph,'waterloo/cph/1/1320/router-1',woodshop,dwe+'laser-1',dwe+'router-1',ech,
  innovation+'laser-1',innovation+'laser-2',kwartz+'laser-1',kwartz+'router-1',kwartz+'router-2']
export const stations=[fixture,wide,routerFixture,compactFixture,...hosts]
export const router=(id:string)=>id===routerFixture||id===compactFixture||id.includes('/router-')
export function layout(id:string){
  if(router(id)){
    const small=id.startsWith(dwe)||id===compactFixture
    return {variant:small?'compact':'flatbed',bed:small?[600,400]:[1500,1200,300],
      feed:small?[680,480,140]:[1050,650,140]}
  }
  if(id===ech||id.startsWith(dwe))return {variant:'mini',bed:[600,400],feed:[950,650,140]}
  if(id.startsWith(kwartz)||id.startsWith(innovation))return {variant:'standard',bed:[900,600],feed:[950,650,140]}
  const large=id===wide||cph.includes(id)
  return {variant:large?'cph':id===long?'rpc-long':'rpc-1',
    bed:large?[1244.6,711.2]:id===long?[1016,711]:bed,
    feed:large||id===long?[1100,750,140]:[950,650,140]}
}
export const stocks=[
  {id:'birch',material:'thin-birch-ply',type:'birch-ply',size:[600,300,3],mass:400,rate:10,alpha:.22,
    face:0xcda776,edge:0x633b23,mist:0xae9e88,roughness:.58,lip:.00035},
  {id:'acrylic',material:'acrylic-sheet',type:'acrylic',size:[600,400,3],mass:700,rate:4,alpha:.06,
    face:0x66b7ca,edge:0xb2f6ff,mist:0xd0dce0,roughness:.12,lip:0},
  {id:'card',material:'cardboard-sheet',type:'cardboard',size:[1000,700,4],mass:300,rate:8,alpha:.15,
    face:0xbe9867,edge:0x65412c,mist:0xc4b7a7,roughness:.83,lip:.0002}
] as const
export const panel='bat-house-panel',jig='drill-template'
export const birchRoute={...stocks[0],id:'birch-route'} as const
const ply={...stocks[0],type:'plywood',material:'plywood-sheet',size:[1000,600,12],mass:2500} as const
export const options=[...stocks,birchRoute,{...ply,id:panel},{...ply,id:jig}] as const
export type Stock=typeof options[number]
export const result=(s:Stock)=>s.id===panel||s.id===jig?s.id:product
export const key=(s:Stock)=>JSON.stringify([result(s),result(s)===product?s.id:'route'])
export const compatible=(id:string,s:Stock)=>router(id)===(s.id==='birch-route'||result(s)!==product)
export function recipe(craft:Crafting):Product{
  const routes=[...stocks,birchRoute].map(({id,material,type,size,mass}):Route=>{
    const m=craft.material(material)!
    const cnc=id==='birch-route'
    return {id,name:cnc?'Router · birch':'Laser · '+id,verb:cnc?'Route':'Laser-cut',discipline:'digital',difficulty:2,machine:true,
      families:[cnc?'cnc-router':'laser-cutter'],loss:'sheet',needs:[{capability:cnc?'cnc':'laser-cutting',level:2,covers:'sheet'}],
      slots:[{id:'sheet',name:m.name,source:m.sources.join(' or '),require:{form:material,material:type,sound:true,
        mass_g:mass,length_mm:size[0],width_mm:size[1],thickness_mm:size[2]}}]}
  })
  return {id:product,name:'layout stencil',use:'align',def:{kind:product,size:[160,100,4],hands:1,mass:10},
    effect:{on:'board',field:'outlines',by:1},routes}
}

export type UV=readonly [number,number]
export type Loop=readonly UV[]
export const square:Loop=[[60,30],[60,70],[100,70],[100,30]]
export const triangle:Loop=[[80,30],[40,70],[120,70]]
export const vent:Loop=[[200,100],[200,200],[300,200],[300,100]]
export const bores:Loop=[[180,15],[20,15],[180,135],[20,135]]
export const preset=(s:Stock)=>s.id===panel?vent:s.id===jig?[]:square
export const snap=(mm:number)=>Math.floor(mm/10+.5)*10
const turn=([x,y]:UV,[u,v]:UV,[a,b]:UV)=>(u-x)*(b-y)-(v-y)*(a-x)
const length=(a:UV,b:UV)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function problem(p:Loop,closed=true,large=false,cnc=false){
  const n=p.length
  if(large&&!n)return
  if(n>8)return {reason:'limit',edges:[]}
  for(let i=0;i<n;i++){
    const a=p[i]
    if(!Array.isArray(a)||a.length!==2||a.some(x=>!Number.isSafeInteger(x)||x%10)||
      a[0]<20||a[0]>(large?480:140)||a[1]<20||a[1]>(large?280:80))return {reason:'border',edges:[i]}
    for(let j=0;j<i;j++)if(!length(a,p[j]))return {reason:'duplicate',edges:[i,j]}
  }
  const count=closed?n:n-1
  for(let i=0;i<count;i++){
    const a=p[i],b=p[(i+1)%n]
    if(length(a,b)<20)return {reason:'short',edges:[i]}
    for(let j=i+2;j<count;j++){
      if(!i&&j===n-1)continue
      const c=p[j],d=p[(j+1)%n]
      if(turn(a,b,c)*turn(a,b,d)<=0&&turn(c,d,a)*turn(c,d,b)<=0&&
        [0,1].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))))
        return {reason:'cross',edges:[i,j]}
    }
  }
  if(n<3||!closed)return {reason:'open',edges:[]}
  const first=turn(p[0],p[1],p[2])
  for(let i=0;i<n;i++){
    const a=p[i],b=p[(i+1)%n],c=p[(i+2)%n],cross=turn(a,b,c)
    if(first*cross<=0)return {reason:'convex',edges:[i,(i+1)%n]}
    if(Math.abs((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))>Math.abs(cross))
      return {reason:'angle',edges:[i,(i+1)%n]}
  }
  if(cnc){
    try{offset(first>0?[...p].reverse():p,5)}
    catch{return {reason:'offset',edges:p.map((_,i)=>i)}}
  }
}
export function normalize(p:Loop,large=false):Loop{
  if(!p.length&&large)return Object.freeze([])
  if(problem(p,true,large))throw Error('Invalid aperture')
  const ring=[...p]
  if(turn(p[0],p[1],p[2])>0)ring.reverse()
  const first=ring.reduce((i,a,j)=>a[1]<ring[i][1]||a[1]===ring[i][1]&&a[0]<ring[i][0]?j:i,0)
  return Object.freeze([...ring.slice(first),...ring.slice(0,first)].map(([u,v])=>Object.freeze([u,v] as const)))
}
export type Saved=Readonly<{slot:number,revision:number}>
export function invalid(s:Stock,p:Loop){
  if(s.id===jig)return p.length?'fixed':undefined
  return problem(p,true,s.id===panel,s.id===panel||s.id==='birch-route')?.reason
}
export function design(station:string,s:Stock,p:Loop,save?:Saved){
  const kind=result(s)
  if(!compatible(station,s)||invalid(s,p))throw Error('Incompatible drawing')
  return Object.freeze({version:1,product:kind,route:kind===product?s.id:'route',
    width:kind===panel?500:kind===jig?200:160,depth:kind===panel?300:kind===jig?150:100,
    opening:kind===jig?Object.freeze([]) as Loop:normalize(p,kind===panel),
    material:s.material,variant:layout(station).variant,process:1,kerf:router(station)?10:.2,...save?{slot:save.slot,revision:save.revision}:{}})
}
export type Design=ReturnType<typeof design>
export const positive=(x:number)=>Number.isSafeInteger(x)&&x>0
export function restore(d:Design){
  const s=options.find(v=>key(v)===JSON.stringify([d.product,d.route])),id=stations.find(id=>layout(id).variant===d.variant)
  if(!s||!id||!Array.isArray(d.opening)||!compatible(id,s)||invalid(s,d.opening))return
  if(d.slot!==undefined||d.revision!==undefined){
    if(!positive(d.slot!)||d.slot!>32||!positive(d.revision!))return
  }
  const row=design(id,s,d.opening,d.slot?d as Saved:undefined)
  if(JSON.stringify(row)===JSON.stringify(d))return row
}
export function decode(raw:string,station:string,stock?:string,route?:string){
  try{
    const {stock:unit,station:id,...d}=JSON.parse(raw)
    if(!unit||id!==station||stock!==undefined&&stock!==unit||route&&route!==JSON.stringify([d.product,d.route])||
       d.variant!==layout(station).variant)return
    const row=restore(d)
    if(row&&raw===JSON.stringify({...row,station,stock:unit}))return Object.freeze({...row,station,stock:unit as string})
  }catch{return}
}

// Offset into the discarded plug. Adjacent unit normals meet at a mitre
// on the centreline. The swept tool leaves a rounded corner on the part.
export function offset(p:Loop,r=.1){
  const normals=p.map((a,i)=>{
    const b=p[(i+1)%p.length],l=length(a,b)
    return [(b[1]-a[1])/l,(a[0]-b[0])/l]
  })
  const points=p.map(([u,v],i):UV=>{
    const [a,b]=normals[(i+p.length-1)%p.length],[c,d]=normals[i],k=r/(1+a*c+b*d)
    return [u+k*(a+c),v+k*(b+d)]
  })
  const segments=points.map((a,i)=>{
    const j=(i+1)%p.length,b=points[j]
    if((b[0]-a[0])*(p[j][0]-p[i][0])+(b[1]-a[1])*(p[j][1]-p[i][1])<=0)throw Error('Collapsed offset')
    return {a,b,length:length(a,b),normal:normals[i]}
  })
  const total=segments.reduce((t,s)=>t+s.length,0)
  return {points,total,segments}
}
