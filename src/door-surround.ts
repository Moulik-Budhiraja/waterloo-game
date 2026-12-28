import {fixtureInstances} from './fixture-instances.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {lampGeometry} from './campus-lamps.ts'
import {lifeGates} from './life-centre-plan.ts'
import {midLanding} from './life-rises.ts'
import {green,lifeYaw,unionGrade} from './union-plan.ts'
import type {Physics} from './physics.ts'

// Charcoal metal portal at the SLC's first-floor doors onto BMH Green, from
// tools/door-surround.py. Photographed in November 2025 for the campus bike
// rack inventory. The swinging leaves, threshold and glass stay with the building.
// See tools/world/findings/sector--1_-1-model/README.md.
export const surroundAsset='door-surround.glb'
export const surround={half:1.675,cheek:.14,top:3.1,depth:.9,fascia:.3,opening:2.057}
// Edges of the SLC outline whose door has this portal in place of the shared trim.
const fitted=[23]
export const surrounded=(ref:string|undefined,edge:number)=>ref==='SLC'&&fitted.includes(edge)
export const surrounds=lifeGates.filter(([edge])=>fitted.includes(edge)).map(([edge,v])=>{
  const [x,z]=green(0,v)
  return {edge,v,x,y:unionGrade+midLanding,z,yaw:lifeYaw+Math.PI/2}
})
const near=42,range=250
export class DoorSurrounds{
  group=new T.Group()
  private pools:T.InstancedMesh[]=[]
  private last=[Infinity,Infinity]
  private material:T.Material
  constructor(physics:Physics,material:T.Material){
    this.material=material
    const {half,cheek,top,depth,fascia}=surround,block=physics.outdoor
    for(const {v,y} of surrounds){
      // The returns run down to the paving, 77 mm below the sill.
      for(const s of [-1,1])block.box(...green(depth/2,v+s*(half-cheek/2)),depth,cheek,lifeYaw,y-.3,top+.3)
      // Overhead box. It stops the camera, and only a jump can reach it.
      for(const u of [.15,.45,.75])block.line(green(u,v-half+.15),green(u,v+half-.15),.15,y+top-fascia,y+top)
    }
  }
  async load(url='/assets/'+surroundAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    for(const name of ['Surround','Surround_far']){
      const model=scene.getObjectByName(name)
      if(!model)throw Error('Missing '+name+' in '+surroundAsset)
      const mesh=fixtureInstances(lampGeometry(model),this.material,surrounds.length)
      mesh.name=name.replace('_',' ');mesh.count=0;mesh.visible=false
      mesh.castShadow=mesh.receiveShadow=true
      this.pools.push(mesh);this.group.add(mesh)
    }
    this.last=[Infinity,Infinity]
  }
  update(x:number,z:number){
    if(!this.pools.length||Math.hypot(x-this.last[0],z-this.last[1])<.75)return
    this.last=[x,z]
    const place=new T.Matrix4()
    for(const p of this.pools)p.count=0
    for(const s of surrounds){
      const d=Math.hypot(s.x-x,s.z-z)
      if(d>range)continue
      const p=this.pools[d<near?0:1]
      p.setMatrixAt(p.count++,place.makeRotationY(s.yaw).setPosition(s.x,s.y,s.z))
    }
    for(const p of this.pools){
      p.visible=p.count>0
      if(p.count){p.instanceMatrix.needsUpdate=true;p.computeBoundingSphere()}
    }
  }
}
