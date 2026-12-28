import {fixtureInstances} from './fixture-instances.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {PAINT,STEEL} from './mesh.ts'
import {local} from './geo.ts'
import {wasteSites,type WasteSite} from './waste-sites.ts'
import type {Physics} from './physics.ts'

// XS35-3 outdoor stations from tools/waste-station.py. Intact stations draw as
// two instanced meshes. One with an open door, a lifted lid or a missing part
// draws from its separate parts instead.
export const wasteAsset='waste-station.glb'
export const wasteSize={width:1.5748,depth:.4826,front:1.2129,back:1.0605} as const
export const streams=['Garbage','Recycling','Papers'] as const
export type Stream=typeof streams[number]
// Black bags for garbage, clear for the rest, per the university bag standard.
const bags:Record<Stream,number>={Garbage:0x202122,Recycling:0xb9c0c0,Papers:0xb9c0c0}
export const doorSwing=1.75,lidSwing=1.2
export type BinState={door:number,attached:boolean,liner:boolean}
export type WasteStation={id:string,site:WasteSite,x:number,y:number,z:number,matrix:T.Matrix4,
  present:boolean,lid:number,lidAttached:boolean,bins:Record<Stream,BinState>,barriers:{top:number}[],top:number}
export type WasteChange={present?:boolean,lid?:number,lidAttached?:boolean,bins?:Partial<Record<Stream,Partial<BinState>>>}
const near=26,range=170
const finish:Record<string,number>={Board:PAINT,Door:PAINT,Zinc:STEEL}
const parts=new Set(['Lid','Liner',...streams.flatMap(k=>['Door'+k,'Label'+k])])
const key=(x:number,z:number)=>x.toFixed(2)+','+z.toFixed(2)

export class WasteStations {
  group=new T.Group()
  stations=new Map<string,WasteStation>()
  model?:T.Object3D
  private pools=new Map<string,{mesh:T.InstancedMesh,count:number}>()
  private joints=new Map<string,T.Matrix4>()
  private sites=new Map(wasteSites.map(s=>[key(...s.from),s]))
  private last=[Infinity,Infinity]
  private dirty=false
  private physics:Physics
  private material:T.Material
  constructor(physics:Physics,material:T.Material){this.physics=physics;this.material=material}

  // Claims a mapped candidate. False leaves it to the generic can.
  site(x:number,z:number){
    const site=this.sites.get(key(x,z))
    if(!site)return false
    if(!this.stations.has(site.id))this.place(site)
    return true
  }
  private place(site:WasteSite){
    const {x,z,yaw}=site,{width:w,depth:d,front}=wasteSize
    const at=(u:number,v:number)=>this.physics.plan.terrain.at(...local(x,z,yaw,u,v))
    // Seat the feet on the mean slope under the footprint.
    const l=at(-w/2,0),r=at(w/2,0),b=at(0,-d/2),f=at(0,d/2),y=(l+r+b+f)/4
    const X=new T.Vector3(Math.cos(yaw)*w,r-l,-Math.sin(yaw)*w).normalize()
    const Z=new T.Vector3(Math.sin(yaw)*d,f-b,Math.cos(yaw)*d).normalize()
    const Y=new T.Vector3().crossVectors(Z,X).normalize();Z.crossVectors(X,Y)
    const top=y+front
    const bin=():BinState=>({door:0,attached:true,liner:true})
    this.stations.set(site.id,{id:site.id,site,x,y,z,matrix:new T.Matrix4().makeBasis(X,Y,Z).setPosition(x,y,z),
      present:true,lid:0,lidAttached:true,bins:{Garbage:bin(),Recycling:bin(),Papers:bin()},top,
      barriers:this.physics.outdoor.box(x,z,w,d,yaw,y-.1,front+.1)})
    this.dirty=true
  }
  // door and lid run from 0 closed to 1 fully open. present:false takes the
  // whole station away and opens the ground it stood on.
  set(id:string,change:WasteChange){
    const s=this.stations.get(id)
    if(!s)return false
    const open=(v:number)=>T.MathUtils.clamp(v,0,1)
    if(change.lid!==undefined)s.lid=open(change.lid)
    if(change.lidAttached!==undefined)s.lidAttached=change.lidAttached
    for(const k of streams){
      const bin=change.bins?.[k]
      if(bin)Object.assign(s.bins[k],bin,bin.door===undefined?{}:{door:open(bin.door)})
    }
    if(change.present!==undefined){
      s.present=change.present
      for(const b of s.barriers)b.top=s.present?s.top:-Infinity
    }
    this.dirty=true
    return true
  }
  intact(s:WasteStation){
    return !s.lid&&s.lidAttached&&streams.every(k=>!s.bins[k].door&&s.bins[k].attached&&s.bins[k].liner)
  }
  // World points for disposal and sanitation. opening is the centre of the
  // slot, drop is inside the bag, service is where a worker stands to
  // swing the door, and facing points into the station.
  anchors(id:string,stream:Stream){
    const s=this.stations.get(id)
    if(!s||!this.joints.size)return
    const at=(name:string)=>new T.Vector3().setFromMatrixPosition(this.joints.get(name)!).applyMatrix4(s.matrix)
    return {opening:at('Deposit'+stream),drop:at('Drop'+stream),service:at('Service'+stream),
      door:at('Door'+stream),lid:at('Lid'),facing:s.site.yaw+Math.PI}
  }
  nearest(x:number,z:number,radius=2.5){
    let best:WasteStation|undefined
    for(const s of this.stations.values()){
      const d=Math.hypot(s.x-x,s.z-z)
      if(s.present&&d<radius){best=s;radius=d}
    }
    return best
  }
  // A loose copy for knocking over or carting off. Names and finishes survive.
  take(id:string){
    const s=this.stations.get(id)
    if(!s||!s.present||!this.model)return
    const copy=this.model.clone()
    s.matrix.decompose(copy.position,copy.quaternion,copy.scale)
    copy.getObjectByName('Lid')!.rotation.x=-s.lid*lidSwing
    copy.getObjectByName('Lid')!.visible=s.lidAttached
    for(const k of streams){
      const door=copy.getObjectByName('Door'+k)!,bin=s.bins[k]
      door.rotation.y=-bin.door*doorSwing;door.visible=bin.attached
      copy.getObjectByName('Liner'+k)!.visible=bin.liner
    }
    this.set(id,{present:false})
    return copy
  }
  async load(url='/assets/'+wasteAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    scene.updateMatrixWorld(true)
    const get=(name:string)=>{
      const o=scene.getObjectByName(name)
      if(!o)throw Error('Missing waste station part '+name)
      return o
    }
    for(const name of ['Lid',...streams.flatMap(k=>['Door','Deposit','Drop','Bag','Service'].map(p=>p+k))])
      this.joints.set(name,get(name).matrixWorld.clone())
    const own=(name:string)=>{
      const o=get(name),list=o instanceof T.Mesh?[o]:o.children.filter((c):c is T.Mesh=>c instanceof T.Mesh&&!parts.has(c.name))
      return bake(list,get(name).matrixWorld.clone().invert())
    }
    const label=(k:Stream)=>{
      const g=(get('Label'+k) as T.Mesh).geometry.clone()
      for(const a of Object.keys(g.attributes))if(!['position','normal','uv'].includes(a))g.deleteAttribute(a)
      return g
    }
    const print=((get('LabelGarbage') as T.Mesh).material as T.MeshStandardMaterial).map
    if(print)print.anisotropy=8
    const art=new T.MeshLambertMaterial({map:print})
    const shell=own('Station'),lid=own('Lid'),liner=own('Liner')
    const moved=(g:T.BufferGeometry,name:string)=>g.clone().applyMatrix4(this.joints.get(name)!)
    const coloured=(k:Stream)=>{
      const g=liner.clone(),c=new T.Color(bags[k]),a=g.attributes.color as T.BufferAttribute
      for(let i=0;i<a.count;i++)a.setXYZ(i,c.r,c.g,c.b)
      return g
    }
    const add=(name:string,geometry:T.BufferGeometry,material=this.material,shadow=true)=>{
      const mesh=fixtureInstances(geometry,material,2)
      mesh.name='Waste '+name;mesh.count=0;mesh.visible=false;mesh.castShadow=shadow;mesh.receiveShadow=true
      this.pools.set(name,{mesh,count:0});this.group.add(mesh)
    }
    add('whole',mergeGeometries([shell,moved(lid,'Lid'),...streams.flatMap(k=>[moved(own('Door'+k),'Door'+k),moved(coloured(k),'Bag'+k)])]))
    add('labels',mergeGeometries(streams.map(k=>moved(label(k),'Door'+k))),art,false)
    add('shell',shell);add('lid',lid);add('far',own('StationFar'))
    for(const k of streams){add('door'+k,own('Door'+k));add('label'+k,label(k),art,false);add('bag'+k,coloured(k))}
    // Assemble the loose copy from the same geometry.
    const model=this.model=new T.Group();model.name='Waste station'
    const mesh=(name:string,g:T.BufferGeometry,material=this.material)=>{
      const m=new T.Mesh(g,material);m.name=name;m.castShadow=m.receiveShadow=true
      m.userData.material=material===art?'print':name.startsWith('Liner')?'film':'plastic lumber'
      this.joints.get(name)?.decompose(m.position,m.quaternion,m.scale)
      return m
    }
    model.add(mesh('Station',shell),mesh('Lid',lid))
    for(const k of streams){
      const door=mesh('Door'+k,own('Door'+k)),bag=mesh('Liner'+k,coloured(k))
      bag.position.setFromMatrixPosition(this.joints.get('Bag'+k)!)
      door.add(mesh('Label'+k,label(k),art));model.add(door,bag)
    }
    this.dirty=true
  }
  private put(name:string,matrix:T.Matrix4){
    const pool=this.pools.get(name)!
    if(pool.count>=pool.mesh.instanceMatrix.count){
      const old=pool.mesh,next=fixtureInstances(old.geometry,old.material,old.instanceMatrix.count*2)
      next.name=old.name;next.castShadow=old.castShadow;next.receiveShadow=true
      next.instanceMatrix.array.set(old.instanceMatrix.array)
      this.group.remove(old);old.dispose();this.group.add(next);pool.mesh=next
    }
    pool.mesh.setMatrixAt(pool.count++,matrix)
  }
  update(x:number,z:number){
    if(!this.pools.size||!this.dirty&&Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z];this.dirty=false
    for(const p of this.pools.values())p.count=0
    const m=new T.Matrix4(),turn=new T.Matrix4()
    for(const s of this.stations.values()){
      const d=Math.hypot(s.x-x,s.z-z)
      if(!s.present||d>range)continue
      if(d>near){this.put('far',s.matrix);continue}
      if(this.intact(s)){this.put('whole',s.matrix);this.put('labels',s.matrix);continue}
      this.put('shell',s.matrix)
      if(s.lidAttached)this.put('lid',m.multiplyMatrices(s.matrix,this.joints.get('Lid')!).multiply(turn.makeRotationX(-s.lid*lidSwing)))
      for(const k of streams){
        const bin=s.bins[k]
        if(bin.liner)this.put('bag'+k,m.multiplyMatrices(s.matrix,this.joints.get('Bag'+k)!))
        if(!bin.attached)continue
        m.multiplyMatrices(s.matrix,this.joints.get('Door'+k)!).multiply(turn.makeRotationY(-bin.door*doorSwing))
        this.put('door'+k,m);this.put('label'+k,m)
      }
    }
    for(const {mesh,count} of this.pools.values()){
      mesh.count=count;mesh.visible=count>0
      if(count){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
    }
  }
}
// Bake material colours into one geometry for the campus wall material.
function bake(meshes:T.Mesh[],relative:T.Matrix4){
  return mergeGeometries(meshes.map(o=>{
    const g=new T.BufferGeometry(),source=o.geometry as T.BufferGeometry,n=source.attributes.position.count
    for(const k of ['position','normal'])g.setAttribute(k,source.attributes[k].clone())
    g.setIndex(source.index!.clone())
    const {color,name}=o.material as T.MeshStandardMaterial,c=new Float32Array(n*3)
    for(let i=0;i<n;i++)color.toArray(c,i*3)
    g.setAttribute('color',new T.BufferAttribute(c,3))
    g.setAttribute('uv',new T.BufferAttribute(new Float32Array(n*2),2))
    g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(finish[name]??0),1))
    return g.applyMatrix4(relative.clone().multiply(o.matrixWorld))
  }))
}
