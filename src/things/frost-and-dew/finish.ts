import {chartVertex,chartFragment,charts,type Chart} from './glass.ts'
import {elevated} from './elevated.ts'
import {DataTexture,LinearFilter,FloatType,RGFormat,ShaderMaterial,Vector3,WebGLRenderTarget,type WebGLRenderer} from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
import {hash} from '../material-library/catalog.ts'
import type {SurfaceStage} from '../surface-weather-layer/shader.ts'

const response=`
uniform sampler2D morningPage,morningRaised;
uniform float morningCold,morningEnabled;
uniform vec4 morningEnds;
uniform vec2 morningOrigin,morningSplit;
uniform vec3 morningSun;
vec2 morningField(vec2 p){
  return texture2D(morningPage,(p-morningOrigin)/32.).rg;
}
float morningExposure(vec3 p){
  vec2 local=p.xz-morningOrigin;
  if(any(lessThan(local,vec2(0.)))||any(greaterThanEqual(local,vec2(32.))))return 1.;
  return morningField(p.xz).y/max(.0001,morningEnds.w);
}
float morningSlope(float up,float direct){
  float amount=mix(morningEnds.y,morningEnds.z,clamp(direct,0.,1.));
  return max(0.,amount-morningEnds.x*(1.-clamp((up-.2)/.6,0.,1.)));
}
float morningTop(vec3 p,float up){
  vec2 uv=(p.xz-morningOrigin)/32.;
  vec2 d=abs(uv-.5);
  float localWeight=1.-smoothstep(.38,.5,max(d.x,d.y));
  vec2 coat=mix(morningEnds.xz,texture2D(morningRaised,uv).rg,localWeight);
  return max(0.,coat.y-coat.x*(1.-clamp((up-.2)/.6,0.,1.)));
}
float morningWeight(float D,float L,float area,float alignment){
  float q=clamp((alignment-.98)/.02,0.,1.);
  return .6*D*L*area*q*q;
}
`
const optics=`
float morningDraw(int suffix,ivec2 cell){
  return float(mlIndex(mlIndex(mlIndex(${hash('frost-and-dew',17)}u,suffix),cell.x),cell.y))/4294967296.;
}
float morningGlint(vec3 p,float D,float L,vec2 footprint){
  vec3 h=normalize(cameraPosition-p)+morningSun;
  if(D*L<=0.||dot(h,h)<1.e-8)return 0.;
  ivec2 i=ivec2(floor(p.xz*25.));
  if(morningDraw(0,i)>=.2)return 0.;
  vec2 offset=(vec2(morningDraw(1,i),morningDraw(2,i))-.5)*.03;
  float r=.0005+.001*morningDraw(3,i);
  vec2 delta=p.xz-(vec2(i)+.5)*.04-offset;
  vec2 ab=delta/r;
  float area=clamp(3.14159265*r*r/max(1.e-12,footprint.x*footprint.y),0.,1.);
  vec3 H=normalize(h);
  // Filter tiny caps around the projected half-vector rather than snapping
  // to the centre normal when the entire droplet is below a pixel.
  vec2 q=mix(ab,H.xz,smoothstep(.5,2.,min(footprint.x,footprint.y)/r));
  float coverage=clamp(.5+(r-length(delta))/max(.00001,length(footprint)),0.,1.);
  if(dot(q,q)>1.)return 0.;
  vec3 N=vec3(q.x,sqrt(max(0.,1.-dot(q,q))),q.y);
  return morningWeight(D,L,coverage*area,dot(N,H));
}
`
export const size=64
export function finish(stage:SurfaceStage){
  const page=new DataTexture(new Uint8Array(size*size*2),size,size,RGFormat)
  page.needsUpdate=true
  const raised=new DataTexture(new Uint8Array(16*16*2),16,16,RGFormat)
  raised.minFilter=raised.magFilter=LinearFilter
  raised.needsUpdate=true
  const glass=charts()
  const uniforms={...glass.uniforms,morningRaised:{value:raised},morningEnabled:{value:1},morningOrigin:{value:[32,24]},
    morningEnds:{value:[0,0,0,0]},morningSplit:{value:[0,0]},morningPage:{value:page},morningCold:{value:0},morningSun:{value:new Vector3()}}
  const release=stage.lawnFinish({version:'morning-2',compile(shader,role){
    const weights='vec4 swWater=swWeights(swRaw.x,swRaw.y,swRaw.z,swRaw.w,swGrain);'
    Object.assign(shader.uniforms,uniforms)
    if(role!=='fields'&&role!=='grass')return elevated(shader,role,response,weights)
    const blade=role==='grass',p=blade?'swPoint':'vPoint'
    const vary=blade?'varying vec3 morningRoot; varying float morningHeight;\n':''
    const vertex=blade?vary+shader.vertexShader.replace('vec3 base=instanceMatrix[3].xyz;',`
      vec3 base=instanceMatrix[3].xyz;
      morningRoot=base;
      morningHeight=clamp((position.y+.012)/.13,0.,1.);`):shader.vertexShader
    const anchor='#include <opaque_fragment>'
    if(!shader.fragmentShader.includes(weights)||!shader.fragmentShader.includes(anchor)||
      blade&&!vertex.includes('morningRoot=base'))throw Error('Missing lawn shader stage')
    const source=shader.fragmentShader.replace('void main() {',response+optics+'\nvoid main() {')
      .replace(weights,`
        vec2 morningXZ=${blade?'morningRoot':'vPoint'}.xz;
        vec2 morningPixel=fwidth(${p}.xz);
        float morningD=0.,morningL=0.;
        if(morningEnabled>0.){
          float grassShare=${blade?'1.':'grassWeight*(1.-water)'};
          vec2 diff=abs(morningXZ-morningOrigin-16.);
          float localWeight=1.-smoothstep(12.,16.,max(diff.x,diff.y));
          vec2 fieldValue=mix(morningEnds.zw,morningField(morningXZ),localWeight);
          float frostAmount=fieldValue.x*morningCold*(1.-swRaw.y)*${blade?'(.5+.5*morningHeight)':'1.'};
          swRaw.z=mix(swRaw.z,frostAmount,grassShare);
          if(frostAmount>0.)swGrain=mix(swGrain,morningDraw(4,ivec2(floor(${p}.xz/.003))),.5*grassShare);
          morningD=grassShare*fieldValue.x*(1.-morningCold)*(1.-swRaw.x)*(1.-swRaw.y)*(1.-clamp(swRaw.w/.05,0.,1.));
          morningL=fieldValue.y*${blade?'step(.5,morningHeight)':'1.'};
        }
        ${weights}`)
      .replace('float R=swRough(max(.08,city.rough),swWater);',
        'float R=swRough(max(.08,city.rough),swWater); R=mix(R,min(.16,R),morningD);')
      .replace(anchor,`
        outgoingLight*=1.-.06*morningD;
        #if NUM_DIR_LIGHTS > 0
          vec3 morningColour=directionalLights[0].color;
          if(dot(morningColour,morningColour)>0.)
            outgoingLight+=normalize(morningColour)*morningGlint(${p},morningD,morningL,morningPixel);
        #endif
        ${anchor}`)
    shader.vertexShader=vertex
    shader.fragmentShader=vary+source
  }})
  return {
    bytes:page.image.data.byteLength+raised.image.data.byteLength+glass.bytes,
    enable(on:boolean){uniforms.morningEnabled.value=Number(on)},
    publish(bytes:Uint8Array,cold:boolean,sun:readonly number[],origin:number[],ends:number[],split:number[],entries:Chart[],tops:Uint8Array){
      glass.update(entries)
      raised.image.data.set(tops);raised.needsUpdate=true
      uniforms.morningOrigin.value=origin
      uniforms.morningEnds.value=ends
      uniforms.morningSplit.value=split
      page.image.data.set(bytes);page.needsUpdate=true
      uniforms.morningCold.value=Number(cold)
      uniforms.morningSun.value.fromArray(sun)
    },
    read(renderer:WebGLRenderer,x:number,z:number,light?:number,vehicle?:number[]){
      const target=new WebGLRenderTarget(1,1,{type:FloatType,depthBuffer:false})
      const material=new ShaderMaterial(vehicle?{
        uniforms:{...uniforms,carOrigin:{value:vehicle},panelPos:{value:[x,z,0]}},
        vertexShader:chartVertex+`
          uniform vec3 carOrigin;
          void main(){
            morningIndex=morningLookup(carOrigin);
            gl_Position=vec4(position.xy,0.,1.);
          }`,
        fragmentShader:'uniform vec3 panelPos;\n'+response+chartFragment+`
          void main(){
            gl_FragColor=vec4(morningPane(-1.,false),morningPane(-1.,true),morningSlope(1.,1.),morningSlope(1.,0.));
          }`
      }:{uniforms:{...uniforms,pointXZ:{value:[x,z]},lamp:{value:light??-1}},
        vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
        fragmentShader:response+`
          uniform vec2 pointXZ;
          uniform float lamp;
          void main(){
            vec2 raw=morningField(pointXZ);
            float D=raw.x*(1.-morningCold),L=lamp<0.?raw.y:lamp;
            gl_FragColor=vec4(raw.x*morningCold,D,L,morningWeight(D,L,1.,1.));
          }`})
      const previous=renderer.getRenderTarget(),quad=new FullScreenQuad(material)
      try{
        const values=new Float32Array(4)
        renderer.setRenderTarget(target);quad.render(renderer)
        renderer.readRenderTargetPixels(target,0,0,1,1,values)
        return [...values]
      }finally{renderer.setRenderTarget(previous);quad.dispose();material.dispose();target.dispose()}
    },
    stop(){release();page.dispose();raised.dispose();glass.stop()}
  }
}
