import {larchPaving} from './larch-entrance.ts'
import {oldPostApron} from './old-post-apron.ts'
import {alApron} from './arts-plan.ts'
import {amosApron} from './amos-entrance.ts'
import {roslinSurface} from './roslin-corner.ts'
import {pommelSurface} from './pommel-corner.ts'
import {princessSurface} from './albert-princess.ts'
import {dietzSurface} from './dietz-corner.ts'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {URL_BASE,type Graphics} from './graphics.ts'
import type {Physics} from './physics.ts'
import {random,nearLine,type Ring} from './geo.ts'
import {busway,lineOfRail} from './rail-line.ts'
import {onGlassPavers,onRackPavers} from './rack-paving.ts'
import {onPatio,onWorn} from './languages-patio.ts'
import {courtGround} from './tatham-court.ts'
import {lotGround} from './tatham-lot.ts'
import {underStone} from './edge-stones.ts'
import {onCouttsSteps,onCouttsWall} from './coutts-steps.ts'
import {onArtsSteps} from './arts-steps.ts'
import {laidAt} from './two-row-path.ts'
import {driveGround} from './tatham-drive.ts'

import {bindLawn,displacement} from './things/wind-field/lawn.ts'

const beds=new WeakMap<Physics,Ring[]>()
export function lawnAt(phys:Physics,x:number,z:number){
  if(larchPaving(x,z,.28)||oldPostApron(x,z,.28)||amosApron(x,z)||roslinSurface(x,z)||pommelSurface(x,z)||dietzSurface(x,z)||princessSurface(x,z))return false
  const ground=phys.plan.terrain,drive=driveGround(x,z),court=drive||courtGround(x,z)
  if(ground.surfaces&&!ground.surfaces.rootClear(x,z))return false
  if(!drive&&lotGround(x,z,ground))return false
  // Surveyed ground replaces the coarse lawn map, with clear concrete edges.
  if(court){
    const turf=drive?driveGround:courtGround
    if([-.06,.06].some(d=>turf(x+d,z)!=='lawn'||turf(x,z+d)!=='lawn'))return false
  }else if(ground.surface(x,z)!==1||ground.surface(x-.28,z)!==1||ground.surface(x+.28,z)!==1||
    ground.surface(x,z-.28)!==1||ground.surface(x,z+.28)!==1)return false
  const dx=x-464.13,dz=z+689.85,u=Math.abs(dx*.4544+dz*.891),v=-dx*.891+dz*.4544
  if(u<32.1&&v>-.25&&v<(u<3.15?6.05:2.47))return false
  // The aerial lawn mask includes the centre of the double track.
  if(x>80&&x<186&&z> -345&&z< -210){
    let paths=beds.get(phys)
    if(!paths){
      paths=[true,false].map(s=>lineOfRail(phys.plan.data.streets,s).filter(([x,z])=>x>60&&x<210&&z> -380&&z< -180))
      beds.set(phys,paths)
    }
    if(paths.some(path=>nearLine(x,z,path,4.05)))return false
  }
  // The terminal has surveyed pavement in addition to the terrain mask.
  if(Math.abs(z+450)<135&&Math.abs(x-125)<205){
    const [u,v]=busway.uv(x,z)
    if(u> -55&&u<224&&v> -9&&v<28)return false
    if(u>=-66.5&&u<=-55&&v>3.65&&v<19.1)return false
  }
  if(alApron(x,z)||onRackPavers(x,z)||onGlassPavers(x,z)||onPatio(x,z)||onWorn(x,z)||underStone(x,z)||onArtsSteps(x,z)||onCouttsSteps(x,z)||onCouttsWall(x,z)||laidAt(x,z,.05))return false
  return !phys.wet(x,z)&&!phys.plan.at(x,z)&&!phys.outdoor.blocked(x,ground.at(x,z)+.1,z,.17,.18)
}

export async function meadow(phys:Physics,gfx:Graphics,mobile:boolean){
  const asset=await new GLTFLoader().loadAsync(URL_BASE+'grass.glb')
  const geometry=(asset.scene.getObjectByName('Grass') as T.Mesh).geometry
  const radius=mobile?9:15,step=mobile?.413:.342
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  let clock:{value:number}|undefined
  mat.customProgramCacheKey=()=>`lawn-${radius}-${clock?'field':'ambient'}`
  mat.onBeforeCompile=s=>{
    s.uniforms.breeze=clock??gfx.time
    s.uniforms.snowCover=gfx.air.snowpack
    s.uniforms.lawn={value:gfx.textures.lawn}
    s.vertexShader=(clock?'attribute vec2 lawnFlow;\n':'')+'uniform float breeze,snowCover; uniform sampler2D lawn;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 base=instanceMatrix[3].xyz;
        float fade=(1.-smoothstep(${radius-5}.,${radius}.,distance(cameraPosition,base)))*(1.-smoothstep(.08,.56,snowCover));
        float wind=sin(dot(base.xz,vec2(.87,.42))+breeze*1.93)+.42*sin(base.x*2.6-breeze*3.2);
        ${clock?displacement:'transformed.x+=wind*pow(max(0.,position.y),2.)*.86;'}
        transformed.y=transformed.y*fade-.018*(1.-fade);
        vColor.rgb*=texture2D(lawn,base.xz*.247).rgb*vec3(1.23,1.29,1.16);`)
  }
  const size=Math.ceil((radius+5)/step),mesh=new T.InstancedMesh(geometry,mat,(size*2+1)**2)
  mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0
  const matrix=new T.Matrix4(),scale=new T.Vector3()
  let cx=Infinity,cz=Infinity,revision=0
  function update(x:number,z:number){
    const u=Math.round(x/3),v=Math.round(z/3)
    if(u===cx&&v===cz&&revision===(phys.plan.terrain.surfaces?.revision??0))return
    revision=phys.plan.terrain.surfaces?.revision??0
    cx=u;cz=v;mesh.count=0
    const i0=Math.round(3*u/step),j0=Math.round(3*v/step)
    for(let i=i0-size;i<=i0+size;i++)for(let j=j0-size;j<=j0+size;j++){
      if((i-i0)**2+(j-j0)**2>size*size)continue
      const rand=random(Math.imul(i,73856093)^Math.imul(j,19349663))
      const px=(i+rand())*step,pz=(j+rand())*step
      if(!lawnAt(phys,px,pz))continue
      const h=.65+.52*rand()+.17*Math.sin(px*.83+pz*.39)
      matrix.makeRotationY(rand()*Math.PI*2).scale(scale.set(1.2,h,1.2))
      mesh.setMatrixAt(mesh.count++,matrix.setPosition(px,phys.plan.terrain.finished(px,pz),pz))
    }
    mesh.instanceMatrix.needsUpdate=true
  }
  bindLawn(gfx,mesh,time=>{clock=time})
  return {mesh,update}
}
