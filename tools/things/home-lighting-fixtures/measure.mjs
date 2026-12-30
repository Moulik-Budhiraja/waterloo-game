// Blender may discard degenerate geometry during export. Measure what
// loadLevel will actually see, including the exported node transforms.
import {readFileSync,writeFileSync} from 'node:fs'
import {Box3,Vector3} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
for(const model of process.argv.slice(2)){
  const root='public/assets/things/home-lighting-fixtures/'+model+'/'
  const recipe=JSON.parse(readFileSync(root+'files.json'))
  for(const [file,row] of Object.entries(recipe.files)){
    const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(root+file)).buffer,'')
    row.bounds=new Box3().setFromObject(scene,true).getSize(new Vector3()).toArray()
    for(const [id,cost] of Object.entries(row.parts)){
      const node=scene.getObjectByName('part__'+id+'__'+recipe.parts[id].slot+'__'+file.slice(-6,-4))
      cost.triangles=0
      node.traverse(o=>{if(o.isMesh)cost.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3})
    }
  }
  writeFileSync(root+'files.json',JSON.stringify(recipe,null,2)+'\n')
}
