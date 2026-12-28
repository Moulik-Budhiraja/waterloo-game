import {fixtureInstances} from './fixture-instances.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {isCage} from './bike-cage.ts'
import {PAINT,STEEL,ZINC,type Batch} from './mesh.ts'
import {local,random} from './geo.ts'
import {earthWorld} from './eng-east-plan.ts'
import {porchPiers} from './eng-physics-plan.ts'
import {canopy,canopyBases} from './eng-physics-canopy.ts'
import {rackU,rackPlace,physicsRow,physicsGlass} from './rack-layout.ts'
import {patioRow} from './languages-patio.ts'
import {rackSites,type RackModel} from './rack-sites.ts'
import type {Physics} from './physics.ts'
import {bikeSolids,closest,lockSolids,steelSolids,type Rod} from './cycle-solids.ts'

// Racks and parked commuter bicycles from tools/racks.py. Every mesh is
// instanced with the campus wall material, so the models take the same sky,
// rain and street lamps as the batches around them.
export {rackU,physicsRow,physicsGlass}
export const asset='racks.glb'
// Module sizes in metres, fitted to inventory photos (see tools/world/findings/fix-model-campus-rack-1).
// Fitted by camera pose to inventory 43, attachment 32.
export const rackR={width:.64,height:.695,gap:.139,tube:.0211} as const
export const rackC={spacing:.667,width:.914,height:.856,tube:.0242} as const
// Riding datum shared with the cycling system. Forward is -z.
export const ride={wheel:.35,front:[0,.35,-.57],rear:[0,.35,.57],crank:[0,.31,.1],arm:.15,pedal:.145,
  seat:[0,.94,.222],hand:[.31,1.06,-.261],steer:.52} as const
// A bike stands beside a hoop with its left side to the steel. Both sides of
// a hoop are used, facing opposite ways. shift moves it back along its length,
// lock is where the shackle closes around the hoop and the down tube.
const gap=.12
const fits={
  // Far enough back that the stand lands inside the rail.
  U:{shift:-.017,lock:[-.057,.6605,-.2697],upright:false},
  C:{shift:-.04,lock:[-.057,.689,-.291],upright:false},
  hoop:{shift:.1,lock:[-.057,.70,-.304],upright:true},
  // Beside a window the rear wheel stops short of the glass and the seat tube
  // is locked to the outer leg.
  wall:{shift:-.4767,lock:[-.057,.578,.177],upright:false}
} as const
type Fit=keyof typeof fits
const colours=[0x24282b,0x1f4e79,0x7b2622,0x8f9699,0x2f5d46,0xc9672c]
const surfaces:Record<string,number>={Galvanized:ZINC,Stainless:STEEL,Alloy:STEEL,Paint:PAINT,Black:PAINT,Lens:PAINT,Clear:PAINT}
export type ParkedBike={id:string,x:number,y:number,z:number,matrix:T.Matrix4,fit:Fit,colour:T.Color,steer:number,
  present:boolean,locked:boolean,wheel:boolean,lock:T.Matrix4,barrier?:{top:number},top:number}
type Stand={x:number,z:number,matrix:T.Matrix4}
type Surface=(x:number,z:number)=>number
type Slot={id:string,rack:T.Matrix4,u:number,sides:number[],fit:Fit,rnd:()=>number,ground:Surface}
type Solid={x:number,z:number,rods:Rod[]}
type Pool={mesh:T.InstancedMesh,count:number}
const X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3(),scratch=new T.Matrix4()

export class CycleParking {
  group=new T.Group()
  racks:Record<RackModel,Stand[]>={U:[],C:[],R:[]}
  bikes=new Map<string,ParkedBike>()
  model?:T.Object3D
  private pools=new Map<string,Pool>()
  private joint={steer:new T.Matrix4(),wheel:new T.Matrix4()}
  private sites=new Map(rackSites.map(s=>[place(s[0],s[1]),s]))
  private last=[Infinity,Infinity]
  private material:T.Material
  private physics:Physics
  private dirty=false
  private waiting:Slot[]=[]
  private stands=new Set<string>()
  private steel:Solid[]=[]
  private parked:Solid[]=[]
  constructor(physics:Physics,material:T.Material){this.physics=physics;this.material=material}

  // Returns false when no source identifies the rack at this candidate.
  site(x:number,z:number,yaw:number){
    const site=this.sites.get(place(x,z))
    if(!site)return false
    const [,,kind,count]=site
    if(x===37.31&&z===-41.68){
      for(const [a,b,c] of physicsRow)this.module(a,b,c)
      for(const p of porchPiers){
        const [a,b]=earthWorld(...p),y=this.terrain(a,b)
        this.steel.push({x:a,z:b,rods:[{a:new T.Vector3(a,y,b),b:new T.Vector3(a,y+1.4,b),r:.2}]})
      }
      for(const p of canopyBases){
        const [a,b]=earthWorld(...p),y=this.terrain(a,b)
        this.steel.push({x:a,z:b,rods:[{a:new T.Vector3(a,y,b),b:new T.Vector3(a,y+canopy.rise,b),r:canopy.foot}]})
      }
      for(const [a,b,c,taken] of physicsGlass)this.module(a,b,c,taken)
    }
    // Inventory 28, 30 and 31 stand round the corner of the patio wall.
    else if(x===-38.35&&z===146.19)for(const r of patioRow)this.module(...r)
    else if(kind==='U')this.module(...rackPlace(x,z),yaw)
    else for(let i=0;i<count;i++)this.hoop(...local(x,z,yaw,(i-(count-1)/2)*rackC.spacing,0),yaw)
    return true
  }
  // Seat the model on the mean slope beneath its footprint. A single hoop has
  // only two feet, at each end of d.
  private stand(x:number,z:number,yaw:number,w:number,d:number,ground:Surface,hoop=false){
    const at=(u:number,v:number)=>ground(...local(x,z,yaw,u,v))
    const l=at(-w/2,0),r=at(w/2,0),b=at(0,-d/2),f=at(0,d/2)
    X.set(Math.cos(yaw)*w,r-l,-Math.sin(yaw)*w).normalize()
    Z.set(Math.sin(yaw)*d,f-b,Math.cos(yaw)*d).normalize()
    Y.crossVectors(Z,X).normalize();Z.crossVectors(X,Y)
    return new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,hoop?(b+f)/2:(l+r+b+f)/4,z)
  }
  private terrain:Surface=(x,z)=>this.physics.plan.terrain.at(x,z)
  private fixed(x:number,z:number,matrix:T.Matrix4,u:number,path:T.Vector3[],r:number){
    const rods=steelSolids(matrix.clone().multiply(scratch.makeTranslation(u,0,0)),path,r)
    this.steel.push({x,z,rods})
  }
  // taken lists the hoops in use on a rack beside glass, where every bicycle
  // is backed in.
  module(x:number,z:number,yaw:number,taken?:number[]){
    const ground=this.terrain,matrix=this.stand(x,z,yaw,rackU.length,rackU.width,ground)
    this.racks.U.push({x,z,matrix})
    const rnd=random(Math.floor(x*31+z*17)),y=matrix.elements[13]
    for(let i=0;i<rackU.hoops;i++){
      const u=(i-1.5)*rackU.spacing
      this.physics.outdoor.line(local(x,z,yaw,u,-rackU.width/2),local(x,z,yaw,u,rackU.width/2),rackU.tube,y-.1,y+rackU.height,false)
      this.fixed(x,z,matrix,u,hoopPath.U,rackU.tube)
      // The dated photos show these racks mostly empty. Occupancy is illustrative.
      if(taken){if(taken.includes(i))this.waiting.push({id:`${x.toFixed(2)},${z.toFixed(2)}:${i}`,rack:matrix,u,sides:[-1],fit:'wall',rnd,ground})}
      else for(const side of [1,-1])if(rnd()<.16)this.waiting.push({id:`${x},${z}:${i}${side>0?'a':'b'}`,rack:matrix,u,sides:[side],fit:'U',rnd,ground})
    }
    this.steel.push({x,z,rods:railRods(matrix)})
    this.dirty=true
  }
  // One cast-in ring. Both dated sources show most of these empty, so no
  // parked bicycle is invented here.
  ring(x:number,z:number,yaw:number){
    const matrix=this.stand(x,z,yaw,.3,rackR.width,this.terrain),y=matrix.elements[13],w=rackR.width/2-rackR.tube
    this.racks.R.push({x,z,matrix})
    this.physics.outdoor.line(local(x,z,yaw,0,-w),local(x,z,yaw,0,w),rackR.tube,y-.1,y+rackR.height,false)
    this.fixed(x,z,matrix,0,ringPath,rackR.tube)
    this.dirty=true
  }
  // level is the finished floor under a shelter, which lies above the terrain.
  hoop(x:number,z:number,yaw:number,level?:number,use=.35){
    const ground=level===undefined?this.terrain:()=>level
    const matrix=this.stand(x,z,yaw,.4,rackC.width,ground,true)
    this.racks.C.push({x,z,matrix})
    const rnd=random(Math.floor(x*31+z*17)),y=matrix.elements[13]
    this.physics.outdoor.line(local(x,z,yaw,0,-rackC.width/2),local(x,z,yaw,0,rackC.width/2),rackC.tube,y-.1,y+rackC.height,false)
    this.fixed(x,z,matrix,0,hoopPath.C,rackC.tube)
    if(rnd()<use){
      const side=rnd()<.5?1:-1
      this.waiting.push({id:`${x.toFixed(2)},${z.toFixed(2)}`,rack:matrix,u:0,sides:[side,-side],fit:'C',rnd,ground})
    }
    this.dirty=true
  }
  // The older generic hoops are still drawn into their cell. Each one is set
  // upright in the ground on its own, with equal legs and a top bar parallel
  // to the lawn or path under it. paved marks a row on a level pad at the batch's own height.
  // Bicycles are registered once, however often that cell is rebuilt.
  generic(m:Batch,seed:number,paved=false){
    const [x,y,z]=m.world(0,0,0),[a,,b]=m.world(1,0,0),key=`${x.toFixed(2)},${z.toFixed(2)}`
    const yaw=Math.atan2(z-b,a-x),ground:Surface=paved?()=>y:this.terrain
    const row=[-2,-1,0,1,2].map(i=>{
      const feet=[-.28,.28].map(v=>ground(...local(x,z,yaw,i*hoopGap,v))),h=(feet[0]+feet[1])/2
      const [u,v]=local(x,z,yaw,i*hoopGap,0),path=hoopPath.hoop.map(p=>p.clone())
      for(const [k,p] of path.entries())p.y+=feet[k<2?0:1]-h
      const post=new T.Matrix4().makeRotationY(yaw).setPosition(u,h,v),pitch=new T.Matrix4().makeRotationX(Math.atan2(feet[0]-feet[1],.56))
      return {i,u,v,h,path,post,matrix:post.clone().multiply(pitch)}
    })
    for(const {i,h,path} of row)for(let k=1;k<path.length;k++){
      const [p,q]=[path[k-1],path[k]].map(p=>[i*hoopGap,h-y+p.y,p.z] as [number,number,number])
      m.tube(p,q,.024,.024,0xa6abad,8,STEEL)
    }
    if(this.stands.has(key))return
    this.stands.add(key)
    const rnd=random(seed)
    for(const {u,v,post,path} of row)this.fixed(u,v,post,0,path,.024)
    for(const {i,matrix} of row){
      if(rnd()<.37)continue
      this.waiting.push({id:key+':'+i,rack:matrix,u:0,sides:[1,-1],fit:'hoop',rnd,ground})
    }
    this.dirty=true
  }
  // Runs once every rack is standing, so a bicycle is compared with the
  // steel and bicycles on both sides of it, across module joints as well.
  fill(){
    const queue=this.waiting;this.waiting=[]
    for(const slot of queue)this.park(slot)
  }
  private park({id,rack,u,sides,fit,rnd,ground}:Slot){
    const colour=new T.Color(colours[Math.floor(rnd()*colours.length)]),steer=.04+rnd()*.2
    for(const side of sides){
      const matrix=settle(rack,u,side,fit,steer,ground),[x,y,z]=matrix.elements.slice(12,15),e=matrix.elements
      // Skip a place where the ground breaks under the bicycle.
      if(!steady(matrix,rack,steer,ground,fit))continue
      // A wheel that would end up in a wall leaves the place empty too.
      // The slatted bicycle cage is a footprint that bicycles do stand inside.
      if([-1,-.8,.8,1].some(d=>{const l=this.physics.plan.at?.(x+e[8]*d,z+e[10]*d);return l&&!isCage(l.b)}))continue
      const lock=matrix.clone().multiply(lockPose(fit)),body=bikeSolids(matrix,steer),ring=lockSolids(lock)
      const near=(s:Solid,d:number)=>Math.hypot(s.x-x,s.z-z)<d
      const rods=[...body,...ring]
      if(this.steel.some(s=>near(s,3.4)&&closest(rods,s.rods,.001)<.001))continue
      if(this.parked.some(s=>near(s,2.1)&&closest(rods,s.rods,.006)<.006))continue
      const bike:ParkedBike={id,x,y,z,matrix,fit,colour,steer,lock,present:true,locked:true,wheel:true,top:y+1.06}
      // Generic rack sites already carry one box around the whole stand.
      if(fit!=='hoop')bike.barrier=this.physics.outdoor.line([x-e[8]*.8,z-e[10]*.8],[x+e[8]*.8,z+e[10]*.8],.05,y-.1,bike.top,false)
      this.bikes.set(id,bike);this.parked.push({x,z,rods})
      return
    }
  }
  nearest(x:number,z:number,radius=2){
    let best:ParkedBike|undefined
    for(const b of this.bikes.values()){
      const d=Math.hypot(b.x-x,b.z-z)
      if(b.present&&d<radius){best=b;radius=d}
    }
    return best
  }
  // State changes for play: a lock can be opened or cut, a wheel taken, the
  // bicycle removed, and the same bicycle put back.
  set(id:string,state:Partial<Pick<ParkedBike,'present'|'locked'|'wheel'>>){
    const bike=this.bikes.get(id)
    if(!bike)return false
    if(state.present===false&&bike.locked&&state.locked!==false)return false
    Object.assign(bike,state)
    if(bike.barrier)bike.barrier.top=bike.present?bike.top:-Infinity
    this.dirty=true
    return true
  }
  // An articulated copy at the same place and colour, ready to ride or knock over.
  take(id:string){
    const bike=this.bikes.get(id)
    if(!bike||!this.model||!bike.present||!this.set(id,{present:false}))return
    const copy=this.model.clone()
    copy.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      if(o.userData.finish!=='Paint')return
      o.geometry=o.geometry.clone()
      const c=o.geometry.attributes.color
      for(let i=0;i<c.count;i++)c.setXYZ(i,bike.colour.r,bike.colour.g,bike.colour.b)
    })
    bike.matrix.decompose(copy.position,copy.quaternion,copy.scale)
    poseBike(copy,{steer:bike.steer,stand:true})
    copy.getObjectByName('bikeFront')!.visible=bike.wheel
    return copy
  }
  async load(url='/assets/'+asset){
    const {scene}=await new GLTFLoader().loadAsync(url)
    this.adopt(scene)
  }
  adopt(scene:T.Object3D){
    scene.updateMatrixWorld(true)
    const get=(name:string)=>{
      const o=scene.getObjectByName(name)
      if(!o)throw Error('Missing cycle part '+name)
      return o
    }
    this.model=get('bike')
    const steer=get('bikeSteer').matrixWorld,unsteer=steer.clone().invert()
    this.joint.steer.copy(steer)
    this.joint.wheel.copy(unsteer).multiply(get('bikeFront').matrixWorld)
    const still=new T.Matrix4()
    const add=(name:string,parts:string[],relative=still)=>{
      const geometry=bake(parts.map(get),relative)
      const mesh=fixtureInstances(geometry,this.material,1)
      mesh.name='Cycle '+name;mesh.count=0;mesh.visible=false
      mesh.castShadow=mesh.receiveShadow=true
      this.pools.set(name,{mesh,count:0});this.group.add(mesh)
    }
    add('paint',['bikeFrame'])
    add('kit',['bikeKit','bikeCrankset','bikePedalLeftBody','bikePedalRightBody','bikeStandLeg','bikeRearWheel'])
    add('fork',['bikeFork'],unsteer)
    add('cockpit',['bikeCockpit'],unsteer)
    add('wheel',['bikeFrontWheel'],get('bikeFront').matrixWorld.clone().invert())
    add('lock',['Lock'])
    add('farPaint',['BikeFarPaint']);add('farKit',['BikeFarKit'])
    for(const k of ['U','C','R'])for(const far of ['','Far'])add('rack'+k+far,['Rack'+k+far])
    // Loose copies share the campus material. The finish name stays available
    // for footsteps, knocks and breakage.
    this.model.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      const finish=o.material.name
      o.geometry=bake([o],o.matrixWorld.clone().invert());o.material=this.material
      o.castShadow=o.receiveShadow=true;o.userData.finish=finish
    })
    this.dirty=true
  }
  private put(name:string,matrix:T.Matrix4,colour?:T.Color){
    const pool=this.pools.get(name)!
    if(pool.count>=pool.mesh.instanceMatrix.count){
      const old=pool.mesh,next=fixtureInstances(old.geometry,old.material,old.instanceMatrix.count*2+2)
      next.name=old.name;next.castShadow=next.receiveShadow=true
      next.instanceMatrix.array.set(old.instanceMatrix.array)
      if(old.instanceColor){
        next.setColorAt(0,new T.Color());next.instanceColor!.array.set(old.instanceColor.array)
      }
      this.group.remove(old);old.dispose();this.group.add(next);pool.mesh=next
    }
    pool.mesh.setMatrixAt(pool.count,matrix)
    if(colour)pool.mesh.setColorAt(pool.count,colour)
    pool.count++
  }
  update(x:number,z:number){
    if(this.waiting.length)this.fill()
    if(!this.pools.size||!this.dirty&&Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z];this.dirty=false
    for(const p of this.pools.values())p.count=0
    for(const k of ['U','C','R'] as const)for(const r of this.racks[k]){
      const d=Math.hypot(r.x-x,r.z-z)
      if(d<rackRange)this.put('rack'+k+(d<rackNear?'':'Far'),r.matrix)
    }
    const m=new T.Matrix4(),turn=new T.Matrix4()
    const close=[...this.bikes.values()].filter(b=>b.present&&Math.hypot(b.x-x,b.z-z)<bikeRange)
      .map(b=>({b,d:Math.hypot(b.x-x,b.z-z)})).sort((a,b)=>a.d-b.d)
    for(const [i,{b,d}] of close.entries()){
      // Large shelters keep only the closest bicycles at full detail.
      if(d>bikeNear||i>=bikeDetail){
        this.put('farPaint',b.matrix,b.colour);this.put('farKit',b.matrix)
        continue
      }
      this.put('paint',b.matrix,b.colour);this.put('kit',b.matrix)
      m.multiplyMatrices(b.matrix,this.joint.steer).multiply(turn.makeRotationY(b.steer))
      this.put('fork',m,b.colour);this.put('cockpit',m)
      if(b.wheel)this.put('wheel',m.multiply(this.joint.wheel))
      if(b.locked)this.put('lock',b.lock)
    }
    for(const {mesh,count} of this.pools.values()){
      mesh.count=count;mesh.visible=count>0
      if(!count)continue
      mesh.instanceMatrix.needsUpdate=true
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
      mesh.computeBoundingSphere()
    }
  }
}
const place=(x:number,z:number)=>x.toFixed(2)+','+z.toFixed(2)
export const bikeDetail=14
const bikeNear=16,bikeRange=150,rackNear=28,rackRange=182
const hoopGap=.74

// Tube centre lines in each rack's own frame.
const bend=(w:number,top:number,r:number)=>{
  const p=[new T.Vector3(0,0,-w)]
  for(const s of [-1,1])for(let i=0;i<=8;i++){
    const a=(s<0?i:8-i)*Math.PI/16
    p.push(new T.Vector3(0,top-r+r*Math.sin(a),s*(w-r+r*Math.cos(a))))
  }
  return [...p,new T.Vector3(0,0,w)]
}
const square=bend(rackU.width/2,rackU.height-rackU.tube,.1485)
export const hoopPath:Record<Fit,T.Vector3[]>={
  U:square,wall:square,
  C:Array.from({length:41},(_,i)=>{
    const gap=Math.asin(.563),a=gap+(2*Math.PI-2*gap)*i/40,r=rackC.width/2
    return new T.Vector3(0,.82*r-r*Math.cos(a),-r*Math.sin(a))
  }),
  hoop:[[0,-.28],[.7,-.28],[.7,.28],[0,.28]].map(([y,z])=>new T.Vector3(0,y,z))
}
// Centre line of the ring, from one leg round to the other.
export const ringPath=(()=>{
  const r=rackR.width/2-rackR.tube,y=rackR.height-rackR.width/2,g=Math.asin(rackR.gap/2/r)
  const arc=Array.from({length:37},(_,i)=>{
    const a=g+(2*Math.PI-2*g)*i/36
    return new T.Vector3(0,y-r*Math.cos(a),-r*Math.sin(a))
  })
  return [new T.Vector3(0,0,-rackR.gap/2),...arc,new T.Vector3(0,0,rackR.gap/2)]
})()
const railRods=(matrix:T.Matrix4)=>{
  const [w,h]=rackU.rail,l=rackU.length/2
  return [-1,1].flatMap(s=>[-1,1].flatMap(q=>{
    const z=s*rackU.width/2+q*(w-h)/2
    return steelSolids(matrix,[new T.Vector3(-l,h/2,z),new T.Vector3(l,h/2,z)],h/2)
  }))
}
export function lockPose(fit:Fit){
  const {lock:[u,v,w],upright}=fits[fit]
  return new T.Matrix4().makeRotationX(upright?Math.PI/2:0).setPosition(u,v,w)
}
// Lowest point of the front tyre once the bar is turned.
const head=new T.Vector3(0,.72,-.522+.37*.3443),axle=new T.Vector3(...ride.front),pivot=new T.Vector3(0,1,.3443).normalize()
export function tyreContact(steer:number){
  const hub=axle.clone().sub(head).applyAxisAngle(pivot,steer).add(head),n=new T.Vector3(1,0,0).applyAxisAngle(pivot,steer)
  const down=new T.Vector3(0,-1,0).addScaledVector(n,n.y).normalize()
  return hub.addScaledVector(down,.3325).add(new T.Vector3(0,-.0175,0))
}
const feet=(steer:number)=>[tyreContact(steer),new T.Vector3(0,0,ride.rear[2]),new T.Vector3(-.178,0,.262)]
function steady(matrix:T.Matrix4,rack:T.Matrix4,steer:number,ground:Surface,fit:Fit){
  const tilt=X.setFromMatrixColumn(matrix,1).angleTo(Y.setFromMatrixColumn(rack,1))
  // A bicycle may lean with the lawn beside an upright hoop, as long as its
  // lock still closes around both tubes.
  return tilt<(fit==='hoop'?.1:.07)&&feet(steer).every(p=>{p.applyMatrix4(matrix);return Math.abs(p.y-ground(p.x,p.z))<.002})
}
// Three contacts carry a parked bicycle: both tyres and the stand. Solve its
// height, pitch and roll from the ground under each, then slide it within the
// slot so the frame still meets the hoop where the lock closes.
export function settle(rack:T.Matrix4,u:number,side:number,fit:Fit,steer:number,ground:Surface){
  const {shift,lock}=fits[fit],turn=new T.Matrix4().makeRotationY(side>0?0:Math.PI)
  const nominal=rack.clone().multiply(turn.clone().setPosition(u+side*gap,0,side*shift))
  const goal=new T.Vector3(...lock).applyMatrix4(nominal),matrix=nominal.clone()
  const contacts=feet(steer)
  const right=new T.Vector3().setFromMatrixColumn(nominal,0).setY(0).normalize(),back=new T.Vector3(-right.z,0,right.x)
  const at=new T.Vector3().setFromMatrixPosition(nominal)
  for(let i=0;i<6;i++){
    const gaps=contacts.map(p=>{const q=p.clone().applyMatrix4(matrix);return ground(q.x,q.z)-q.y})
    const [A,B,C]=contacts,rows=[[1,A.x,A.z],[1,B.x,B.z],[1,C.x,C.z]]
    const det=(m:number[][])=>m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0])
    const [lift,roll,pitch]=[0,1,2].map(k=>det(rows.map((q,j)=>q.map((n,c)=>c===k?gaps[j]:n)))/det(rows))
    const e=matrix.elements
    X.copy(right).setY(e[1]/Math.hypot(e[0],e[2])+roll).normalize();Z.copy(back).setY(e[9]/Math.hypot(e[8],e[10])+pitch)
    Z.addScaledVector(X,-Z.dot(X)).normalize();Y.crossVectors(Z,X)
    at.y+=lift
    const slide=goal.clone().sub(new T.Vector3(...lock).applyMatrix4(matrix.makeBasis(X,Y,Z).setPosition(at))).setY(0)
    at.add(slide);matrix.setPosition(at)
  }
  return matrix
}
// Bake glTF material colours into one geometry for the campus material.
function bake(roots:T.Object3D[],relative:T.Matrix4){
  const parts:T.BufferGeometry[]=[]
  for(const root of roots)root.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    const g=new T.BufferGeometry(),source=o.geometry as T.BufferGeometry,n=source.attributes.position.count
    for(const k of ['position','normal'])g.setAttribute(k,source.attributes[k].clone())
    g.setIndex(source.index!.clone())
    const {color,name}=o.material as T.MeshStandardMaterial,colors=new Float32Array(n*3)
    for(let i=0;i<n;i++)color.toArray(colors,i*3)
    g.setAttribute('color',new T.BufferAttribute(colors,3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(surfaces[name]??0),1))
    parts.push(g.applyMatrix4(relative.clone().multiply(o.matrixWorld)))
  })
  return mergeGeometries(parts)
}
// Pose the articulated bicycle. spin and crank are in radians of travel.
export function poseBike(bike:T.Object3D,{steer=0,spin=0,crank=0,stand=false}:{steer?:number,spin?:number,crank?:number,stand?:boolean}){
  const part=(name:string)=>bike.getObjectByName(name)!
  const pivot=part('bikeSteer')
  // The glTF rest pose already leans the pivot along the headset.
  pivot.userData.rest??=pivot.quaternion.clone()
  pivot.quaternion.copy(pivot.userData.rest).multiply(new T.Quaternion().setFromAxisAngle(Y.set(0,1,0),T.MathUtils.clamp(steer,-ride.steer,ride.steer)))
  for(const wheel of ['bikeFront','bikeRear'])part(wheel).rotation.x=-spin
  part('bikeCrank').rotation.x=-crank
  for(const s of ['Left','Right'])part('bikePedal'+s).rotation.x=crank
  // Folded, the leg lies beside the chainstay and clear of the spokes.
  const leg=part('bikeStand')
  leg.userData.down??=X.copy(part('bikeStandFoot').position).sub(leg.position).normalize().clone()
  leg.quaternion.identity()
  if(!stand)leg.quaternion.setFromUnitVectors(leg.userData.down,Z.set(-.17,.06,.98).normalize())
}
