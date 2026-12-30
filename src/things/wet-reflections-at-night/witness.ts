import * as T from 'three'
import {kernel} from './kernel.ts'
import {transmit} from '../night-light-rendering/photometry.ts'

type Triple=[number,number,number]
export type Witness={
  eye?:Triple,light?:Triple,point?:Triple,normal?:Triple,finish?:Triple,
  water?:[number,number,number,number],twilight?:number,grain?:number,joint?:number,
  layers?:Parameters<typeof transmit>[0],original?:Triple,coverage?:number
}
export function witness(renderer:T.WebGLRenderer,input:Witness){
  const {eye=[-6,2,0],light=[6,2,0],point=[0,0,0],normal=[0,1,0],finish=normal,
    water=[1,0,0,0],twilight=1,grain=1,joint=0,layers=[],original=[0,0,0],coverage=1}=input
  const vector=(v:Triple)=>({value:new T.Vector3(...v)})
  const material=new T.ShaderMaterial({
    uniforms:{E:vector(eye),L:vector(light),P:vector(point),N:vector(normal),finish:vector(finish),
      X:vector(original),water:{value:new T.Vector4(...water)},params:{value:new T.Vector4(twilight*coverage,grain,joint,transmit(layers))}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:kernel+`
      uniform vec3 E,L,P,N,finish,X;
      uniform vec4 water,params;
      void main(){
        vec3 centre;
        vec2 axes;
        float K=wetKernel(E-P,L-P,N,vec3(0.),vec3(0.),centre,axes);
        float F=wetF(E-P,finish),G=wetBreak(params.y,params.z);
        float J=wetLiquid(water)*params.x,U=wetReach(length(L-P));
        vec3 rgb=mix(X,vec3(.32*F*K*G*params.w*wetPeak(12.)),J*U);
        gl_FragColor=gl_FragCoord.x<1.?vec4(rgb,1.):gl_FragCoord.x<2.?vec4(centre+P,K):
          gl_FragCoord.x<3.?vec4(axes,F,G):vec4(J,U,params.w,wetPeak(12.));
      }`
  })
  const geometry=new T.PlaneGeometry(2,2),mesh=new T.Mesh(geometry,material)
  mesh.frustumCulled=false
  const target=new T.WebGLRenderTarget(4,1,{type:T.FloatType,depthBuffer:false})
  const prior=renderer.getRenderTarget(),face=renderer.getActiveCubeFace(),level=renderer.getActiveMipmapLevel()
  try{
    renderer.setRenderTarget(target)
    renderer.render(mesh,new T.Camera())
    const out=new Float32Array(16)
    renderer.readRenderTargetPixels(target,0,0,4,1,out)
    if(out[3]!==1||!out.every(Number.isFinite))throw Error('Invalid wet reflection readback')
    return {original,rgb:[...out.slice(0,3)],centre:[...out.slice(4,7)],K:out[7],axes:[out[8],out[9]],
      F:out[10],G:out[11],J:out[12],U:out[13],V:out[14],peak:out[15]}
  }finally{
    renderer.setRenderTarget(prior,face,level)
    target.dispose();geometry.dispose();material.dispose()
  }
}
