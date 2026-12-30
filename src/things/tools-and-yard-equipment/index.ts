import {Box3,Vector3,Matrix4,Triangle,Mesh,Color,MeshStandardMaterial} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {define,fit,type Definition,type Room,type Vec} from '../furniture-asset-contract/index.ts'
import {costFor,loadLevel} from '../asset-pipeline/index.ts'
import {bind,openMaterials,bucket} from '../material-library/index.ts'
import {createInventory,bin,itemId} from '../inventory-and-ownership/index.ts'

export const owner='tools-and-yard-equipment'
export const catalogue=Object.freeze('hammer driver wrench pliers saw drill ladder push rider blower trimmer chainsaw rake spade shovel snow hose barrow'.split(' '))
export const root='/assets/things/'+owner+'/'
export type Conditions={gap?:number,exit?:boolean,width?:number,height?:number,depth?:number,working?:boolean,
  obstacles?:Room['obstacles'],backing?:boolean[],floor?:boolean,glass?:boolean,rods?:number,rights?:boolean,childRights?:boolean,
  slot?:'deep'|'wire',types?:string[],connected?:boolean}
export const identity={center:[0,0,0] as Vec,rotation:[0,0,0,1] as [number,number,number,number]}
export function roomFor(c:Conditions):Room{
  return {instance:'preview',support:{id:'floor',pose:identity,ancestors:[],gap:p=>p[1]+(c.gap??0)/1000},
    obstacles:c.obstacles??[],connected:c.connected??true,required:['operate'],route:(_p,_s,side)=>side==='entry'||c.exit!==false}
}
export function rackRoom(model:string){
  const room=roomFor({})
  const backing=model==='wire'?-.20:-.25
  room.support.gap=([,y,z])=>model!=='tub'&&y>.8?Math.abs(z-backing):y
  return room
}
export function plan(d:Definition,c:Conditions={}){
  const room=roomFor(c),result=fit(d,identity,room)
  const m=d.asset.model,[w,h,z]=d.data.size
  const envelope=c.working&&m==='snow'?[540,1050,1350]:c.working&&m==='ladder'?[500,1120,700]:[w,h,z]
  const reasons=[...result.reasons]
  if((c.gap??0)<0)reasons.push('penetration')
  if(envelope.some((n,i)=>n>([c.width,c.height,c.depth][i]??Infinity)))reasons.push('clearance')
  if(c.types&&!c.types.includes(d.data.family))reasons.push('type')
  if(c.rights===false)reasons.push('permission')
  const shaft=['rake','spade','shovel'].includes(m)
  const clips=shaft&&c.backing?.[0]&&c.backing[1]&&d.data.dryGrams<=10000
  const support=shaft?clips?'clips':'cradle':['hammer','driver','wrench','pliers','saw','drill'].includes(m)?'tray':m==='hose'?'shelf':'floor'
  if(!clips&&c.floor===false)reasons.push('support')
  return {ok:!reasons.length,reasons,support:reasons.length?null:support,envelope,points:result.points,
    grips:result.sockets.filter(s=>s.id.startsWith('palm')).map(s=>s.center),
    bearings:result.sockets.filter(s=>d.data.bearings.includes(s.id)).map(s=>s.center)}
}
export function store(c:Conditions,d:Definition){
  const depth=c.slot==='wire'?320:420
  const volume=560*280*390,limit=840*360*depth*.6
  const fits=(size:number[],inside:number[])=>size.every((n,i)=>n+(i===1?5:10)<=inside[i])
  const ok=fits([560,280,390],[840,360,depth])&&volume<=limit&&fits(d.data.size,[500,240,330])&&
    (c.slot!=='wire'||(c.rods??0)>=2)&&(!c.types||c.types.includes(d.data.family))&&
    d.data.dryGrams<=12000*.8&&1400+d.data.dryGrams<=20000*.8
  const inv=createInventory(),id=(k:string)=>itemId(owner,k)
  if(ok)inv.register(owner,1,{units:[
    {key:'rack',owner:'G',place:{city:'Kitchener',level:0,room:'garage',anchor:'slab',support:'floor',xyz:[0,0,0],q:[0,0,0,1]},
      def:{kind:'rack',size:[920,940,460],mass:10500,bins:{low:bin([840,360,depth],20000,16)}}},
    {key:'tub',owner:'G',place:{parent:id('rack'),slot:'low',position:'0'},def:{kind:'tub',size:[560,280,390],mass:1400,hands:2,bins:{main:bin([500,240,330],12000,16)}}},
    {key:'drill',owner:'G',place:{parent:id('tub'),slot:'main',position:'0'},def:{kind:d.data.family,size:d.data.size,mass:d.data.dryGrams,hands:d.data.hands}}
  ]})
  return {ok,volume,limit,gross:inv.get(id('rack'))?.gross,visible:true,
    withdraw:ok&&!c.glass&&c.exit!==false&&c.connected!==false&&c.rights!==false,
    drillAccess:ok&&c.childRights!==false&&c.rights!==false&&!c.glass&&360-280>=d.data.size[1]+5}
}

export async function prepare(model:string,signal:AbortSignal,materials:ReturnType<typeof openMaterials>,accent=0,wear=0){
  if(!catalogue.includes(model))throw Error('Unknown model')
  const response=await fetch(root+model+'/manifest.json',{signal})
  if(!response.ok)throw Error('manifest '+response.status)
  const {asset,extension}=await response.json()
  signal.throwIfAborted()
  const result=define(asset,extension)
  if(!result.ok)throw Error(JSON.stringify(result.errors))
  const d=result.definition
  if(d.asset.model!==model||d.asset.item!==owner)throw Error('Wrong manifest')
  const cost=costFor(d.asset,'base',0,{instance:model},1)
  const level=await loadLevel(d.asset,'base',0,signal)
  let packed:Mesh<import('three').BufferGeometry,MeshStandardMaterial>|undefined,finish:ReturnType<typeof bind>|undefined
  function release(){
    finish?.release()
    if(packed){packed.removeFromParent();packed.geometry.dispose();(packed.material as MeshStandardMaterial).dispose()}
    level.release()
  }
  try{
    signal.throwIfAborted()
    const colour=new Color(['#ce3921','#236353','#cd922b','#365b83'][Math.floor(accent*4)])
    // Keep spans into the packed index. A guard or the handle touching a
    // target must never substitute for the named cutting edge.
    const spans=new Map<string,[number,number]>()
    function touches(part:string,bounds:Box3){
      const span=spans.get(part)
      if(!span||!packed)return false
      const {geometry}=packed,index=geometry.index,vertices=geometry.getAttribute('position')
      const triangle=new Triangle()
      packed.updateWorldMatrix(true,false)
      for(let i=span[0];i<span[1];i+=3){
        triangle.setFromAttributeAndIndices(vertices,index?.getX(i)??i,index?.getX(i+1)??i+1,index?.getX(i+2)??i+2)
        triangle.a.applyMatrix4(packed.matrixWorld);triangle.b.applyMatrix4(packed.matrixWorld);triangle.c.applyMatrix4(packed.matrixWorld)
        if(bounds.intersectsTriangle(triangle))return true
      }
      return false
    }
    function pose(t:number,spin=0,tip=0){
      if(!(t>=0&&t<=1))throw Error('Invalid joint fraction')
      const geometries:import('three').BufferGeometry[]=[]
      spans.clear()
      let offset=0
      for(const [key,node] of level.parts){
        const pivot=new Vector3(...d.asset.parts.find(p=>p.id===key)!.pivot)
        const matrix=new Matrix4()
        function rotate(axis:'X'|'Y'|'Z',angle:number,p=pivot){
          const r=new Matrix4()[('makeRotation'+axis) as 'makeRotationX'](angle)
          matrix.makeTranslation(p.x,p.y,p.z).multiply(r).multiply(new Matrix4().makeTranslation(-p.x,-p.y,-p.z))
        }
        if(/^(wheel|front|rear)\d/.test(key))rotate('X',-spin/Math.max(.01,pivot.y))
        if(model==='pliers'&&key!=='pin')rotate('Z',(key.startsWith('jaw')?1:-1)*t*.12)
        if(key==='slider')matrix.makeTranslation(-.022*t,0,0)
        if(key==='chuck'||key==='auger'||key==='axle')rotate('X',spin||t*1.3)
        if(key==='steering'||key==='chute'||key==='hub'||key==='line')rotate('Y',spin||t*.55)
        if(key==='cover'&&t===1)continue
        if(model==='ladder'&&key!=='cap'&&key!=='latch'){
          const sign=key.startsWith('rear')||key==='brace'?-1:1
          matrix.set(1,0,0,0, 0,1-.051*t,0,0, 0,-sign*.28*t/1.18,1,sign*.28*t, 0,0,0,1)
        }
        if(model==='ladder'&&['cap','latch'].includes(key))matrix.makeTranslation(0,-.06*t,0)
        if(model==='snow'){
          if(key==='bar')matrix.set(1,0,0,0,0,1+.18*t/.485,0,-.365*.18*t/.485,0,1.066*t/.485,1,-.365*1.066*t/.485,0,0,0,1)
          if(key==='left'||key==='right')matrix.makeTranslation(0,.18*t,1.081*t)
        }
        if(model==='barrow'&&key!=='wheel')rotate('X',-.322*t-tip,new Vector3(0,.154,-.536))
        const start=offset
        node.traverse(o=>{
          if(!(o instanceof Mesh))return
          const g=o.geometry.clone().applyMatrix4(matrix)
          const colors=g.getAttribute('color')
          if(colors)for(let i=0;i<colors.count;i++)if(colors.getX(i)>.5&&colors.getY(i)<.09)colors.setXYZ(i,colour.r,colour.g,colour.b)
          offset+=g.index?.count??g.getAttribute('position').count
          geometries.push(g)
        })
        spans.set(key,[start,offset])
      }
      const geometry=mergeGeometries(geometries)
      for(const g of geometries)g.dispose()
      if(!packed){
        const material=new MeshStandardMaterial({vertexColors:true,roughness:.37})
        packed=new Mesh(geometry,material)
        packed.castShadow=packed.receiveShadow=true
        finish=bind(packed,{owner,part:model,family:'metals',wear:bucket(Math.floor(100*wear)),metalness:.26,roughness:.37},materials)
      }else{packed.geometry.dispose();packed.geometry=geometry}
      const bounds=new Box3().setFromObject(packed,true)
      return bounds.getSize(new Vector3()).multiplyScalar(1000).toArray()
    }
    const measured=pose(0)
    return {d,measured,cost,pose,touches,mesh:packed!,release}
  }catch(e){release();throw e}
}
