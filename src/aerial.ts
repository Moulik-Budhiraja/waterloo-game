import {borrow} from './things/weeds-and-volunteer-plants/aerial.ts'
import {flightBay} from './things/sun-glare-and-god-rays/facade.ts'
import {coat} from './things/fog-and-mist/effects.ts'
import type {Flight} from './things/exposure-and-tonemapping/index.ts'
import {flights} from './things/surface-weather-layer/shader.ts'
import * as T from 'three'
import {line,type Destination} from './hud.ts'
import {mapAreas,type Campus} from './data.ts'
import type {Ground} from './height.ts'
import {flightBlend,paintPlans} from './things/ground-surfaces/flight.ts'
import {paintPark} from './aerial-park.ts'
import {pitchedRoof} from './city-roofs.ts'
import {intervals} from './streets-paint.ts'
import {cleared} from './edge-stones.ts'
import {Batch} from './mesh.ts'
import {lerp,random,smooth,midpoint,inRing,local} from './geo.ts'

// The aerial pass has a separate draw budget. Only the two ends of a trip
// need full terrain tiles, interiors, characters and street furniture.
type FlightData=Campus&{roofOffsets?:number[],treeRows?:number[],draws?:number,treeCount?:number}
export const detailFlights=new WeakMap<T.Camera,(mix:number,ground:()=>void,restore:()=>void)=>void>()
export class Aerial {
  private paintOnAscent?:()=>Promise<void>
  private moving?:{count:number,load:(i:number)=>Promise<Aerial>}
  static async stream(camera:T.PerspectiveCamera,from:{x:number,z:number},to:Destination,interior:boolean,
    ground:Ground,mobile:boolean,read:(x:number,z:number,u:number,v:number)=>Promise<FlightData>,lit=false,prepare?:(sheet:Aerial)=>void){
    const distance=Math.hypot(to.x-from.x,to.z-from.z)
    const count=Math.max(1,Math.ceil(distance/512))
    const height=Math.min(545,370+distance*.16)
    const pad=(height+45)*Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect)+15
    // Centre consecutive sheets on the same vertex and texel lattice. Each
    // extends past both endpoints of its leg, including the camera diagonal.
    const step=Math.ceil((pad+272)/119),span=step*240
    const load=async(i:number)=>{
      const t=(i+.5)/count
      const x=step*Math.round(lerp(from.x,to.x,t)/step),z=step*Math.round(lerp(from.z,to.z,t)/step)
      const near=distance<100&&!interior&&camera.aspect<1.85
      const data=await read(x-span/2,z-span/2,x+span/2,z+span/2)
      const view=new Aerial(data,ground,mobile,true,lit)
      try{
        if(!near){
          // Standalone sheets and the rest of the route are ready on return.
          if(i===0&&prepare&&!interior)view.paintOnAscent=async()=>{
            prepare(view)
            await view.paint(x,z,span,span)
          }
          else await view.paint(x,z,span,span)
        }
        return view
      }catch(e){view.dispose();throw e}
    }
    const first=await load(0)
    first.moving={load,count}
    return first
  }
  scene=new T.Scene()
  sky=new T.HemisphereLight(0xeaf0ff,0x828e90)
  sun=new T.DirectionalLight(0xfff3dc)
  private prepareSurface?:()=>void
  private paint:(x:number,z:number,w:number,h:number)=>Promise<void>
  dispose(){
    this.scene.traverse(node=>{
      if(node instanceof T.Mesh){
        node.geometry.dispose()
        node.material.map?.dispose()
        node.material.dispose()
        if(node instanceof T.InstancedMesh)node.dispose()
      }
    })
    this.scene.clear()
    this.paintOnAscent=undefined
    this.paint=async()=>{}
  }
  constructor(data:FlightData,ground:Ground,mobile:boolean,aligned=false,lit=false){
    const rnd=random(312),blocks=new Batch(true)
    const shadow:{x:number,z:number,r:number}[]=[]
    const stage=flights.get(ground)
    const map=new T.CanvasTexture(document.createElement('canvas'))
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
    const geo=new T.PlaneGeometry(1,1,240,240).rotateX(-Math.PI/2)
    const coords=geo.attributes.position,uv=geo.attributes.uv
    // Spend the texture budget on the swept camera footprint. Include the
    // view diagonal as the camera can rotate during the horizontal leg.
    this.paint=async(cx,cz,w,h)=>{
      const px=Math.min(5,4096/Math.max(w,h),Math.sqrt((mobile?11200000:15500000)/(w*h)))
      const c=map.image as HTMLCanvasElement
      const dimension=(n:number)=>aligned?Math.floor(n*px/240)*240:Math.ceil(n*px)
      c.width=dimension(w);c.height=dimension(h)
      const g=c.getContext('2d',{alpha:!!stage})!
      g.fillStyle='#6c854a';g.fillRect(0,0,c.width,c.height)
      g.translate(c.width/2,c.height/2);g.scale(c.width/w,c.height/h);g.translate(-cx,-cz)
      g.lineJoin=g.lineCap='round'
      if(ground.surfaces?.manifest)await paintPlans(g,ground.surfaces,cx,cz,w,h,ground.flight)
      else {
        const colors:Record<string,string>={grass:'#728d50',wood:'#536e48',pitch:'#77915b',parking:'#636568',paved:'#b4aca1',water:'#44717b',garden:'#6a8247'}
        for(const area of mapAreas(data)){
          if(!colors[area.type])continue
          line(g,area.p,true)
          for(const ring of area.holes||[]){
            g.moveTo(...ring[0])
            for(const point of ring)g.lineTo(...point)
            g.closePath()
          }
          g.fillStyle=colors[area.type];g.fill('evenodd')
        }
        for(const street of data.streets){
          if(street.sky||['fence','hedge','retaining_wall'].includes(street.type))continue
          line(g,street.p)
          if(street.type==='road'){
            g.lineWidth=street.w+.8
            g.strokeStyle='#b1b1a6';g.stroke()
          }
          g.lineWidth=street.w
          g.strokeStyle=street.type==='stream'?'#53797b':street.type==='road'?'#67686b':
            ['rail','service','aisle','driveway'].includes(street.type)?'#888887':'#bfb9ac'
          g.stroke()
          if(!data.streetPlan&&street.type==='road'&&street.w>=7){
            g.lineWidth=.27;g.strokeStyle='#d1b688';g.stroke()
          }
        }
      }
      for(const mark of data.streetPlan?.paint||[]){
        g.beginPath()
        for(const {a,yaw,parts} of intervals(mark))for(const [start,end] of parts){
          g.moveTo(...local(...a,yaw,start,0));g.lineTo(...local(...a,yaw,end,0))
        }
        g.lineWidth=mark.w
        g.strokeStyle=mark.kind==='yellow'?'#dfb04d':mark.kind==='green'?'#458675':'#e9e7da'
        g.stroke()
      }
      paintPark(g,!!ground.surfaces?.manifest)
      const rnd=random(152)
      // The flight view uses the same stall pitch and occupied banks as the street.
      const cars=['#8e979c','#34383f','#d5d6d4','#6e3635','#314251']
      for(const bank of data.parking||[]){
        const {p,a,n,w,d,paired,skip=[],skew=0}=bank
        for(const side of paired?[-1,1]:[0])for(let j=0;j<n;j++){
          if(skip.includes((side>0?n:0)+j))continue
          const [x,z]=local(...p,a,(j+.5)*w,side*d/2)
          if(ground.surface(x,z)!==5)continue
          g.save();g.translate(x,z);g.rotate(-a-skew)
          if(bank.color!=='none'){g.fillStyle='#c8c2b4';g.fillRect(-w*.5,-d*.5,.14,d)}
          if(rnd()<(bank.occupancy??.56)){
            if(bank.parallel)g.rotate(Math.PI/2)
            g.fillStyle='#282a32';g.fillRect(-1.13,-2.01,1.98,4.61)
            if(stage){
              g.globalCompositeOperation='destination-out';g.globalAlpha=.37
              g.fillRect(-1.13,-2.01,1.98,4.61)
              g.globalCompositeOperation='source-over';g.globalAlpha=1
            }
            g.fillStyle=cars[Math.floor(rnd()*cars.length)];g.fillRect(-.89,-2.2,1.78,4.4)
            g.fillStyle='#353a40';g.fillRect(-.84,-1.36,1.68,.72);g.fillRect(-.84,.92,1.68,.49)
          }
          g.restore()
        }
      }
      // Small tonal changes break up large continuous lawns and roofs.
      const grain=document.createElement('canvas')
      grain.width=grain.height=256
      const noise=grain.getContext('2d')!,pixels=noise.createImageData(256,256)
      for(let i=0;i<pixels.data.length;i+=4){
        pixels.data.fill(rnd()*255,i,i+3)
        pixels.data[i+3]=22
      }
      noise.putImageData(pixels,0,0)
      g.fillStyle=g.createPattern(grain,'repeat')!
      g.fillRect(cx-w/2,cz-h/2,w,h)
      g.fillStyle='#16243650'
      // Opaque land does not need opacity. Retain the painted shadow
      // transmission there so snow can replace paint without erasing shade.
      const shade=(rule:CanvasFillRule='nonzero')=>{
        if(stage){g.globalCompositeOperation='destination-out';g.fill(rule);g.globalCompositeOperation='source-atop'}
        g.fill(rule)
      }
      for(const b of data.blocks){
        g.save()
        // Only footprint contact survives a change of solar bearing.
        if(!lit)g.translate(-b.h*.39,b.h*.23)
        line(g,b.p,true)
        if(lit)for(const ring of b.holes??[]){
          g.moveTo(...ring[0])
          for(let i=1;i<ring.length;i++)g.lineTo(...ring[i])
          g.closePath()
        }
        shade(lit?'evenodd':'nonzero');g.restore()
      }
      for(const {x,z,r} of shadow){g.beginPath();g.arc(x,z,r,0,2*Math.PI);shade()}
      g.globalCompositeOperation='source-over'
      const points:[number,number][]=[]
      for(let i=0;i<coords.count;i++){
        const x=cx+(uv.getX(i)-.5)*w,z=cz+(.5-uv.getY(i))*h
        points.push([x,z])
      }
      const heights=await ground.sampleView(points)
      points.forEach(([x,z],i)=>coords.setXYZ(i,x,ground.surfaces?.height(x,z)??heights[i],z))
      coords.needsUpdate=true
      geo.computeVertexNormals();geo.computeBoundingSphere()
      map.dispose();map.needsUpdate=true
    }
    // Advance the original random sequence over culled survey rows.
    let roofs=0
    for(const [row,b] of data.blocks.entries()){
      while(roofs<(data.roofOffsets?.[row]??0)){rnd();roofs++}
      if(!b.city?.form&&b.city?.roof==null&&b.h>=10)roofs++
      const y=b.base+b.h-(b.city?.form?.rise||0)
      if(b.city?.form)pitchedRoof(blocks,b,b.city,false)
      else blocks.slab(b.p,y,b.city?.roof??(b.h<10?0x716962:rnd()>.6?0xaca9a3:0x888582),0,b.holes)
      // Break up large flat roof silhouettes with shallow rooftop plant.
      if(b.h>7&&!b.city?.form){
        const [x,z]=midpoint(b.p)
        const fits=(u:number,v:number)=>inRing(u,v,b.p)&&!b.holes?.some(h=>inRing(u,v,h))
        for(let j=0;j<3;j++){
          const u=x+j*3.6-2,v=z+(j%2)*4
          if(![-2,2].every(dx=>[-2,2].every(dz=>fits(u+dx,v+dz))))continue
          blocks.horizontal(u-.51,y+.04,v+.24,3.12,2.8,0x474642)
          blocks.box(u,y+.52,v,2.8,1.03,2.35,0xbab8b0)
          blocks.horizontal(u,y+1.06,v,2.19,1.78,0x696a69)
        }
      }
      for(const ring of [b.p,...(b.holes||[])]){
        for(let i=0;i<ring.length;i++){
          const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length]
          if(b.h>10&&!b.city?.form){
            const len=Math.hypot(u-x,v-z)
            if(len>2){
              const dx=(v-z)*.32/len,dz=(x-u)*.32/len
              blocks.quad([x+dx,y+.12,z+dz],[u+dx,y+.12,v+dz],[u-dx,y+.12,v-dz],[x-dx,y+.12,z-dz],0xcccbc4)
            }
          }
          blocks.quad([x,b.base-1,z],[u,b.base-1,v],[u,y,v],[x,y,z],b.h<12?0x906e5a:0xb1a797,
            ...flightBay(b,Math.hypot(u-x,v-z)))
        }
      }
    }
    while(roofs<(data.draws??0)){rnd();roofs++}
    // Irregular crowns with shaded centres retain detail directly overhead.
    const crown=new T.IcosahedronGeometry(1,1),vertices=crown.attributes.position,leaf=[]
    for(let i=0;i<vertices.count;i++){
      const x=vertices.getX(i),z=vertices.getZ(i),y=vertices.getY(i)
      const r=.96+.145*Math.sin(x*17+z*9+y*3)+.068*Math.sin(z*22+y*7)
      vertices.setXYZ(i,x*r,y*r,z*r)
      const light=.62+.32*y+.16*rnd()
      leaf.push(light,light,light*.95)
    }
    crown.setAttribute('color',new T.Float32BufferAttribute(leaf,3))
    const trees=new T.InstancedMesh(crown,surfaced(true),data.trees.length)
    const matrix=new T.Matrix4(),scale=new T.Vector3()
    trees.count=0
    let cursor=0
    const skip=(end:number)=>{while(cursor<end){rnd();rnd();rnd();rnd();cursor++}}
    for(const [row,[x,z,h]] of data.trees.entries()){
      skip(data.treeRows?.[row]??row);cursor++
      // Keep the four seeded draws per survey row so later crowns stay unchanged.
      const r=h*(.24+.15*rnd()),angle=6.28*rnd(),tint=rnd(),light=.74+.5*rnd()
      if(cleared(x,z))continue
      const i=trees.count++
      trees.setMatrixAt(i,matrix.makeRotationY(angle).scale(scale.set(r,h*.38,r)).setPosition(x,ground.at(x,z)+h*.63,z))
      trees.setColorAt(i,new T.Color(tint>.45?0x537540:0x627e46).multiplyScalar(light))
      shadow.push(lit?{x,z,r}:{x:x-h*.29,z:z+h*.18,r})
    }
    skip(data.treeCount??cursor)
    this.sun.position.set(35,55,-24)
    this.scene.background=new T.Color(0x8c997e)
    const land=new T.Mesh(geo,new T.MeshLambertMaterial({map}))
    const skyline=blocks.mesh(surfaced(false),false)
    blocks.discardVertices()
    this.scene.add(land,trees,skyline,this.sky,this.sun)
    // Share the live coating uniforms, including during a cached flight.
    if(stage)this.prepareSurface=()=>stage.prepare?.()
    stage?.track(land.material,'flight')
    stage?.track(skyline.material,'skyline')
    stage?.discover(this.scene)
  }
  async fly(renderer:T.WebGLRenderer,camera:T.PerspectiveCamera,from:{x:number,y:number,z:number,yaw:number},
    to:Destination,night:number,interior:boolean,draw:()=>void,arrive:()=>Promise<void>,
    prepareNear:(radius:number)=>void,illuminate?:(light:T.DirectionalLight)=>void,
    atmosphere?:(view:Aerial,output:T.WebGLRenderTarget|null)=>boolean,signal?:AbortSignal,
    captureFlight?:(mix:number,redraw:()=>void,scene:T.Scene)=>void,exposure?:Flight){
    const turn=to.yaw-from.yaw,delta=Math.atan2(Math.sin(turn),Math.cos(turn))
    const distance=Math.hypot(to.x-from.x,to.z-from.z)
    const nearTrip=distance<100&&!interior&&camera.aspect<1.85
    const height=nearTrip?202:Math.min(545,370+distance*.16)
    if(!nearTrip&&!this.moving){
      const pad=(height+45)*Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect)+15
      await this.paint((from.x+to.x)/2,(from.z+to.z)/2,Math.abs(to.x-from.x)+2*pad,Math.abs(to.z-from.z)+2*pad)
    }
    this.sky.intensity=2.08-night*1.55;this.sun.intensity=2.23-night*2.08
    this.scene.fog=new T.FogExp2(night>.6?0x1d2a43:0xc4d7e3,.00091)
    // Crossfade two registered views at the same altitude. Keep the city
    // visible through the change of detail, even during a slow tile fetch.
    const size=renderer.getDrawingBufferSize(new T.Vector2())
    const layer=new T.WebGLRenderTarget(size.x,size.y,{colorSpace:T.SRGBColorSpace,samples:Math.min(2,renderer.capabilities.maxSamples)})
    const overlay=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshBasicMaterial({
      map:layer.texture,transparent:true,depthTest:false,depthWrite:false,toneMapped:false
    }))
    const screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
    overlay.position.z=-1
    let active:Aerial=this,index=0
    const moving=this.moving
    const prepare=()=>{
      if(!moving||index+1>=moving.count)return
      return moving.load(index+1).then(view=>({view}),error=>({error}))
    }
    let ahead:ReturnType<typeof prepare>
    let painting:Promise<{error:unknown}|undefined>|undefined
    const renderSheet=(output:T.WebGLRenderTarget|null)=>{
      const saved=renderer.getRenderTarget()
      const restorePlants=borrow(renderer,active.scene)
      try{
        if(atmosphere?.(active,output))return
        renderer.setRenderTarget(output)
        renderer.render(active.scene,camera)
      }finally{restorePlants?.();renderer.setRenderTarget(saved)}
    }
    let seconds=0
    const composite=(mix:number)=>{
      signal?.throwIfAborted()
      illuminate?.(active.sun)
      if(mix>0)active.prepareSurface?.()
      if(exposure){exposure.compose(mix,seconds,draw,renderSheet);return}
      if(mix<=0){draw();return}
      if(mix>=1){renderSheet(null);return}
      renderSheet(layer)
      draw()
      const clear=renderer.autoClear
      overlay.material.opacity=mix
      renderer.autoClear=false
      try{renderer.render(overlay,screen)}finally{renderer.autoClear=clear}
    }
    let previousMix=0
    const compose=(mix:number)=>{
      // A slow frame can span the whole altitude interval. Still draw
      // one registered overlap without changing the route or adding time.
      if(Math.abs(mix-previousMix)===1&&atmosphere)mix=.5
      previousMix=mix
      composite(mix)
      captureFlight?.(mix,()=>composite(mix),active.scene)
      // Only the loopback detail adapter installs this observer. Replay the
      // live ground pass at this exact flight pose, without the painted sheet.
      const inspect=detailFlights.get(camera)
      if(inspect)inspect(mix,()=>composite(0),()=>composite(mix))
    }
    const vertical=async(up:boolean,x:number,z:number,yaw:number)=>{
      const position=camera.position.clone(),rotation=camera.quaternion.clone()
      const overhead=new T.Quaternion().setFromEuler(new T.Euler(-Math.PI/2,yaw,0,'YXZ'))
      const stops=[position,new T.Vector3(x,position.y+17,z),new T.Vector3(x,position.y+72,z),new T.Vector3(x,height,z)]
      // On low outdoor departures the first two rises show only ground.
      // Start the sheet during the first hold. Finish before any overlap.
      const paint=this.paintOnAscent
      this.paintOnAscent=undefined
      const defer=paint&&!interior&&flightBlend(stops[2].y,camera.aspect)===0
      if(up&&!defer){
        if(paint)await paint()
        ahead=prepare()
      }
      const cycle=[0,1,2]
      for(const i of up?cycle:cycle.reverse()){
        if(painting&&i===2){
          const result=await painting
          painting=undefined
          if(result)throw result.error
          signal?.throwIfAborted()
          ahead=prepare()
        }
        await animate([460,315,365][i],(t,dt)=>{
          seconds+=dt
          signal?.throwIfAborted()
          const k=up?t:1-t
          camera.position.lerpVectors(stops[i],stops[i+1],k)
          camera.quaternion.slerpQuaternions(rotation,overhead,i?1:k)
          const blend=nearTrip?0:up&&interior?smooth(.04,.85,i+k):flightBlend(camera.position.y,camera.aspect)
          compose(blend)
          cloud(smooth(112,height,camera.position.y))
        })
        if(up||i){
          const pause=hold(i===2?720:640)
          if(!i&&defer)painting=paint().then(()=>undefined,error=>({error}))
          await pause
        }
      }
    }
    const cloud=(density:number)=>{
      const style=document.body.style
      style.setProperty('--mist',String(.42*density))
      style.setProperty('--drift',(-camera.position.x*.07)+'px '+(-camera.position.z*.07)+'px')
    }
    document.body.style.setProperty('--haze',new T.Color(0xb9c9d6).lerp(new T.Color(0x19253e),night).getStyle())
    document.body.classList.add('flying')
    try{
      if(nearTrip){
        // Ground can sit below zero. Cover the rotating view out to its corners.
        prepareNear((height+45)*Math.tan(camera.fov*Math.PI/360)*Math.hypot(1,camera.aspect))
      }
      await vertical(true,from.x,from.z,from.yaw)
      await animate(1050+Math.min(1100,distance*.64),async (t,dt)=>{
        seconds+=dt
        while(moving&&ahead&&t*moving.count>=index+1){
          const result=await ahead
          ahead=undefined
          if('error' in result)throw result.error
          const view=result.view
          view.sky.intensity=this.sky.intensity;view.sun.intensity=this.sun.intensity
          view.scene.fog=this.scene.fog
          active.dispose();active=view;index++
          ahead=prepare()
        }
        signal?.throwIfAborted()
        camera.position.set(lerp(from.x,to.x,t),height,lerp(from.z,to.z,t))
        camera.rotation.set(-Math.PI/2,from.yaw+delta*t,0,'YXZ')
        compose(nearTrip?0:1)
        cloud(1)
      })
      // Never let a ground-level frame reach the screen during the hold.
      // Both the minimum pause and the destination preparation must finish.
      signal?.throwIfAborted()
      const gate=Promise.all([hold(820),arrive()])
      if(signal){
        let cancel:()=>void
        const aborted=new Promise<never>((_,reject)=>{
          cancel=()=>reject(signal.reason)
          signal.addEventListener('abort',cancel,{once:true})
        })
        try{await Promise.race([gate,aborted])}
        finally{signal.removeEventListener('abort',cancel!)}
        signal.throwIfAborted()
      }else await gate
      const landing=camera.position.clone(),look=camera.quaternion.clone()
      try{
        camera.position.set(to.x,height,to.z)
        camera.rotation.set(-Math.PI/2,to.yaw,0,'YXZ')
        compose(nearTrip?0:1)
        await new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()))
      }finally{camera.position.copy(landing);camera.quaternion.copy(look)}
      await vertical(false,to.x,to.z,to.yaw)
    }finally{
      if(active!==this)active.dispose()
      void ahead?.then(result=>{if('view' in result)result.view.dispose()})
      layer.dispose();overlay.geometry.dispose();overlay.material.dispose()
      document.body.style.removeProperty('--drift')
      document.body.classList.remove('flying')
      document.body.style.removeProperty('--mist')
      document.body.style.removeProperty('--haze')
      // An interrupted ascent still owns the sheet until its last write.
      if(painting)await painting
    }
  }
}
// Use world space for fine detail so highlights stay put during rotation.
function surfaced(foliage:boolean){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:foliage?T.FrontSide:T.DoubleSide})
  material.onBeforeCompile=(shader,renderer)=>{
    const varying='varying vec3 aerialPoint;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vec4 point=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        point=instanceMatrix*point;
      #endif
      aerialPoint=(modelMatrix*point).xyz;`)
    shader.fragmentShader=varying+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 st=aerialPoint.xz;
      vec3 cell=fract(floor(st*1.35).xyx*vec3(.1031,.1030,.0973));
      cell+=dot(cell,cell.yzx+33.33);
      float tone=fract((cell.x+cell.y)*cell.z)-.5;
      ${foliage?`diffuseColor.rgb*=1.+.66*tone+.12*sin(aerialPoint.y*4.2);`:`
        vec2 joint=abs(fract(st/4.5)-.5)*4.5;
        float seam=smoothstep(.0,.24,min(joint.x,joint.y));
        diffuseColor.rgb*=(.91+.09*seam+.17*tone);`}
    `)
    if(foliage)coat(shader,renderer)
  }
  material.customProgramCacheKey=()=>foliage?'flight-trees':'flight-buildings'
  return material
}
const hold=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms))
async function animate(ms:number,draw:(t:number,seconds:number)=>void){
  const frame=()=>new Promise<number>(resolve=>requestAnimationFrame(resolve))
  let last=await frame(),elapsed=0
  for(;;){
    const now=await frame()
    const dt=Math.max(0,Math.min(65,now-last,ms-elapsed))
    elapsed+=dt;last=now
    const t=Math.min(1,elapsed/ms)
    await draw(smooth(0,1,t),dt/1000)
    if(t===1)return
  }
}
