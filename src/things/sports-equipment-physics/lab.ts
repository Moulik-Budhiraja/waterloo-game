import {Vector3 as V,type Object3D,type Mesh,type WebGLRenderer} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Context} from '../feature-modules/index.ts'
import {labs} from '../physics-and-ragdoll/lab.ts'
import {check,vec,rotation,type Pose,type Vec} from '../physics-and-ragdoll/shapes.ts'
import type {Handle} from '../physics-and-ragdoll/service.ts'
import {SportsEquipment} from './service.ts'
import {kinds,type Kind} from './profiles.ts'
import type {Conditions} from './forces.ts'

export const sports=new WeakMap<Context['physics'],ReturnType<typeof lab>>()
export function lab(ctx:Context){
  const {camera,scene,avatar}=ctx
  const body=()=>labs.get(ctx.physics)!
  const game=()=> (window as unknown as {walk:{update:(dt:number,snap?:boolean)=>void,render:()=>void,renderer:WebGLRenderer}}).walk
  let library:Object3D|undefined,service:SportsEquipment|undefined,env:Conditions={}
  const origin=new V(),objects:Object3D[]=[],forces:object[]=[],handles:Handle[]=[]
  let raised=false
  function clear(){
    service?.dispose();service=undefined
    if(raised)avatar.group.position.y-=.3
    raised=false
    for(const o of objects.splice(0))o.removeFromParent()
    forces.length=handles.length=0
  }
  function borrow(name:string){
    const mesh=library!.getObjectByName(name)!.clone()
    objects.push(mesh);scene.add(mesh)
    return mesh
  }
  function fixture(id:string,pos:Vec,half:Vec,material:string){
    const position=vec(pos).add(origin).toArray()
    const r=body().service.registerBody({owner:'field',id,position,material,mode:'static',parts:[{id,shape:{kind:'box',half}}]})
    check(r.ok,r.ok?'':r.reason)
    borrow(id).position.fromArray(position)
    return r.handle
  }
  const api={
    get ready(){return !!service&&body().ready&&!!avatar.body},
    kinds,
    async reset(surface='hard',conditions:Conditions={},glass=false){
      clear()
      origin.fromArray(await body().reset('F'))
      library??=(await new GLTFLoader().loadAsync('/assets/things/sports-equipment-physics/field.glb')).scene
      ctx.signal.throwIfAborted()
      for(const kind of kinds)check(library.getObjectByName(kind),'missing '+kind)
      const physics=body().service
      service=new SportsEquipment(physics)
      env={surface,...conditions}
      if(surface!=='field'){
        raised=true
        avatar.group.position.y+=.3
        origin.y+=.3
        physics.material(surface,{friction:.6,restitution:.2})
        const slab=fixture('slab',[0,-.025,-4],[5,.025,6],surface)
        if(surface==='ice')env.support={body:slab,velocity:[0,0,0],normal:[0,1,0],point:origin.toArray()}
      }else delete env.surface
      if(glass){
        physics.material('glass',{friction:.6,restitution:.2})
        fixture('glass',[0,1.5,-4.005],[5,1.5,.005],'glass')
      }
      service.supplySurface(b=>{
        if(env.support&&b.position[1]-origin.y>.06)return {...env,support:undefined}
        return env
      })
      service.trace=f=>forces.push(f)
      return origin.toArray()
    },
    actor(){return avatar.body&&avatar.body.description},
    environment(change:Conditions){Object.assign(env,change)},
    command(index:number,source:string,value:number){return service?.brush(handles[index],source,value)},
    place(kind:Kind,position:Vec,velocity:Vec=[0,0,0],spin:Vec=[0,0,0],orientation?:Pose['orientation'],gravity=true){
      check(service,'reset first')
      let mesh:Object3D,center:V
      const writePose=(pose:Pose)=>{
        mesh.quaternion.copy(rotation(pose.orientation))
        mesh.position.fromArray(pose.position).sub(center.clone().applyQuaternion(mesh.quaternion))
      }
      const r=service.register({kind,id:kind+handles.length,owner:'sports',position:vec(position).add(origin).toArray(),
        velocity,spin,orientation,gravity,writePose})
      if(!r.ok)return r
      handles.push(r.handle)
      const b=service.read(r.handle)!
      mesh=borrow(kind);center=vec(b.center);writePose(b)
      return {ok:true,body:b}
    },
    advance(seconds:number,hz=60){
      while(seconds>1e-10){
        const dt=Math.min(seconds,1/hz)
        game().update(dt);seconds-=dt
      }
      return handles.map(h=>service!.read(h))
    },
    trace(){return {...body().trace(),forces:forces.slice(),origin:origin.toArray()}},
    record(view='normal'){
      const before=camera.clone()
      try{
        camera.fov=view==='wide'?65:55
        if(view==='wide'){
          camera.position.set(8+Math.min(1,body().time),6,6).add(origin)
          camera.lookAt(new V(0,1,-3).add(origin))
        }else if(view==='side'){
          camera.position.set(3,1.4,-.6).add(origin)
          camera.lookAt(new V(0,1.2,-.4).add(origin))
        }else if(view==='close'){
          const target=objects.at(-1)!.position
          camera.position.copy(target).add(new V(.48,.25,.5))
          camera.lookAt(target)
        }
        camera.updateProjectionMatrix()
        game().render()
        return game().renderer.domElement.toDataURL('image/jpeg',.94)
      }finally{camera.copy(before);camera.updateMatrixWorld()}
    },clear
  }
  sports.set(ctx.physics,api)
  ctx.onCleanup(()=>{
    clear();sports.delete(ctx.physics)
    library?.traverse(o=>{
      const mesh=o as Mesh
      mesh.geometry?.dispose()
      if(mesh.material&&!Array.isArray(mesh.material))mesh.material.dispose()
    })
  })
  return api
}
