import {Group,Mesh,MeshStandardMaterial,Vector3,type Object3D} from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import type {Rack} from './rack.ts'

export async function tray(body:Object3D,rack:Rack,ion:boolean,signal:AbortSignal){
  const res=await fetch('/assets/things/grt-bus-fleet/rack.glb',{signal})
  if(!res.ok)throw Error('Missing bicycle rack')
  const {scene}=await new GLTFLoader().parseAsync(await res.arrayBuffer(),'')
  const frame=new Group(),hinge=new Group()
  const part=(name:string)=>scene.getObjectByName(name) as Mesh
  const rails=part('Tray'),hook=part('Hook'),cycle=part('Cycle'),lamp=part('Lamp')
  const original=new Set(scene.children.map(o=>(o as Mesh).material as MeshStandardMaterial))
  const finish=new MeshStandardMaterial({vertexColors:true,roughness:.54})
  for(const m of [rails,hook,cycle,lamp]){m.material=finish;m.castShadow=m.receiveShadow=true}
  const bulb=finish.clone()
  bulb.emissive.setHex(0xffaa22)
  lamp.material=bulb
  lamp.position.set(.68,1.58,5.73)
  frame.add(hinge,lamp)
  const blue=new MeshStandardMaterial({color:0x21529d,roughness:.54})
  if(ion){
    const stripe=lamp.clone()
    stripe.position.set(-.96,1.11,rack.pin-.087)
    stripe.scale.set(2.5,2,1)
    stripe.material=finish
    const band=stripe.clone()
    band.position.y+=.065
    band.material=blue
    frame.add(stripe,band)
  }
  const hooks=[hook,hook.clone()],bikes=[cycle,cycle.clone()]
  const cabin=cycle.clone()
  frame.add(cabin)
  body.add(frame)
  hinge.position.set(0,.58,rack.pin)
  hinge.add(rails,...hooks,...bikes)
  let detachedAt=0
  const origin=new Vector3(),direction=new Vector3()
  function draw(shell:Object3D,time:number){
    const r=rack.read()
    frame.position.copy(shell.position)
    frame.rotation.copy(shell.rotation)
    lamp.visible=!!r.hold
    if(r.broken&&hinge.parent===frame){
      // Leave the complete assembly in the stationary world on separation.
      let root=body
      while(root.parent)root=root.parent
      root.attach(hinge)
      detachedAt=time
      origin.copy(hinge.position)
      body.getWorldDirection(direction)
      // An interrupted lift still belongs to the independent owner.
      for(let i=0;i<2;i++)if(!r.loose.some(l=>l.bike.id===bikes[i].userData.id))bikes[i].visible=false
    }
    if(r.broken){
      const age=Math.max(0,time-detachedAt),flight=Math.min(age,Math.sqrt(2*.54/9.81))
      hinge.position.copy(origin).addScaledVector(direction,flight*r.velocity)
      hinge.position.y-=4.905*flight*flight
    }else hinge.rotation.x=(r.angle-1)*Math.PI/2
    cabin.visible=!!r.inside
    cabin.position.set(.84,.356,1.07)
    cabin.rotation.y=Math.PI/2
    if(r.broken)return
    for(let i=0;i<2;i++){
      const s=i?-1:1,z=i?.59:.2,b=bikes[i],h=hooks[i]
      const moving=r.motion?.slot===i?r.motion:undefined
      const l=moving?.load??r.slots[i]
      const f=moving?moving.progress:Number(!!l)
      const lift=Math.min(1,1.5*f)
      const clamp=Math.max(0,3*f-2)
      h.position.set(-s*.76,0,z-s*.08)
      h.rotation.y=i?Math.PI:0
      h.rotation.z=1.2*clamp
      h.scale.x=l?(l.bike.wheel+.032)/(.65*Math.sin(1.2)):1
      b.visible=!!l&&f>0
      if(!l)continue
      const {bike}=l
      b.userData.id=bike.id
      b.rotation.y=i?Math.PI:0
      b.scale.set((bike.wheel+bike.base)/1.78,bike.wheel/.68,bike.bars/.6)
      b.position.set(-2.1*(1-lift),.018-.46*Math.max(0,1-lift*3)+.08*Math.sin(Math.PI*lift),z)
    }
  }
  return {draw,positions:()=>bikes.map(b=>b.visible?b.getWorldPosition(new Vector3()).toArray():null),release(){
    hinge.removeFromParent();frame.removeFromParent()
    for(const m of [rails,hook,cycle,lamp])m.geometry.dispose()
    for(const m of original)m.dispose()
    finish.dispose();bulb.dispose();blue.dispose()
  }}
}
