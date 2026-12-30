import {BufferGeometry,Float32BufferAttribute,Mesh,MeshStandardMaterial,Matrix3,Vector3,type Object3D} from 'three'

// Bake a static page from the current joint poses. The host retains the original
// collision and contact objects and replaces the page on a state change.
export function page(roots:Object3D[]){
  const meshes:Mesh[]=[]
  let size=0
  for(const root of roots){
    root.updateMatrixWorld(true)
    root.traverseVisible(o=>{
      if(o instanceof Mesh){meshes.push(o);size+=o.geometry.attributes.position.count}
    })
  }
  const geometry=new BufferGeometry(),indices:number[]=[]
  const buffer=()=>new Float32BufferAttribute(new Float32Array(size*3),3)
  const position=buffer(),normal=buffer(),color=buffer()
  const v=new Vector3(),n=new Matrix3()
  let offset=0
  for(const m of meshes){
    const g=m.geometry,{position:p,normal:a,color:c}=g.attributes
    const base=(m.material as MeshStandardMaterial).color
    n.getNormalMatrix(m.matrixWorld)
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld)
      position.setXYZ(offset+j,v.x,v.y,v.z)
      v.fromBufferAttribute(a,j).applyNormalMatrix(n)
      normal.setXYZ(offset+j,v.x,v.y,v.z)
      color.setXYZ(offset+j,base.r*(c?.getX(j)??1),base.g*(c?.getY(j)??1),base.b*(c?.getZ(j)??1))
    }
    for(let j=0;j<(g.index?.count??p.count);j++)indices.push(offset+(g.index?.getX(j)??j))
    offset+=p.count
  }
  geometry.setIndex(indices)
  geometry.setAttribute('position',position);geometry.setAttribute('normal',normal);geometry.setAttribute('color',color)
  const mesh=new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.48}))
  return {mesh,release(){mesh.removeFromParent();geometry.dispose();mesh.material.dispose()}}
}
