import {BufferGeometry,Float32BufferAttribute,Matrix3,Matrix4,Mesh,MeshStandardMaterial,Vector3,type Group} from 'three'

// Keep the GLB hierarchy for joint and grip transforms. Submit all opaque
// surfaces together, refreshing the vertex ranges only on a state change.
export function stationBatch(g:Group){
  const parts:Mesh<BufferGeometry,MeshStandardMaterial>[]=[]
  let count=0
  g.traverse(m=>{
    if(m instanceof Mesh){
      parts.push(m)
      count+=m.geometry.getAttribute('position').count
    }
  })
  const geometry=new BufferGeometry()
  const buffer=()=>new Float32BufferAttribute(new Float32Array(count*3),3)
  const position=buffer(),normal=buffer(),color=buffer()
  geometry.setAttribute('position',position)
  geometry.setAttribute('normal',normal)
  geometry.setAttribute('color',color)
  const mesh=new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.36}))
  mesh.position.copy(g.position);mesh.rotation.copy(g.rotation)
  const v=new Vector3(),matrix=new Matrix4(),n=new Matrix3()
  const indices:number[]=[]
  let offset=0
  for(const m of parts){
    const idx=m.geometry.index,size=m.geometry.getAttribute('position').count
    for(let i=0;i<(idx?.count??size);i++)indices.push(offset+(idx?idx.getX(i):i))
    offset+=size
  }
  geometry.setIndex(indices)
  function update(){
    g.updateMatrixWorld(true)
    const inv=g.matrixWorld.clone().invert()
    let start=0
    for(const m of parts){
      const p=m.geometry.getAttribute('position'),a=m.geometry.getAttribute('normal')
      const {color:c,emissive:e}=m.material
      matrix.multiplyMatrices(inv,m.matrixWorld);n.getNormalMatrix(matrix)
      let visible=m.visible
      for(let parent=m.parent;parent&&parent!==g;parent=parent.parent)visible&&=parent.visible
      for(let i=0;i<p.count;i++){
        v.fromBufferAttribute(p,i).applyMatrix4(matrix)
        if(!visible)v.set(0,0,0)
        position.setXYZ(start,v.x,v.y,v.z)
        v.fromBufferAttribute(a,i).applyNormalMatrix(n)
        normal.setXYZ(start,v.x,v.y,v.z)
        color.setXYZ(start++,c.r+e.r,c.g+e.g,c.b+e.b)
      }
    }
    position.needsUpdate=normal.needsUpdate=color.needsUpdate=true
    geometry.computeBoundingSphere()
  }
  return {mesh,update,dispose(){
    mesh.removeFromParent();mesh.material.dispose();geometry.dispose()
  }}
}
