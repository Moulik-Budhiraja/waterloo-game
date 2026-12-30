import {wear} from './ledger.ts'
import {rack as createRack} from './rack.ts'
import {tray} from './tray.ts'
import {cabin} from './cabin.ts'
import {access,leaf,fitting} from './access.ts'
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

export async function stage(gfx:Graphics,t:Layover,stand:Stand,model:Variant,signal:AbortSignal,last=false,serial?:number,level=0){
  const res=await fetch('/assets/things/grt-bus-fleet/'+model+'/manifest.json',{signal})
  if(!res.ok)throw Error('Missing coach '+model)
  const manifest=readAsset(await res.json()) as Manifest
  const asset=serial?{...manifest,number:serial}:manifest
  if(asset.model!==model)throw Error('Coach mismatch')
  const state={instance:t.code,present:true,removed:[]}
  const parts=partsFor(asset,state),sockets=socketsFor(asset,state),shapes=shapesFor(asset,state)
  const cost=costFor(asset,model,level,state,1)
  const row=profile(asset),unit=route(vehicleId('terminal',t.code),row,0,'terminal')
  if(!unit.board('D','driver',()=>true))throw Error('No driver')
  const glb=await loadLevel(asset,model,level,signal)
  let sharedBridge:T.Mesh|undefined
  let rackView:Awaited<ReturnType<typeof tray>>|undefined
  function release(){
    rackView?.release()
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
    // The front pane is packed with the side windows. Remove its triangles
    // only, retaining the mullions and the other glass in the same draw.
    const glass=mesh('glass').geometry
    const intact=glass.index
    function windshield(present:boolean){
      if(!intact)throw Error('Missing pane indices')
      if(present){glass.setIndex(intact);return}
      const p=glass.getAttribute('position'),indices:number[]=[]
      for(let i=0;i<intact.count;i+=3){
        const tri=[intact.getX(i),intact.getX(i+1),intact.getX(i+2)]
        if(!tri.every(j=>p.getZ(j)>6&&Math.abs(p.getX(j))<1.22))indices.push(...tri)
      }
      if(indices.length===intact.count||!indices.length)throw Error('Missing windshield')
      glass.setIndex(indices)
    }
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
    const equipment=access(asset.w)
    const rack=createRack(equipment,asset.b,()=>model==='xd40-ion'&&sign.read(0).route==='302')
    const projection=rackView=await tray(body,rack,model==='xd40-ion',signal)
    signal.throwIfAborted()
    const passengers=cabin(equipment,model==='hev'||model==='lfse',asset.w)
    passengers.announce(t.stop===1262?boardwalk.run:t.code,sign.read(0).next)
    const deck=new Batch()
    for(const u of t.doors)slopingRamp(deck,t,u,.097)
    const bridge=deck.mesh(gfx.walls)
    sharedBridge=bridge
    bridge.rotation.y=-Math.PI/2
    body.add(bridge)
    const doors=mesh('doors').geometry,door=doors.getAttribute('position'),closed=door.array.slice()
    const tint=doors.getAttribute('color')
    const hardware=Array.from({length:door.count},(_,i)=>fitting(door.getX(i),door.getY(i),door.getZ(i)))
    const rgba=[]
    for(let i=0;i<tint.count;i++){
      const r=tint.getX(i),g=tint.getY(i),b=tint.getZ(i)
      rgba.push(r,g,b,b>.16&&g>.1?.399:1)
    }
    doors.setAttribute('color',new T.Float32BufferAttribute(rgba,4))
    Object.assign(mesh('doors').material,{transparent:true,side:T.DoubleSide,forceSinglePass:true})
    const surface=bridge.geometry.getAttribute('position'),rest=surface.array.slice()
    // The rail controls share the shell draw. Move just the measured
    // corners of their boxes, always from rest so repeated taps cannot drift.
    const shell=mesh('body').geometry,vertices=shell.getAttribute('position')
    // Retire only the four upright and four cross tubes of the fixed
    // legacy rack. Keep the bumper mounting stubs in the original draw.
    for(let i=0;i<vertices.count;i++){
      const d=vertices.getZ(i)-asset.b
      if([.10,.14,.0995,.1385].some(v=>Math.abs(d-v)<.0002)&&vertices.getY(i)<1.37)
        vertices.setXYZ(i,0,.58,asset.b+.12)
    }
    vertices.needsUpdate=true
    // Stable lower-panel scuffs in body coordinates, including across reloads.
    const coat=shell.getAttribute('color'),mask=wear(asset.number).mask
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i)
      if(y>.88||Math.abs(vertices.getX(i))<asset.w-.06)continue
      const cell=Math.floor(vertices.getZ(i)*4)
      const seed=Math.sin(cell*73+asset.number)*43758.5453
      if(seed-Math.floor(seed)<mask)coat.setXYZ(i,coat.getX(i)*.84,coat.getY(i)*.84,coat.getZ(i)*.82)
    }
    coat.needsUpdate=true
    const home=vertices.array.slice()
    const moving:number[]=[]
    let stroke=false
    for(let i=0;i<vertices.count;i++){
      const x=Math.abs(vertices.getX(i)),y=vertices.getY(i),z=vertices.getZ(i)
      if(Math.abs(x-1.174)<.007&&Math.abs(y-(z<-3?1.92:1.406))<.007||
         Math.abs(x-1.186)<.012&&Math.abs(y-(z<-3?1.82:1.306))<.024||
         Math.abs(x-.376)<.034&&Math.abs(y-(z<-3?1.97:1.456))<.04||
         Math.abs(x-.56)<.055&&Math.abs(y-1.156)<.053&&Math.abs(z-1.83)<.024)moving.push(i)
    }
    let lastPose=''
    function syncCoach(time:number,night:boolean,lights=true){
      const a=equipment.read(),k=a.knee
      const pose=[k,a.door,a.rearDoor,a.angle,a.left.fraction,a.right.fraction,a.left.belt,a.right.belt,a.passage].join('/')
      if(lastPose!==pose){
        lastPose=pose
        const pitch=Math.asin(.051*k/6.829)
        for(const p of parts)if(p.id!=='wheels'){
          const o=mesh(p.id)
          o.rotation.x=pitch
          o.position.y=-.051*k-1.551*Math.sin(pitch)+.356*(1-Math.cos(pitch))
          o.position.z=-.356*Math.sin(pitch)-1.551*(1-Math.cos(pitch))
        }
        bridge.visible=a.passage&&!a.ramp
        for(let i=0;i<surface.count;i++){
          const u=rest[3*i],v=rest[3*i+2]
          surface.setY(i,rest[3*i+1]-(.051*k+(u+1.551)*Math.sin(pitch))*T.MathUtils.clamp((1.846-v)/.796,0,1))
        }
        surface.needsUpdate=true
        const front=leaf(a.door),rear=leaf(a.rearDoor)
        // Blender packs the blade below the lower door seal and the two
        // banks between the openings to keep the six-draw distant mesh.
        for(let i=0;i<door.count;i++){
          const j=i*3,x=closed[j],y=closed[j+1],u=closed[j+2]
          let angle=0,px=0,py=0
          if(hardware[i]==='blade'){
            angle=a.angle;px=-asset.w;py=.356
          }else if(u>0&&u<2.1){
            const b=x>0?a.left:a.right
            if(y>.9){
              door.setXYZ(i,b.belt?x:Math.sign(x)*1.13,y,b.belt?u:1.9)
              continue
            }
            angle=-Math.sign(x)*b.fraction*Math.PI/2;px=Math.sign(x)*1.15;py=.796
          }else{
            const {out,slide}=u>0?front:rear
            const mid=u>0?5.278:-1.551
            door.setXYZ(i,x-out,y,u+(u>mid?slide:-slide))
            continue
          }
          const c=Math.cos(angle),s=Math.sin(angle)
          door.setXYZ(i,px+c*(x-px)-s*(y-py),py+s*(x-px)+c*(y-py),u)
        }
        door.needsUpdate=true
        doors.computeVertexNormals()
        doors.computeBoundingSphere()
      }
      spin((equipment.site.automatic?0:unit.read().x)+(t.x-stand.x)*Math.cos(t.angle)-(t.z-stand.z)*Math.sin(t.angle))
      lamps.emissiveIntensity=lights?(night?.72:.18):0
      const {lit,green,next,pressed,deflection}=passengers.read()
      if(pressed&&(stroke||deflection)){
        for(const i of moving){
          const j=3*i,x=home[j],y=home[j+1],u=home[j+2]
          const {key,v,h}=pressed
          const cord=key==='cord',strip=key==='strip',pad=key==='pad'
          const match=Math.abs(x+v)<(cord?.007:strip?.012:pad?.055:.034)&&Math.abs(y-h)<(cord?.007:strip?.024:pad?.053:.04)&&
            (cord||strip||Math.abs(u-pressed.u)<.034)
          const d=match?deflection:0
          vertices.setXYZ(i,x+(cord?0:Math.sign(x)*d),y-(cord?d:0),u)
        }
        vertices.needsUpdate=true
        stroke=!!deflection
      }
      projection.draw(mesh('body'),time)
      paint(sign.read(time),night,lit,green,next)
    }
    syncCoach(0,false)
    return {windshield,rack,cyclePositions:projection.positions,passengers,equipment,body,asset,row,unit,cost,shapes,sockets,sign,motor,syncCoach,release}
  }catch(e){release();throw e}
}
export type Coach=Awaited<ReturnType<typeof stage>>
