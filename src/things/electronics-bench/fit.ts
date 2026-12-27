import {BufferAttribute,BufferGeometry,Color,Matrix4,Mesh,Object3D,Quaternion,Vector3 as V} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {digits as numerals,beacon} from './beacon.ts'
import {framePart,partUsed} from './product.ts'
import {iron} from './index.ts'
import type {Status} from '../crafting-system/index.ts'

export async function load(signal:AbortSignal){
  const url='/assets/things/electronics-bench/'
  const [res,manifest]=await Promise.all(['instruments.glb','manifest.json'].map(path=>fetch(url+path,{signal})))
  const bytes=await res.arrayBuffer(),meta=await manifest.json()
  const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('')
  if(hash!==meta.sha256)throw Error('Instrument digest')
  signal.throwIfAborted()
  const {scene}=await new GLTFLoader().parseAsync(bytes,'')
  const meshes=new Map<string,Mesh>()
  scene.traverse(o=>{if(o instanceof Mesh)meshes.set(o.name,o)})
  const materials=new Set([...meshes.values()].flatMap(m=>m.material))
  return {meshes,dispose(){
    for(const m of meshes.values())m.geometry.dispose()
    for(const material of materials)material.dispose()
  }}
}
export type Kit=Awaited<ReturnType<typeof load>>

const axis=new V(0,1,0)
// A circular arc with 48 equal chords. Solve for the angle, not a scale,
// so the slack changes with the distance from the ferrule to the guide.
export function cable(end:V){
  const start=new V(-.31,1.073,-.081),u=end.clone().sub(start),distance=u.length()
  u.normalize()
  const side=new V(end.z*3,.6-end.z,-1)
  side.addScaledVector(u,-side.dot(u)).normalize()
  let lo=0,hi=Math.PI/48
  for(let i=0;i<28;i++){
    const a=(lo+hi)/2
    if(.025*Math.sin(48*a)/Math.sin(a)>distance)lo=a
    else hi=a
  }
  const point=start.clone()
  return Array.from({length:48},(_,i)=>{
    const angle=(47-2*i)*hi,d=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(side,Math.sin(angle))
    const m=new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(axis,d)).setPosition(point)
    point.addScaledVector(d,.025)
    return m
  })
}
// Keep all added deck parts in the existing bed draw. The immutable Blender
// vertex ranges are the bind pose; only moving ranges get rewritten.
export function fit(root:Object3D,kit:Kit){
  const part=(id:string)=>root.getObjectByName('part__'+id+'__workshop__l0') as Mesh
  const bed=part('bed'),head=part('head'),control=part('control'),stock=part('stock'),product=part('product')
  const initial=bed.geometry,original=control.position.x
  const ironHead=head.geometry
  // Reuse the authored test probe on the same tool socket for the last
  // two continuity strokes. Its tip is at the original (0,1,0) landmark.
  const probeHead=kit.meshes.get('probe')!.geometry.clone().translate(.202,.074,-.19)
  probeHead.setAttribute('uv',new BufferAttribute(new Float32Array(probeHead.attributes.position.count*2).fill(.25),2))
  const positions:number[]=[],normals:number[]=[],colors:number[]=[],uv:number[]=[],indices:number[]=[]
  const groups=new Map<string,{start:number,mesh:Mesh}>()
  function append(name:string,mesh:Mesh){
    const start=positions.length/3,{position:p,normal:n,color:c}=mesh.geometry.attributes
    groups.set(name,{start,mesh})
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i),p.getY(i),p.getZ(i));normals.push(n.getX(i),n.getY(i),n.getZ(i))
      colors.push(c.getX(i),c.getY(i),c.getZ(i))
      const metal=c.getX(i)>.45&&c.getZ(i)>=c.getX(i)
      uv.push((metal?.75:.25)+p.getX(i)*.2,.25+(p.getY(i)-.85)*.18)
    }
    const index=mesh.geometry.index
    for(let i=0;i<(index?.count??p.count);i++)indices.push(start+(index?index.getX(i):i))
  }
  append('bed',bed)
  for(const [name,m] of kit.meshes)if(!['switchcap','light','cord','case','patch'].includes(name))append(name,m)
  for(let i=0;i<48;i++)append('cord'+i,kit.meshes.get('cord')!)
  const geometry=new BufferGeometry()
  for(const [key,values] of Object.entries({position:positions,normal:normals,color:colors,uv}))
    geometry.setAttribute(key,new BufferAttribute(new Float32Array(values),key==='uv'?2:3))
  geometry.setIndex(indices)
  bed.geometry=geometry
  control.position.x=.37
  const {position,normal,color}=geometry.attributes,v=new V()
  const dark=new Color(0x182d28)
  function move(name:string,m?:Matrix4){
    const {start,mesh}=groups.get(name)!,{position:p,normal:n}=mesh.geometry.attributes
    for(let i=0;i<p.count;i++){
      if(m)v.fromBufferAttribute(p,i).applyMatrix4(m)
      else v.set(0,.914,.155)
      position.setXYZ(start+i,v.x,v.y,v.z)
      if(m){v.fromBufferAttribute(n,i).transformDirection(m);normal.setXYZ(start+i,v.x,v.y,v.z)}
    }
    position.needsUpdate=normal.needsUpdate=true
  }
  const rest=new Matrix4()
  let lastReading='',lastPose='',lastMarks='',hadIron=true
  function display(text:string){
    if(lastReading===text)return
    lastReading=text
    const digits=text.split(' ')[0].replace('.','')
    for(const [name,{start,mesh}] of groups){
      if(!/^d\ds\d$|^decimal$|^volts$|^ohms$|^receive$/.test(name))continue
      const lit=name==='receive'?text.endsWith(' link'):name==='decimal'?text.includes('.'):name==='volts'?text.endsWith('V'):name==='ohms'?text.endsWith('Ω'):
        numerals[digits[Number(name[1])]]?.[Number(name[3])]==='1'
      const c=mesh.geometry.attributes.color
      for(let i=0;i<c.count;i++){
        if(lit)v.fromBufferAttribute(c,i)
        else v.set(dark.r,dark.g,dark.b)
        color.setXYZ(start+i,v.x,v.y,v.z)
      }
    }
    color.needsUpdate=true
  }
  const tip=()=>head.localToWorld(new V(0,1,0))
  function pose(job:Status|undefined,gap:number){
    const p=job?iron(job.elapsed,job.total):{x:.39,y:.96,z:0,tilt:0}
    head.rotation.x=p.tilt
    head.position.set(p.x,p.y+gap,p.z).sub(axis.clone().applyQuaternion(head.quaternion))
    head.updateMatrix()
    const wired=head.visible&&head.geometry===ironHead
    const key=head.matrix.elements.join()+wired
    if(key!==lastPose){
      lastPose=key
      move('relief',wired?head.matrix:undefined)
      const end=new V(0,1.217,0).applyMatrix4(head.matrix)
      cable(end).forEach((m,i)=>move('cord'+i,wired?m:undefined))
    }
    return head.visible?tip().distanceTo(root.localToWorld(new V(p.x,.926,p.z))):Infinity
  }
  function draw(job:Status|undefined,gap:number,count:number,failed:boolean,sample:string,probe:number,lead:boolean,light:boolean,pack:boolean,card:boolean,
    work:{spare?:V,iron:boolean,meter:boolean,method:string,output:string,size?:readonly number[],servo:boolean,stock:string[],linked:boolean,bundles:number}){
    const wire=work.method.startsWith('wire'),program=work.method.startsWith('program')||['geared','servo'].includes(work.method)
    const total=job?Math.round(job.total/.6):0,clip=program&&job&&count>=total-1
    const dry=!!job&&job.elapsed>=.35-1e-9&&!job.result&&['geared','servo'].includes(work.method)
    const shown=dry?beacon:work.output
    const probing=job&&wire&&(!work.iron||job.elapsed>=(total-2)*.6-1e-9)
    head.geometry=probing?probeHead:ironHead
    if(!work.iron)head.visible=!!probing
    else if(!hadIron)head.visible=true
    hadIron=work.iron
    pose(job,gap);display(sample+(work.linked?' link':''))
    if(!light)product.visible=false
    if(!card&&!job&&!failed)stock.visible=false
    const key=[work.spare?.toArray().join(),work.meter,work.iron,!!probing,count,failed,probe,lead,pack,shown,work.size?.join(),dry,clip,wire,work.servo,work.bundles,work.stock.join()].join()
    if(lastMarks===key)return
    lastMarks=key
    for(const name of groups.keys())if(/^(meter|d\ds\d|decimal|volts|ohms|receive)$/.test(name))move(name,work.meter?rest:undefined)
    move('probe',work.meter&&!probing?new Matrix4().makeTranslation(0,.03*(1-probe),0):undefined)
    move('terminals',lead?rest:undefined)
    // A loose fifth pack stays where the owner put it. The other pack
    // remains inside the tray while its mat space is in use.
    const spare=work.spare
    move('pack',spare?new Matrix4().makeTranslation(spare.x-.172,0,spare.z-.14):pack&&!dry?rest:undefined)
    for(const [name,kind] of [['board','controller-board'],['radio','radio-module'],['strip','led-strip']])
      move(name,work.stock.includes(kind)?rest:undefined)
    const placement=new Matrix4().makeTranslation(dry?.195:0,dry?.912:.385,dry?.155:.235)
    for(const name of groups.keys())if(framePart(name)||name==='extension'||name==='robot'){
      let transform=placement
      if(name==='sleeve'&&work.size){
        const [width,depth,height]=[...work.size].sort((a,b)=>b-a)
        transform=placement.clone().scale(new V(width/200,height/100,depth/150))
      }
      move(name,partUsed(name,shown,work.servo)?transform:undefined)
    }
    move('keyclip',clip?rest:undefined)
    move('stud',clip?new Matrix4().makeTranslation(0,count===total?-.003:0,0):undefined)
    for(let i=0;i<4;i++)move('boot'+i,wire&&job?new Matrix4().makeTranslation(0,i<count?0:.005,0):undefined)
    for(let i=0;i<3;i++)move('bundle'+i,i<work.bundles?rest:undefined)
    move('cold',failed?rest:undefined)
    for(let i=0;i<4;i++)move('bead'+i,!wire&&i<count&&(!failed||i<3)?rest:undefined)
  }
  return {root,head,tip,pose,draw,dispose(){
    control.position.x=original
    if(bed.parent)bed.geometry=initial
    head.geometry=ironHead;probeHead.dispose()
    geometry.dispose()
    if(!root.parent)initial.dispose()
  }}
}
