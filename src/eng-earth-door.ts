import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clamp,local,smooth} from './geo.ts'
import {Batch,GLASS,PLASTER,STEEL} from './mesh.ts'
import type {Room} from './room.ts'

// Inner pair of the EIT north vestibule, seen from the museum landing in
// the museum's 2021 tour. Two glazed leaves under a surface operator, with
// a round control and a red station on the concrete pier beside them.
// Measurements, estimates and gaps: tools/world/findings/fix-sector-0_-1-model-1.
export const doorControl='door-control.glb'
export const landing=.744
export const domtarDoors={x:-20.802,z:59.343,w:1.765,leaf:.86,height:2.08}
export const pier={x:-21.906,w:.269,back:59.232,front:59.503,top:3.53}
export const control={x:-21.92,y:landing+.86,z:pier.front,projection:.028,travel:.002,r:.076}
export const timing={contact:.3,open:3,hold:5,close:3.4}
// Where the visitor stands for the palm to land on the face.
const stand=[control.x-.276,control.z+.46] as const

const hardware=new T.MeshStandardMaterial({vertexColors:true,roughness:.58})
const pane=new T.MeshStandardMaterial({color:0xb9cbc9,transparent:true,opacity:.17,
  side:T.DoubleSide,roughness:.17,depthWrite:false})
const bronze=0x8d8880,frame=0x98938a,dark=0x2d2c2b,satin=0xc0bfba,concrete=0x9c9080
const full=1.5
// Offsets along each leaf from its hinge and out from its centreline.
// Spindle and shoe line up while the door is shut, so the arms fold flat
// below the housing as photographed. Each elbow points at its own hinge.
export const linkage={link:.3,spindle:[.38,.1],shoe:[.38,.048],upper:2.038,lower:2.021} as const
const {link}=linkage

type Solid=[name:string,x:number,y:number,z:number,w:number,h:number,d:number,color:number]
// Fixed metal around the moving parts, in room coordinates. Drawn below
// and checked against every frame of the arms in the tests.
export function doorFrame():Solid[]{
  const {x,z,w}=domtarDoors,base=landing,cover=0xa29d94
  return [
    ['rail',x,base+2.32,z,w,.08,.1,frame],
    ['header',x,base+2.1825,z,w,.195,.07,frame],
    ['head',x,base+2.765,z,w,.05,.1,frame],
    ['sill',x,base+.006,z,w,.012,.13,satin],
    ['left jamb',x-w/2+.011,base+1.065,z,.022,2.13,.1,frame],
    ['right jamb',x+w/2-.011,base+1.065,z,.022,2.13,.1,frame],
    ['housing',x+.022,base+2.1,z+.103,1.808,.09,.135,cover],
    ['left cap',x-.885,base+2.1,z+.103,.006,.094,.139,dark],
    ['right cap',x+.929,base+2.1,z+.103,.006,.094,.139,dark]
  ]
}

function leafMesh(side:number){
  const b=new Batch(),{leaf:w,height:h}=domtarDoors,stile=.1,width=w-.006
  const at=(u:number)=>-side*u
  for(const u of [.003+stile/2,.003+width-stile/2])b.box(at(u),h/2+.006,0,stile,h-.012,.045,bronze,STEEL)
  for(const [y,k] of [[.085+.012,.17],[h-.065,.13]])b.box(at(w/2),y,0,width-stile*2,k,.045,bronze,STEEL)
  for(const s of [-1,1]){
    // Narrow glazing beads, then a bent pull bolted through the meeting stile.
    for(const u of [.003+stile+.005,.003+width-stile-.005])b.box(at(u),1.06,s*.017,.01,1.79,.02,frame,STEEL)
    for(const y of [.187,1.944])b.box(at(w/2),y,s*.017,width-stile*2,.01,.02,frame,STEEL)
    const u=at(w-.058),reach=s*.077
    b.tube([u,.835,reach],[u,1.125,reach],.0125,.0125,satin,10,STEEL)
    for(const y of [.835,1.125]){
      b.tube([u,y,s*.022],[u,y,reach],.0125,.0125,satin,10,STEEL)
      b.tube([u,y,s*.022],[u,y,s*.027],.021,.021,satin,12,STEEL)
      // Closes the outside of the bend between the two straight runs.
      b.box(u,y,reach,.021,.021,.021,satin,STEEL)
    }
  }
  // Shoe on the top rail. Its tab carries the pin of the lower link.
  {const u=at(linkage.shoe[0]),d=linkage.shoe[1]
    b.box(u,1.988,.0245,.075,.044,.004,dark,STEEL)
    b.box(u,2.005,(.0265+d+.012)/2,.03,.007,d+.012-.0265,dark,STEEL)
    b.post(u,2.006,d,.024,.006,satin,8,.006,STEEL)}
  for(const y of [.2,h/2,h-.2])b.post(at(.004),y-.05,-.027,.1,.009,dark,8,.009,STEEL)
  const mesh=b.mesh(hardware)
  const glass=new T.Mesh(new T.PlaneGeometry(width-stile*2+.01,1.776),pane)
  glass.position.set(at(w/2),1.065,0)
  mesh.add(glass)
  return mesh
}

function arm(length:number,y:number){
  const b=new Batch()
  b.box(length/2,y,0,length,.009,.026,dark,STEEL)
  for(const u of [0,length])b.post(u,y-.0082,0,.0164,.017,dark,12,.017,STEEL)
  return b.mesh(hardware)
}

export function domtarEntry(r:Room){
  const m=r.m,{x,z,w,leaf,height}=domtarDoors,base=landing
  // Cast pier and the beam that runs out of it over the doors.
  const tall=pier.top-base
  m.box(pier.x,base+tall/2,(pier.back+pier.front)/2,pier.w,tall,pier.front-pier.back,concrete,PLASTER)
  r.block(pier.x,(pier.back+pier.front)/2,pier.w,pier.front-pier.back,0,pier.top)
  m.box(-20.845,base+2.885,59.664,2.391,.2,.482,concrete,PLASTER)
  for(const [,X,Y,Z,W,H,D,c] of doorFrame())m.box(X,Y,Z,W,H,D,c,STEEL)
  r.glass.face(x,base+2.55,z,w,.38,0xa1b8be,GLASS)
  // Closes the strip behind the block wall on the vestibule side.
  m.box(-19.742,base+1.39,z,.186,2.78,.092,frame,STEEL)
  // The lens stays below the operator and cannot look through the transom.
  const [X,Z]=r.world(x,z)
  r.sight.box(X,Z,w+.1,.2,r.yaw,r.y+base+2.1,pier.top-base-2.1,true,r.l)

  const leaves=[-1,1].map(side=>{
    const mesh=leafMesh(side),upper=arm(link,base+linkage.upper),lower=arm(link,base+linkage.lower)
    mesh.position.set(x+side*leaf,base,z)
    mesh.name='Domtar inner door · '+(side<0?'left':'right')
    upper.name='Operator arm · upper';lower.name='Operator arm · lower'
    // Drive shaft from the housing down into the upper hub.
    m.post(x+side*(leaf-linkage.spindle[0]),base+linkage.upper,z+linkage.spindle[1],.03,.011,satin,10,.011,STEEL)
    r.group.add(mesh,upper,lower)
    return {side,mesh,upper,lower}
  })
  const pose=(phase:number)=>{
    const a=smooth(0,1,phase)*full
    for(const {side,mesh,upper,lower} of leaves){
      mesh.rotation.y=-side*a
      // Two equal links between the spindle and the shoe. The elbow keeps to
      // one side of that line all the way, whichever way the line turns.
      const hinge=x+side*leaf
      const sx=hinge-side*linkage.spindle[0],sz=z+linkage.spindle[1]
      const [dx,dz]=local(hinge,z,mesh.rotation.y,-side*linkage.shoe[0],linkage.shoe[1])
      const span=Math.hypot(dx-sx,dz-sz),bend=side*Math.sqrt(link*link-span*span/4)/span
      const ex=(sx+dx)/2-(dz-sz)*bend,ez=(sz+dz)/2+(dx-sx)*bend
      upper.position.set(sx,0,sz);upper.rotation.y=Math.atan2(sz-ez,ex-sx)
      lower.position.set(ex,0,ez);lower.rotation.y=Math.atan2(ez-dz,dx-ex)
    }
  }
  pose(0)

  const mount=new T.Group(),face=new T.Group()
  mount.name='EIT door control';face.name='EIT door control face'
  mount.position.set(control.x,control.y,control.z)
  mount.add(face)
  r.group.add(mount)

  let phase=0,pressed=-1,hold=0,manual=false
  const [px,pz]=r.world(...stand)
  r.activity.interact(px,r.y+base,pz,'Press door control',note=>{
    pressed=0
    note(1480,.016,.03,timing.contact)
    note(92,.011,timing.open*.8,timing.contact+.06)
  },1.05,'press',r.yaw+Math.PI)
  r.activity.animate((dt,p)=>{
    if(pressed>=0){
      const last=pressed
      pressed+=dt
      face.position.z=-control.travel*smooth(timing.contact-.05,timing.contact,pressed)*(1-smooth(.43,.56,pressed))
      if(last<timing.contact&&pressed>=timing.contact)hold=timing.open+timing.hold
      if(pressed>.6)pressed=-1
    }
    hold=Math.max(0,hold-dt)
    let near=false,inside=false,trailing=false
    if(Number.isFinite(p?.x)){
      const [u,v]=r.toRoom([p.x,p.z]),along=v-z,across=Math.abs(u-x)-w/2
      const level=Math.abs(p.y-r.y-base)<1
      // Pushed by hand from the landing, pulled from the vestibule. Early
      // enough to be open before someone running arrives.
      near=level&&across<.08&&along<1.72&&along>-2.62
      inside=level&&across<.16&&along<.42&&along>-leaf-.42
      // Keep the leaves back until the following camera has come through.
      trailing=level&&across<.3&&Math.abs(along)<4.12
    }
    manual=near||manual&&trailing
    const open=manual||hold>0
    const rate=manual?4.2:open?1/timing.open:-1/timing.close
    const next=inside||dt===0&&open?1:clamp(phase+(open?rate:-1/timing.close)*dt,0,1)
    if(next!==phase){phase=next;pose(phase)}
  })
}

const fitted=new WeakMap<T.Object3D,Promise<void>>()
// The room rebuilds whenever its floor is loaded. Hang the shared model on
// each new mount, and leave its geometry alive when the room is cleared.
export function installDoorControl(rooms:T.Group){
  let pending=fitted.get(rooms)
  if(!pending){
    pending=install(rooms)
    fitted.set(rooms,pending)
    pending.catch(()=>fitted.delete(rooms))
  }
  return pending
}
async function install(rooms:T.Group){
  const {scene}=await new GLTFLoader().loadAsync('/assets/'+doorControl)
  const part=(name:string)=>{
    const o=scene.getObjectByName(name)
    if(!o)throw Error('Missing '+name+' in '+doorControl)
    o.traverse(q=>{if(q instanceof T.Mesh){q.userData.shared=true;q.castShadow=q.receiveShadow=true}})
    return o
  }
  const base=part('ControlBase'),face=part('ControlFace'),station=part('Station')
  const attach=(room:T.Object3D)=>{
    const mount=room.getObjectByName('EIT door control')
    if(!mount||mount.getObjectByName('ControlBase'))return
    const red=station.clone()
    red.position.set(.006,.234,0)
    mount.add(base.clone(),red)
    mount.getObjectByName('EIT door control face')!.add(face.clone())
  }
  rooms.children.forEach(attach)
  // Three shares one event object between all nested additions, so wait until
  // the other listeners have read theirs before adding anything here.
  rooms.addEventListener('childadded',()=>queueMicrotask(()=>rooms.children.forEach(attach)))
}
