import {ref} from './things/localized-text-system/index.ts'
import {label as words,relabel} from './things/localized-text-system/city.ts'
import * as T from 'three'
import {Batch,type V} from './mesh.ts'
import type {Room} from './room.ts'

const side=.134,half=side/2
const faces:V[]=[[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]]
function die(r:Room,fill:number,ink:number){
  const m=new Batch()
  m.box(0,0,0,side,side,side,fill)
  for(let i=1;i<=6;i++){
    const face=faces[i-1]
    const a=face.findIndex(x=>x!==0),b=(a+1)%3,c=(a+2)%3
    const pip=(u:number,v:number)=>{
      const bounds=(d:number)=>{
        const p:V=[0,0,0]
        p[a]=face[a]*d;p[b]=.034*u;p[c]=.034*v
        return p
      }
      m.tube(bounds(half),bounds(half+.001),.011,.011,ink,10)
    }
    if(i%2)pip(0,0)
    for(const s of [-1,1]){
      if(i>=2)pip(s,s)
      if(i>=4)pip(s,-s)
      if(i===6)pip(s,0)
    }
  }
  const mat=new T.MeshLambertMaterial({vertexColors:true})
  const mesh=m.mesh(mat,true)
  mesh.name='Board die'
  r.group.add(mesh)
  r.cleanup.push(()=>mat.dispose())
  return mesh
}
// A short throw across the felt. Three ballistic arcs lose energy to
// contact. Support height follows the rotating cube all the way to rest.
export function tabletopDice(r:Room,x:number,y:number,z:number){
  const [worldX,worldZ]=r.world(x,z+.373)
  const up=new T.Vector3(0,1,0),temp=new T.Quaternion()
  const pair=[die(r,0xfff3d2,0x1f1823),die(r,0xb92e2d,0xffe4cd)].map((mesh,i)=>{
    mesh.position.set(x+(i-.5)*.329,y+half,z+.283)
    return {mesh,prev:mesh.position.clone(),turn:new T.Vector3(.743,1,-.7).normalize(),
      dest:mesh.position.clone(),q:new T.Quaternion(),result:1}
  })
  let time=-1
  const action=r.activity.interact(worldX,r.y,worldZ,words('shops-dice.action.roll-dice'),note=>{
    if(time>=0)return
    for(const [i,d] of pair.entries()){
      d.prev.copy(d.mesh.position)
      d.result=1+Math.floor(Math.random()*6)
      d.turn.set(.447+Math.random(),.5-Math.random(),Math.random()).normalize()
      const value=new T.Vector3(...faces[d.result-1])
      d.q.setFromUnitVectors(value,up).premultiply(temp.setFromAxisAngle(up,Math.random()*Math.PI))
      d.dest.set(x+(i-.5)*(.339+Math.random()*.329),y+half,z-.217+Math.random()*.274)
    }
    time=0
    for(const t of [.562,.786,.892])note(149+t*42,.037,.082,t)
  },1.718)
  action.repeat=true
  action.available=()=>time<0
  r.activity.animate(dt=>{
    if(time<0)return
    time=Math.min(.892,time+dt)
    const [start,end]=time<.562?[0,.562]:time<.786?[.562,.786]:[.786,.892]
    for(const d of pair){
      const f=time/.892
      const q=d.mesh.quaternion
      q.copy(d.q).multiply(temp.setFromAxisAngle(d.turn,Math.PI*7*(1-f)**1.5))
      const support=half*(Math.abs(2*(q.x*q.y+q.w*q.z))+Math.abs(1-2*(q.x*q.x+q.z*q.z))+Math.abs(2*(q.y*q.z-q.w*q.x)))
      d.mesh.position.lerpVectors(d.prev,d.dest,1-(1-f)**2)
      d.mesh.position.y=y+support+4.905*(time-start)*(end-time)
    }
    if(time===.892){
      relabel(action,ref('shops-dice.action.repeat',{first:pair[0].result,second:pair[1].result}))
      time=-1
    }
  })
}
