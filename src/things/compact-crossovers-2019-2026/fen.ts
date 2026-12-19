import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {URL_BASE} from '../../graphics.ts'
import type {Ground} from '../../height.ts'
import type {Motors} from '../../motors.ts'
import type {Car} from '../../stalls.ts'

export const plainFen = Object.freeze({
  model:'A', make:'Seyori', name:'Fen', year:2024, trim:'Plain', motor:'G',
  paint:0xe7e9e6, fuel:53, charge:0, key:'258.41/-228.21/1'
})

// Direct QA request until catalogue selection is available. The host still
// owns the parking entry, the occlusion checks and the chassis shadow.
export function fenRequest(motors:Motors,ground:Ground,cars:Car[],refresh:()=>void){
  let pending:Promise<T.Group>|undefined
  async function load(){
    const car=cars.find(c=>c.body===1&&c.parking?.key===plainFen.key)
    if(!car)throw Error('Fen bay missing')
    const {scene}=await new GLTFLoader().loadAsync(URL_BASE+'things/compact-crossovers-2019-2026/fen.glb')
    scene.name='Fen'
    scene.userData=plainFen
    const finishes=new Set<T.MeshStandardMaterial>()
    scene.traverse(part=>{
      if(!(part instanceof T.Mesh))return
      const m=part.material as T.MeshStandardMaterial
      finishes.add(m)
      if(m.name==='Glass'){
        m.side=T.DoubleSide
        m.depthWrite=false
      }else{
        part.castShadow=part.receiveShadow=true
      }
    })
    for(const m of finishes){
      if(!['Pearl','Glass','Lens','Garnet','Satin'].includes(m.name))continue
      // Sample the live street cube directly. A filtered environment map
      // generated once on load would keep the reflections from the last lot.
      m.onBeforeCompile=shader=>{
        shader.uniforms.street={value:motors.sky.renderTarget.texture}
        shader.fragmentShader='uniform samplerCube street;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
          vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float grazing=1.-max(0.,dot(normalize(vViewPosition),normal));
          outgoingLight+=textureCube(street,reflected).rgb*(.055+.52*pow(grazing,3.));
          #include <opaque_fragment>`)
      }
    }
    scene.matrixAutoUpdate=false
    const contacts=['LF','RF','LR','RR'].map(corner=>scene.getObjectByName('Contact_'+corner)!)
    const last=new T.Matrix4(),point=new T.Vector3(),up=new T.Vector3()
    const place=()=>{
      if(last.equals(car.matrix))return
      last.copy(car.matrix)
      scene.matrix.copy(last).setPosition(car.x,car.y,car.z)
      scene.updateMatrixWorld(true)
      up.setFromMatrixColumn(scene.matrix,1)
      for(const contact of contacts){
        contact.getWorldPosition(point)
        contact.parent!.position.y+=(ground.at(point.x,point.z)-point.y)/up.y
      }
    }
    motors.group.add(scene)
    const seat=scene.getObjectByName('Seat_LFront')!.position
    motors.vehicleOverride={car,scene,seat,parked:false,place}
    refresh()
    return scene
  }
  return ()=>pending??=load().catch(error=>{pending=undefined;throw error})
}
