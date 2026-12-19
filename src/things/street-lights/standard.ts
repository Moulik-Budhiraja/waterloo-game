import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {local} from '../../geo.ts'
import {Batch} from '../../mesh.ts'
import type {CampusProps} from '../../site.ts'

export const shoeHeight=8.1-.45
export const hagey={x:-603.24,z:-1006.28}
const name='HageyStandard'

// One repeating metre of aggregate and zinc grain, independent of gameplay RNG.
function grain(){
  const size=1024,normal=new Uint8Array(size*size*4),surface=new Uint8Array(normal.length)
  let seed=7149
  const sample=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>24)/255-.5
  for(let i=0;i<normal.length;i+=4){
    normal[i]=128+sample()*58
    normal[i+1]=128+sample()*58
    normal[i+2]=normal[i+3]=255
    surface[i+1]=231+sample()*48
    surface[i+3]=255
  }
  function texture(data:Uint8Array){
    const t=new T.DataTexture(data,size,size)
    t.wrapS=t.wrapT=T.RepeatWrapping
    t.magFilter=T.LinearFilter
    t.minFilter=T.LinearMipmapLinearFilter
    t.generateMipmaps=t.needsUpdate=true
    return t
  }
  return {normalMap:texture(normal),roughnessMap:texture(surface)}
}

export async function loadStandard(base:string){
  try{
    const {scene}=await new GLTFLoader().loadAsync(base+'things/street-lights/standard.glb')
    for(const part of ['Shaft','Shoe','Davit','Band0','Band1','Handhole','Reveal','Bolt0','Bolt1','Bolt2','Bolt3']){
      if(!(scene.getObjectByName(part) instanceof T.Mesh))throw Error('Missing '+part)
    }
    const maps=grain()
    scene.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      obj.castShadow=obj.receiveShadow=true
      const mat=obj.material as T.MeshStandardMaterial
      if(mat.name!=='Gasket'&&!mat.normalMap){
        Object.assign(mat,maps)
        mat.roughness*=255/231
        // The outdoor scene has a hemisphere light but no scene environment.
        // Approximate the broad reflection of the sky on rough galvanized metal.
        if(mat.metalness)mat.onBeforeCompile=shader=>{
          shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_end>', `
            #ifndef USE_ENVMAP
              radiance += irradiance * RECIPROCAL_PI;
            #endif
            #include <lights_fragment_end>`)
        }
      }
      if(obj.name==='Shaft'){
        // Wear bucket 7. Fade the splash line into dry concrete at 30 cm.
        const points=obj.geometry.attributes.position,colors=[]
        for(let i=0;i<points.count;i++){
          const dirt=T.MathUtils.clamp((.30-points.getY(i))/.06,0,1)
          colors.push(1-.21*dirt,1-.24*dirt,1-.29*dirt)
        }
        obj.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
        mat.vertexColors=true
      }
    })
    return scene
  }catch(error){
    console.warn('Hagey standard unavailable, retaining original lamp',error)
    return undefined
  }
}

export function installStandard(site:CampusProps,model:T.Group,y:number,yaw:number,head:Batch,offset:number){
  if(site.group.getObjectByName(name))return
  const {x,z}=hagey
  model.name=name
  const levels=new T.LOD()
  levels.position.set(x,y,z)
  model.rotation.y=yaw
  const housing=head.mesh(site.gfx.walls)
  housing.name='LegacyHead'
  model.add(housing)
  levels.addLevel(model,0).addLevel(new T.Group(),360)
  site.group.add(levels)
  site.physics.outdoor.circle(x,z,.1525,y-.2,8.3)
  const [u,v]=local(x,z,yaw,-offset,0)
  site.gfx.air?.add(u,y+shoeHeight+.973,v,19.6,.89,true)
}
