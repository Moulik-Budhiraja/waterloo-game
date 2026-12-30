import {Grid,CellSurvey,bounds,clamp,smooth,type Pt} from '../../geo.ts'
import {lake,vertical,k,uniform} from './field.ts'
import {heights,grass} from './terrain.ts'
import {river,survey} from './survey.ts'
import type {Point,RGB} from '../sky-and-atmosphere/optics.ts'
import type {Medium} from '../sky-and-atmosphere/transport.ts'

type Shape=typeof survey[number]
type Ground=(x:number,z:number)=>number
type Edge=[Pt,Pt]
const pages=new Grid<ReturnType<typeof index>>(256)
function index(shape:Shape){
  const {kind,rings}=shape,line=kind==='stream'||kind==='creek'
  const width=line?(shape.width??8)/2:0,F=line?64:kind==='river'?160:['grass','pitch'].includes(kind)?32:48
  const segments=new CellSurvey<Edge>(64),bands=new Map<number,Edge[]>()
  for(const ring of rings)for(let i=line?1:0;i<ring.length;i++){
    const a=ring[(i+ring.length-1)%ring.length],b=ring[i],edge:Edge=[a,b]
    const box=bounds(edge)
    segments.addBox(edge,box,width+F)
    if(!line)for(let j=Math.floor(box[1]/64);j<=Math.floor(box[3]/64);j++){
      if(!bands.has(j))bands.set(j,[])
      bands.get(j)!.push(edge)
    }
  }
  const edges=segments.finish()
  function nearest(x:number,z:number){
    let inside=false
    for(const [[a,b],[c,d]] of bands.get(Math.floor(z/64))??[])
      if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))inside=!inside
    if(inside)return {x,z,d:0}
    let best=(width+F)**2,u=x,v=z
    for(const [[a,b],[c,d]] of edges.at(x,z)??[]){
      const dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
      const q=a+t*dx,r=b+t*dz,s=(q-x)**2+(r-z)**2
      if(s<best){best=s;u=q;v=r}
    }
    if(best<(width+F)**2)return {x:u,z:v,d:Math.max(0,Math.sqrt(best)-width)}
  }
  return {shape,F,width,nearest}
}
for(const row of survey){
  const source=index(row)
  pages.addBox(source,bounds(row.rings.flat()),source.F+source.width)
}

// The Doon and Freeport readings are bank heights, not bed elevations.
export function riverLevel(x:number,z:number){
  let best=Infinity,y=0
  for(const [a,b,h] of river){
    const d=(x-a)**2+(z-b)**2
    if(d<best){best=d;y=h}
  }
  return y
}
export function fallback(x:number,z:number){
  if(Math.max(Math.abs(x),Math.abs(z))>1824)return x>5000?riverLevel(x,z):0
  const u=(x+1824)/32,v=(z+1824)/32,i=Math.min(113,Math.floor(u)),j=Math.min(113,Math.floor(v))
  const at=(n:number)=>heights[n]*(1-u+i)+heights[n+1]*(u-i)
  return ((1-v+j)*at(i+j*115)+(v-j)*at(i+j*115+115))*.01
}
function turf(x:number,z:number){
  let best=32*32
  const j=Math.floor((z+1500)/2)
  for(let row=Math.max(0,j-16);row<=Math.min(599,j+16);row++){
    const run=grass[row],a=row*2-1500,dz=z-clamp(z,a,a+2)
    if(dz*dz>=best)continue
    for(let i=0;i<run.length;i+=2){
      const dx=x-clamp(x,run[i],run[i+1])
      best=Math.min(best,dx*dx+dz*dz)
      if(!best)return 0
    }
  }
  return Math.sqrt(best)
}
export const deep=(a:number)=>1-smooth(40,120,a)
export function field(ground:Ground){
  function sample(x:number,y:number,z:number){
    let floor=ground(x,z),stage=floor,M=0,P=0,U=0,inferred=false,winner=''
    const sourceIds:Shape['id'][]=[]
    function add(id:Shape['id'],level:number,p:number,water:boolean){
      if(!p||!Number.isFinite(level))return
      if(water&&p===1)floor=Math.max(floor,level)
      sourceIds.push(id)
      const u=vertical(y-level),m=p*u
      if(m>M||m===M&&(!winner||level<stage||level===stage&&String(id)<winner)){
        P=p;U=u;M=m;stage=level;winner=String(id);inferred=id!==55
      }
    }
    add(55,lake.stage,lake.mask(x,z),true)
    const local=pages.at(x,z)??[]
    let campus=false,grassDistance:number|undefined
    for(const s of local)if(s.shape.kind==='stream'){
      const q=s.nearest(x,z)
      if(q){
        campus=true
        add(s.shape.id,ground(q.x,q.z),1-smooth(0,s.F,q.d),false)
      }
    }
    for(const s of local){
      const {kind,id,level}=s.shape
      if(kind==='stream'||kind==='creek'&&campus)continue
      const q=s.nearest(x,z)
      if(!q)continue
      const distance=kind==='grass'?Math.max(q.d,grassDistance??=turf(x,z)):q.d
      const datum=level??(kind==='river'?riverLevel(x,z):ground(q.x,q.z))
      add(id,datum,1-smooth(0,s.F,distance),kind==='lake'||kind==='river')
    }
    return {P,U,M,stage,floor,inferred,sourceIds,W:deep(y-floor)}
  }
  function integrate(p:Point,dir:RGB,length:number,shallow:number,thaw:number){
    if(!shallow&&!thaw)return
    // Intersect the city envelope first. Below the last terrain sample or
    // above the highest possible bank there is no extra air.
    let a=0,b=length
    for(const [i,v] of [p.x,p.y,p.z].entries()){
      const lo=[-10000,-100,-8000][i],hi=[16000,thaw?240:128,16000][i]
      if(!dir[i]){if(v<lo||v>hi)return;continue}
      const l=(lo-v)/dir[i],h=(hi-v)/dir[i]
      a=Math.max(a,Math.min(l,h));b=Math.min(b,Math.max(l,h))
    }
    if(a>=b)return
    const list:Medium[]=[],n=Math.ceil(b-a)
    const step=(b-a)/n
    for(let i=0;i<n;i++){
      const start=a+(b-a)*i/n,end=i===n-1?b:a+(b-a)*(i+1)/n,d=(start+end)/2
      const x=p.x+d*dir[0],y=p.y+d*dir[1],z=p.z+d*dir[2]
      if(!thaw&&!pages.at(x,z)&&!(x>=lake.box[0]&&x<=lake.box[3]&&z>=lake.box[2]&&z<=lake.box[5])){
        const boundary=(v:number,s:number)=>s?((Math.floor(v/256)+Number(s>0))*256-v)/s:Infinity
        const skip=Math.min(boundary(x,dir[0]),boundary(z,dir[2]))
        if(x<768||x>=1536||z<256||z>=768)i+=Math.max(0,Math.floor(skip/step)-1)
        continue
      }
      const {M,W,floor}=sample(x,y,z)
      const e=shallow*M+thaw*W
      if(!e||y<floor)continue
      const last=list.at(-1)
      if(last?.end===start&&Math.abs(e-last.extinction[0])<1e-8)last.end=end
      else list.push(uniform(start,end,e))
    }
    return list.length?list:undefined
  }
  return {sample,integrate}
}
export function coefficients(B:number,A:number,D:number){
  return {shallow:k*B*A*(1-D),thaw:2*k*B*D}
}
