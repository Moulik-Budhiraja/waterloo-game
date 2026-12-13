import {local,clamp,lerp} from './geo.ts'
import {deckY,type Passage} from './links.ts'
import {STEEL,STONE,type Batch,type V} from './mesh.ts'
import type {Physics} from './physics.ts'

// At the PAS court the east walk rises onto the side of a sloping open
// bridge. Below that junction a separate path runs across the west bank.
export const fork=[19.18,22.94]
export function deckFrame(path:Passage){
  const [a,b]=path.points
  const yaw=Math.atan2(b[0]-a[0],b[1]-a[1])
  return {yaw,world:(u:number,v:number)=>local(...a,yaw,u,v),uv:(x:number,z:number)=>local(0,0,-yaw,x-a[0],z-a[1])}
}

const reach=7.87
const rise=(path:Passage,u:number,v:number,y:number)=>lerp(y,deckY(path,v),clamp((reach+u)/(reach-path.width*.5),0,1))
export function terraceApproach(path:Passage|undefined,x:number,z:number,at:(x:number,z:number)=>number){
  if(!path||x< -71||x> -55||z<216||z>232)return
  const f=deckFrame(path)
  const [u,v]=f.uv(x,z)
  if(u< -reach||u> -path.width*.5+.27||v<fork[0]||v>fork[1])return
  return rise(path,u,v,at(...f.world(-reach,v)))
}

export function terraceLanding(path:Passage,phy:Physics,m?:Batch){
  const f=deckFrame(path),half=path.width/2
  const top=(u:number,v:number,d=0):V=>{
    const [x,z]=f.world(u,v)
    return [x,rise(path,u,v,phy.plan.terrain.at(...f.world(-reach,v)))+d,z]
  }
  const [a,b]=fork
  if(!m){
    for(const v of fork)phy.outdoor.line(f.world(-reach,v),f.world(-half,v),.088,1.51,5.989)
    phy.outdoor.line(f.world(-half,12.272),f.world(-half,path.length),.091,.26,4.65)
    return
  }
  const points=[-reach,-6.446,-4.913,-3.486,-half+.103]
  for(let i=1;i<points.length;i++){
    const u=points[i-1],w=points[i]
    m.quad(top(u,a),top(u,b),top(w,b),top(w,a),0xb4b0a4,STONE)
    m.tube(top(u,a),top(u,b),.011,.011,0x68685d,4)
    for(const v of fork){
      const p=v===a?u:w,q=v===a?w:u
      m.quad(top(p,v,-3.942),top(q,v,-3.942),top(q,v,.138),top(p,v,.138),0xa49b87,STONE)
      m.tube(top(p,v,.117),top(q,v,.117),.108,.108,0xa8a493,5,STONE)
      m.tube(top(p,v,.124),top(p,v,1.072),.036,.036,0x464e48,6,STEEL)
      m.tube(top(p,v,1.055),top(q,v,1.055),.041,.041,0x464e48,6,STEEL)
      m.tube(top(p,v,.745),top(q,v,.745),.026,.026,0xb7b6ac,5,STEEL)
    }
  }
  const edge=(v:number,d:number):V=>{const [x,z]=f.world(-half,v);return [x,deckY(path,v)+d,z]}
  m.quad(edge(12.265,-4.14),edge(path.length,-4.14),edge(path.length,-.294),edge(12.265,-.294),0xafa996,STONE)
}
