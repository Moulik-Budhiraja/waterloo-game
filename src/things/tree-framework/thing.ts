import * as T from 'three'
import type {Thing} from '../feature-modules/index.ts'
import {registerCapture} from '../capture-harness/thing.ts'
import {readAsset,loadLevel,partsFor,shapesFor,socketsFor,costFor} from '../asset-pipeline/index.ts'
import {bind,plane,registerFinish,type openMaterials} from '../material-library/index.ts'
import {woodland,type Woods} from '../../trees.ts'
import {spread,trunkRadius} from '../../canopy.ts'
import {catalogue,dimensions,habits,pose,validateGraph,type Axis} from './growth.ts'

type Row=Parameters<NonNullable<Woods['replacement']>>[0]
type Options={kind?:number,variant?:number,dbh?:number,profile?:string}
export const treeQA=new WeakMap<object,unknown>()
const key=(kind:number,variant:number)=>habits[kind]+'-'+['a','b'][variant]
const sites=new Map([[3784,[-728.98,-692.6]],[11742,[1074,-643.57]]])
const id='tree-framework'
async function load(name:string,signal:AbortSignal){
  const res=await fetch(`/assets/things/${id}/${name}/manifest.json`,{signal})
  if(!res.ok)throw Error('Missing tree '+name)
  const manifest=readAsset(await res.json())
  if(manifest.model!==name||manifest.item!==id)throw Error('Tree identity mismatch')
  const asset=await loadLevel(manifest,name,0,signal)
  try{
    const wood=asset.parts.get('stem') as T.Mesh,leaves=asset.parts.get('sprays') as T.Mesh
    const {version,frames}=JSON.parse(wood.userData.growth) as {version:number,frames:Axis[]}
    if(version!==1)throw Error('Unknown growth extension')
    validateGraph(frames)
    for(const mesh of [wood,leaves])for(const attr of ['_axis','_arc','_ring'])if(!mesh.geometry.hasAttribute(attr))throw Error('Missing '+attr)
    return {manifest,wood,leaves,frames,release:asset.release}
  }catch(e){asset.release();throw e}
}
// A two-row repeat retains a half-pitch stagger. The UV span is an integer
// number of blades, not a normalized sprite stretched to the bough length.
function mask(kind:number){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512
  const c=canvas.getContext('2d')!
  for(let y=0;y<2;y++)for(let x=-1;x<2;x++){
    c.save();c.translate((x+.5+y*.5)*256,256*y+128);c.rotate((y?1:-1)*.13)
    c.fillStyle=y?'#ededed':'white';c.beginPath()
    if(kind===0){
      for(const [u,v] of [[0,-122],[34,-65],[85,-88],[70,-38],[119,-30],[74,22],[95,54],[35,63],[0,116],[-35,63],[-95,54],[-74,22],[-119,-30],[-70,-38],[-85,-88],[-34,-65]])c.lineTo(u,v)
    }else{
      c.moveTo(0,-124);c.bezierCurveTo(117,-50,107,54,0,122);c.bezierCurveTo(-107,54,-117,-50,0,-124)
    }
    c.fill();c.strokeStyle='#b6c587';c.lineWidth=5;c.beginPath();c.moveTo(0,122);c.lineTo(0,-108);c.stroke();c.restore()
  }
  const map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.y=.5
  return map
}
function diameter(g:T.BufferGeometry){
  const ring=g.getAttribute('_ring'),axis=g.getAttribute('_axis'),arc=g.getAttribute('_arc'),p=g.getAttribute('position')
  const a=new T.Vector3(),b=new T.Vector3()
  for(let i=0;i<p.count;i++)if(!axis.getX(i)&&Math.abs(arc.getX(i)-1.3)<1e-5){
    if(ring.getX(i)===0)a.fromBufferAttribute(p,i)
    if(ring.getX(i)===.5)b.fromBufferAttribute(p,i)
  }
  return a.distanceTo(b)
}
export default {
  id:'tree-framework',requires:['material-library','asset-pipeline'],
  async setup(ctx){
    const woods=woodland.get(ctx.plan),library=ctx.get<{open:()=>ReturnType<typeof openMaterials>}>('material-library')
    if(!woods||!library)return {}
    const species=catalogue(),materials=library.open(),masks=new Map<number,T.Texture>()
    const templates=new Map<string,Awaited<ReturnType<typeof load>>>()
    const live=new Map<number,ReturnType<typeof build>>()
    const unbind=[registerFinish('tree-bark','vegetation',{roughness:.68}),registerFinish('tree-blade','vegetation',{cutout:.43})]
    const retire=(row:number)=>{live.get(row)?.dispose();live.delete(row)}
    ctx.onCleanup(()=>{
      woods.replacement=woods.retired=undefined;treeQA.delete(ctx.plan)
      live.forEach(t=>t.dispose());templates.forEach(t=>t.release());masks.forEach(m=>m.dispose())
      materials.release();unbind.forEach(fn=>fn())
    })
    async function ensure(name:string){
      if(!templates.has(name)){
        const t=await load(name,ctx.signal)
        if(ctx.signal.aborted||templates.has(name))t.release();else templates.set(name,t)
        ctx.signal.throwIfAborted()
      }
    }
    await Promise.all([ensure('upright-a'),ensure('upright-b'),materials.ready])
    const group=woods.group
    function build(e:Row,options:Options={}){
      const profile=species.resolve(options.profile??habits[options.kind??e.type])
      if(!profile)throw Error('Unknown species')
      const kind=profile.kind,name=key(kind,options.variant??e.variant),template=templates.get(name)!
      const curve=options.dbh!==undefined,d=dimensions(profile,options.dbh,curve?undefined:e.h)
      const state={instance:'survey-'+e.row},manifest=template.manifest
      const g=template.wood.geometry.clone(),l=template.leaves.geometry.clone()
      const radius=trunkRadius([e.x,e.z,e.h,e.type,e.sx,e.sz,e.turn])
      const grown=pose(template.frames,d,g,l,curve?Infinity:e.sx*spread(e.type),curve?Infinity:e.sz*spread(e.type),curve?Infinity:radius)
      const tint=new T.Color(0x928578).lerp(new T.Color([0x706256,0x81766a,0x645144][kind]),(d.lookup-3)/87)
      const wood=new T.Mesh(g,new T.MeshStandardMaterial({color:tint,side:T.DoubleSide,roughness:.68}))
      if(!masks.has(kind))masks.set(kind,mask(kind))
      const foliage=new T.Mesh(l,new T.MeshStandardMaterial({map:masks.get(kind),color:[0x759856,0x709345,0x456857][kind],alphaTest:.43,side:T.DoubleSide,roughness:.68}))
      wood.material.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          float x=vUv.x*310.+1.3*sin(vUv.y*6.+vUv.x*14.)+.7*sin(vUv.y*17.+vUv.x*22.);
          diffuseColor.rgb*=1.-.28*pow(abs(cos(x)),8.)-.12*sin(2.31*x);`)
      }
      Object.assign(wood.material,{defines:{STANDARD:'',USE_UV:''}})
      foliage.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nif(!gl_FrontFacing) diffuseColor.rgb=min(vec3(1.),diffuseColor.rgb*1.18);')}
      const handles:ReturnType<typeof bind>[]=[]
      const meshes=[wood,foliage]
      function dispose(){handles.forEach(h=>h.release());for(const m of meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
      try{
        for(const mesh of meshes){
          mesh.position.set(e.x,e.y,e.z);mesh.rotation.y=e.turn;mesh.castShadow=mesh.receiveShadow=true
          mesh.name=state.instance+(mesh===wood?'/stem':'/sprays')
          if(materials.pack)handles.push(bind(mesh,{owner:state.instance,part:mesh===wood?'stem':'sprays',family:mesh===wood?'tree-bark':'tree-blade',seed:51071+e.row,grain:[0,1],frame:plane([0,0,0],[1,0,0],[0,1,0])},materials))
        }
      }catch(error){dispose();throw error}
      return {e,meshes,dispose,frames:grown.frames,info:{row:e.row,name,yaw:e.turn,revision:1,...d,clusters:grown.clusters,maxEllipse:grown.maxEllipse,
        ringDiameter:diameter(g),exportDiameter:diameter(template.wood.geometry),bark:tint.getHexString(),foliage:foliage.material.color.getHexString(),
        parts:partsFor(manifest,state).map(p=>p.id),shapes:shapesFor(manifest,state).length,sockets:socketsFor(manifest,state).map(s=>s.id),cost:costFor(manifest,name,0,state,1)}}
    }
    function publish(e:Row,options?:Options){
      const next=build(e,options);retire(e.row);live.set(e.row,next);group.add(...next.meshes)
    }
    woods.retired=retire
    woods.replacement=e=>{
      const site=sites.get(e.row)
      if(!site||e.x!==site[0]||e.z!==site[1])return false
      if(live.get(e.row)?.e!==e)publish(e)
      return true
    }
    function observe(){return [...live.values()].map(({info,e,meshes})=>{
      const walls=(ctx.physics.outdoor.grid.at(e.x,e.z)??[]).filter(w=>w.a[0]===e.x&&w.a[1]===e.z&&w.b[0]===e.x&&w.b[1]===e.z)
      return {...info,position:[e.x,e.y,e.z],visible:meshes.map(m=>m.visible),colliders:walls.map(w=>w.r)}
    })}
    const service={registerSpecies:species.registerSpecies,tree:(row:number)=>live.get(row)?.info}
    if(['localhost','127.0.0.1'].includes(location.hostname)&&new URLSearchParams(location.search).has('qa')){
      const restore=()=>{for(const {e} of [...live.values()])publish(e)}
      let fixture:{row:number,options?:Options}|undefined
      const qa={...service,observe,restore,validateGraph,
        async replace(row:number,options:Options){
          const e=live.get(row)?.e
          if(!e)throw Error('Inactive tree '+row)
          await ensure(key(species.resolve(options.profile??'')?.kind??options.kind??e.type,options.variant??e.variant))
          if(live.get(row)?.e!==e)throw new DOMException('Retired','AbortError')
          publish(e,options)
        },
        inspect(row:number){const t=live.get(row)!;return {frames:t.frames,vertices:t.meshes.map(m=>m.geometry.getAttribute('position').array.slice())}},
        mask(row:number,wood:boolean,leaves:boolean){live.get(row)!.meshes.forEach((m,i)=>m.visible=i?leaves:wood)},
        prepare(params:unknown,seed:number){fixture=params as typeof fixture;return {params,seed}},
        async ready(name:string){
          if(name!=='ready')throw Error('Unknown tree readiness')
          woods.update(ctx.player.x,ctx.player.z,ctx.camera)
          if(fixture)await qa.replace(fixture.row,fixture.options??{})
        },
        target(name:string):[number,number,number]{const {x,y,z}=live.get(Number(name))!.e;return [x,y,z]},
        dispose(){fixture=undefined;restore()}}
      treeQA.set(ctx.plan,qa)
      if('__take' in window)ctx.onCleanup(registerCapture(id,qa))
    }
    return {service}
  }
} satisfies Thing
