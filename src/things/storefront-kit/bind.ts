import {rigidFacets} from '../level-of-detail/facets.ts'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import {assemble,supports,type Schedule} from './families.ts'
import {staging} from './state.ts'

type Handle=Awaited<ReturnType<typeof loadLevel>>
export type Host=Schedule&{floor:number,key:string,at:[number,number,number],yaw:number}
type Transfer={receipt:string,mass:number,matrix:number[],velocity:number[],ids:string[]}
type Installed={host:Host,detach:(receipt:string,velocity:number[])=>Transfer|undefined,group:T.Group,records:ReturnType<typeof assemble>,pose:(bank:number,hand:number,matrix:T.Matrix4)=>void,release:()=>void}
async function decode(model:string,signal:AbortSignal){
  const response=await fetch('/assets/things/storefront-kit/'+model+'/manifest.json',{signal})
  if(!response.ok)throw Error(model+' manifest '+response.status)
  const asset=readAsset(await response.json())
  if(asset.item!=='storefront-kit'||asset.model!==model)throw Error('Mismatched storefront')
  return loadLevel(asset,'stock',0,signal)
}

// Pair leaves by bank. Retain independent hinge-local vertices so pose
// updates never accumulate rounding or split a pair into two shadow draws.
export async function build(host:Host,glass:T.Material,signal:AbortSignal,parties?:Map<string,string>):Promise<Installed>{
  if(!host.key||!Number.isSafeInteger(host.floor)||host.floor<1||host.at.length!==3||
    ![...host.at,host.yaw].every(Number.isFinite))throw Error('Invalid storefront frame')
  const records=assemble(host),group=new T.Group()
  if(parties)records.pieces=records.pieces.filter(p=>!p.party||parties.get(p.party)===host.key)
  const sources=new Map<string,Handle>(),owned=new Set<T.BufferGeometry|T.Material>()
  const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.41,metalness:.32})
  owned.add(metal)
  group.position.set(...host.at);group.rotation.y=host.yaw
  function release(){
    group.removeFromParent()
    for(const resource of owned)resource.dispose()
    owned.clear()
  }
  try{
    const leaf=host.sliding?'slide':'swing'
    for(const model of [host.family,leaf,...(host.hood&&!records.omission?[host.hood]:[])]){
      sources.set(model,await decode(model,signal))
    }
    signal.throwIfAborted()
    const transforms=new Map<string,((m:T.Matrix4)=>void)[]>()
    const batches=new Map<string,{parent:T.Group,glass:boolean,geometries:T.BufferGeometry[]}>()
    const roots=new Map<string,T.Group>()
    for(const piece of records.pieces){
      const moving=piece.bank!==undefined,hood=piece.id.startsWith('hood-')
      const stock=sources.get(moving?leaf:hood?host.hood!:host.family)!
      const name=piece.id.replace(/^bank\d+-(left|right)-|^hood-/,'')
      const mesh=stock.parts.get(name)
      if(!(mesh instanceof T.Mesh))throw Error('Missing '+piece.id)
      const section=moving?'bank'+piece.bank:hood?'hood':'fixed'
      let root=roots.get(section)
      if(!root){
        root=new T.Group();root.name=section
        if(moving)root.position.z=records.banks[piece.bank!]
        roots.set(section,root);group.add(root)
      }
      const pane=piece.material==='glass',id=section+'/'+pane
      let batch=batches.get(id)
      if(!batch){batch={parent:root,glass:pane,geometries:[]};batches.set(id,batch)}
      // Keep the original shared vertices on opaque hardware. The glass
      // still has one independent six-vertex span per printed sheet.
      const g:T.BufferGeometry=pane&&mesh.geometry.index?mesh.geometry.toNonIndexed():mesh.geometry.clone()
      if(!pane&&!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
      owned.add(g)
      if(moving){
        const sx=piece.hand!,sz=host.inward?-1:1
        g.scale(sx,1,sz)
        g.translate(host.family==='box'?-.5*sx:0,0,0)
        // BufferGeometry.clone shares userData with the source. Opposite
        // hands built from one part must never share the hinge selector.
        g.userData={...g.userData,hand:sx}
        // Reverse winding on the references when a hinge is mirrored.
        if(sx*sz<0)for(const attr of g.index?[g.index]:Object.values(g.attributes)){
          for(let i=0;i<attr.count;i+=3)for(let k=0;k<attr.itemSize;k++){
            const a=attr.getComponent(i,k)
            attr.setComponent(i,k,attr.getComponent(i+1,k));attr.setComponent(i+1,k,a)
          }
        }
      }
      const n=g.getAttribute('position').count
      for(const a of Object.keys(g.attributes))if(a!=='position'&&a!=='normal')g.deleteAttribute(a)
      const colors=new Float32Array(n*3)
      for(let i=0;i<n;i++)mesh.material.color.toArray(colors,i*3)
      g.setAttribute('color',new T.BufferAttribute(colors,3))
      if(pane){
        // Keep one metre per UV unit, outside Lester's reserved ink field.
        const pos=g.getAttribute('position'),uv=new T.BufferAttribute(new Float32Array(n*2),2)
        for(let i=0;i<n;i++)uv.setXY(i,10+(piece.size[2]>piece.size[0]?pos.getZ(i):pos.getX(i)),pos.getY(i))
        g.setAttribute('uv',uv)
      }
      batch.geometries.push(g)
    }
    for(const {parent,glass:pane,geometries} of batches.values()){
      const g=mergeGeometries(geometries)
      owned.add(g)
      const mesh=new T.Mesh(g,pane?glass:metal)
      if(!pane)rigidFacets(mesh)
      mesh.castShadow=!pane
      mesh.receiveShadow=!pane
      parent.add(mesh)
      let offset=0
      for(const item of geometries){
        const hand=item.userData.hand
        if(hand){
          const id=parent.name+'/'+hand
          const start=offset,position=item.getAttribute('position'),normal=item.getAttribute('normal')
          const vertices=g.getAttribute('position'),normals=g.getAttribute('normal')
          const actions=transforms.get(id)??[]
          actions.push(matrix=>{
            const v=new T.Vector3()
            for(let i=0;i<position.count;i++){
              v.fromBufferAttribute(position,i).applyMatrix4(matrix)
              vertices.setXYZ(start+i,v.x,v.y,v.z)
              v.fromBufferAttribute(normal,i).transformDirection(matrix)
              normals.setXYZ(start+i,v.x,v.y,v.z)
            }
            vertices.needsUpdate=normals.needsUpdate=true
          })
          transforms.set(id,actions)
          offset+=position.count
        }
        item.dispose();owned.delete(item)
      }
    }
    function pose(bank:number,hand:number,matrix:T.Matrix4){
      const actions=transforms.get('bank'+bank+'/'+hand)
      if(!actions||!matrix.elements.every(Number.isFinite))throw Error('Invalid leaf pose')
      for(const action of actions)action(matrix)
      for(const obj of roots.get('bank'+bank)!.children)if(obj instanceof T.Mesh){
        obj.geometry.computeBoundingBox();obj.geometry.computeBoundingSphere()
      }
    }
    function detach(receipt:string,velocity:number[]){
      const hood=roots.get('hood')
      if(!receipt||!hood||!hood.parent||velocity.length!==3||!velocity.every(Number.isFinite))return
      hood.updateWorldMatrix(true,false)
      const ids=records.pieces.filter(p=>p.id.startsWith('hood-')).map(p=>p.id)
      records.pieces=records.pieces.filter(p=>!p.id.startsWith('hood-'))
      hood.removeFromParent()
      for(const f of records.faces)f.shelter=host.family!=='street'||records.pieces.find(p=>p.id===f.id)!.center[2]<0
      return {receipt,ids,velocity:[...velocity],matrix:hood.matrixWorld.toArray(),mass:host.hood==='cloth'?8:32}
    }
    return {host,group,records,pose,detach,release}
  }catch(error){release();throw error}
  finally{for(const source of sources.values())source.release()}
}

export function registry(scene:T.Scene,glass:T.Material){
  const owners=new Map<string,ReturnType<typeof make>>()
  const listeners=new Set<(event:{owner:string,type:string,error?:unknown})=>void>()
  function make(owner:string){
    const slot=staging<{fronts:Map<string,Installed>,release():void}>((type,error)=>{
      if(type==='storefrontReady')for(const f of slot.inspect().current!.fronts.values())scene.add(f.group)
      for(const fn of [...listeners])if(listeners.has(fn))try{fn({owner,type,error})}catch(e){console.error(e)}
    })
    return {slot,revision:0,signature:'',lease:undefined as ReturnType<typeof slot.start>|undefined}
  }
  function bind(owner:string,revision:number,rows:Host[]){
    const entry=owners.get(owner)??make(owner)
    const signature=JSON.stringify(rows)
    if(entry.revision===revision&&entry.signature===signature&&entry.lease)return entry.lease
    if(!owner||!Number.isSafeInteger(revision)||revision<=entry.revision||new Set(rows.map(x=>x.key)).size!==rows.length)
      throw Error('Invalid storefront revision')
    const hosts=structuredClone(rows)
    owners.set(owner,entry);entry.revision=revision;entry.signature=signature
    entry.lease=entry.slot.start(async signal=>{
      const fronts=new Map<string,Installed>()
      function release(){for(const f of fronts.values())f.release();fronts.clear()}
      try{
        const claims=hosts.flatMap(h=>assemble(h).pieces.flatMap(p=>{
          if(!p.party)return []
          const c=new T.Vector3(...p.center).applyAxisAngle(new T.Vector3(0,1,0),h.yaw).add(new T.Vector3(...h.at))
          return [{owner:h.key,party:p.party,center:c.toArray(),size:p.size}]
        }))
        const parties=new Map(supports(claims).map(p=>[p.party,p.owner]))
        for(const host of hosts)fronts.set(host.key,await build(host,glass,signal,parties))
        return {fronts,release}
      }catch(error){release();throw error}
    })
    return entry.lease
  }
  return {bind,installed:(owner:string)=>owners.get(owner)?.slot.inspect().current?.fronts,
    subscribe(fn:Parameters<typeof listeners.add>[0]){listeners.add(fn);return ()=>listeners.delete(fn)},
    dispose(){for(const v of owners.values())v.slot.dispose();owners.clear();listeners.clear()}}
}
