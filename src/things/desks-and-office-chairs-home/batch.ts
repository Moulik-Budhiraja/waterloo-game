import {Mesh,MeshStandardMaterial,Float32BufferAttribute,Group,type BufferGeometry} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Keep the authored part records for fit and damage. While the assembly
// is at rest, submit like surfaces together, retaining a fitted pan mesh.
export function batch(root:Group){
  const sets=new Map<string,BufferGeometry[]>()
  root.updateMatrixWorld(true)
  root.traverse(o=>{
    if(!(o instanceof Mesh)||o.name==='pan')return
    const m=o.material as MeshStandardMaterial
    const key=['oak','edge'].includes(m.name)?'oak':m.name==='cloth'?'cloth':
      m.metalness>.5&&!root.getObjectByName('pan')?'steel':'shell'
    const g=o.geometry.clone().applyMatrix4(o.matrixWorld)
    const color=new Float32Array(g.attributes.position.count*3)
    for(let i=0;i<color.length;i+=3)m.color.toArray(color,i)
    g.setAttribute('color',new Float32BufferAttribute(color,3))
    if(!sets.has(key))sets.set(key,[])
    sets.get(key)!.push(g)
  })
  const pan=root.getObjectByName('pan')
  if(pan)pan.removeFromParent()
  root.traverse(o=>{if(o instanceof Mesh){o.geometry.dispose();o.material.dispose()}})
  root.clear()
  if(pan)root.add(pan)
  for(const [name,pieces] of sets){
    const m=new MeshStandardMaterial({vertexColors:true,roughness:name==='steel'?.33:name==='cloth'?.89:name==='oak'?.57:.41,metalness:name==='steel'?.62:0})
    m.name=name
    const mesh=new Mesh(mergeGeometries(pieces),m)
    mesh.name=name
    root.add(mesh)
    for(const piece of pieces)piece.dispose()
  }
}
