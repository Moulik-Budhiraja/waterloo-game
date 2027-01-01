import {steering} from './things/vehicle-handling-physics/steering.ts'
import {mask,intact,parkedLights,filterLights,writeMask,paneCut,bumperCut} from './things/vehicle-framework/projection.ts'
import * as T from 'three'
import {instanceRows} from './instance-updates.ts'
import {loadCold} from './things/level-of-detail/cold.ts'
import type {Driver} from './traffic.ts'
import type {Car} from './stalls.ts'
import {Batch} from './mesh.ts'
import {Grid} from './geo.ts'
import {URL_BASE} from './graphics.ts'
import {fleets} from './things/surface-weather-layer/vehicles.ts'
import type {Ground} from './height.ts'
import {Beams} from './streets-beams.ts'
import type {Air} from './horizon.ts'
import type {reflectedPeople} from './vehicle-reflections.ts'
import type {WorldFinishes} from './things/material-library/world.ts'

type Sky=NonNullable<Air['vehicleSky']>
function drift(a:readonly number[],b:readonly number[]){
  return (a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
}

// Compare with the last completed cube, never with the preceding frame.
// At 256 pixels per face a second of ordinary sky motion shifts a highlight
// by less than 0.02 pixels. Weather fronts interpolate every tick. Limit
// drift in cloud cover and relative visibility against the captured sky,
// with no tolerance on a paused clock, flash or provider change.
function sameSky(a:Sky|undefined,b:Sky|undefined){
  return a&&b&&a.state===b.state&&b.instant>=a.instant&&b.instant-a.instant<1000&&
    (a.cloud===b.cloud&&a.visibility===b.visibility||b.instant>a.instant&&
      Math.abs(a.cloud-b.cloud)<.0002&&Math.abs(a.visibility-b.visibility)<.00025*Math.min(a.visibility,b.visibility))&&
    drift(a.sun,b.sun)<1e-8&&drift(a.moon,b.moon)<1e-8&&Math.abs(a.phase-b.phase)<1e-5
}

export async function motorModels(){
  return Promise.all(['sedan','utility','hatch','sport'].map(async name=>{
    const asset=await loadCold(URL_BASE+name+'.glb')
    return (asset.scene.getObjectByName(name) as T.Mesh).geometry as T.BufferGeometry
  }))
}
function distant(k:number){
  const m=new Batch()
  const h=[.94,1.09,.97,.92][k],top=[1.47,1.77,1.57,1.42][k],d=[4.73,4.82,4.29,4.62][k],estate=k===1||k===2
  const w=[1.81,1.93,1.76,1.84][k],gray=0x1f2832
  m.box(0,(.19+h)/2,0,w,h-.19,d,0xffffff,1)
  m.box(0,(h+top)/2,.34,w-.31,top-h,estate?2.58:1.75,gray,2)
  m.box(0,top,.34,w-.44,.083,estate?2.41:1.57,0xd3d3d3,1)
  for(const j of [-1,1]){
    m.quad([-j*(w/2-.025),h,.34+j*(estate?1.69:1.49)],[j*(w/2-.025),h,.34+j*(estate?1.69:1.49)],
      [j*(w/2-.19),top,.34+j*(estate?1.22:.805)],[-j*(w/2-.19),top,.34+j*(estate?1.22:.805)],gray,2)
    m.box(j*.533,h-.21,d/2,.46,.136,.06,0xc62b28,4)
    m.box(j*.533,h-.21,-d/2,.46,.136,.06,0xe1e1e1,4)
    m.box(0,.31,j*d/2,.4,.184,.04,0xd6d6d6)
    for(const z of [-d*.29,d*.29]){
      m.tube([j*(w/2-.157),.346,z],[j*(w/2+.02),.346,z],.353,.353,0x131318,9)
      m.tube([j*(w/2+.02),.346,z],[j*(w/2+.04),.346,z],.202,.202,0x9a9a9f,8,3)
    }
  }
  const g=m.geometry()
  g.setAttribute('_surface',g.getAttribute('surface'))
  return g
}
function clearCoat(reflection:T.Texture,night:{value:number},rain:{value:number},sun:{value:T.Vector3}){
  const body=new T.MeshLambertMaterial({vertexColors:true})
  body.onBeforeCompile=s=>{
    s.uniforms.street={value:reflection}
    Object.assign(s.uniforms,{night,rain,sun})
    const vars='flat varying vec4 conditionMask; varying vec3 panelPos; varying vec3 wn,wp; flat varying float typeID; varying vec4 lamps; flat varying float roadWet;\n'
    s.vertexShader='attribute vec4 _condition; attribute float _surface; attribute vec2 _axle; attribute vec4 _cruise; attribute vec4 _travel; attribute vec3 _steer;\n'+vars+s.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        mat2 rolling=mat2(_cruise.x,_cruise.y,-_cruise.y,_cruise.x);
        bool frontTyre=_axle.x>0.&&_axle.y<0.;
        float c=cos(_steer.x),s=sin(_steer.x);
        mat2 rack=mat2(c,s,-s,c);
        if(_axle.x>0.)objectNormal.yz=rolling*objectNormal.yz;
        if(frontTyre)objectNormal.xz=rack*objectNormal.xz;
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(_axle.x>0.){
          transformed.yz=rolling*(position.yz-_axle)+_axle;
          if(frontTyre){
            vec2 pivot=vec2(sign(position.x)*_steer.y,_axle.y);
            transformed.xz=pivot+rack*(transformed.xz-pivot);
          }
          vec2 pairTravel=_axle.y<0.?_travel.xy:_travel.zw;
          transformed.y+=position.x<0.?pairTravel.x:pairTravel.y;
        }
        roadWet=_steer.z;conditionMask=_condition;panelPos=position;
        lamps=vec4(step(.5,_cruise.z),step(.0,position.z),max(0.,_cruise.z-1.),step(.22,position.x*_cruise.w));
      `)
      .replace('#include <color_vertex>',T.ShaderChunk.color_vertex.replace('vColor.xyz *= instanceColor.xyz;','if(_surface==1.)vColor.xyz*=instanceColor.xyz;'))
      .replace('#include <project_vertex>',`
        wn=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;
        wp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;typeID=_surface;
        #include <project_vertex>`)
    s.fragmentShader=vars+'uniform samplerCube street; uniform float night,rain; uniform vec3 sun;\n'+s.fragmentShader
      .replace('#include <opaque_fragment>',`
      ${bumperCut}
      if(typeID>0.){
        float coating=roadWet<0.?rain:roadWet;
        vec3 n=normalize(wn),viewDir=normalize(cameraPosition-wp);
        vec3 dir=reflect(-viewDir,n);
        float angle=clamp(1.-dot(viewDir,n),0.,1.);
        float fr=angle*angle*angle;
        vec3 reflection=textureCube(street,dir).rgb;
        float glint=pow(max(0.,dot(dir,sun)),340.)*(1.-night)*(1.-coating*.82);
        if(typeID==1.) {
          outgoingLight+=reflection*(.056+fr*.62+.11*coating)+glint*vec3(1.1,1.,.88);
        }else if(typeID==2.) {
          outgoingLight=outgoingLight*.38+reflection*vec3(.224,.289,.375)*(.625+fr*1.17)+glint;
        }else if(typeID==3.){
          outgoingLight=outgoingLight*.25+reflection*.84+2.*glint;
        }else {
            outgoingLight+=diffuseColor.rgb*.23*(1.-night)+reflection*(.19+fr*.44);
            if(typeID==4.){
              float overrideLow=panelPos.z<0.?(panelPos.x<0.?conditionMask.x:conditionMask.y):0.;
              float enabled=overrideLow<0.?0.:max(lamps.x,overrideLow);
              // Night tails and brake lights occupy the red lenses. The
              // white front strips switch from DRL to a brighter low beam.
              #ifdef NIGHT_LIGHTS
              vec3 head,tail;
              vec3 indicator=nightLenses(wp,6,.85,.85,head,tail).rgb;
              vec3 front=head*smoothstep(.18,.56,diffuseColor.b)*2.88;
              vec3 back=tail*3.137;
              outgoingLight+=enabled*mix(front,back,lamps.y)+3.38*lamps.w*indicator;
              #else
              float low=max(overrideLow,max(smoothstep(.03,.67,night),smoothstep(.13,.73,coating)));
              float white=smoothstep(.18,.56,diffuseColor.b);
              vec3 front=vec3(.957,.962,1.)*white*(.45+2.43*low);
              vec3 back=vec3(.727,.015,.004)*low+vec3(2.41,.037,.009)*lamps.z;
              outgoingLight+=enabled*mix(front,back,lamps.y);
              outgoingLight+=vec3(3.38,.822,.018)*lamps.w;
              #endif
            }
          }
      }
      #include <opaque_fragment>`)
  }
  return body
}
export function chassisShade(n:number){
  const mat=new T.ShaderMaterial({
    vertexShader:`varying vec2 st;
    void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;
    void main(){
      vec2 p=abs(st-.5);
      float a=1.-smoothstep(.02,.23,length(max(vec2(0.),(p-vec2(.25,.343))*vec2(1.,1.56))));
      gl_FragColor=vec4(.016,.019,.02,a*.74);
      #include <colorspace_fragment>
    }`,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry(3.04,5.98).rotateX(-Math.PI/2).translate(0,.05,0),mat,n)
  mesh.userData.contactPlane=true
  mesh.renderOrder=1;mesh.frustumCulled=false
  return mesh
}
// Distant cars use RGB. Drop the redundant fourth channel on opaque
// traffic, fleet and visitor models so they all use the same paint program.
function opaquePaint(g:T.BufferGeometry){
  const c=g.attributes.color
  if(!(c instanceof T.BufferAttribute)||c.itemSize!==4||!c.normalized||
     !(c.array instanceof Uint16Array)||g.morphAttributes.color)return
  const rgba=c.array
  for(let i=3;i<rgba.length;i+=4)if(rgba[i]!==65535)return
  const rgb=new Uint16Array(c.count*3)
  for(let i=0,j=0;i<rgba.length;i+=4){
    rgb[j++]=rgba[i];rgb[j++]=rgba[i+1];rgb[j++]=rgba[i+2]
  }
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
}

export function rolling(g:T.BufferGeometry,k:number,moving:boolean,n:number){
  opaquePaint(g)
  const vertices=g.getAttribute('position'),type=g.getAttribute('_surface')
  const radius=[.337,.375,.323,.349][k],axle=[1.408,1.447,1.284,1.404][k]
  const coords=new T.BufferAttribute(new Float32Array(vertices.count*2),2)
  for(let i=0;i<vertices.count;i++){
    const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i)
    if(!moving){
      const centre=[4.73,4.82,4.29,4.62][k]*.29
      if(Math.abs(x)>.6&&y<.71&&Math.abs(Math.abs(z)-centre)<.36&&type.getX(i)!==1)
        coords.setXY(i,.346,Math.sign(z)*centre)
      continue
    }
    if(Math.abs(x)<.521||type.getX(i)===1)continue
    if((y-radius)**2+(Math.abs(z)-axle)**2<(radius+.009)**2)coords.setXY(i,radius,Math.sign(z)*axle)
  }
  g.userData.contactAxle={axle,moving}
  g.setAttribute('_axle',coords)
  const values=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage)
  for(let i=0;i<n;i++)values.setX(i,1)
  g.setAttribute('_cruise',values)
  // Share one attribute with wetness to fit the 16-slot WebGL limit.
  g.setAttribute('_steer',new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('_travel',new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage))
  return values
}

function publish(m:T.InstancedMesh){
  const {instanceMatrix,instanceColor,count}=m
  instanceMatrix.needsUpdate=true
  instanceRows(instanceMatrix,count)
  if(instanceColor){
    instanceColor.needsUpdate=true
    instanceRows(instanceColor,count)
  }
  // Contact shadows only carry transforms. Glass shares the body's
  // matrix and condition, so it needs no separate upload.
  const a=m.geometry.attributes
  if(a._cruise){
    instanceRows(a._cruise,count)
    instanceRows(a._condition,count)
    instanceRows(a._steer,count)
    instanceRows(a._travel,count)
  }
}

export type RoadCar=Pick<Driver,'build'|'suspension'|'matrix'|'body'|'coat'|'x'|'y'|'z'|'rx'|'rz'|'half'|'forward'|'gap'|'brake'|'wheel'|'priority'|'blinker'|'lamps'>
export class Motors {
  group=new T.Group()
  panes:T.InstancedMesh[]=[]
  bins:T.InstancedMesh[]=[]
  receivers:T.Matrix4[][]=[]
  state:T.InstancedBufferAttribute[]=[]
  private opening?:Car
  private splits=new Map<Car,number>()
  get openDoor(){return this.opening}
  set openDoor(car:Car|undefined){
    if(this.opening!==car){this.opening=car;this.moved=true}
  }
  split(car:Car){
    this.splits.set(car,(this.splits.get(car)??0)+1)
    this.moved=true
    let live=true
    return ()=>{
      if(!live)return
      live=false
      const n=this.splits.get(car)!
      if(n===1)this.splits.delete(car)
      else this.splits.set(car,n-1)
      this.moved=true
    }
  }
  parked:number[]=[]
  shadows=0
  color=new T.Color()
  map=new Grid<Car>(52)
  sky:T.CubeCamera
  shade=chassisShade(640)
  anchor=new T.Vector3()
  moved=true
  staggerReflections=false
  private immediate=true
  private face=-1
  near=0
  private night={value:0}
  private rain={value:0}
  private sun={value:new T.Vector3(.69,.58,.72).normalize()}
  private lastSky=new T.Vector2()
  readonly beams?:Beams
  private occupied?:RoadCar
  private coating=-1
  weather(night:number,rain:number,sunDirection?:T.Vector3,occupied?:RoadCar,wetness?:number){
    this.occupied=occupied
    this.coating=wetness??-1
    this.night.value=night
    this.rain.value=rain
    if(sunDirection)this.sun.value.copy(sunDirection).normalize()
    // A time skip should replace stale daytime reflections immediately.
    // Reuse the cube map between significant changes when stationary.
    if(Math.abs(night-this.lastSky.x)>.094||Math.abs(rain-this.lastSky.y)>.266){
      this.lastSky.set(night,rain)
      this.immediate=this.moved=true
    }
  }
  constructor(cars:Car[],models:T.BufferGeometry[],mobile:boolean,ground?:Ground){
    const target=new T.WebGLCubeRenderTarget(mobile?128:256)
    this.sky=new T.CubeCamera(1.3,330,target)
    const mat=clearCoat(target.texture,this.night,this.rain,this.sun)
    if(ground){
      fleets.set(ground,this)
      this.beams=new Beams(ground,mobile?56:104)
      this.group.add(this.beams.mesh)
    }
    this.group.add(this.shade)
    // Keep the usual back-then-front transparency passes. Giving each side
    // its own material avoids invalidating the program on every car batch.
    const front=new T.MeshPhongMaterial({color:0x7190a0,transparent:true,opacity:.245,depthWrite:false,
      envMap:target.texture,reflectivity:.32,combine:T.MixOperation})
    front.onBeforeCompile=s=>{
      const vars='flat varying vec4 conditionMask; varying vec3 panelPos;\n'
      s.vertexShader=vars+'attribute vec4 _condition;\n'+s.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nconditionMask=_condition;panelPos=position;')
      s.fragmentShader=vars+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+paneCut)
    }
    const back=front.clone()
    back.side=T.BackSide
    back.onBeforeCompile=front.onBeforeCompile
    const glazing=[back,front]
    for(let i=0;i<8;i++){
      const batch=new T.InstancedMesh(i<4?models[i]:distant(i%4),mat,i<4?136:468)
      batch.geometry.setAttribute('_condition',new T.InstancedBufferAttribute(new Float32Array(batch.instanceMatrix.count*4),4))
      if(i<4){
        const g=batch.geometry,surface=g.getAttribute('_surface'),index=g.index
        const panes:number[]=[],opaque:number[]=[]
        for(let j=0;j<(index?.count??surface.count);j+=3){
          const a=index?.getX(j)??j
          const list=surface.getX(a)===2?panes:opaque
          list.push(a,index?.getX(j+1)??j+1,index?.getX(j+2)??j+2)
        }
        const glass=new T.BufferGeometry()
        for(const name of ['position','normal'])glass.setAttribute(name,g.getAttribute(name))
        glass.setAttribute('_condition',g.getAttribute('_condition'));glass.setIndex(panes);g.setIndex(opaque)
        glass.addGroup(0,panes.length,0)
        glass.addGroup(0,panes.length,1)
        const panel=new T.InstancedMesh(glass,glazing,batch.instanceMatrix.count)
        panel.instanceMatrix=batch.instanceMatrix;panel.frustumCulled=false;panel.count=0
        this.group.add(panel);this.panes.push(panel)
      }
      this.state.push(rolling(batch.geometry,i%4,i<4,batch.instanceMatrix.count))
      batch.frustumCulled=false
      batch.castShadow=i<4;batch.receiveShadow=true
      batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
      this.group.add(batch);this.bins.push(batch);this.receivers.push([])
    }
    for(const car of cars)this.map.add(car,car.x,car.z)
  }
  private lit:Car[]=[]
  update(x:number,z:number) {
    this.lit.length=0
    const color=new T.Color()
    for(const b of this.bins)b.count=0
    this.shade.count=0
    const many=[]
    for(const car of this.map.around(x,z,206)){
      const d=(x-car.x)**2+(z-car.z)**2
      // The owner of a built vehicle draws it.
      if(!car.build&&car!==this.openDoor&&!this.splits.has(car)&&d<206**2)many.push({car,d})
    }
    many.sort((a,b)=>a.d-b.d)
    this.near=0
    for(const {car,d} of many){
      const state=mask(car.matrix)
      const detail=state!==intact||d<43**2&&this.near<78
      if(detail)this.near++
      const m=this.bins[car.body+(detail?0:4)]
      if(m.count>=m.instanceMatrix.count)continue
      this.receivers[car.body+(detail?0:4)][m.count]=car.matrix
      writeMask(m.geometry.getAttribute('_condition') as T.InstancedBufferAttribute,m.count,car.matrix)
      if(state.x>0||state.y>0)this.lit.push(car)
      m.setColorAt(m.count,color.setHex(car.coat))
      const rack=m.geometry.getAttribute('_steer') as T.InstancedBufferAttribute
      rack.setXYZ(m.count,steering.get(car.matrix)?.steerAngle??0,[.745,.805,.72,.76][car.body],-1)
      rack.needsUpdate=true
      const travel=m.geometry.getAttribute('_travel') as T.InstancedBufferAttribute
      travel.setXYZW(m.count,...(car.suspension??[0,0,0,0] as const))
      travel.needsUpdate=true
      m.setMatrixAt(m.count++,car.matrix)
      if(d<118**2&&this.shade.count<this.shade.instanceMatrix.count)this.shade.setMatrixAt(this.shade.count++,car.matrix)
    }
    for(const [i,g] of this.panes.entries())g.count=this.bins[i].count
    this.parked=this.bins.map(b=>b.count)
    this.shadows=this.shade.count
    for(const [i,v] of this.state.entries()){
      for(let j=0;j<this.parked[i];j++)v.setXYZW(j,1,0,0,0)
      v.needsUpdate=true
    }
    for(const m of [...this.bins,this.shade]){
      m.visible=m.count>0
      if(m.visible)publish(m)
    }
    this.group.visible=many.length>0
    if(many.length&&(this.moved||Math.hypot(x-this.anchor.x,z-this.anchor.z)>(this.near?39:125))) {
      const {x:px,y,z:pz}=many[0].car
      this.anchor.set(x,y,z)
      this.sky.position.set(px,y+1.82,pz)
      this.moved=true
    }
  }
  drive(cars:RoadCar[],x:number,z:number,time:number,population:RoadCar[]=cars){
    // Rows below parked[i] are written only on a spatial refresh.
    this.shade.count=this.shadows
    const beams=this.beams
    beams?.begin(this.night.value,this.rain.value)
    const flash=(d:RoadCar)=>(time+d.priority)% .846<.42?d.blinker:0
    if(beams?.shared)for(const car of this.lit)parkedLights(beams.shared,car)
    if(beams?.shared)for(const d of population){
      // An open frame carries no lamps.
      if(d.build)continue
      const distance=Math.hypot(x-d.x,z-d.z)
      const first=beams.shared.rows.length
      beams.vehicle(d,distance,flash(d),d===this.occupied&&this.coating>=0?this.coating:this.rain.value)
      filterLights(beams.shared,first,d.matrix)
    }
    for(let i=0;i<8;i++)this.bins[i].count=this.parked[i]
    for(const d of cars){
      if(d.build)continue
      const rr=(x-d.x)**2+(z-d.z)**2,i=d.body+(rr<69**2||mask(d.matrix)!==intact?0:4)
      const b=this.bins[i]
      if(b.count===b.instanceMatrix.count)continue
      const signal=flash(d)
      const n=b.count++
      writeMask(b.geometry.getAttribute('_condition') as T.InstancedBufferAttribute,n,d.matrix)
      this.receivers[i][n]=d.matrix
      const rack=b.geometry.getAttribute('_steer') as T.InstancedBufferAttribute
      rack.setXYZ(n,steering.get(d.matrix)?.steerAngle??0,[.745,.805,.72,.76][d.body],d===this.occupied?this.coating:-1)
      rack.needsUpdate=true
      const travel=b.geometry.getAttribute('_travel') as T.InstancedBufferAttribute
      travel.setXYZW(n,...(d.suspension??[0,0,0,0] as const))
      travel.needsUpdate=true
      this.state[i].setXYZW(n,Math.cos(d.wheel),Math.sin(d.wheel),1+d.brake,signal)
      if(beams&&!beams.shared&&rr<106**2)beams.vehicle(d,Math.sqrt(rr))
      b.setColorAt(n,this.color.setHex(d.coat))
      b.setMatrixAt(n,d.matrix)
      if(rr<136**2&&this.shade.count<this.shade.instanceMatrix.count)this.shade.setMatrixAt(this.shade.count++,d.matrix)
    }
    for(const [i,g] of this.panes.entries())g.count=this.bins[i].count
    beams?.finish()
    this.shade.visible=!!this.shade.count
    if(this.shade.count>this.shadows)publish(this.shade)
    let active=false
    for(let i=0;i<8;i++){
      const b=this.bins[i]
      b.visible=b.count>0
      if(b.count<=this.parked[i])continue
      active=true
      this.state[i].needsUpdate=true
      publish(b)
    }
    if(active&&(!this.group.visible&&this.moved||Math.hypot(x-this.anchor.x,z-this.anchor.z)>74)){
      const d=cars[0]
      this.anchor.set(x,d.y,z);this.sky.position.set(x,d.y+1.826,z);this.moved=true
    }
    this.group.visible=active||this.parked.some(n=>n>0)
  }
  private reflected=''
  private skyAtCapture?:Sky
  readonly invalidateReflection=()=>{this.moved=true}
  reflect(renderer:T.WebGLRenderer,scene:T.Scene,air?:Air,capture?:(draw:()=>void)=>void,
    people?:ReturnType<typeof reflectedPeople>,finishes?:WorldFinishes){
    const skyKey=air?.reflectionKey??''
    const sky=air?.vehicleSky
    if(!this.group.visible&&!skyKey)return
    const changed=this.reflected!==skyKey&&!sameSky(this.skyAtCapture,sky)
    const scheduled=this.moved||changed||this.face>=0
    const dirty=people?.changed(scheduled)
    const full=scheduled||dirty==='full'
    if(!full&&!dirty)return
    const visible=this.group.visible
    this.group.visible=false
    const auto=renderer.shadowMap.autoUpdate
    renderer.shadowMap.autoUpdate=false
    // Foreground rigs and their depth snapshots need one coherent pose.
    // An empty backdrop can instead refresh one cube face per live frame.
    const previous=this.moved?0:this.face
    const backdrop=()=>{
      const cube=this.sky,target=cube.renderTarget
      if(!this.staggerReflections||this.immediate||changed||previous<0||cube.coordinateSystem!==renderer.coordinateSystem||
        renderer.xr.enabled||target.texture.generateMipmaps)return cube.update(renderer,scene)
      if(!previous)cube.updateMatrixWorld()
      const saved=renderer.getRenderTarget(),side=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
      try{
        renderer.setRenderTarget(target,previous)
        renderer.render(scene,cube.children[previous] as T.Camera)
      }finally{renderer.setRenderTarget(saved,side,level)}
      if(previous===5)target.texture.needsPMREMUpdate=true
      else this.face=previous+1
    }
    const update=()=>{
      this.face=-1
      if(people)people.snapshot(renderer,backdrop)
      else backdrop()
      this.immediate=false
    }
    const render=!full?()=>people!.draw(renderer):capture?()=>capture(update):update
    this.moved=true
    try{
      if(air?.reflectionPass)air.reflectionPass(this.sky.position,render)
      else render()
    }
    finally{renderer.shadowMap.autoUpdate=auto;this.group.visible=visible}
    if(full){
      this.reflected=skyKey
      this.skyAtCapture=sky
      // A stationary camera and a paused sky can reuse this street indefinitely.
      finishes?.redrawWhenReady(this.invalidateReflection)
    }
    this.moved=false
  }
}
