import {bind,scope} from '../performance-budget/index.ts'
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
import {checkLink,guide,sheetFor,signId,standardFor,type Schedule} from './campus.ts'
import {artwork,campusPlans,campusPanel,panelFace,type Substitute} from './maps.ts'
import {direction,departments} from './layout.ts'
import type {Environment,Fixture} from './render.ts'

type Retain=(release:()=>void)=>void
type Stock='plate'|'strip'|'panel'|'paper'|'shoe'|'rail'
type Placed={m:Mark,id:string,transform:Matrix4}
type PageSet=ReturnType<typeof artwork>&{refs:number,bytes:number}
const pages=new WeakMap<Room,Map<string,PageSet>>()

// Hold one immutable pair of linework pages through a healthy refresh.
// Test substitutions live in the spare channels and never edit a live page.
function acquire(r:Room,marks:Mark[],revision:string,retain:Retain,font:Parameters<typeof artwork>[2],test?:Substitute,sheet?:Schedule){
  let cache=pages.get(r)
  if(!cache)pages.set(r,cache=new Map())
  const key=revision+'/'+(['first','last','rotated','rectangle'].includes(test??'')?test:'base')
  let value=cache.get(key)
  if(!value){
    const pages=sheet?campusPlans(r,marks,font,sheet.code):artwork(r,marks,font,key.endsWith('base')?undefined:test)
    const bytes=pages.textures.reduce((sum,t)=>sum+t.image.data.byteLength/1048576*1398101,0)
    cache.set(key,value={...pages,refs:0,bytes})
  }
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

function campusMarks(r:Room,h:BuildingRooms,sheet:Schedule):Mark[]{
  return sheet.faces.map(face=>{
    const {key,kind,anchor,site,text}=face
    if(face.link&&!checkLink(r,face))throw Error('Changed route '+face.link)
    const m:Mark={key,kind,anchor,site,text,face,evidence:[face.link==='EIT-DC'?guide:'game/'+sheet.block+'/'+sheet.level+'/'+key]}
    if(face.numbered){
      const hit=h.find(text,r.level)
      if(hit.status!=='found'||hit.record.parent!==sheet.parent||hit.record.number!==text||
        hit.record.retired||!hit.record.levels.includes(r.level))throw Error('Changed identity '+key)
      m.room=hit.record.id
      m.evidence=hit.record.evidence
    }
    return m
  })
}
export async function wayfinding(env:Environment,r:Room,h:BuildingRooms,group:Group,text:Awaited<ReturnType<typeof atlas>>,
  materials:Materials,signal:AbortSignal,retain:Retain,own:Retain,test?:Fixture){
  const sheet=sheetFor(r)
  const owner=sheet?.parent??parent,code=sheet?.code??'DC'
  const finish=sheet?standardFor(sheet):standard
  const {marks,gaps}=sheet?{marks:campusMarks(r,h,sheet),gaps:[]}:floorSurvey(r,h)
  if(gaps.length)throw Error('Unresolved DC sites '+gaps.join(', '))
  if(!sheet)for(const f of westFrames){
    const row=resolveDoor(r,h,f)
    marks.push({key:f.opening,kind:'room',text:row.number!,room:row.id,door:f.door,evidence:row.evidence,
      anchor:[f.x,f.frameZ],site:site(f.x,f.z,f.normal*Math.PI/2)})
  }
  const hall=sheet?undefined:resolveDoor(r,h,frames[0])
  const change=test?.change
  const edition=h.revision+(change?'/'+change.epoch:'')
  const directoryMarks:Mark[]=!hall?marks:[...marks,{key:frames[0].opening,kind:'room',text:change?.display===null?'':change?.display??hall.number!,
    room:change?'private-first':hall.id,
    anchor:[frames[0].x,frames[0].frameZ],site:site(frames[0].x,frames[0].z,-Math.PI/2)}]
  async function linework(){
    if(!marks.some(m=>m.kind==='plan'||m.kind==='directory'))return {textures:[],metadata:[],annotations:[],bytes:0}
    const font=await fetch('/assets/things/room-plates/inter.json',{signal})
    if(!font.ok)throw Error('Missing print outlines')
    const outlines=await font.json()
    signal.throwIfAborted()
    return acquire(r,directoryMarks,edition,retain,outlines,test?.wayfinding,sheet)
  }
  const {textures,metadata,annotations,bytes:pages}=await linework()
  signal.throwIfAborted()
  for(const t of textures){
    bind('room-plates',t,'pages')
    if(t.image.data.byteLength){
      env.renderer.initTexture(t)
      // CPU linework is disposable. Context loss invalidates this entire
      // generation and restoration redraws from the verified input.
      t.image.data=new Uint8Array()
    }
  }
  const batches=new Map<Stock,Placed[]>()
  const add=(key:Stock,p:Placed)=>{
    if(!batches.has(key))batches.set(key,[])
    batches.get(key)!.push(p)
  }
  const route=paperRoute(test)
  for(const m of marks){
    if(test?.wayfinding&&m.key==='plan-1818')substitute(m,test)
    if(!sheet&&m.kind==='paper'&&!route)continue
    const {x,z,a,clamp}=m.site,id=sheet?signId(sheet,m.face!):parent+'/1/'+m.key+'/corridor'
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
    entries?:string[][],turn?:string,link?:string,evidence:string[],standard:typeof finish,mount:NonNullable<ReturnType<typeof bearing>>,
    dimensions:number[],revision:string,variant:string,parts:ReturnType<typeof partsFor>,cost:Cost,medium:Cost,
    accessible:boolean|null,domes:number,raised:boolean,clamp:number
  }[]=[]
  let geometry=0,downloads=0,bytes=pages,calls=0,triangles=0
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
      const art=stock!=='panel'?undefined:sheet?campusPanel(r,m,marks):panelFace(r,m,m.key==='plan-1818'?test?.wayfinding:undefined,annotations)
      const entries=art&&m.kind==='directory'?metadata.find(d=>d.page===art.page-4)?.rows:undefined
      rows.push({id,door:m.door??m.key,opening:m.key,side:m.face?.side??'corridor',corridor:m.landing??m.key,
        support:sheet?id+'/support':'dc-1/'+(m.site.rail===undefined?m.key:'rail-1805'),room:m.room??null,parent:owner,level:r.level,header:code,number:m.text,
        kind:m.kind,anchor:m.anchor,art,entries,link:m.face?.link,turn:m.kind==='paper'?m.face?.turn??route?.turn:undefined,
        evidence:m.evidence??[finish.plan],standard:finish,mount,dimensions:asset.sources[0].dimensions.map(v=>v*1000),
        revision:edition,variant:'printed',parts,cost,medium:cost,accessible:m.accessible??null,
        domes:0,raised:false,clamp:m.site.clamp??0})
      return art?{art,ink:[],icon:0}:lettering(text,m,m.face?.turn??route?.turn,code,r.level)
    })
    const data=stock==='shoe'||stock==='rail'?undefined:scope('room-plates','compose',()=>table(fields))
    if(data){
      bind('room-plates',data.texture,'ink')
      bytes+=data.texture.image.data.byteLength
      retain(()=>data.texture.dispose())
      env.renderer.initTexture(data.texture)
    }
    model.scene.updateMatrixWorld()
    model.scene.traverse(o=>{
      if(!(o instanceof Mesh))return
      const mat:MeshStandardMaterial=o.material.clone(),slot=mat.name
      const mesh=new InstancedMesh(o.geometry,mat,items.length)
      if(sheet&&slot==='insert'&&stock!=='paper')mat.color.setHex(sheet.bg)
      mesh.name=code+' '+stock+' / '+slot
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
      const binding=library.bind(mesh,{owner:owner+'/'+r.level+'/'+stock,part:slot,family:library.describe(family).family,
        frame:library.plane([0,0,0],[1,0,0],[0,1,0]),metalness:0,roughness:mat.roughness,
        wear:'used',seed:12345,...(slot==='tape'?{opacity:.42}:{})},materials)
      own(binding.release)
      if(slot==='insert'&&data)printFace(mat,stock,text.texture,data,textures,sheet?.fg)
    })
  }
  return {pages,pageKey:textures[0],rows:rows.map(row=>freeze(row)),geometry,downloads,bytes:bytes+geometry,calls,triangles,
    sync:(removed:Set<string>)=>syncers.forEach(sync=>sync(removed))}
}
