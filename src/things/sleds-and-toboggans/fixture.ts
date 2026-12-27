import {BoxGeometry,Mesh,MeshStandardMaterial,Quaternion,Vector3,type Scene} from 'three'
import {PhysicsService,type Vec,type Handle} from '../physics-and-ragdoll/service.ts'
import type {Snow,Start} from './motion.ts'
export function fixture(scene:Scene,grade:number,packed?:number,wall?:string){
  const sim=new PhysicsService(),theta=Math.atan(grade),q=new Quaternion().setFromAxisAngle(new Vector3(1,0,0),theta)
  const snow:Snow={cover:1,ice:0,snowDepthM:.05,packed,level:'field',material:{name:'snow-strip',friction:.35,restitution:.03}}
  sim.material(snow.material.name,snow.material)
  const center=new Vector3(588.2,-1.8355+5*grade,167.3)
  const meshes:Mesh<BoxGeometry,MeshStandardMaterial>[]=[]
  let wallHandle:Handle|undefined
  function box(id:string,position:Vec,size:Vec,mobile:boolean){
    const strip=id==='strip',mesh=new Mesh(new BoxGeometry(...size),new MeshStandardMaterial({color:strip?0xe0eafa:0xc27d36,roughness:.88}))
    mesh.receiveShadow=true
    mesh.position.fromArray(position)
    if(strip)mesh.quaternion.copy(q)
    scene.add(mesh);meshes.push(mesh)
    const b=sim.registerBody({owner:'sled-fixture',id,position,orientation:mesh.quaternion.toArray(),
      parts:[{id,shape:{kind:'box',half:size.map(n=>n/2) as Vec}}],material:strip?snow.material.name:'hard',
      mode:mobile?'awake':'static',mass:10,writePose:p=>{mesh.position.fromArray(p.position);mesh.quaternion.fromArray(p.orientation!)}})
    if(!b.ok)throw Error(b.reason)
    if(!strip)wallHandle=b.handle
    return ()=>{b.remove();mesh.removeFromParent()}
  }
  const remove=box('strip',center.clone().add(new Vector3(0,-.1,0).applyQuaternion(q)).toArray(),[8,.2,10/Math.cos(theta)],false)
  if(wall)box('barrier',[588.2,-1.5855,171.3-.585-2-.05],[4,.5,.1],wall==='free')
  const start:Start={position:[588.2,-1.8355+grade*6,grade?166.3:171.3],
    orientation:(grade?q.clone().multiply(new Quaternion(0,1,0,0)):q).toArray()}
  return {sim,start,snow,remove,wall:()=>wallHandle&&sim.read(wallHandle),dispose(){
    sim.dispose()
    for(const m of meshes){m.removeFromParent();m.geometry.dispose();m.material.dispose()}
  }}
}
