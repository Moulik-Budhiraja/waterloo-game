import {Group,InstancedMesh,Matrix4,Mesh,type MeshStandardMaterial} from 'three'
import type {Room} from '../../room.ts'
import type {BuildingRooms} from '../campus-room-registry/index.ts'
import {costFor,loadLevel,partsFor,readAsset,shapesFor,socketsFor} from '../asset-pipeline/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {freeze} from '../placement-data/decode.ts'
import {parent,frames,resolveDoor,standard,westFrames} from './inventory.ts'
import {floorSurvey,site,type Mark} from './floor.ts'
import {bearing,railBarrier} from './support.ts'
import type {atlas} from './print.ts'
import {lettering,printFace,table} from './ink.ts'
import {artwork,panelFace,type Substitute} from './maps.ts'
import {direction,departments} from './layout.ts'
import type {Environment,Fixture} from './render.ts'

type Retain=(release:()=>void)=>void
type Stock='plate'|'strip'|'panel'|'paper'|'shoe'|'rail'
type Placed={m:Mark,id:string,transform:Matrix4}
type PageSet=ReturnType<typeof artwork>&{refs:number}
const pages=new WeakMap<Room,Map<string,PageSet>>()

// Hold one immutable pair of linework pages through a healthy refresh.
// Test substitutions live in the spare channels and never edit a live page.
function acquire(r:Room,marks:Mark[],revision:string,retain:Retain,font:Parameters<typeof artwork>[2],test?:Substitute){
  let cache=pages.get(r)
  if(!cache)pages.set(r,cache=new Map())
  const key=revision+'/'+(['first','last','rotated','rectangle'].includes(test??'')?test:'base')
  let value=cache.get(key)
  if(!value)cache.set(key,value={...artwork(r,marks,font,key.endsWith('base')?undefined:test),refs:0})
  value.refs++
  retain(()=>{
    if(--value.refs===0){
      cache.delete(key)
      for(const t of value.textures)t.dispose()
    }
  })
  return value
}
function substitute(m:Mark,f:Fixture){
  const s=m.site
  switch(f.wayfinding){
    case 'department':{
      const kept=departments(parent,[{parent,id:'math',level:1,kind:'reception',date:'2026-12-20',
        width:.6,height:.12,distance:1}])
      if(!kept.length)throw Error('Unallocated strip')
      m.kind='department';m.text='Mathematics';s.width=.6;s.height=.12
      break
    }
    case 'washroom':case 'stair':
      m.kind=f.wayfinding;m.text=m.kind==='stair'?'Stair A':'Washroom';s.width=.24;s.height=.122
      break
    case 'paper':
      m.kind='paper';m.text='DC';s.width=.279;s.height=.216
      break
    case 'first':case 'last':m.kind='directory';m.text='Test directory';break
  }
}
function source(m:Mark):Stock{
  return m.kind==='directory'||m.kind==='plan'?'panel':m.kind==='department'?'strip':m.kind==='paper'?'paper':'plate'
}
function paperRoute(f?:Fixture){
  const incoming={from:'entry',to:'fork',level:1,open:true,destination:'fork'}
  const outgoing={from:'fork',to:'link',level:1,open:!f?.closed,destination:'DC'}
  const reverse={from:'link',to:'fork',level:1,open:true,destination:'fork'}
  return direction(incoming,outgoing,reverse,'DC',f?.degrees??90)
}

export async function wayfinding(env:Environment,r:Room,h:BuildingRooms,group:Group,text:Awaited<ReturnType<typeof atlas>>,
  materials:Materials,signal:AbortSignal,retain:Retain,own:Retain,test?:Fixture){
  const {marks,gaps}=floorSurvey(r,h)
  if(gaps.length)throw Error('Unresolved DC sites '+gaps.join(', '))
  for(const f of westFrames){
    const row=resolveDoor(r,h,f)
    marks.push({key:f.opening,kind:'room',text:row.number!,room:row.id,door:f.door,evidence:row.evidence,
      anchor:[f.x,f.frameZ],site:site(f.x,f.z,f.normal*Math.PI/2)})
  }
  const hall=resolveDoor(r,h,frames[0])
  const directoryMarks:Mark[]=[...marks,{key:frames[0].opening,kind:'room',text:hall.number!,room:hall.id,
    anchor:[frames[0].x,frames[0].frameZ],site:site(frames[0].x,frames[0].z,-Math.PI/2)}]
  const font=await fetch('/assets/things/room-plates/inter.json',{signal})
  if(!font.ok)throw Error('Missing DC print outlines')
  signal.throwIfAborted()
  const {textures,metadata,annotations}=acquire(r,directoryMarks,h.revision,retain,await font.json(),test?.wayfinding)
  for(const t of textures)env.renderer.initTexture(t)
  const batches=new Map<Stock,Placed[]>()
  const add=(key:Stock,p:Placed)=>{
    if(!batches.has(key))batches.set(key,[])
    batches.get(key)!.push(p)
  }
  const route=paperRoute(test)
  for(const m of marks){
    if(test?.wayfinding&&m.key==='plan-1818')substitute(m,test)
    if(m.kind==='paper'&&!route)continue
    const {x,z,a,clamp}=m.site,id=parent+'/1/'+m.key+'/corridor'
    const transform=new Matrix4().makeRotationY(a).setPosition(x,1.53,z)
    add(source(m),{m,id,transform})
    if(m.site.rail!==undefined&&m.kind==='plan'){
      const beam=transform.clone().multiply(new Matrix4().makeTranslation(m.site.rail,-.073,-.039))
      add('rail',{m,id,transform:beam})
    }
    if(clamp){
      const foot=transform.clone().multiply(new Matrix4().makeTranslation(0,0,-.009))
      if(clamp<0)foot.multiply(new Matrix4().makeRotationZ(Math.PI))
      add('shoe',{m,id,transform:foot})
    }
  }
  const syncers:((removed:Set<string>)=>void)[]=[]
  type Cost=ReturnType<typeof costFor>
  const rows:{
    id:string,door:string,opening:string,side:string,corridor:string,support:string,room:string|null,parent:string,
    level:number,header:string,number:string,kind:Mark['kind'],anchor:Mark['anchor'],art?:ReturnType<typeof panelFace>,
    entries?:string[][],turn?:string,evidence:string[],standard:typeof standard,mount:NonNullable<ReturnType<typeof bearing>>,
    dimensions:number[],revision:string,variant:string,parts:ReturnType<typeof partsFor>,cost:Cost,medium:Cost,
    accessible:boolean|null,domes:number,raised:boolean,clamp:number
  }[]=[]
  let geometry=0,downloads=0,bytes=2*5592404,calls=0,triangles=0
  const {library}=env
  for(const [stock,items] of batches){
    const response=await fetch('/assets/things/room-plates/'+stock+'/manifest.json',{signal})
    if(!response.ok)throw Error('DC '+stock+' manifest '+response.status)
    const asset=readAsset(await response.json())
    if(asset.item!=='room-plates'||asset.model!==stock)throw Error('DC stock mismatch')
    const model=await loadLevel(asset,'printed',0,signal)
    own(model.release)
    signal.throwIfAborted()
    const cost=costFor(asset,'printed',0,{instance:stock},1)
    downloads+=cost.downloadBytes
    triangles+=cost.triangles*items.length
    calls+=cost.colourDraws
    const fields=items.map(({m,id})=>{
      const state={instance:id},parts=partsFor(asset,state),sockets=socketsFor(asset,state)
      if(parts.length!==1||sockets.length!==1||sockets[0].id!=='mount'||sockets[0].center.some(Boolean)||
        shapesFor(asset,state).length)throw Error('Bad fitting '+id)
      if(stock==='shoe'||stock==='rail'){
        if(stock==='rail'){
          const barrier=railBarrier(r,m.site)
          syncers.push(removed=>barrier(!removed.has(id)))
          retain(()=>barrier(false))
        }
        const plate=rows.find(row=>row.id===id)!
        plate.parts.push({...parts[0],part:stock,id:stock,pivot:stock==='rail'?[.15,-.073,-.039]:[0,0,-.009]})
        return {ink:[],icon:0}
      }
      const mount=bearing(r,m.site)
      if(!mount)throw Error('Lost bearing '+m.key)
      const art=stock==='panel'?panelFace(r,m,m.key==='plan-1818'?test?.wayfinding:undefined,annotations):undefined
      const entries=art&&m.kind==='directory'?metadata.find(d=>d.page===art.page-4)?.rows:undefined
      rows.push({id,door:m.door??m.key,opening:m.key,side:'corridor',corridor:m.landing??m.key,
        support:'dc-1/'+(m.site.rail===undefined?m.key:'rail-1805'),room:m.room??null,parent,level:1,header:'DC',number:m.text,
        kind:m.kind,anchor:m.anchor,art,entries,turn:m.kind==='paper'?route?.turn:undefined,
        evidence:m.evidence??[standard.plan],standard,mount,dimensions:asset.sources[0].dimensions.map(v=>v*1000),
        revision:h.revision,variant:'printed',parts,cost,medium:cost,accessible:m.accessible??null,
        domes:0,raised:false,clamp:m.site.clamp??0})
      return art?{art,ink:[],icon:0}:lettering(text,m,route?.turn)
    })
    const data=stock==='shoe'||stock==='rail'?undefined:table(fields)
    if(data){
      bytes+=data.texture.image.data.byteLength
      retain(()=>data.texture.dispose())
      env.renderer.initTexture(data.texture)
    }
    model.scene.updateMatrixWorld()
    model.scene.traverse(o=>{
      if(!(o instanceof Mesh))return
      const mat:MeshStandardMaterial=o.material.clone(),slot=mat.name
      const mesh=new InstancedMesh(o.geometry,mat,items.length)
      mesh.name='DC '+stock+' / '+slot
      mesh.receiveShadow=true
      group.add(mesh)
      retain(()=>{mesh.removeFromParent();mesh.dispose();mat.dispose()})
      geometry+=mesh.instanceMatrix.array.byteLength+o.geometry.index.array.byteLength
      for(const attr of Object.values(o.geometry.attributes) as {array:{byteLength:number}}[])geometry+=attr.array.byteLength
      const matrices=items.map(({transform})=>transform.clone().multiply(o.matrixWorld))
      const off=new Matrix4().makeScale(0,0,0)
      const sync=(removed:Set<string>)=>{
        items.forEach(({id},i)=>mesh.setMatrixAt(i,removed.has(id)?off:matrices[i]))
        mesh.instanceMatrix.needsUpdate=true
      }
      sync(new Set())
      syncers.push(sync)
      const family=slot==='support'||slot==='fastener'?'metals':stock==='paper'&&slot==='insert'?'fabric':'plastics'
      const binding=library.bind(mesh,{owner:parent+'/1/'+stock,part:slot,family:library.describe(family).family,
        frame:library.plane([0,0,0],[1,0,0],[0,1,0]),metalness:0,roughness:mat.roughness,
        wear:'used',seed:12345,...(slot==='tape'?{opacity:.42}:{})},materials)
      own(binding.release)
      if(slot==='insert'&&data)printFace(mat,stock,text.texture,data,textures)
    })
  }
  return {rows:rows.map(row=>freeze(row)),geometry,downloads,bytes:bytes+geometry,calls,triangles,
    sync:(removed:Set<string>)=>syncers.forEach(sync=>sync(removed))}
}
