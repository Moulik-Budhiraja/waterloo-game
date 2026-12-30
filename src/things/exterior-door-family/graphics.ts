import {Quaternion,BufferAttribute,BufferGeometry,Color,Group,Matrix4,Mesh,MeshStandardMaterial,Vector3} from 'three'
import {vertex,fragment,crazing,scuff} from './finish.ts'
import {validatePaths} from './tracks.ts'
import {loadLevel,readAsset} from '../asset-pipeline/index.ts'
import {bind,plane} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Context} from '../feature-modules/index.ts'
import {id,matrix,needed,paints,type Options,type Placement,type Vec} from './fit.ts'
import type {Mechanism,Pose} from './mechanism.ts'

type Level=Awaited<ReturnType<typeof loadLevel>>
export async function prepare(ctx:Context,o:Options,signal:AbortSignal,fixture:boolean){
  const materials=ctx.get<{open():Materials}>('material-library').open()
  const levels=new Map<string,Level>()
  const catalogue=new Map<string,ReturnType<typeof readAsset>>()
  const release=()=>{for(const level of levels.values())level.release();levels.clear();materials.release()}
  try{
    for(const [asset,variant] of Object.entries(needed(o,fixture))){
      const r=await fetch('/assets/things/'+id+'/'+asset+'/manifest.json',{signal})
      if(!r.ok)throw Error('Missing stock '+asset)
      const raw=await r.json()
      if(raw.model!==asset||raw.item!==id||raw.guides?.version!==1||raw.guides.probe!==.001||
        raw.guides.swing.entry!==1.531||raw.guides.swing.storm!==-1.531||raw.guides.swing.french!==1.554||
        raw.guides.travel.patio!==.84)throw Error('Unexpected guide revision')
      validatePaths(asset,raw.guides.paths)
      const a=readAsset(raw)
      catalogue.set(asset,a)
      levels.set(asset,await loadLevel(a,variant,0,signal))
    }
    await materials.ready
    signal.throwIfAborted()
    return {levels,catalogue,materials,release}
  }catch(e){release();throw e}
}
type Stock=Awaited<ReturnType<typeof prepare>>
type Range={p:Pose,node:string,name:string,first:number,last:number,start:number,end:number}
type Batch={xyz:number[],normal:number[],rgb:number[],indices:number[],ranges:Range[]}
function coating(b:Mechanism,p:Pose,slot:string){
  if(slot==='glass')return 'glass'
  if(slot==='seal')return 'plastics'
  if(slot==='nickel')return 'metals'
  if(b.operator)return slot==='red'?'plastics':'enamel'
  if(p.m.model==='steel'||p.m.model==='storm'&&!b.assembly.cut.screen||p.m.model==='patio')return 'enamel'
  return 'wood'
}
const finishes:Record<string,string>={trim:'#e8e1cf',seal:'#202024',nickel:'#b6bbbf',glass:'#bcdae4',aluminium:'#b6bbbf',red:'#a94630',panel:'#dbd7cb',enamel:'#696e6c'}
function append(batch:Batch,p:Pose,place:Placement,mesh:Mesh,colour:Color){
  const g=mesh.geometry,idx=g.index,pos=g.getAttribute('position'),norm=g.getAttribute('normal')
  const first=batch.xyz.length/3,start=batch.indices.length
  const [sx,sy,sz]=place.size,[x,y,z]=place.at,d=place.mirror
  for(let i=0;i<pos.count;i++){
    batch.xyz.push(x+sx*d*pos.getX(i),y+sy*pos.getY(i),z+sz*pos.getZ(i))
    batch.normal.push(...new Vector3(d*norm.getX(i)/sx,norm.getY(i)/sy,norm.getZ(i)/sz).normalize().toArray())
    batch.rgb.push(colour.r,colour.g,colour.b)
  }
  for(let i=0;i<(idx?.count??pos.count);i+=3){
    for(const j of d===1?[0,1,2]:[0,2,1])batch.indices.push(first+(idx?.getX(i+j)??i+j))
  }
  batch.ranges.push({p,node:place.node,name:place.name,first,last:first+pos.count,start,end:batch.indices.length})
}
const origin={x:0,y:0,z:0,yaw:0}
function strut(a:Vector3,z:Vector3,axis:Vector3,rest:Vector3){
  const length=a.distanceTo(z),mid=a.clone().lerp(z,.5)
  const turn=new Quaternion().setFromUnitVectors(axis,z.clone().sub(a).normalize())
  const scale=new Vector3(1,1,1).addScaledVector(axis,length-1)
  return new Matrix4().compose(mid,turn,scale).multiply(new Matrix4().makeTranslation(-rest.x,-rest.y,-rest.z))
}
function motion(bank:Mechanism,p:Pose,node:string){
  const pose=matrix({x:0,y:0,z:0,yaw:0},p.m,p.q)
  const sign=p.m.hand,op=bank.operator
  if(op){
    const m=p.m,q=p.q
    if(node===op.pressed&&op.stroke)pose.elements[14]-=(node.endsWith('out')?1:-1)*.002*op.stroke/.12
    if(node==='arm'){
      const anchor=new Vector3(m.x+m.pivot[0]+sign*.06,op.options.height+.03,-.14)
      const end=new Vector3(m.pivot[0]+sign*.26,op.options.height-.03,-.091).applyMatrix4(pose)
      return strut(anchor,end,new Vector3(1,0,0),new Vector3(sign*(.497-Math.abs(m.pivot[0])),op.options.height-2.284,0))
    }
    if(['carriage','link','handle','string'].includes(node)){
      const base=op.main.m,z=base.z,H=op.options.height
      if(node==='handle'||node==='string'){
        const {head,drop}=op.cord()
        if(node==='handle')return pose.setPosition(drop)
        return strut(drop,head,new Vector3(0,1,0),new Vector3(0,.5,0))
      }
      const [y,d]=base.guide!.points(op.main.q)[4],top=new Vector3(0,y,z-d)
      const shoe=new Vector3(0,H+.341,z-Math.min(2.18,d+.14))
      if(node==='link')return strut(top,shoe,new Vector3(0,1,0),new Vector3(0,0,z))
      return pose.makeTranslation(0,shoe.y,shoe.z-z)
    }
  }
  if(node==='lever'&&p.twitch){
    const x=.3922*sign,y=p.m.name==='storm'?1.08:.99
    pose.multiply(new Matrix4().makeTranslation(x,y,0))
      .multiply(new Matrix4().makeRotationZ(sign*.08*Math.sin(Math.PI*p.twitch/.12)))
      .multiply(new Matrix4().makeTranslation(-x,-y,0))
  }
  if(node==='bolt'&&!p.locked)pose.multiply(new Matrix4().makeTranslation(-sign*.004,0,0))
  if(node==='latch'&&p.q>0)pose.multiply(new Matrix4().makeTranslation(-sign*.004,0,0))
  if(node==='closer'&&!op){
    // Pin the outer end to the rail. The other end remains on the return.
    const a=new Vector3(p.m.x-sign*.43,2.01,.182)
    const b=new Vector3(-sign*.07,2.01,-.038).applyMatrix4(pose)
    const mid=a.clone().lerp(b,.5),delta=b.clone().sub(a).multiplyScalar(sign)
    pose.makeRotationY(Math.atan2(-delta.z,delta.x)).setPosition(mid)
      .scale(new Vector3(delta.length()/.36,1,1)).multiply(new Matrix4().makeTranslation(sign*.25,-2.01,.038))
  }
  return pose
}
function drawBatch(parent:Group,b:Mechanism,stock:Stock,kind:string,batch:Batch){
  const g=new BufferGeometry(),glass=kind==='glass',bare=kind==='metals',family=kind==='enamel'?'metals':kind
  const material=new MeshStandardMaterial({vertexColors:true,roughness:bare?.33:.41,metalness:+bare,transparent:glass,opacity:glass?.18:1,depthWrite:!glass})
  const pos=new BufferAttribute(new Float32Array(batch.xyz),3)
  const normals=new BufferAttribute(new Float32Array(batch.normal),3)
  g.setAttribute('position',pos);g.setAttribute('normal',normals);g.setIndex(batch.indices)
  // Sample the seated bank in metres. Identical sections and slats
  // then have distinct wear which follows them all the way into the hood.
  const rest=pos.clone()
  if(b.operator)for(const {p,first,last} of batch.ranges){
    const {x,y,z}=new Vector3().setFromMatrixPosition(matrix(origin,p.m,0))
    for(let i=first;i<last;i++)rest.setXYZ(i,pos.getX(i)+x,pos.getY(i)+y,pos.getZ(i)+z)
  }
  g.setAttribute('colourRest',rest)
  g.setAttribute('color',new BufferAttribute(new Float32Array(batch.rgb),3))
  const mesh=new Mesh(g,material)
  mesh.name=id+'/'+kind;mesh.receiveShadow=!glass;mesh.castShadow=!glass&&['wood','enamel'].includes(kind)
  parent.add(mesh)
  const binding=stock.materials.pack?bind(mesh,{owner:b.assembly.options.key,part:kind,family,
    layout:'owner',wear:b.assembly.options.wear,roughness:bare?.33:.41,metalness:+bare,opacity:glass?.18:1,
    contact:bare?.6:0,frame:plane([0,0,0],[1,0,0],[0,1,0]),grain:[0,1]},stock.materials):undefined
  if(binding){
    // Preserve metric rest coordinates when the colour batch crosses joints.
    const compile=material.onBeforeCompile
    material.onBeforeCompile=(shader,renderer)=>{
      compile.call(material,shader,renderer)
      shader.vertexShader='attribute vec3 colourRest;\n'+shader.vertexShader.replace('rest=position*mlScale','rest=colourRest*mlScale')
    }
    material.customProgramCacheKey=()=>id+'-metric'
  }
  const marks=new BufferAttribute(new Float32Array(pos.count*4),4)
  g.setAttribute('doorMark',marks)
  let reduced=false,marked=false,requested=true
  function level(value:boolean){
    requested=value
    if(reduced===(value&&!marked))return
    reduced=value&&!marked
    material.needsUpdate=true
  }
  const compile=material.onBeforeCompile
  material.onBeforeCompile=(shader,renderer)=>{
    compile.call(material,shader,renderer)
    if(reduced)return
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhit=doorMark;')
    shader.fragmentShader=fragment+shader.fragmentShader.replace('#include <roughnessmap_fragment>',
      (glass?crazing:scuff)+'\n#include <roughnessmap_fragment>')
  }
  material.customProgramCacheKey=()=>id+'-wear-'+kind+'-'+!!binding+'-'+reduced
  let version=-1
  function refresh(){
    if(version===(b.damage?.version??0))return
    version=b.damage?.version??0
    marked=false
    let count=0
    for(const {p,name,start,end,first,last} of batch.ranges){
      if(p.missing.has(name))continue
      for(let i=start;i<end;i++)g.index!.array[count++]=batch.indices[i]
      const mark=p.marks.get(name)
      if(mark)marked=true
      for(let i=first;i<last;i++){
        if(!mark)marks.setXYZW(i,0,0,0,0)
        else marks.setXYZW(i,batch.xyz[3*i]-mark.point[0],batch.xyz[3*i+1]-mark.point[1],
          batch.xyz[3*i+2]-mark.point[2],(1-mark.cp/100)*(mark.char?-1:1))
      }
    }
    level(requested)
    g.setDrawRange(0,count);g.index!.needsUpdate=true;marks.needsUpdate=true;mesh.visible=count>0
  }
  const v=new Vector3()
  return {
    level,saved:()=>reduced?marks.array.byteLength:0,
    update(){
      refresh()
      for(const {p,node,first,last} of batch.ranges){
        const m=motion(b,p,node)
        if(node==='indicator'){
          const tint=new Color(b.operator?.indicator||'#363e3a'),color=g.getAttribute('color')
          for(let i=first;i<last;i++)color.setXYZ(i,tint.r,tint.g,tint.b)
          color.needsUpdate=true
        }
        for(let i=first;i<last;i++){
          v.fromArray(batch.xyz,i*3).applyMatrix4(m);pos.setXYZ(i,v.x,v.y,v.z)
          v.fromArray(batch.normal,i*3).transformDirection(m);normals.setXYZ(i,v.x,v.y,v.z)
        }
      }
      pos.needsUpdate=true;normals.needsUpdate=true;g.computeBoundingSphere()
    },
    release(){binding?.release();material.dispose();g.dispose()}
  }
}
export function graphics(bank:Mechanism,stock:Stock){
  const parent=new Group(),batches=new Map<string,Batch>(),draws:ReturnType<typeof drawBatch>[]=[]
  const {x,y,z,yaw}=bank.frame
  parent.position.set(x,y,z);parent.rotation.y=yaw
  function dispose(){parent.removeFromParent();for(const draw of draws.splice(0))draw.release()}
  try{
    for(const p of bank.leaves)for(const piece of p.m.pieces){
      if(bank.assembly.cut.legacy)continue
      const mesh=stock.levels.get(piece.asset)?.parts.get(piece.node)
      if(!(mesh instanceof Mesh))throw Error('Missing part '+piece.name)
      // The threshold is a coated extrusion. The bare lock's reflective
      // finish makes a broad, upward-facing sill black in unlit rooms.
      const painted=piece.node==='sill'||bank.operator&&['key','guide','plate-in','plate-out','kick','bar','pull','arm','lever'].includes(piece.node)
      const kind=painted?'enamel':coating(bank,p,piece.slot)
      const paint=paints[bank.assembly.options.paint]
      const colour=bank.operator&&piece.slot==='trim'?'#b6bbbf':piece.slot==='paint'?paint:piece.slot==='trim'&&p.m.model==='storm'?
        bank.assembly.cut.screen?paint:'#b6bbbf':finishes[piece.slot]
      const batch=batches.get(kind)??{xyz:[],normal:[],indices:[],rgb:[],ranges:[]}
      append(batch,p,piece,mesh,new Color(colour));batches.set(kind,batch)
    }
    for(const [kind,batch] of batches)draws.push(drawBatch(parent,bank,stock,kind,batch))
    const update=()=>draws.forEach(d=>d.update())
    update()
    function forceLevel(full:boolean){
      for(const d of draws)d.level(!full)
      return draws.reduce((n,d)=>n+d.saved(),0)
    }
    return {parent,update,dispose,draws:draws.length,forceLevel}
  }catch(e){dispose();throw e}
}

// This freestanding test room is only instantiated by a local QA binding.
// The surrounding neighbourhood, sun and player still use the game renderer.
export function bay(bank:Mechanism,stock:Stock,parent:Group){
  const kit=stock.levels.get('bay')!,releases:(()=>void)[]=[]
  const {patio,width,height}=bank.assembly.options
  const half=width/2+(patio?0:.045),top=(patio?1.97965:height+.045)
  function place(node:string,at:Vec,size:Vec,family:string){
    const source=kit.parts.get(node) as Mesh<BufferGeometry,MeshStandardMaterial>
    const mesh=new Mesh(source.geometry,source.material.clone())
    mesh.position.set(...at);mesh.scale.set(...size)
    mesh.receiveShadow=mesh.castShadow=true
    parent.add(mesh)
    const finish=stock.materials.pack?bind(mesh,{family,owner:id,part:'bay-'+node,frame:plane([0,0,0],[1,0,0],node==='floor'?[0,0,1]:[0,1,0])},stock.materials):undefined
    releases.push(()=>{finish?.release();mesh.material.dispose();mesh.removeFromParent()})
    return mesh
  }
  for(const s of [-1,1])place('return',[s*(4+half)/2,0,0],[(4-half)/3,1,1],'brick')
  place('lintel',[0,top,0],[half,3-top,1],'brick')
  place('inside',[0,0,-5.33],[1,1,1],'wood')
  for(const s of [-1,1])place('return',[s*3.93,0,-2.7],[5.12/3,1,1],'brick').rotation.y=Math.PI/2
  // Leave one millimetre below the top of the aluminium sill. The
  // approach slab occupies just the cut, leaving the lawn undisturbed.
  place('floor',[0,-.001,-2.7],[1,1,.9],'concrete')
  place('floor',[0,-.001,.3],[Math.max(1.16,half*2)/8,1,.1],'concrete')
  place('floor',[0,3.1,-2.66],[1,1,.91],'concrete')
  return ()=>releases.splice(0).forEach(fn=>fn())
}
