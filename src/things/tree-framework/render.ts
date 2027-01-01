import * as T from 'three'
import {BARK} from '../../mesh.ts'
import type {Own,Woods} from '../../trees.ts'
import {readAsset,loadLevel} from '../asset-pipeline/index.ts'
import {cells,GAIN,SIDE,type sheet} from './blades.ts'
import {YOUNG,SPRIGS,habits,sprig,dimensions,skeleton,poseLeaves,poseWood,validateGraph,
  type Axis,type Blade,type Cage,type Profile,type Site} from './growth.ts'

export type Growth={version:number,height:number,variant:number,axes:Axis[]}
export type Template=Awaited<ReturnType<typeof loadTemplate>>
export const names=habits.flatMap(h=>['a','b'].map(v=>h.key+'-'+v))
// The palettes tint a leaf texture with these averages. Share them, so that a
// species colour looks the same on a grown tree as on the trees beside it.
const TONE={lobed:[.27,.31,.16],oval:[.34,.40,.21],needle:[.6,.6,.6]} as const
type Shader=Parameters<T.Material['onBeforeCompile']>[0]

function cage(g:T.BufferGeometry):Cage&{index:T.BufferAttribute,position:T.BufferAttribute}{
  const [axis,arc,ring]=['_axis','_arc','_ring'].map(k=>{
    const a=g.getAttribute(k)
    if(!a)throw Error('Missing '+k)
    return a.array
  })
  return {axis,arc,ring,count:axis.length,index:g.index!,position:g.getAttribute('position') as T.BufferAttribute}
}
export async function loadTemplate(name:string,signal:AbortSignal,level=0){
  const r=await fetch(`/assets/things/tree-framework/${name}/manifest.json`,{signal})
  if(!r.ok)throw Error('Missing tree '+name)
  const source=await r.json() as {growth:Growth},manifest=readAsset(source)
  const {growth}=source
  if(manifest.model!==name||growth?.version!==1)throw Error('Unknown growth of '+name)
  validateGraph(growth.axes)
  const asset=await loadLevel(manifest,name,level,signal)
  try{
    const part=(id:string)=>cage((asset.parts.get(id) as T.Mesh).geometry)
    // Keep only the arrays. Every tree is posed from them into its own mesh.
    return {name,manifest,growth,stem:part('stem'),sprays:part('sprays')}
  }finally{asset.release()}
}

// Long furrows that wander, run together and part again, and close around the
// stem. They fade to their average shade before they get finer than a pixel,
// and toward the edge of the stem, where their sides would turn away.
const furrows=(s:Shader)=>{
  s.vertexShader='attribute vec3 furrow;varying vec4 vFurrow;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vFurrow=vec4(furrow,uv.y);`)
  // The noise comes from the game's own header, so this stands after it.
  s.fragmentShader=s.fragmentShader.replace('void main() {',`
    varying vec4 vFurrow;
    float ridge(vec2 q,float around){
      vec2 i=floor(q),f=q-i;f=f*f*(3.-2.*f);
      vec2 x=mod(vec2(i.x,i.x+1.),around);
      return mix(mix(noise21(vec2(x.x,i.y)),noise21(vec2(x.y,i.y)),f.x),mix(noise21(vec2(x.x,i.y+1.)),noise21(vec2(x.y,i.y+1.)),f.x),f.y);
    }
    float barkGroove(vec2 p,float around){
      float y=p.y/.15;
      float x=p.x+1.5*(ridge(vec2(p.x,.62*y),around)-.5)+.5*(ridge(vec2(2.*p.x+.5,2.1*y+57.),2.*around)-.5);
      return (1.-smoothstep(.03,.24,.5-abs(fract(x)-.5)))*mix(.3,1.,smoothstep(.16,.5,ridge(vec2(p.x+.5,.8*y+23.),around)));
    }
    void main() {`).replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 bark=vFurrow.xw;
    vec3 barkTilt=vec3(0.);
    float barkFade=(1.-smoothstep(.2,.7,fwidth(bark.x)))*smoothstep(.08,.35,abs(dot(normalize(vNormal),normalize(vViewPosition))));
    float groove=.2;
    if(vFurrow.z*barkFade>.01){
      groove=barkGroove(bark,vFurrow.y);
      // The way around the limb and along it, in metres on the screen.
      vec3 barkX=dFdx(-vViewPosition),barkY=dFdy(-vViewPosition);
      vec2 acrossX=dFdx(bark),acrossY=dFdy(bark);
      float barkDet=acrossX.x*acrossY.y-acrossX.y*acrossY.x;
      barkDet=barkDet<0.?min(barkDet,-1e-10):max(barkDet,1e-10);
      vec3 around=(barkX*acrossY.y-barkY*acrossX.y)/barkDet,along=(barkY*acrossX.x-barkX*acrossY.x)/barkDet;
      float cell=max(.001,length(around));
      vec2 slope=-.006*vFurrow.z*barkFade*(vec2(barkGroove(bark+vec2(.06,0.),vFurrow.y),barkGroove(bark+vec2(0.,.008),vFurrow.y))-groove)/vec2(.06*cell,.008);
      slope*=min(1.,.9/max(.0001,length(slope)));
      barkTilt=slope.x*around/cell+slope.y*along;
    }
    diffuseColor.rgb*=1.-.5*vFurrow.z*mix(.2,groove,barkFade);
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // Rough bark is no mirror. Near the edge of a stem, and on a side that turned
    // away from the eye, the finish would only reflect the dark behind it.
    vec3 barkEye=normalize(vViewPosition);
    float barkFacing=clamp(dot(normal,barkEye),.2,.45);
    normal=normalize(normal-barkTilt);
    normal=normalize(normal+barkEye*max(0.,barkFacing-dot(normal,barkEye)));
  `)
}
// The underside of a blade is a little paler, which flashes as leaves turn.
const underside=(s:Shader)=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    if(!gl_FrontFacing)diffuseColor.rgb=min(vec3(1.),diffuseColor.rgb*1.18);`)
}
const draw=(blade:Blade)=>new Promise<ReturnType<typeof sheet>['levels']>((resolve,reject)=>{
  const worker=new Worker('/assets/things/tree-framework/worker.js',{type:'module'})
  worker.onmessage=({data})=>{worker.terminate();resolve(data)}
  worker.onerror=e=>{worker.terminate();reject(Error(e.message||'Leaf print failed'))}
  worker.postMessage(blade)
})
// Each leaf print and both surfaces are shared by all trees that use them.
export function surfaces(woods:Woods){
  let bark:T.Material|undefined
  const leaves=new Map<string,Promise<T.MeshLambertMaterial>>(),made=new Set<T.Material|T.Texture>()
  let open=true
  async function print({blade}:Profile){
    const levels=await draw(blade)
    if(!open)throw Error('The trees are gone')
    const map=new T.DataTexture(levels[0].data,SIDE,SIDE)
    map.mipmaps=levels as unknown as typeof map.mipmaps
    map.colorSpace=T.SRGBColorSpace
    map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
    map.anisotropy=4
    map.needsUpdate=true
    const material=woods.foliage(map,underside)
    made.add(map).add(material)
    return material
  }
  return {
    bark(){
      if(!bark)made.add(bark=woods.timber(furrows))
      return bark
    },
    leaves(p:Profile){
      const key=JSON.stringify(p.blade)
      let value=leaves.get(key)
      if(!value){
        leaves.set(key,value=print(p))
        // The next page that needs these leaves asks for them again.
        value.catch(()=>leaves.delete(key))
      }
      return value
    },
    textureBytes:()=>[...made].reduce((n,m)=>n+('mipmaps' in m?(m.mipmaps as {data:Uint8Array}[]).reduce((n,l)=>n+l.data.length,0):0),0),
    dispose(){open=false;for(const m of made)m.dispose();made.clear();leaves.clear()}
  }
}
// Pose the exported mesh as one particular tree.
export function grow(t:Template,p:Profile,bark:T.Material,leaves:T.Material,size:{dbh?:number|readonly number[],height?:number},site:Site&{s?:number,radius?:number}={}){
  const d=dimensions(p,size.dbh,size.height),s=skeleton(t.growth.axes,p,d,t.growth.variant,site)
  const wood=poseWood(t.stem,d,s,site.grade),spray=poseLeaves(t.sprays,p,d,s)
  // The game's wind and frost work in a ten metre space with one width scale.
  const scale=new T.Vector3(site.s??d.h/10,d.h/10,site.s??d.h/10)
  function geometry(position:Float32Array,normal:Float32Array,index:T.BufferAttribute){
    const g=new T.BufferGeometry()
    for(let i=0;i<position.length;i+=3){
      position[i]/=scale.x;position[i+1]/=scale.y;position[i+2]/=scale.z
      const x=normal[i]*scale.x,y=normal[i+1]*scale.y,z=normal[i+2]*scale.z,l=Math.hypot(x,y,z)
      normal[i]=x/l;normal[i+1]=y/l;normal[i+2]=z/l
    }
    g.setAttribute('position',new T.BufferAttribute(position,3))
    g.setAttribute('normal',new T.BufferAttribute(normal,3))
    g.setIndex(index.clone())
    g.computeBoundingSphere()
    // Leave room for the strongest wind.
    g.boundingSphere!.radius+=1.1
    return g
  }
  const stem=geometry(wood.position,wood.normal,t.stem.index),n=t.stem.count
  const shade=new T.Color(YOUNG).lerp(new T.Color(p.bark),d.mature),colour=new Float32Array(3*n)
  for(let i=0;i<n;i++)shade.toArray(colour,3*i)
  stem.setAttribute('color',new T.BufferAttribute(colour,3))
  stem.setAttribute('uv',new T.BufferAttribute(wood.meter,2))
  stem.setAttribute('furrow',new T.BufferAttribute(wood.furrow,3))
  stem.setAttribute('surface',new T.BufferAttribute(new Uint8Array(n).fill(BARK),1))
  // The camera sees past a slender stem, as past any other young tree.
  stem.setAttribute('bough',new T.BufferAttribute(new Uint8Array(n).fill(+((site.foot??s.foot)<=.085)),1))
  stem.setAttribute('fineWood',new T.BufferAttribute(Uint8Array.from(t.stem.axis,a=>+(a>0)),1))
  const crown=geometry(spray.position,spray.normal,t.sprays.index),m=t.sprays.count
  const uv=new Float32Array(2*m),metres=new Float32Array(2*m),light=new Float32Array(3*m),full=sprig(p.blade)
  for(let i=0;i<m;i++){
    const a=spray.sheet[3*i],b=spray.sheet[3*i+1],k=spray.sheet[3*i+2],c=cells[k],side=SPRIGS[k]*full
    uv[2*i]=(c.x+a*c.side)/SIDE;uv[2*i+1]=(c.y+b*c.side)/SIDE
    metres[2*i]=a*side/scale.x;metres[2*i+1]=b*side/scale.y
    light.fill(spray.shade[i],3*i,3*i+3)
  }
  crown.setAttribute('uv',new T.BufferAttribute(uv,2))
  crown.setAttribute('leafMetres',new T.BufferAttribute(metres,2))
  crown.setAttribute('color',new T.BufferAttribute(light,3))
  const own:Own={wood:stem,leaf:crown,bark,leaves,scale,col:new T.Color(p.leaf).multiply(new T.Color(...TONE[p.blade.form])).multiplyScalar(GAIN),
    radius:site.radius??Math.max(s.X/scale.x,s.Z/scale.z)}
  return {own,size:d,skeleton:s,sprigs:spray.sprigs}
}
export type Grown=ReturnType<typeof grow>

// Link both programs before a tree is first seen. A frame adds its own light and
// air to each surface, so the game links them as it would draw them. Until it
// draws the street, wait, but not for ever.
export async function warm(renderer:T.WebGLRenderer,t:Template,p:Profile,bark:T.Material,leaves:T.MeshLambertMaterial,camera:T.Camera,scene:T.Scene,
  link:(sheet:T.Scene)=>boolean,signal:AbortSignal){
  const program=(m:T.Material)=>(renderer.properties.get(m) as {currentProgram?:{program:WebGLProgram,isReady():boolean}}).currentProgram
  const frame=()=>new Promise(next=>requestAnimationFrame(next))
  // A tree that cannot be drawn must not take the place of one that can.
  function linked(){
    const gl=renderer.getContext()
    for(const m of [bark,leaves])if(!gl.isContextLost()&&!gl.getProgramParameter(program(m)!.program,gl.LINK_STATUS))throw Error('The surface of '+t.name+' does not link')
  }
  if([bark,leaves].every(program))return linked()
  const {own}=grow(t,p,bark,leaves,{height:t.growth.height}),sheet=new T.Scene()
  const wood=new T.InstancedMesh(own.wood,bark,1),leaf=new T.InstancedMesh(own.leaf,leaves,1)
  leaf.setColorAt(0,own.col)
  for(const mesh of [wood,leaf]){mesh.castShadow=mesh.receiveShadow=true;sheet.add(mesh)}
  const target=new T.WebGLRenderTarget(1,1)
  // Lens draws the scene into a linear target, and a canvas has other programs.
  function linear<R>(run:()=>R){
    const before=renderer.getRenderTarget()
    try{renderer.setRenderTarget(target);return run()}finally{renderer.setRenderTarget(before)}
  }
  try{
    for(let i=0;!linear(()=>link(sheet));i++){
      if(i===600||!renderer.extensions.has('KHR_parallel_shader_compile')){linear(()=>renderer.compile(sheet,camera,scene));break}
      await frame()
      signal.throwIfAborted()
    }
    while([bark,leaves].some(m=>program(m)?.isReady()===false))await frame()
    linked()
    renderer.initTexture(leaves.map!)
  }finally{
    target.dispose()
    for(const mesh of [wood,leaf]){mesh.geometry.dispose();mesh.dispose()}
  }
}
