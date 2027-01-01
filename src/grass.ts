import {graphicsDetail} from './graphics-quality.ts'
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
// A bound turf plants its own blades. Until it releases its run, no clump
// grows there. Everything else about the meadow and lawnAt stays the same.
type Claim=(x:number,z:number)=>boolean
const claims=new WeakMap<Graphics,Claim>()
export function claimLawn(gfx:Graphics,owns:Claim){
  if(claims.has(gfx))throw Error('Lawn already claimed')
  claims.set(gfx,owns)
  return ()=>{if(claims.get(gfx)===owns)claims.delete(gfx)}
}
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
  const ground=phys.plan.terrain
  const fill=grassPatch(mesh,size,step,(x,z)=>grows(x,z)&&lawnAt(phys,x,z)?ground.finished(x,z):undefined)
  // A sparse lawn keeps every second clump of the full one, in the same place.
  let share=graphicsDetail().grass
  const grows=(x:number,z:number)=>!claim?.(x,z)&&(share==='full'||share==='sparse'&&!((Math.floor(x/step)+Math.floor(z/step))&1))
  let claim:Claim|undefined
  let revision:number|undefined,original:boolean|undefined
  function update(x:number,z:number,force=false,stream=false){
    const surface=ground.surfaces,{grass}=graphicsDetail()
    if(grass!==share){share=grass;force=true}
    const owner=claims.get(gfx)
    if(owner!==claim){claim=owner;force=true}
    fill(x,z,force||surface?.revision!==revision||surface?.original!==original,stream)
    revision=surface?.revision;original=surface?.original
  }
  bindLawn(gfx,mesh,time=>{clock=time})
  return {mesh,update,advance:fill.advance}
}

// Each clump is seeded by its grid address. A three-metre move leaves most of
// the disk unchanged, including the expensive negative tests along pavements.
// Keep just the last disk and repack in the same order as a fresh planting.
export function grassPatch(mesh:T.InstancedMesh,size:number,step:number,height:(x:number,z:number)=>number|undefined){
  const matrix=new T.Matrix4(),scale=new T.Vector3(),width=2*size+1
  const packed=new Float32Array(mesh.instanceMatrix.array.length)
  let last=new Int32Array(width*width),next=new Int32Array(width*width)
  let cx=Infinity,cz=Infinity
  let job:Generator<void>|undefined
  function* plant(i0:number,j0:number){
    next.fill(0)
    let count=0,sampled=0
    for(let i=i0-size;i<=i0+size;i++)for(let j=j0-size;j<=j0+size;j++){
      if((i-i0)**2+(j-j0)**2>size*size)continue
      const slot=(i-i0+size)*width+(j-j0+size),a=i-cx+size,b=j-cz+size
      const prior=a>=0&&a<width&&b>=0&&b<width?last[a*width+b]:0
      if(prior){
        if(prior<0){next[slot]=-1;continue}
        mesh.getMatrixAt(prior-1,matrix)
      }else{
        if(sampled++===512){sampled=1;yield}
        const rand=random(Math.imul(i,73856093)^Math.imul(j,19349663))
        const px=(i+rand())*step,pz=(j+rand())*step
        const y=height(px,pz)
        if(y===undefined){next[slot]=-1;continue}
        const h=.65+.52*rand()+.17*Math.sin(px*.83+pz*.39)
        matrix.makeRotationY(rand()*Math.PI*2).scale(scale.set(1.2,h,1.2)).setPosition(px,y,pz)
      }
      matrix.toArray(packed,16*count)
      next[slot]=++count
    }
    mesh.instanceMatrix.array.set(packed.subarray(0,count*16))
    mesh.count=count
    const swap=last;last=next;next=swap;cx=i0;cz=j0
    mesh.instanceMatrix.clearUpdateRanges()
    if(mesh.count)mesh.instanceMatrix.addUpdateRange(0,mesh.count*16)
    mesh.instanceMatrix.needsUpdate=true
  }
  function advance(){
    if(job?.next().done)job=undefined
  }
  function fill(x:number,z:number,force=false,stream=false){
    const i0=Math.round(3*Math.round(x/3)/step),j0=Math.round(3*Math.round(z/3)/step)
    if(force)cx=Infinity
    if(i0===cx&&j0===cz){job=undefined;return}
    // The old patch extends five metres past the visible blades. Keep it
    // intact for a one-cell move and publish the new patch in one upload.
    if(stream&&Math.max(Math.abs(i0-cx),Math.abs(j0-cz))*step<4){
      if(job)advance()
      else job=plant(i0,j0)
      return
    }
    job=plant(i0,j0)
    while(job)advance()
  }
  return Object.assign(fill,{advance})
}
