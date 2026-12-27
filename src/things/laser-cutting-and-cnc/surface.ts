import {BufferAttribute,BufferGeometry,Color,DoubleSide,Mesh,MeshBasicMaterial,MeshStandardMaterial,
  Object3D,ShapeUtils,Vector2,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {sample,top,type Point} from './path.ts'

type Profile={vertices:Vector3[],colour:Color}
type Profiles=Record<string,Profile>
export async function profiles(signal:AbortSignal){
  const response=await fetch('/assets/things/laser-cutting-and-cnc/acrylic.glb',{signal})
  if(!response.ok)throw Error('Missing acrylic profiles')
  const {scene}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const profiles:Profiles={}
  scene.updateMatrixWorld()
  scene.traverse(o=>{
    if(!(o instanceof Mesh))return
    const g:BufferGeometry=o.geometry,p=g.getAttribute('position'),index=g.index
    const vertices=Array.from({length:index?.count??p.count},(_,i)=>
      new Vector3().fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(o.matrixWorld))
    profiles[o.name]={vertices,colour:o.material.color.clone()}
    g.dispose();o.material.dispose()
  })
  signal.throwIfAborted()
  for(const name of ['Blank','Edge','Pin','Mist','Vent'])if(!profiles[name]?.vertices.length)throw Error('Missing '+name)
  return profiles
}

// Two fixed buffers per mounted laser, including cut walls, pin and vapour.
// Geometry is in the cabinet's frame, independent of the sliding cross rail.
function batch(parent:Object3D,material:MeshStandardMaterial|MeshBasicMaterial,capacity:number){
  const geometry=new BufferGeometry(),mesh=new Mesh(geometry,material)
  const pos=new BufferAttribute(new Float32Array(capacity*3),3)
  const tint=new BufferAttribute(new Float32Array(capacity*4),4)
  geometry.setAttribute('position',pos);geometry.setAttribute('color',tint)
  material.forceSinglePass=true
  mesh.renderOrder=-1
  parent.add(mesh)
  let count=0
  return {
    mesh,
    start(){count=0},
    vertex(x:number,y:number,z:number,c:Color,alpha:number){
      pos.setXYZ(count,x,y,z);tint.setXYZW(count++,c.r,c.g,c.b,alpha)
    },
    end(){
      if(count>capacity)throw Error('Cut budget exceeded')
      geometry.setDrawRange(0,count)
      mesh.visible=count>0
      pos.needsUpdate=tint.needsUpdate=true
      if(count&&material instanceof MeshStandardMaterial)geometry.computeVertexNormals()
      geometry.computeBoundingSphere()
    },
    dispose(){mesh.removeFromParent();geometry.dispose();material.dispose()}
  }
}

export function surface(scene:Object3D,profiles:Profiles){
  const options={transparent:true,vertexColors:true,side:DoubleSide,depthWrite:false}
  const stock=batch(scene,new MeshStandardMaterial({...options,roughness:.12}),1800)
  const effects=batch(scene,new MeshBasicMaterial({...options,toneMapped:false}),480)
  const {Blank,Edge,Pin,Mist,Vent}=profiles
  const extent=(key:'x'|'y'|'z')=>Math.max(...Blank.vertices.map(v=>v[key]))
  const w=extent('x'),d=extent('z'),base=top-extent('y')
  const outside=[{x:-w,z:-d},{x:w,z:-d},{x:w,z:d},{x:-w,z:d}]
  const wall=(a:Point,b:Point,bright:boolean)=>{
    for(const v of Edge.vertices){
      const q=v.x>0?b:a
      stock.vertex(q.x,base+v.y,q.z,bright?Edge.colour:Blank.colour,bright?1:.65)
    }
  }
  function plate(border:Point[],hole:Point[]=[]){
    const points=border.concat(hole)
    const poly=(row:Point[])=>row.map(v=>new Vector2(v.x,v.z))
    const triangles=ShapeUtils.triangulateShape(poly(border),hole.length?[poly(hole)]:[])
    for(const tri of triangles){
      for(const i of tri)stock.vertex(points[i].x,base,points[i].z,Blank.colour,.35)
      for(const i of tri.reverse())stock.vertex(points[i].x,top,points[i].z,Blank.colour,.35)
    }
    for(const loop of [border,hole])loop.forEach((v,i)=>wall(v,loop[(i+1)%loop.length],loop!==outside))
  }
  const instance=(p:Profile,x:number,y:number,z:number,scale=1,alpha=1)=>{
    for(const v of p.vertices)effects.vertex(x+v.x*scale,y+v.y*scale,z+v.z*scale,p.colour,alpha)
  }
  let last=''
  function draw(path:ReturnType<typeof sample>,loaded:boolean,residue:boolean,visible:boolean){
    const key=[path.fraction,path.contact,path.wisps.length,path.wisps[0]?.alpha,loaded,residue,visible].join('/')
    if(key===last)return
    last=key
    stock.start();effects.start()
    if(visible)instance(Vent,0,1.055,-.4)
    if(visible&&(loaded||residue)){
      const {inner,outer,fraction}=path
      if(!fraction&&!residue)plate(outside)
      else if(residue||fraction===1||inner.length===5&&Math.abs(inner[4].z-inner[0].z)<1e-10){
        // The inner island separates as the last straight segment reaches
        // the starting corner. Close the waste contour across the end cap.
        plate(outside,fraction===1?outer.slice(0,-1):outer)
        if(!residue)plate(inner.slice(0,4))
      }else plate(outside,[...outer,...inner.slice().reverse()])
      if(path.contact)instance(Pin,path.x,top,path.z)
      for(const v of path.wisps)instance(Mist,v.x,v.y,v.z,v.diameter/.006,v.alpha)
    }
    stock.end();effects.end()
  }
  return {draw,dispose(){effects.dispose();stock.dispose()}}
}
