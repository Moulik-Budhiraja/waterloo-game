// node tools/terminal-photos.mjs [directory from tools/streets-source.mjs]
// The cameras are registered against roof corners, lamps and kerbs. The
// square columns are a separate check on those cameras and the final mesh.
import {readFileSync} from 'node:fs'
import {busway} from '../src/rail-line.ts'
import {terminalRoofs} from '../src/terminal-plan.ts'
import {busTerminal} from '../src/terminal.ts'
import {Batch} from '../src/mesh.ts'
import {Atlas} from './streets-source.mjs'
import {busTerminal as rig} from './survey/photos/bus-terminal.mjs'
import {align} from './survey/bundle.mjs'
import {archive} from './survey/registration-3d.mjs'
import {project} from './survey/pose.mjs'

// Time within clip, post index, centreline on the pavement and at the
// bottom of the square capital. The second set was withheld when fitting
// the pier spacing, crossfall and longitudinal change in collar height.
const calibration=[
  [59793,8,902,508,901,289],[61294,8,879,530,873,262],[62295,8,716,551,716,236],
  [64798,7,543,504,542,276],[81798,4,269,614,264,75],[91291,1,484,454,483,245],
  [95295,1,301,577,302,88],[98298,0,489,507,489,177],[99799,0,443,563,443,97]
]
const reserved=[
  [59292,8,924,504,918,298],[60293,8,920,513,918,285],[61795,8,808,532,802,250],
  [65298,7,532,506,530,267],[90790,1,509,450,505,241],[94794,1,357,539,355,120],[97797,0,498,489,495,198]
]
const round=x=>+x.toFixed(3)
function stats(values){
  values.sort((a,b)=>a-b)
  return {n:values.length,rms:round(Math.sqrt(values.reduce((s,x)=>s+x*x,0)/values.length)),
    median:round(values[Math.floor(values.length/2)]),max:round(values.at(-1))}
}
function piers(){
  const m=new Batch(),foot=[],cap=[]
  // Intercept the actual post boxes, after the assembled model transform.
  m.onSolid=([x,y,z],w,h,d)=>{
    const [u,v]=busway.uv(x,z)
    if(w===.719&&h===.186&&d===.72)foot.push([u,y-.073,v])
    if(w===.737&&h===.245&&d===.731)cap.push([u,y-h/2,v])
  }
  busTerminal({add(x,z,run){run(m)},gfx:{poster:{sign(){}}},physics:{outdoor:{box(){},circle(){}}},seat(){return {}}},new Batch())
  const r=terminalRoofs.find(q=>q.platform===4)
  return r.piers.map(u=>[foot,cap].map(set=>set.find(([x,,z])=>Math.hypot(x-u,z-r.v)<.051)))
}
export function checkPiers(){
  const model=JSON.parse(readFileSync(archive))[rig.tag]
  const {poses}=align(model,rig)
  const points=piers()
  function errors(marks){
    return stats(marks.flatMap(([t,i,...xy])=>points[i].map((pt,j)=>{
      if(!pt)throw Error('Missing terminal pier '+i)
      const [x,y]=project(poses[t],pt)
      return Math.hypot(x-xy[2*j],y-xy[2*j+1])
    })))
  }
  return {registered:model.registered,views:Object.keys(poses).length,fit:errors(calibration),held:errors(reserved)}
}

// Locate all four white membrane edges and the centre of each dark
// drainage fold. Two separate spring flights, registered against ground
// coordinates, include a small parallax offset at canopy level.
export async function checkRoofs(dir,layer){
  const edges=[],folds=[],atlas=new Atlas(dir,layer),scale=16
  for(const r of terminalRoofs){
    const {width,height,data}=await atlas.crop(...busway.world(r.mid,r.v),68,9,busway.a,scale)
    const white=(i,j)=>{
      const k=4*(j*width+i)
      return Math.min(data[k],data[k+1],data[k+2])
    }
    // Scan outward from the roof centre. A robust median over parallel
    // strips ignores expansion joints and the recess around each drain.
    for(const end of [true,false])for(const k of [-1,1]){
      const span=end?1.692:(r.right-r.left)/2-1.17
      const lines=[]
      for(let p=-span;p<span;p+=.115){
        const j=Math.round(p*scale),line=[]
        for(let i=0;i<(end?width:height)*.5;i++){
          line.push(white(width/2+(end?k*i:j),height/2+(end?j:k*i)))
        }
        // Ignore the short stain over a roof drain. A visible edge has a
        // sustained non-white return from the adjacent road or platform.
        const i=line.findIndex((c,i)=>c<211&&line.slice(i,i+18).filter(y=>y<215).length>=17)
        if(i>=0)lines.push((i+(k===1?0:-1))/scale)
      }
      if(lines.length<5)throw Error('No roof edge visible at '+[r.id,end,k])
      lines.sort((a,b)=>a-b)
      const measured=lines[Math.floor(lines.length*.5)]
      edges.push(Math.abs(measured-(end?(r.right-r.left)/2:2.405)))
    }
    for(let j=1;j<r.piers.length;j+=3){
      const target=r.piers[j]-r.mid
      let weight=0,x=0,y=0
      for(let h=-26;h<=26;h++)for(let w=-22;w<=22;w++){
        const i=width/2+Math.round(target*scale)+w
        const t=Math.max(0,224-white(i,height/2+h))
        weight+=t
        x+=t*(i+.5-width/2)
        y+=t*(h+.5)
      }
      if(!weight)throw Error('Drain not visible at '+[r.id,j])
      folds.push(Math.hypot(x/weight/scale-target,y/weight/scale))
    }
  }
  return {layer,edges:stats(edges),folds:stats(folds)}
}

if(import.meta.main){
  console.log('Pier registration in pixels',checkPiers())
  if(process.argv[2])for(const layer of [42,44]){
    console.log('Roof registration in metres',await checkRoofs(process.argv[2],layer))
  }
}
