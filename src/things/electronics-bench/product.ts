import {BufferAttribute,BufferGeometry,Color,Mesh,MeshStandardMaterial,Vector3 as V} from 'three'
import {beacon,cord,robot,digits,indicator,type Pulse} from './beacon.ts'
import type {Kit} from './fit.ts'

export const truck='remote-toy-truck'
const names=['truck','sleeve','frame','needle','rim','trigger','linked','offline','motor','servo']
export function framePart(name:string){return names.includes(name)||/^n\ds\d$/.test(name)}
export function partUsed(name:string,kind:string,servo:boolean){
  if(kind===truck)return name==='truck'
  if(name==='truck')return false
  if(name==='sleeve')return !!kind&&![robot,cord,beacon,'bike-tail-light'].includes(kind)
  if(kind===robot)return name==='robot'
  if(kind===cord)return name==='extension'
  if(kind!==beacon||!framePart(name)||name==='linked'||name==='offline'||name.startsWith('n')&&name!=='needle')return false
  return name==='motor'?!servo:name==='servo'?servo:true
}

// Keep all moving faces in a single product draw. Never edit shared GLB data.
export function assembly(kit:Kit){
  const xyz:number[]=[],rgb:number[]=[],normals:number[]=[],faces:number[]=[]
  const ranges=new Map<string,{start:number,mesh:Mesh}>()
  for(const [name,mesh] of kit.meshes){
    if(name==='sleeve'||!framePart(name)&&name!=='extension'&&name!=='robot')continue
    const start=xyz.length/3,{position:p,color:c,normal:n}=mesh.geometry.attributes
    ranges.set(name,{start,mesh})
    for(let i=0;i<p.count;i++){
      xyz.push(p.getX(i),p.getY(i),p.getZ(i))
      rgb.push(c.getX(i),c.getY(i),c.getZ(i))
      normals.push(n.getX(i),n.getY(i),n.getZ(i))
    }
    const index=mesh.geometry.index
    for(let i=0;i<(index?.count??p.count);i++)faces.push(start+(index?index.getX(i):i))
  }
  const geometry=new BufferGeometry(),material=new MeshStandardMaterial({vertexColors:true,roughness:.42})
  const pos=new BufferAttribute(new Float32Array(xyz),3),color=new BufferAttribute(new Float32Array(rgb),3)
  geometry.setAttribute('position',pos);geometry.setAttribute('normal',new BufferAttribute(new Float32Array(normals),3))
  geometry.setAttribute('color',color);geometry.setIndex(faces);geometry.computeBoundingSphere()
  const mesh=new Mesh(geometry,material),point=new V(),pivot=new V(-.037,.081,.076),z=new V(0,0,1)
  let last=''
  function draw(kind:string,servo:boolean,press:number,left:boolean,pulse?:Pulse,time=0){
    const value=pulse?.value,reading=String(value??''),linked=!!pulse?.receiver
    const {lens,degrees}=indicator(value??'OL',pulse?time+2-pulse.until:0)
    const key=[kind,servo,press,left,reading,linked,degrees].join()
    if(last===key)return
    last=key
    const light=new Color(lens==='amber'?0xeeab36:lens==='green'?0x64b884:0x23313d)
    if(lens!=='dark')light.multiplyScalar(3)
    for(const [name,{start,mesh}] of ranges){
      const p=mesh.geometry.attributes.position
      const visible=partUsed(name,kind,servo)||value!==undefined&&(
        name==='linked'||name==='offline'&&!linked||/^n\ds\d$/.test(name)&&digits[reading[+name[1]]]?.[+name[3]]==='1')
      for(let i=0;i<p.count;i++){
        if(!visible)point.set(0,0,0)
        else{
          point.fromBufferAttribute(p,i)
          if(name==='needle')point.sub(pivot).applyAxisAngle(z,-degrees*Math.PI/180).add(pivot)
          if(name==='trigger'){if(left)point.x*=-1;point.z-=.003*press}
          if(name==='rim')color.setXYZ(start+i,light.r,light.g,light.b)
        }
        pos.setXYZ(start+i,point.x,point.y,point.z)
      }
    }
    pos.needsUpdate=color.needsUpdate=true
  }
  return {mesh,draw,dispose(){geometry.dispose();material.dispose()}}
}
