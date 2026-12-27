import {trace,type Point} from './path.ts'
import {bores,jig,offset,type Design,type Loop} from './stencil.ts'

const clamp=(f:number)=>Math.max(0,Math.min(1,f))
const move=(a:Point,b:Point,t:number)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
const radial=(p:Point,r:number,a:number)=>({x:p.x+r*Math.cos(a),z:p.z+r*Math.sin(a)})
const circle=(p:Point,r:number)=>Array.from({length:16},(_,i)=>radial(p,r,-Math.PI/2-i*Math.PI/8))
type Track={at:(t:number)=>Point,groove:(t:number)=>Point[],plug:Point[]}

// The tool centre follows the intersection of offset segments. The walls
// follow the swept disc, with a tangent arc about each centreline corner.
function windowTrack(loop:Loop,point:(u:number,v:number)=>Point):Track{
  const {segments,total}=offset(loop,5)
  let plug:Point[]=[]
  try{plug=offset(loop,10).points.map(([u,v])=>point(u,v))}catch{/* Narrow kerf consumes the whole plug. */}
  function sweep(t:number,rim?:Point[]){
    let left=t*total
    const waste:Point[]=[]
    for(const [i,{a,b,normal:[nx,nz],length}] of segments.entries()){
      const start=point(...a),end=point(...b)
      const f=t===1?1:clamp(left/length),q=move(start,end,f)
      const angle=Math.atan2(-nz,-nx)
      if(rim){
        if(!i)rim.push(radial(start,.005,angle))
        if(f>0)rim.push(radial(q,.005,angle))
        if(plug.length)waste.push(plug[i])
        if(f===1){
          const [x,z]=segments[(i+1)%segments.length].normal
          const arc=Math.atan2(nx*z-nz*x,nx*x+nz*z)
          for(let k=1;k<=4;k++)rim.push(radial(end,.005,angle+arc*k/4))
        }else waste.push(radial(q,-.005,angle))
      }
      if(f<1||i===segments.length-1){
        if(rim){
          if(t===1)rim.pop()
          else rim.push(...waste.reverse())
        }
        return q
      }
      left-=length
    }
    throw Error('Missing router path')
  }
  return {at:sweep,plug,groove(t){const rim:Point[]=[];sweep(t,rim);return rim}}
}

function bore(p:Point):Track{
  const at=(t:number)=>radial(p,.003,-Math.PI/2-t*2*Math.PI)
  return {at,plug:[],groove(t){
    if(t===1)return circle(p,.008)
    // Convex hull of the sampled sweep for this sub-bit-radius orbit.
    const arc=Array.from({length:Math.ceil(16*t)+1},(_,i)=>at(Math.min(t,i/16)))
    return Array.from({length:16},(_,i)=>{
      const a=-Math.PI/2-i*Math.PI/8
      const dot=(v:Point)=>v.x*Math.cos(a)+v.z*Math.sin(a)
      return radial(arc.reduce((a,b)=>dot(a)>dot(b)?a:b),.005,a)
    })
  }}
}
export function toolpath(shape:Design){
  const w=shape.width/2000,d=shape.depth/2000,origin=shape.variant==='compact'?0:.16
  const point=(u:number,v:number)=>({x:u/1000-w,z:v/1000-d})
  const flat=shape.product!==jig&&!shape.opening.length
  const top=shape.material==='thin-birch-ply'?.979:.988
  const length=4*(w+d)+Math.PI*.01
  const edge=(f:number)=>trace(f*length,false,w,d,.005)
  const outer:Track={at:edge,plug:[],groove:()=>[]}
  const cuts=shape.product===jig?bores.map(p=>bore(point(...p))):flat?[outer]:[windowTrack(shape.opening,point)]
  const stages=[...cuts,outer].map((track,i)=>{
    const outside=i===cuts.length,start=outside?12:12*i/cuts.length,end=outside?29:12*(i+1)/cuts.length
    return {track,start,end,down:start+.6,up:end-.3}
  })
  return (seconds:number,running:boolean)=>{
    const s=Math.round(clamp(seconds/30)*30e9)/1e9
    const index=stages.findIndex(v=>s<v.end),stage=stages[index<0?stages.length-1:index]
    const {track,start,end,down,up}=stage
    const f=clamp((s-down)/(up-down)),clear=top+.006
    const park={x:0,z:0},from=index>0?stages[index-1].track.at(1):park
    const tip=s>=29?move(track.at(1),park,s-29):move(from,track.at(f),clamp((s-start)/.3))
    const depth=flat&&index===0?top-.006:.976
    const y=clear+(depth-clear)*clamp(Math.min((s-start-.3)/.3,(end-s)/.3))
    const contact=running&&s>=down&&s<up
    const holes:Point[][]=[],plugs:Point[][]=[]
    let opened=0
    if(!flat)for(const [i,cut] of cuts.entries()){
      const a=stages[i]
      if(s<a.down)continue
      holes.push(cut.groove(clamp((s-a.down)/(a.up-a.down))))
      if(s>=a.end)opened++
      else if(s>=a.up&&cut.plug.length)plugs.push(cut.plug)
    }
    const chips=[]
    if(running)for(let i=Math.floor((Math.min(s,up-.000001)-down)*20+1e-8);i>=0;i--){
      const u=Math.max(0,(s-down-i/20)*5)
      if(u>=1-1e-8)break
      const p=track.at(i/20/(up-down)),a=i*Math.PI/2
      chips.push({...radial(p,.1*u*(1-u),a),y:top+.028*u*u+.002*u,a})
    }
    const fraction=clamp((s-12.6)/16.1)
    const rough=flat?clamp((s-.6)/11.1):0
    return {...edge(fraction),x:tip.x,z:tip.z+origin,y,origin,top,contact,chips,holes,plugs,opened,fraction,
      rough:rough?edge(rough):undefined,gain:running?(contact?.34:.17):0}
  }
}
