import * as T from 'three'
import type * as Library from '../material-library/index.ts'
import type {Materials} from '../material-library/resources.ts'
import type {Face,Side} from './catalogue.ts'
import {unit,type Point,type Surface} from './condition.ts'
import {receiver,reflection,type Snapshot} from './beams.ts'
import {marks,mask} from './marks.ts'

export type LibraryService=typeof Library&{open():Materials}
export type Coating={wetness?:number,snow?:number,frost?:number,exposure?:number}
type Mesh=T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>

const varyings='varying vec3 sfPoint,sfNormal,sfChannel;\n'
const fragment=`
  ${varyings}
  ${mask}
  ${reflection}
  uniform vec4 coreRecipe,coreControls;
  uniform vec3 sfEye,coreMean;
  uniform float sfFade,sfDiagnostic;
  uniform vec2 sfWeather;
  float sfBare;
  vec4 panelRecipe(){return mix(mlRecipe,coreRecipe,sfBare);}
  vec4 panelControls(){return mix(mlControls,coreControls,sfBare);}
`
const surface=`
  vec2 mlUV=mlRest.xy;
  vec2 dx=dFdx(mlUV),dy=dFdy(mlUV);
  float side=sfChannel.x;
  vec2 p=sfPoint.xy*vec2(side,1.)*1000.;
  float pixel=max(.001,1000.*max(length(dx),length(dy)));
  vec3 ink;
  vec3 mark=surfaceMarks(p,side,pixel,ink);
  sfBare=side==0.?1.:0.;
  Finish ml=mlSample(mlUV,dx,dy);
  vec3 original=diffuseColor.rgb;
  float pigment=max(0.,sfChannel.z);
  vec3 paint=mix(original,vec3(.72),.35*sfFade*pigment);
  vec3 base=paint*ml.colour/mix(mlMean,coreMean,sfBare);
  // A filtered chip edge can contain two finishes in the same pixel.
  if(mark.y>0.){
    sfBare=1.;
    Finish core=mlSample(mlUV,dx,dy);
    vec3 metal=vec3(${new T.Color('#939c9d').toArray().join(',')});
    base=mix(base,metal*core.colour/coreMean,mark.y);
    ml.slope=mix(ml.slope,core.slope,mark.y);
    ml.rough=mix(ml.rough,core.rough,mark.y);
    ml.metal=mix(ml.metal,core.metal,mark.y);
  }
  base=base*(1.-mark.x)+ink;
  ml.metal*=1.-mark.x;
  ml.rough=mix(ml.rough,.82,mark.x);
  // Convert the relief gradient from screen to the library's metric axes.
  float det=dx.x*dy.y-dx.y*dy.x;
  vec2 dh=vec2(dFdx(mark.z),dFdy(mark.z))*.001;
  if(abs(det)>1.e-12)ml.slope-=vec2(dh.x*dy.y-dh.y*dx.y,dh.y*dx.x-dh.x*dy.x)/det;
  float wet=sfWeather.x,snow=sfWeather.y;
  ml.rough=mix(ml.rough,.12,wet);
  diffuseColor.rgb=mix(clamp(base,0.,1.)*(1.-.37*wet),vec3(.89,.92,.96),snow);
  vec3 hue=mix(vec3(1.),original/max(.00001,max(max(original.r,original.g),original.b)),pigment);
  float film=sfChannel.y*(1.-mark.x)*(1.-mark.y);
  float strength=film*.8*(1.-.6*ml.wear)*(1.-.5*sfFade)*(1.-.25*wet)*(1.-snow);
  vec3 returned=vec3(0.);
  if(sfCount>0&&strength>0.)returned=strength*hue*retro(sfPoint,normalize(sfNormal),sfEye);
  vec3 windowLight=original*max(0.,-sfChannel.z)*(1.-mark.x)*(1.-mark.y)*(1.-snow);
`

export function finish(mesh:Mesh,face:Face,owner:string,world:string,initial:Surface,
                       library:LibraryService,ref:Materials,hasProbe:boolean,beams:()=>Snapshot,weather:()=>Coating,ambient:()=>Coating){
  const descriptor={owner,part:'panel',seed:initial.seed,wear:initial.wear,damage:initial.damage,
    layout:'owner',family:'sign-sheet',printed:1,frame:library.plane([0,0,0],[1,0,0],[0,1,0])}
  const {geometry,material:m}=mesh
  const channel=geometry.getAttribute('uv1'),data=new Float32Array(channel.count*3)
  const regions=Object.values(face.levels[0].regions)
  for(let i=0;i<channel.count;i++){
    const region=channel.getX(i),side=channel.getY(i)
    if(!region)continue
    const row=regions.find(r=>r.region===region&&r.side===side)
    if(!row)throw Error('Missing film channel')
    data.set([side,row.light?0:row.film,row.light?-row.light:Number(region===2||region===4||region>=5&&row.film>0&&row.film<1)],i*3)
  }
  geometry.setAttribute('panelChannel',new T.BufferAttribute(data,3))
  const binding=library.bind(mesh,descriptor,ref)
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey,before=mesh.onBeforeRender
  // Use the dull oxide response in scenes without a reflection probe.
  const core={...descriptor,family:'metals',roughness:.56,metalness:hasProbe?1:0}
  const metal=library.uniforms(core,ref),lights=receiver(face,world),paper=marks()
  const eye=new T.Vector3(),coating=new T.Vector2()
  const diagnostic={value:0},fade={value:initial.fade}
  paper.update(initial)
  function update(next:Surface){
    Object.assign(descriptor,{seed:next.seed,wear:next.wear,damage:next.damage})
    binding.update(descriptor)
    Object.assign(core,{seed:next.seed,wear:next.wear,damage:next.damage})
    metal.mlRecipe.value=library.uniforms(core,ref).mlRecipe.value
    paper.update(next);fade.value=next.fade
  }
  m.customProgramCacheKey=()=>key.call(m)+'-sign-skin-v3'
  m.onBeforeCompile=(shader,renderer)=>{
    compile.call(m,shader,renderer)
    Object.assign(shader.uniforms,{...lights.uniforms,...paper.uniforms,coreRecipe:metal.mlRecipe,coreControls:metal.mlControls,
      coreMean:metal.mlMean,sfEye:{value:eye},sfFade:fade,sfWeather:{value:coating},sfDiagnostic:diagnostic})
    shader.vertexShader='attribute vec3 panelChannel;\n'+varyings+shader.vertexShader
      .replace('#include <project_vertex>',`
        sfChannel=panelChannel;sfPoint=position;sfNormal=normal;
        mlRest=vec3(uv,0.);
        #include <project_vertex>`)
    // Keep the shared array lookup, nested wear, slopes and roughness. Choose
    // sheet or metal before sampling. Coat once after print and paper compositing.
    const source=shader.fragmentShader
    const split=source.indexOf('struct Finish'),coat=source.indexOf('float wet=mlWeather.x*mlWeather.y;')
    const end=source.indexOf('return a;',coat),start=source.indexOf('vec2 mlUV=mlRest.xy;')
    const stop=source.indexOf(';',source.indexOf('diffuseColor.rgb*=mix(ml.colour',start))
    if(split<0||coat<=split||end<=coat||start<=end||stop<=start)throw Error('Incompatible sign material compiler')
    shader.fragmentShader=source.slice(0,split)+fragment+
      source.slice(split,coat).replaceAll('mlRecipe','panelRecipe()').replaceAll('mlControls','panelControls()')+
      source.slice(end,start)+surface+source.slice(stop+1).replace('#include <opaque_fragment>',`
        if(sfDiagnostic>0.){gl_FragColor=vec4(returned,ml.wear);return;}
        outgoingLight+=returned+windowLight;
        #include <opaque_fragment>`)
  }
  mesh.onBeforeRender=(_renderer,_scene,camera)=>{
    const shared=library.surfaceAt({object:mesh}).coating,local=weather(),air=ambient()
    const exposure=unit(local.exposure??shared.exposure??air.exposure??1)
    coating.set(unit(local.wetness??shared.wetness??air.wetness??0)*exposure,
      unit(Math.max(local.snow??shared.snow??air.snow??0,local.frost??shared.frost??air.frost??0))*exposure)
    lights.update(beams(),mesh.matrixWorld)
    if(!diagnostic.value)mesh.worldToLocal(camera.getWorldPosition(eye))
  }
  function release(){
    mesh.onBeforeRender=before;m.onBeforeCompile=compile;m.customProgramCacheKey=key;binding.release()
  }
  // Render the real panel and its active compiler into one linear float pixel.
  // Only the diagnostic eye is independent of the normal-incidence read camera.
  function probe(renderer:T.WebGLRenderer,side:Side,[x,y]:Point,viewer:T.Vector3){
    const sign=side==='front'?1:-1
    const camera=new T.OrthographicCamera(-.00025,.00025,.00025,-.00025,.1,2)
    const aim=new T.Vector3(x*sign*.001,y*.001,0)
    camera.position.copy(aim).add(new T.Vector3(0,0,sign)).applyMatrix4(mesh.matrixWorld)
    camera.up.set(0,1,0).transformDirection(mesh.matrixWorld)
    camera.lookAt(aim.applyMatrix4(mesh.matrixWorld))
    const target=new T.WebGLRenderTarget(1,1,{type:T.FloatType}),pixel=new Float32Array(4)
    const previous=renderer.getRenderTarget(),oldEye=eye.clone()
    try{
      diagnostic.value=1;mesh.worldToLocal(eye.copy(viewer))
      renderer.setRenderTarget(target)
      renderer.render(mesh,camera)
      renderer.readRenderTargetPixels(target,0,0,1,1,pixel)
      const base=library.sampleSurface(descriptor,{position:[x*sign*.001,y*sign*.001]},[[.0005,0],[0,.0005]],renderer,ref)
      return {rgb:Array.from(pixel.slice(0,3)),wear:pixel[3],base,wet:coating.x,snow:coating.y}
    }finally{
      diagnostic.value=0;eye.copy(oldEye);renderer.setRenderTarget(previous);target.dispose()
    }
  }
  return {release,update,probe}
}
