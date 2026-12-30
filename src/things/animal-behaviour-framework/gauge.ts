import {BufferGeometry,Color,Float32BufferAttribute,InstancedBufferAttribute,InstancedMesh,Mesh,MeshStandardMaterial,Object3D,type Scene} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {describe} from '../material-library/catalog.ts'
import type {Species} from './species.ts'

export type Figure={r:Species,x:number,y:number,z:number,yaw:number,state:string,guarding?:boolean,wings?:boolean,lunge?:number,hidden?:boolean,sector?:number}
async function geometry(){
 const {scene}=await new GLTFLoader().loadAsync('/assets/things/animal-behaviour-framework/gauge.glb')
 scene.updateMatrixWorld()
 const xyz:number[]=[],rgb:number[]=[],parts:number[]=[]
 const grey=describe('concrete').colour[1],dark=new Color('#292829')
 scene.traverse(m=>{
  if(!(m instanceof Mesh))return
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.applyMatrix4(m.matrixWorld)
  const part=m.name==='nose'?3:m.name==='head'?2:m.name==='neck'?1:m.name.startsWith('wing')?4:m.name.startsWith('leg')?5:0
  xyz.push(...g.attributes.position.array)
  for(let i=0;i<g.attributes.position.count;i++){
   parts.push(part)
   if(part===3)rgb.push(dark.r,dark.g,dark.b)
   else rgb.push(grey,grey,grey)
  }
  g.dispose();m.geometry.dispose();m.material.dispose()
 })
 const g=new BufferGeometry()
 g.setAttribute('position',new Float32BufferAttribute(xyz,3))
 g.setAttribute('color',new Float32BufferAttribute(rgb,3))
 g.setAttribute('part',new Float32BufferAttribute(parts,1))
 g.computeVertexNormals()
 return g
}
export function gauges(scene:Scene){
 let pending:Promise<BufferGeometry>|undefined
 const batches=new Map<string,InstancedMesh>()
 const material=new MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:describe('concrete').roughness})
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float part; attribute vec4 posture;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   float bend=posture.x;
   if(part>=1. && part<=3.){
    vec2 pivot=vec2(0.42,-0.21);
    if(part>=2.){
     float a=posture.y;
     transformed.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*(position.xz-vec2(0.,-.21))+vec2(0.,-.21);
    }
    transformed.yz=mat2(cos(bend),-sin(bend),sin(bend),cos(bend))*(transformed.yz-pivot)+pivot;
   }
   if(part==4.){
    float w=posture.z;
    transformed.x+=sign(position.x)*w*(.55-position.y)*2.65;
    transformed.y+=w*(.55-position.y)*2.25;
   }
   transformed.y*=posture.w;
  `)
 }
 const temp=new Object3D()
 function draw(rows:Figure[],base:BufferGeometry){
  for(const mesh of batches.values())mesh.count=0
  for(const {r,x,y,z,yaw,state,sector,wings:half,lunge} of rows){
   let mesh=batches.get(r.id)
   if(!mesh){
    const g=base.clone()
    g.setAttribute('posture',new InstancedBufferAttribute(new Float32Array(480),4))
    mesh=new InstancedMesh(g,material,120);mesh.count=0;mesh.frustumCulled=false
    scene.add(mesh);batches.set(r.id,mesh)
   }
   const i=mesh.count++,pose=mesh.geometry.getAttribute('posture')
   const bend=state==='feed'||state==='headDown'?2.03:state==='display'||state==='neckLow'?1.35:state==='load'?.95:0
   const wings=r.refuge.includes('air')?(['charge','strike','standoff','full','flee'].includes(state)?1:state==='half'||half?.5:0):0
   const height=state==='lying'||state==='sleep'?.31:state==='sitting'?.72:state==='load'||state==='crouched'?.52:1
   pose.setXYZW(i,bend+(lunge??0)*.55,state==='walk'&&r.refuge.includes('air')?Math.PI/3:sector===undefined?0:-sector*Math.PI/4-yaw,wings,height);pose.needsUpdate=true
   temp.position.set(x,y,z);temp.rotation.y=yaw;temp.scale.set(r.length,r.height,r.length);temp.updateMatrix()
   mesh.setMatrixAt(i,temp.matrix);mesh.instanceMatrix.needsUpdate=true
  }
 }
 function clear(){
  for(const mesh of batches.values()){mesh.removeFromParent();mesh.geometry.dispose();mesh.dispose()}
  batches.clear()
 }
 return {draw,clear,load:()=>pending??=geometry(),dispose(){clear();material.dispose();pending?.then(g=>g.dispose(),()=>{})}}
}
