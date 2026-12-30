import {stands} from './things/grt-bus-fleet/stand.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {URL_BASE} from './graphics.ts'
import {busway,plazaGrade} from './rail-line.ts'
import {terminalRoofs} from './terminal-plan.ts'

// Instance each finish, retaining the per-vehicle route displays, glass,
// doors, passengers and accessible floor geometry in the terminal batches.
export async function installTerminalModels(scene:T.Scene,stops:T.Matrix4[],coach:T.Group){
  const loader=new GLTFLoader()
  const [bus,bench,stop]=await Promise.all(['grt','bench','stop'].map(name=>loader.loadAsync(URL_BASE+name+'.glb')))
  const batches:{mesh:T.InstancedMesh,anchors:T.Matrix4[],range:number}[]=[]
  function copies(model:T.Object3D,anchors:T.Matrix4[],range:number){
    model.updateMatrixWorld(true)
    model.traverse(o=>{
      if(!(o instanceof T.Mesh))return
      const mesh=new T.InstancedMesh(o.geometry,o.material,anchors.length)
      batches.push({mesh,range,anchors:anchors.map(matrix=>matrix.clone().multiply(o.matrixWorld))})
      mesh.visible=false
      mesh.castShadow=mesh.receiveShadow=true
      mesh.name=model.name||'Terminal benches'
      scene.add(mesh)
    })
  }
  const signs=stop.scene.getObjectByName('Stop') as T.Mesh
  signs.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.58})
  copies(signs,stops,165)
  for(const [trip,{fallback,x,y,z}] of stands(coach)){
    const mount=new T.Group()
    mount.rotation.y=trip.angle
    mount.position.set(x,y,z)
    mount.add(bus.scene.getObjectByName('Body')!.clone())
    if(trip.express)mount.add(bus.scene.getObjectByName('Express')!.clone())
    mount.traverse(o=>{if(o instanceof T.Mesh)o.castShadow=o.receiveShadow=true})
    fallback.add(mount)
  }
  for(const r of terminalRoofs){
    if(!r.benches.length)continue
    copies(bench.scene,r.benches.map(([u,v,width])=>{
      const [x,z]=busway.world(u,v)
      return new T.Matrix4().makeRotationY(busway.a+(r.side<0?Math.PI:0))
        .scale(new T.Vector3(width/2.36,1,1)).setPosition(x,plazaGrade(u,v),z)
    }),74)
  }
  return (x:number,z:number)=>{
    for(const {mesh,anchors,range} of batches){
      let count=0
      for(const a of anchors)if((x-a.elements[12])**2+(z-a.elements[14])**2<range*range)mesh.setMatrixAt(count++,a)
      mesh.count=count
      mesh.visible=count>0
      if(count){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere()}
    }
  }
}
