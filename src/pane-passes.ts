import {BackSide,FrontSide,MeshPhongMaterial,type BufferGeometry,type Mesh} from 'three'

// Windows and vehicle glass draw the entire index twice, back before front.
// Lighting and weather see one pane. Ordinary material groups can describe
// unrelated faces, so never infer their finish from the first group alone.
export function panePasses(o:Mesh):o is Mesh<BufferGeometry,[MeshPhongMaterial,MeshPhongMaterial]>{
  const {material:m,geometry:g}=o
  if(!Array.isArray(m)||m.length!==2||!g.index||g.groups.length!==2)return false
  const [back,front]=m
  return back instanceof MeshPhongMaterial&&front instanceof MeshPhongMaterial&&
    back.side===BackSide&&front.side===FrontSide&&back.transparent&&front.transparent&&
    back.opacity===front.opacity&&g.groups.every((group,i)=>
      group.start===0&&group.count===g.index!.count&&group.materialIndex===i)
}

export function transparent(o:Mesh){
  return Array.isArray(o.material)?panePasses(o):o.material.transparent
}
