import {Batch} from '../../mesh.ts'
import {slopingRamp} from '../../bus-interior.ts'
import type {Graphics} from '../../graphics.ts'
import * as T from 'three'
import {readAsset,partsFor,socketsFor,shapesFor,costFor,loadLevel} from '../asset-pipeline/index.ts'
import {route,vehicleId} from '../vehicle-framework/carrier.ts'
import {boardwalk,profile,destination,drive,type Variant,type Manifest} from './index.ts'
import {signs} from './signs.ts'
import type {Layover} from '../../terminal-plan.ts'
import type {Stand} from './stand.ts'
import {axleHeight} from '../../buses.ts'

export async function stage(gfx:Graphics,t:Layover,stand:Stand,model:Variant,signal:AbortSignal,last=false){
  const res=await fetch('/assets/things/grt-bus-fleet/'+model+'/manifest.json',{signal})
  if(!res.ok)throw Error('Missing coach '+model)
  const asset=readAsset(await res.json()) as Manifest
  if(asset.model!==model)throw Error('Coach mismatch')
  const state={instance:t.code,present:true,removed:[]}
  const parts=partsFor(asset,state),sockets=socketsFor(asset,state),shapes=shapesFor(asset,state)
  const cost=costFor(asset,model,0,state,1)
  const row=profile(asset),unit=route(vehicleId('terminal',t.code),row,0,'terminal')
  if(!unit.board('D','driver',()=>true))throw Error('No driver')
  const glb=await loadLevel(asset,model,0,signal)
  let sharedBridge:T.Mesh|undefined
  function release(){
    sharedBridge?.removeFromParent()
    sharedBridge?.geometry.dispose()
    glb.release()
  }
  try{
    signal.throwIfAborted()
    const mesh=(id:string)=>glb.parts.get(id) as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>
    const body=glb.scene
    body.name='GRT '+asset.number
    body.position.set(stand.x,stand.y,stand.z)
    body.rotation.y=t.angle+Math.PI/2
    for(const p of parts){
      const o=mesh(p.id)
      o.castShadow=p.id!=='glass'
      o.receiveShadow=true
      o.material.color.set(0xffffff)
      o.material.roughness=.57
    }
    Object.assign(mesh('glass').material,{opacity:.399,transparent:true,depthWrite:false,side:T.DoubleSide})
    const lamps=mesh('lamps').material
    lamps.emissive.set(0xffefcd)
    const paint=signs(mesh('display'),asset)
    const [number,...words]=t.head.trim().split(/ +/)
    const sign=destination(t.stop===1262?boardwalk:{revision:1,run:t.code,route:number,head:words.join(' ')},
      document.documentElement.lang.startsWith('fr')?'Hors service':'Out of Service')
    const motor=drive(model,last)
    const wheels=mesh('wheels').geometry
    const pos=wheels.getAttribute('position'),norm=wheels.getAttribute('normal')
    const start=pos.array.slice(),normals=norm.array.slice()
    let travel=NaN
    function spin(distance:number){
      if(distance===travel)return
      travel=distance
      const a=distance/.5,c=Math.cos(a),s=Math.sin(a)
      for(let i=0;i<pos.count;i++){
        const j=i*3,x=start[j],u=asset.axles[start[j+2]>0?0:1]
        const y=start[j+1]-.5,z=start[j+2]-u
        const h=axleHeight(t,u,x<0?1:-1)-.009
        pos.setXYZ(i,x,h+c*y-s*z,u+s*y+c*z)
        norm.setXYZ(i,normals[j],c*normals[j+1]-s*normals[j+2],s*normals[j+1]+c*normals[j+2])
      }
      pos.needsUpdate=norm.needsUpdate=true
    }
    // Retain the terminal's walkable transition at the new deck height.
    const deck=new Batch()
    for(const u of t.doors)slopingRamp(deck,t,u,.097)
    const bridge=deck.mesh(gfx.walls)
    sharedBridge=bridge
    bridge.rotation.y=-Math.PI/2
    body.add(bridge)
    const doors=mesh('doors').geometry,door=doors.getAttribute('position'),closed=door.array.slice()
    const tint=doors.getAttribute('color')
    const rgba=[]
    for(let i=0;i<tint.count;i++){
      const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
      rgba.push(r,g,b,b>.16?.399:1)
    }
    doors.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
    Object.assign(mesh('doors').material,{transparent:true,side:T.DoubleSide,forceSinglePass:true})
    let shut:boolean|undefined
    function syncCoach(time:number,night:boolean,locked=!!t.closed,lights=true){
      if(shut!==locked){
        shut=locked
        bridge.visible=!locked
        for(let i=0;i<door.count;i++){
          const j=i*3,u=closed[j+2],mid=u>0?5.278:-1.551
          // The terminal opens instantly until the powered sweep lands.
          const side=u>mid?1:-1
          door.setXYZ(i,closed[j]-(shut?0:.09),closed[j+1],u+(shut?0:side*.574))
        }
        door.needsUpdate=true
      }
      spin((t.x-stand.x)*Math.cos(t.angle)-(t.z-stand.z)*Math.sin(t.angle))
      lamps.emissiveIntensity=lights?(night?.72:.18):0
      paint(sign.read(time),night)
    }
    syncCoach(0,false)
    return {body,asset,row,unit,cost,shapes,sockets,sign,motor,syncCoach,release}
  }catch(e){release();throw e}
}
export type Coach=Awaited<ReturnType<typeof stage>>
