import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import type {Physics} from '../../physics.ts'

const sizes = [[.88,1.42],[.98,1.56],[1.06,1.68]] as const
export function adultSize(draw:number){
  const [length,span]=sizes[draw<.2?0:draw<.8?1:2]
  return {length,span,scale:length/.98}
}

export function support(ground:Pick<Physics,'height'|'wet'>,x:number,z:number,scale:number){
  const feet=[]
  if(ground.wet(x,z))return
  for(const side of [-1,1]){
    const samples=[]
    for(const [u,v] of [[-.035,0],[.053,-.043],[.05,-.021],[.075,0],[.05,.021],[.053,.043]]){
      const east=x+u*scale,south=z+(.07*side+v)*scale
      if(ground.wet(east,south))return
      samples.push(ground.height(east,south))
    }
    const high=Math.max(...samples),low=Math.min(...samples)
    if(!Number.isFinite(high-low)||high-low>.04)return
    feet.push((high+low)/2)
  }
  if(Math.abs(feet[0]-feet[1])>.04)return
  return feet
}

// Pack directional normal XY, albedo variation and roughness in one RGBA4
// texture. The mip chain costs 10.67 MiB. GLTF UVs run down from the top.
function plumage(){
  const n=2048,data=new Uint16Array(n*n)
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const v=1-(y+.5)/n
    if(v>.88){data[y*n+x]=v>.945?0x88f2:0x88f5;continue}
    const barb=Math.sin(y*.84+x*.42+Math.sin(x*.038)*2)
    const shaft=Math.cos(x*.36-y*.092+Math.sin(y*.045+x*.037)*3+Math.sin(x*.18))
    const grain=((x*73^y*31)%17)/17-.5
    const r=Math.round(7.5+shaft+grain),g=Math.round(7.5+barb+grain)
    const b=Math.round(14+barb*.55+grain*.84)
    data[y*n+x]=(r<<12)|(g<<8)|(b<<4)|(barb>.4?11:12)
  }
  const atlas=new T.DataTexture(data,n,n,T.RGBAFormat,T.UnsignedShort4444Type)
  atlas.generateMipmaps=true
  atlas.minFilter=T.LinearMipmapLinearFilter
  atlas.magFilter=T.LinearFilter
  atlas.needsUpdate=true
  return atlas
}

function featherMaterial(atlas:T.Texture){
  const fade={value:1},wet={value:0}
  const material=new T.MeshStandardMaterial({vertexColors:true,normalMap:atlas,side:T.DoubleSide})
  const dither=`
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(fade>=0. ? grain>=fade : grain<1.+fade) discard;
`
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide})
  depth.onBeforeCompile=shader=>{
    shader.uniforms.fade=fade
    shader.fragmentShader='uniform float fade;\n'+shader.fragmentShader
      .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>'+dither)
  }
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{fade,wet})
    shader.fragmentShader='uniform float fade, wet;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        ${dither}
        vec4 vane=texture2D(normalMap,vNormalMapUv);
        diffuseColor.rgb*=vane.b*(1.-.16*wet);`)
      .replace('#include <roughnessmap_fragment>',`
        float roughnessFactor=vNormalMapUv.y<.055?.16:vNormalMapUv.y<.12?.32:vane.a-.23*wet;`)
      .replace('#include <normal_fragment_maps>',`
        normal=normalize(tbn*vec3((vane.rg-.5)*.8,1.));`)
  }
  return {material,depth,fade,wet}
}

// In the bind pose each folded wing extends .65 m behind a shoulder
// .13 m off centre. Span varies independently of body length.
export function fitWings(bird:T.Object3D,size:ReturnType<typeof adultSize>){
  for(const side of ['L','R']){
    bird.getObjectByName('Wing'+side)!.scale.setScalar((size.span/(2*size.scale)-.13)/.65)
  }
}

export function gooseFixture(scene:T.Scene,ground:Physics,camera:T.Camera){
  let generation=0
  let current:Awaited<ReturnType<typeof load>>|undefined
  async function load(draw:number,tipDraw:number,feet:number[]){
    const {scene:bird}=await new GLTFLoader().loadAsync('/assets/things/canada-geese/adult.glb')
    const size=adultSize(draw),atlas=plumage()
    const levels=[12,45,160,Infinity].map((range,i)=>{
      const mesh=bird.getObjectByName('Adult'+i) as T.SkinnedMesh
      const surface=featherMaterial(atlas)
      mesh.material=surface.material
      mesh.customDepthMaterial=surface.depth
      mesh.castShadow=mesh.receiveShadow=true
      if(tipDraw>=.75&&i===0){
        const p=mesh.geometry.attributes.position
        for(let j=0;j<p.count;j++){
          if(p.getX(j)<-.4&&p.getX(j)>-.48&&p.getY(j)>.31)
            p.setX(j,p.getX(j)+.018*Math.sin(p.getZ(j)*240))
        }
      }
      return {mesh,range,...surface}
    })
    fitWings(bird,size)
    bird.scale.setScalar(size.scale)
    bird.position.set(-233,(feet[0]+feet[1])/2,-39)
    for(const [i,side] of ['L','R'].entries()){
      const foot=bird.getObjectByName('Foot'+side)!
      bird.updateMatrixWorld(true)
      const target=foot.getWorldPosition(new T.Vector3())
      target.y+=feet[i]-bird.position.y
      foot.position.copy(foot.parent!.worldToLocal(target))
    }
    bird.updateMatrixWorld(true)
    function dispose(){
      bird.removeFromParent()
      for(const {mesh,material,depth} of levels){
        mesh.geometry.dispose()
        mesh.skeleton.dispose()
        material.dispose()
        depth.dispose()
      }
      atlas.dispose()
    }
    return {bird,levels,dispose,size,feet,frayed:tipDraw>=.75}
  }
  function stop(){
    generation++
    current?.dispose()
    current=undefined
  }
  function update(rain=0){
    if(!current)return
    const {bird,levels,size}=current
    const distance=camera.position.distanceTo(bird.position)
    const projected=size.length*Math.abs(camera.projectionMatrix.elements[5])*innerHeight/(2*distance)
    let remaining=projected<1?0:1
    for(const level of levels){
      const {range,mesh,fade,wet}=level
      const weight=distance<range*.9?1:Math.max(0,(range-distance)/(.1*range))
      mesh.visible=remaining*weight>0
      fade.value=remaining===1?weight:-remaining
      wet.value=rain
      remaining*=1-weight
    }
  }
  function gooseSnapshot(){
    if(!current)return {generation,assets:[]}
    const {size,feet,levels,frayed}=current
    return {generation,assets:['adult'],...size,feet:[...feet],frayed,
      levels:levels.filter(l=>l.mesh.visible).map(l=>l.mesh.name)}
  }
  async function adult(draw=.2,tipDraw=0){
    stop()
    const id=generation,feet=support(ground,-233,-39,adultSize(draw).scale)
    if(!feet)return false
    const result=await load(draw,tipDraw,feet)
    if(generation!==id){result.dispose();return false}
    current=result
    scene.add(result.bird)
    update()
    return true
  }
  return {adult,gooseSnapshot,stop,update}
}
