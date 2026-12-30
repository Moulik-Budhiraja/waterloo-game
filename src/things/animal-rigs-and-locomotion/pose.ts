import {Object3D,Quaternion as Q,Vector3 as V,SkinnedMesh} from 'three'
import {costFor,readAsset,loadLevel,partsFor,shapesFor,socketsFor} from '../asset-pipeline/index.ts'

export type Score=[number[],number,number]
type Profile={version:number,H:number,B:number,W:number,mass:number,walk:number,
  legs:{id:string,chain:string[],pole:number,reach:number}[],scores:Record<string,Score>}
export const up=new V(0,1,0)
const pos=(o:Object3D)=>o.getWorldPosition(new V())
const rot=(o:Object3D)=>o.getWorldQuaternion(new Q())
function orient(o:Object3D,q:Q){
  o.quaternion.copy(rot(o.parent!).invert().multiply(q)).normalize()
}
export async function gauge(name:string,signal:AbortSignal,duplicate=false,detail=0){
  if(!['dog','cat','small','hoof','bird'].includes(name))throw Error('Unknown gauge')
  const raw=await (await fetch('/assets/things/animal-rigs-and-locomotion/'+name+'/manifest.json',{signal})).json()
  const a=readAsset(raw),p:Profile=raw.animal,state={instance:name}
  if(duplicate)p.legs[3].id=p.legs[1].id
  if(p.version!==1||![p.H,p.B,p.W,p.walk,p.mass].every(n=>Number.isFinite(n)&&n>0)||
    new Set(p.legs.map(l=>l.id)).size!==p.legs.length)throw Error('Invalid profile or duplicate foot')
  for(const gait of name==='bird'?['waddle']:['walk','trot','canter','gallop']){
    const [beats,stance,period]=p.scores[gait]
    if(!(stance>0&&stance<1&&period>0&&beats.length===p.legs.length&&beats.every(b=>b>=0&&b<1)))throw Error('Invalid score')
  }
  const cost=costFor(a,name,detail,state,1)
  if(partsFor(a,state).length!==1||shapesFor(a,state).length||socketsFor(a,state).length||
    cost.triangles>2000||cost.colourDraws!==1||cost.shadowDraws!==1||cost.textureBytes)throw Error('Invalid gauge')
  const level=await loadLevel(a,name,detail,signal)
  try{return {...pose(level.scene,p),revision:Object.values(a.files).map(f=>f.sha256).join("/"),cost,release:level.release}}
  catch(e){level.release();throw e}
}
export function pose(root:Object3D,p:Profile){
  const bones=new Map<string,Object3D>()
  root.traverse(o=>{
    if(o instanceof SkinnedMesh){o.frustumCulled=false;o.castShadow=o.receiveShadow=true}
    if(o.type==='Bone'){
      if(bones.has(o.name))throw Error('Duplicate '+o.name)
      bones.set(o.name,o)
    }
  })
  function bone(id:string){
    const b=bones.get(id)
    if(!b)throw Error('Missing '+id)
    return b
  }
  const sockets=new Map<string,Object3D>()
  for(const [key,id] of Object.entries({eyes:'head',mouth:'jaw',sternum:'chest',pelvis:'pelvis',back:'spine',neck:'neck0'}))
    sockets.set(key,bone(id))
  const chest=bone('chest'),rest=chest.position.clone()
  let span=0
  const tails=p.scores.waddle?['l','r'].map(s=>{
    const o=bone(s+'tail'),bind=rot(o)
    return (angle:number)=>orient(o,root.quaternion.clone().multiply(new Q().setFromAxisAngle(up,angle)).multiply(bind))
  }):[]
  const wings=p.scores.waddle?['l','r'].map((s,i)=>{
    sockets.set(s+'tip',bone(s+'fan'))
    span=Math.max(span,Math.abs(pos(bone(s+'fan')).x))
    return [bone(s+'wing'),bone(s+'forewing'),bone(s+'wrist')].map((o,j)=>{
      const q=rot(o)
      sockets.set(o.name,o)
      return (open=0,upper=0,wrist=0)=>{
        const sign=i?-1:1
        const fold=new Q().setFromAxisAngle(up,sign*[1.6,-1.3,1.65][j]*(1-open))
        const flap=new Q().setFromAxisAngle(new V(0,0,1),sign*[upper,(upper+wrist)/2,wrist][j]*open)
        orient(o,root.quaternion.clone().multiply(fold).multiply(flap).multiply(q))
      }
    })
  }):[]
  const legs=p.legs.map(({chain,id,pole,reach})=>{
    const nodes=chain.map(bone),[a,b,c,d]=nodes
    sockets.set(id,d)
    const bind=nodes.map(rot)
    const dirs=[a,b,c].map((o,i)=>pos(nodes[i+1]).sub(pos(o)))
    const [l,m,n]=dirs.map(v=>v.length())
    if(Math.abs(l+m+n-reach)>1e-5||Math.min(l,m,n)<=0||Math.abs(pole)!==1)throw Error('Invalid chain')
    dirs.forEach(v=>v.normalize())
    const offset=pos(d)
    // The distal link follows the reach axis. Intersect the two remaining
    // spheres in the plane through the exported elbow/knee pole.
    const toe=bone(id+'toe0'),toeBind=toe.quaternion.clone()
    function solve(target:V,roll=0,frame=root.quaternion){
      const start=pos(a),axis=target.clone().sub(start).normalize()
      const end=target.clone().addScaledVector(axis,-n)
      const r=Math.max(1e-8,end.distanceTo(start))
      const along=(l*l-m*m+r*r)/(2*r)
      const perpendicular=new V(0,0,pole).applyQuaternion(root.quaternion)
      perpendicular.addScaledVector(axis,-perpendicular.dot(axis)).normalize()
      const knee=start.clone().addScaledVector(axis,along).addScaledVector(perpendicular,Math.sqrt(Math.max(0,l*l-along*along)))
      const world=[start,knee,end,target]
      for(let i=0;i<3;i++){
        const direction=world[i+1].clone().sub(world[i]).normalize()
        orient(nodes[i],new Q().setFromUnitVectors(dirs[i],direction).multiply(bind[i]))
      }
      orient(d,frame.clone().multiply(bind[3]))
      if(!p.scores.waddle&&!chain[3].endsWith('hoof')){
        toe.quaternion.copy(toeBind)
        toe.rotateX(-roll*.28)
      }
    }
    return {id,offset,solve,anchor:()=>pos(a),reach,sole:()=>pos(d)}
  })
  const head=bone('head'),tail=bones.get('tail0'),pelvis=bone('pelvis')
  const neutral=pelvis.position.clone(),headBind=head.quaternion.clone(),tailBind=tail?.quaternion.clone()
  function body(phase:number,mix:number,run=0,look=0){
    head.quaternion.copy(headBind);head.rotateY(look)
    if(!wings.length){
      const cycle=2*Math.PI*phase
      const gather=Math.sin(cycle)*run
      pelvis.position.copy(neutral)
      pelvis.position.y-=p.H*mix*(.008+.025*run)*(1-Math.cos(2*cycle))
      chest.position.copy(rest)
      chest.position.y+=p.H*.033*gather
      head.rotateX(.026*mix*Math.sin(2*cycle)-.08*gather)
      if(tail&&tailBind){tail.quaternion.copy(tailBind);tail.rotateY(.15*mix*Math.sin(cycle))}
      return
    }
    const sway=Math.cos(2*Math.PI*(phase-.275))*mix
    chest.position.copy(rest).addScaledVector(new V(1,0,0),.08*p.W*sway)
    chest.rotation.z=-Math.PI/30*sway
    spread(0,0,0,0)
  }
  const throat=bone('neck0'),neckBind=rot(throat)
  function spread(open:number,upper:number,wrist:number,fan:number,reach=0){
    if(wings.length){
      const extend=new Q().setFromAxisAngle(new V(1,0,0),reach*.74)
      orient(throat,root.quaternion.clone().multiply(extend).multiply(neckBind))
      head.rotateX(-reach*.74)
    }
    for(const wing of wings)for(const set of wing)set(open,upper,wrist)
    tails.forEach((set,i)=>set((i?1:-1)*fan/2))
  }
  function sample(){
    return Object.fromEntries([...sockets].map(([id,o])=>[id,{position:pos(o).toArray(),orientation:rot(o).toArray()}]))
  }
  return {root,p,legs,body,sample,span,spread,bone,bones}
}
