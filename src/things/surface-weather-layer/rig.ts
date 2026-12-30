// Loopback-only comparison rig. Never inserts a mesh into the play scene.
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {Aerial} from '../../aerial.ts'
import type {Context} from '../feature-modules/index.ts'
import {sessions} from '../world-streaming/ground.ts'
import {bind,catalogue,surfaceAt,wearStates} from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import {SurfaceStage} from './shader.ts'

function picture(scene:T.Scene,camera:T.Camera,renderer:T.WebGLRenderer){
  const width=960,height=540
  const target=new T.WebGLRenderTarget(width,height,{colorSpace:T.SRGBColorSpace})
  const prior=renderer.getRenderTarget()
  try{
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    const canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const g=canvas.getContext('2d')!,image=g.createImageData(width,height)
    const data=new Uint8Array(width*height*4)
    renderer.readRenderTargetPixels(target,0,0,width,height,data)
    for(let j=0;j<height;j++)image.data.set(data.subarray(4*j*width,4*(j+1)*width),4*(height-j-1)*width)
    g.putImageData(image,0,0)
    return canvas.toDataURL('image/png').split(',')[1]
  }finally{
    renderer.setRenderTarget(prior);target.dispose()
  }
}

export async function flight(ctx:Context,renderer:T.WebGLRenderer){
  const session=sessions.get(ctx.plan)!
  const camera=new T.PerspectiveCamera(56,960/540,.1,2500)
  camera.position.set(165.0124,126.002,-356.311)
  camera.rotation.set(-1.44,0,0,'YXZ')
  const dest={label:'',x:165.0124,z:-221.311,yaw:0,pitch:1.44}
  const view=await Aerial.stream(camera,ctx.player,dest,false,ctx.ground,false,session.aerial.bind(session))
  try{
    ctx.signal.throwIfAborted()
    view.sky.intensity=2.08;view.sun.intensity=2.23
    view.scene.fog=new T.FogExp2(0xc4d7e3,.00091)
    return picture(view.scene,camera,renderer)
  }finally{view.dispose()}
}

export async function rig(ctx:Context,renderer:T.WebGLRenderer){
  const stage=new SurfaceStage()
  const air=ctx.gfx.air,scene=new T.Scene(),loader=new GLTFLoader()
  const records:{part:string,family:string,roughness:number,colour:[number,number,number]}[]=[]
  const sources:T.Group[]=[]
  const track=new Set<T.Material>(),geometry=new Set<T.BufferGeometry>()
  try{
    for(const name of ['campus-bench','sedan']){
      sources.push((await loader.loadAsync('/assets/'+name+'.glb')).scene)
      ctx.signal.throwIfAborted()
    }
    const item=new T.Group()
    function add(part:string,g:T.BufferGeometry,m:T.MeshStandardMaterial,family:string,x:number,z:number){
      const mesh=new T.Mesh(g,m)
      mesh.position.set(x,0,z);item.add(mesh)
      geometry.add(g);track.add(m)
      records.push({part,family,roughness:m.roughness,colour:[m.color.r,m.color.g,m.color.b]})
      stage.track(m,family==='wood'?'wood':family==='glass'?'pane':family==='metals'?'metal':'generic')
    }
    for(const name of ['BackedFrame','BackedTimber']){
      const root=sources[0].getObjectByName(name)!
      root.updateWorldMatrix(true,true)
      root.traverse(n=>{
        if(!(n instanceof T.Mesh))return
        const mat=n.material.clone()
        if(mat.name==='Frame')mat.color.setHex(0xf2c80f)
        const wood=name==='BackedTimber'
        add(mat.name,n.geometry.clone().applyMatrix4(n.matrixWorld),mat,wood?'wood':'metals',0,2.3)
      })
    }
    const car=sources[1].getObjectByName('sedan') as T.Mesh
    const g=car.geometry,surface=g.attributes._surface
    const parts=new Map<number,number[]>()
    for(let i=0;i<g.index!.count;i+=3){
      const code=surface.getX(g.index!.getX(i))
      if(!parts.has(code))parts.set(code,[])
      parts.get(code)!.push(g.index!.getX(i),g.index!.getX(i+1),g.index!.getX(i+2))
    }
    for(const [code,indices] of parts){
      const pane=code===2
      const m=new T.MeshStandardMaterial({vertexColors:true,transparent:pane,opacity:pane?.245:1,
        depthWrite:!pane,color:code===1?0xc43626:0xffffff,roughness:pane?.11:.4})
      add('sedan/'+code,g.clone().setIndex(indices).rotateY(1.17),m,
        pane?'glass':code===1||code===3?'metals':'generic',0,-.65)
    }
    const dry=item.clone()
    dry.traverse(n=>{
      if(n instanceof T.Mesh){n.material=n.material.clone();track.add(n.material)}
    })
    dry.position.x=-2.85;item.position.x=2.85
    scene.add(dry,item)
    const u=stage.uniforms
    u.swPin.value=1;u.swNeeded.value=1;u.swFrozenPins.value.fill(0)
    stage.set({air,report:message=>{throw Error(message)}})
    scene.background=new T.Color(.18,.18,.18)
    const floor=new T.Mesh(new T.PlaneGeometry(30,30),new T.MeshStandardMaterial({color:new T.Color(.18,.18,.18),roughness:1}))
    floor.rotation.x=-Math.PI/2;floor.position.y=-.005
    scene.add(floor,new T.AmbientLight(0xffffff,.25))
    track.add(floor.material);geometry.add(floor.geometry)
    for(const [x,y,z,power] of [[-3,5,4,800],[4,3,2,300],[0,4,-3,500]]){
      const lamp=new T.DirectionalLight(0xffffff,power/320)
      lamp.position.set(x,y,z);scene.add(lamp)
    }
    const camera=new T.OrthographicCamera(-5.75,5.75,5.75*9/16,-5.75*9/16,.1,100)
    camera.position.set(0,10.7,25);camera.lookAt(0,.7,0)
    return {records,png:picture(scene,camera,renderer)}
  }finally{
    stage.release()
    for(const root of sources)root.traverse(n=>{
      if(n instanceof T.Mesh){geometry.add(n.geometry);track.add(n.material)}
    })
    for(const g of geometry)g.dispose()
    for(const m of track)m.dispose()
  }
}

// Inspect the actual bound material after its wear program and the weather
// stage. A separate floating-point target keeps this out of the lens budget.
export function bindings(ctx:Context,renderer:T.WebGLRenderer,materials:Materials){
  const g=new T.PlaneGeometry(2,2),m=new T.MeshStandardMaterial({
    color:0x686868,emissive:0x201405,blending:T.NoBlending})
  const mesh=new T.Mesh(g,m),scene=new T.Scene(),stage=new SurfaceStage()
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,10)
  camera.position.z=1
  scene.add(mesh)
  const target=new T.WebGLRenderTarget(2,1,{type:T.FloatType,depthBuffer:false})
  const prior=renderer.getRenderTarget()
  const handle=bind(mesh,{owner:'calibration',part:'plate',family:'wood'},materials)
  const results=[]
  try{
    stage.set({air:ctx.gfx.air,report:e=>{throw Error(e)}})
    stage.discover(scene)
    const compile=m.onBeforeCompile
    m.onBeforeCompile=(s,r)=>{
      compile.call(m,s,r)
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        gl_FragColor=gl_FragCoord.x<1.?vec4(diffuseColor.rgb,diffuseColor.a):
          vec4(totalEmissiveRadiance,swReflect(swWater));
        return;
        #include <opaque_fragment>`)
    }
    const u=stage.uniforms
    u.swNeeded.value=1;u.swFrozenPins.value.fill(0)
    renderer.setRenderTarget(target)
    const read=(wet:number)=>{
      u.swPin.value=wet
      renderer.render(scene,camera)
      const data=new Float32Array(8)
      renderer.readRenderTargetPixels(target,0,0,2,1,data)
      const {family,part,owner}=surfaceAt({object:mesh})
      return {identity:[family,part,owner],colour:[...data.slice(0,3)],alpha:data[3],emission:[...data.slice(4,7)],lobe:data[7]}
    }
    for(const {family} of catalogue)for(const wear of wearStates){
      handle.update({family,wear,opacity:family==='glass'?.18:1})
      results.push({family,wear,dry:read(0),wet:read(1)})
    }
    return results
  }finally{
    renderer.setRenderTarget(prior)
    stage.release();handle.release()
    target.dispose();m.dispose();g.dispose()
  }
}
