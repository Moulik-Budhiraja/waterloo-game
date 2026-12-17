import {MeshStandardMaterial,type Mesh,type Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Crowd} from './crowd.ts'
import type {Walker} from './physics.ts'
import type {Person} from './people.ts'
import {carries,gap} from './encounters.ts'
import {reach} from './gestures.ts'

export class Satchels {
  model?:Mesh
  pool:Mesh[]=[]
  count=0
  constructor(){
    new GLTFLoader().load('/assets/satchel.glb',asset=>{
      const model=asset.scene.getObjectByName('Satchel') as Mesh
      model.material=new MeshStandardMaterial({vertexColors:true,roughness:.73})
      model.castShadow=true;model.receiveShadow=true
      this.model=model
    })
  }
  next(){
    const i=this.count++
    const bag=this.pool[i]??=this.model!.clone()
    bag.visible=true
    return bag
  }
  hold(person:Person){
    const bag=this.next()
    if(bag.parent!==person.group)person.group.add(bag)
    const wrist=reach(person,false,-.37,.84,-.12,.94)
    bag.position.set(wrist.x-.067,wrist.y-.386,wrist.z)
    bag.rotation.set(0,Math.PI*.5,0)
  }
  draw(p:Walker,avatar:Person,crowd:Crowd,scene:Scene,driving:boolean){
    if(!this.model)return
    this.count=0
    const e=crowd.encounters
    for(const r of crowd.selected){
      if(!carries(r)||gap(p,r)>32||!r.actor?.person.group.visible||e.carrying===r.id||e.bags.has(r.id)||
        e.active.get(r.id)?.mode==='down'||crowd.dogs.visible.has(r.id))continue
      this.hold(r.actor.person)
    }
    for(const bag of e.bags.values()){
      if(gap(p,bag)>48)continue
      const mesh=this.next()
      if(mesh.parent!==scene)scene.add(mesh)
      mesh.position.set(bag.x,bag.y+.009,bag.z)
      mesh.rotation.set(0,bag.angle,0)
    }
    if(e.carrying!==undefined&&!driving)this.hold(avatar)
    for(let i=this.count;i<this.pool.length;i++)this.pool[i].visible=false
  }
}
