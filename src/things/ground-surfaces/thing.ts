import {visibleOwners} from './visibility.ts'
import {sessions} from '../world-streaming/ground.ts'
import {scan} from './scan.ts'
import {flightBlend} from './flight.ts'
import {Refresh} from './refresh.ts'
import * as T from 'three'
import type {Ground} from '../../height.ts'
import type {Terrain} from '../../terrain.ts'
import {floorType} from '../../sound.ts'
import {lawnAt} from '../../grass.ts'
import {course,eastInset,half,pathAt,unit} from '../../two-row-path.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import type {Thing} from '../feature-modules/index.ts'
import {graphics} from '../material-library/bridge.ts'
import {margin,stations} from './index.ts'

type Game={terrain:Terrain,freeze():void,go(...p:number[]):Promise<boolean>,update(dt:number,snap:boolean):void,materialQA:{settled():Promise<unknown>}}
export const groundQA=new WeakMap<Ground,unknown>()
export default {
 id:'ground-surfaces',requires:['material-library','world-streaming'],
 async setup(ctx){
  if(!ctx.ground.surfaces)return {}
  const index=ctx.ground.surfaces
  ctx.get('material-library')
  const session=sessions.get(ctx.plan)
  // On host restart Session.adopt has created a new provider set and
  // restored the terrain. Replace the temporary fallback in one turn.
  if(session&&index.world!==session.world){
   await index.connect(session.world,ctx.plan.data.date)
   const t=index.terrain!
   for(const {mesh,key} of t.tiles.values()){
    const old=mesh.geometry,[i,j]=key.split('_').map(Number)
    mesh.geometry=t.shape(i*256,j*256)
    old.dispose()
   }
  }
  const local=['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')
  const bridge=graphics.get(ctx.gfx)
  if(!local||!bridge)return {service:index}
  const game=()=>(window as unknown as {walk:Game}).walk
  let outline:T.LineSegments|undefined,worn=false
  const backup=new Map<T.BufferGeometry,Uint8Array>()
  function overlay(mode:boolean|string){
   if(outline){outline.removeFromParent();outline.geometry.dispose();(outline.material as T.Material).dispose();outline=undefined}
   for(const [g,data] of backup){g.attributes.surface.array.set(data);g.attributes.surface.needsUpdate=true}
   backup.clear()
   worn=mode==='worn'
   if(!mode||mode==='off')return
   if(worn){
    const g=game().terrain.tiles.get('0_0')!.mesh.geometry,{surface,position:p}=g.attributes
    backup.set(g,new Uint8Array(surface.array))
    for(let i=0;i<p.count;i++)surface.setX(i,10+surface.getX(i))
    surface.needsUpdate=true
    return
   }
   const edges=new Map<string,{id:string,line:number[]}>()
   for(const tile of index.tiles.values())for(const faces of tile.values())for(const {part,v} of faces){
    for(let i=0;i<3;i++){
     const a=v[i],b=v[(i+1)%3],key=[a,b].map(p=>p[0].toFixed(6)+','+p[2].toFixed(6)).sort().join('/')
     const x=(a[0]+b[0])/2,z=(a[2]+b[2])/2,dx=b[0]-a[0],dz=b[2]-a[2]
     const scale=.00001/Math.hypot(dx,dz)
     if(index.owner(x+dz*scale,z-dx*scale)===index.owner(x-dz*scale,z+dx*scale))continue
     edges.set(key,{id:part.id,line:[a[0],a[1]+.025,a[2],b[0],b[1]+.025,b[2]]})
    }
   }
   const geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([...edges.values()].flatMap(e=>e.line),3))
   outline=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0x00ffff}))
   ctx.scene.add(outline)
  }
  function compareMode(mode:string){
   overlay(false)
   const original=mode==='original'
   if(index.original===original)return
   index.original=original
   const t=game().terrain
   for(const {mesh,key} of t.tiles.values()){
    const old=mesh.geometry
    mesh.geometry=t.shape(...key.split('_').map(n=>Number(n)*256) as [number,number])
    old.dispose()
   }
  }
  let refresh:Refresh|undefined
  const loader=()=>refresh??=new Refresh(index,game().terrain)
  const qa={
   visibleOwners:()=>visibleOwners(bridge!.renderer,ctx.scene,bridge!.camera??ctx.camera,game().terrain),
   scan:(reverse=false)=>scan(index,ctx.plan.data,reverse),
   flightMode(mode='auto',h?:number){
    index.full=mode==='full'
    if(h!==undefined)qa.pose('Flight',h)
    const camera=bridge!.camera??ctx.camera
    const world=session?.world
    return {full:index.full,blend:flightBlend(camera.position.y,camera.aspect),pages:world?.current()?.keys.length,
     visible:game().terrain.tiles.size,plans:index.pages.size,handles:world?.stats().handles}
   },
   transaction(op?:number|string){
    const r=loader()
    if(op==='cancel')return r.cancel()
    if(op==='late')return r.late()
    if(op==='stop'){r.stop();return r.status()}
    return r.start(typeof op==='number'?op:undefined)
   },
   fault(mode?:Refresh['fault']){loader().fault=mode},
   advanceClock(seconds:number){return loader().advance(seconds)},
   overlay,compareMode,freezeActors:()=>game().freeze(),
   async settled(){
    await document.fonts.ready
    await Promise.all(game().terrain.pending.values())
    await game().materialQA.settled()
   },
   async reset(){
    const w=game()
    w.freeze();overlay(false);compareMode('active')
    if(!await w.go(57.8,58.1,1.438,.35))throw Error('Path unavailable')
    w.update(0,true);qa.pose('Path');await qa.settled()
   },
   pose(name:string,h=150){
    const camera=bridge.camera=ctx.camera.clone()
    if(name==='Flight'){camera.position.set(57.8,5.207+h,58.1+h/2);camera.lookAt(57.8,5.207,58.1)}
    if(name==='Ring'){camera.position.set(78.829,34.42316,-285);camera.lookAt(78.829,4.42316,-300)}
    if(name==='Bends'){camera.position.set(135,41,157);camera.lookAt(130,4,131)}
    if(name==='Quad'){camera.position.set(57.8,35.207,73.1);camera.lookAt(57.8,5.207,58.1)}
    camera.updateMatrixWorld()
    ctx.gfx.sky.position.copy(camera.position)
    return camera.position.toArray()
   },
   probe(x:number,z:number){
    const q=pathAt(x,z,5),d=q?Math.min(q.t+half-eastInset(q.s),half-q.t):null
    const hit=index.groundAt(x,z),code=ctx.ground.surface(x,z)
    const t=worn&&q&&Math.abs(q.s-51)<3&&q.t<0&&d!==null&&Math.abs(d)<1?T.MathUtils.smoothstep(d,-.12,.12):Number(code===4)
    return {x,z,hit,code,height:ctx.physics.height(x,z),sound:floorType(ctx.ground,x,z),grass:lawnAt(ctx.physics,x,z),d,weights:[1-t,t]}
   },
   section(s?:number){
    const read=(s:number)=>{
     const east=margin(s,true),west=margin(s,false),width=Math.hypot(east[0]-west[0],east[1]-west[1])
     return {s,east,west,width,courses:width/course,unit}
    }
    return s===undefined?[...new Set([...stations(true),...stations(false)])].sort((a,b)=>a-b).map(read):read(s)
   },
   bends(){
    const points=new Map<string,number[]>()
    for(const tile of index.tiles.values())for(const faces of tile.values())for(const {part,v} of faces){
     if(part.id!=='two-row')continue
     for(const [x,,z] of v){
      const q=pathAt(x,z,half+.01)
      if(!q||q.s<140||Math.abs(Math.abs(q.t)-half)>.002)continue
      points.set(x.toFixed(7)+'/'+z.toFixed(7),[x,z])
     }
    }
    const failures=[...points.values()].filter(([x,z])=>{
     const p=qa.probe(x,z)
     return p.hit?.part!=='two-row'||p.grass||p.code!==4||p.sound!=='paving'
    })
    return {count:points.size,failures}
   },
   stats(){
    return [...game().terrain.tiles.values()].filter(t=>t.mesh.geometry.userData.extra!=null).map(({key,mesh:{geometry:g}})=>({
     key,extra:g.userData.extra,triangles:g.index!.count/3,bytes:g.index!.array.byteLength+Object.values(g.attributes).reduce((a,b)=>a+b.array.byteLength,0)
    }))
   }
  }
  groundQA.set(ctx.ground,qa)
  const dispose=()=>{index.full=false;refresh?.stop();overlay(false);compareMode('active');bridge.camera=undefined}
  const unregister='__take' in window?registerCapture('ground-surfaces',{
   prepare(){game().freeze();return {revision:1}},ready:qa.settled,target:()=>[57.8,5.207,58.1],
   observe:()=>qa.probe(ctx.player.x,ctx.player.z),dispose
  }):()=>{}
  ctx.onCleanup(()=>{unregister();dispose();groundQA.delete(ctx.ground)})
  return {service:index}
 }
} satisfies Thing
