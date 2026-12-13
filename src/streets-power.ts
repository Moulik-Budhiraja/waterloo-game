import {local,segments,type Pt} from './geo.ts'
import type {Circuit,StreetPlan} from './streets-data.ts'

// Each row has its height above the ground followed by the insulator
// offsets along the horizontal crossarm. The different vertical stacks
// are visible in the Region's 2018 laser strips. A heavier insulated
// cable runs below the open conductors at the foot of a stack.
type Crossarm=[height:number,...offsets:number[]]
const layouts:Record<Circuit,Crossarm[]>={
  columbia:[[18.44,-.713,.713],[16.76,-.759,.759],[15.18,-.816,.816],[13.42,-.812],[11.95,-.817,.817],[8.731,-.235],[7.615,.242]],
  phillip:[[15.46,-.823,.823],[14.165,-.883,.883],[12.93,-.887,.887],[7.966,-.228]],
  two:[[14.83,-1.193,-.417,1.193],[11.47,-1.173,.397,1.173],[7.682,-.244]],
  avenue:[[13.427,-1.218,.428,1.218],[9.969,-1.211,.432,1.211],[5.824,-.216]],
  triplex:[[13.444,-.177],[12.397,-.819,.819],[7.724,.193]],
  single:[[12.43,-.168],[11.38,-.737,.737]],
  tap:[[12.91,-.223],[7.71,.197]],
  telephone:[[7.656,-.236]]
}
type Section={arms:Crossarm[],a:number}
export type Pole={height:number,arms:Crossarm[],wood:boolean}
export type Span={a:Pt,b:Pt,d:number,start:Section,finish:Section}
function section(kind:Circuit,height:number|undefined,yaw:number):Section{
  const base=layouts[kind]
  const delta=(height??base[0][0])-base[0][0]
  const arms:Crossarm[]=base.map(([y,...offsets],i)=>[y+delta*(i===0?1:Math.max(0,(y-7.55)/(base[0][0]-7.55))),...offsets])
  return {arms,a:yaw}
}
const position=(p:Pt)=>p[0]+','+p[1]

export function distribution(plan:StreetPlan){
  const installed=new Map<string,Pole>(),angles=new Map<string,number>()
  for(const [x,z,yaw,kind] of plan.posts)if(kind==='power'||kind==='utility')angles.set(position([x,z]),yaw)
  const supplies=new Map((plan.supplies||[]).map(p=>[p[0],p] as const))
  const spans:Span[]=[]
  for(const [id,path] of plan.cables.entries()){
    const [,style,levels]=supplies.get(id)??[id,'two'] as const
    const pins=path.map((p,i)=>{
      const k=position(p),q=section(style,levels?.[i],angles.get(k)??0)
      let pole=installed.get(k)
      const top=q.arms[0][0]
      if(!pole){
        pole={height:0,arms:[],wood:style!=='columbia'}
        installed.set(k,pole)
      }
      pole.height=Math.max(pole.height,top)
      if(style==='columbia')pole.wood=false
      for(const row of q.arms){
        const old=pole.arms.find(a=>Math.abs(a[0]-row[0])<.068)
        if(old){
          row[0]=old[0]
          for(const offset of row.slice(1))if(!old.slice(1).some(v=>Math.abs(v-offset)<.036))old.push(offset)
        }else pole.arms.push([...row])
      }
      return q
    })
    let i=0
    for(const [a,b,d] of segments(path)){
      if(d>.2)spans.push({a,b,d,start:pins[i],finish:pins[i+1]})
      i++
    }
  }
  return {spans,at:(x:number,z:number)=>installed.get(position([x,z]))}
}

// Endpoints are the posts' own crossarm ends, including through bends,
// changes of line direction, and junctions shared by multiple circuits.
export function conductors({a,b,d,start,finish}:Span){
  const reverse=Math.cos(start.a-finish.a)<0
  const lines=[]
  for(let i=0;i<start.arms.length;i++){
    const [height,...offsets]=start.arms[i],end=finish.arms[i]
    const heavy=height<9.1
    const sag=Math.min(1.391,d*d*(heavy?.000263:.000383))
    for(const [j,lateral] of offsets.entries()){
      const next=end[reverse?end.length-1-j:j+1]
      lines.push({
        a:local(...a,start.a-Math.PI/2,lateral,0),h:height,
        b:local(...b,finish.a-Math.PI/2,next,0),k:end[0],sag,heavy
      })
    }
  }
  return lines
}
