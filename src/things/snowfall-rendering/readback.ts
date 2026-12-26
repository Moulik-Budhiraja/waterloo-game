import * as T from 'three'
import {probe} from './index.ts'
import {optics,contour} from './shader.ts'

// QA only. The tiny linear target never joins the world or the lens.
export function readback(renderer:T.WebGLRenderer,input:NonNullable<Parameters<typeof probe>[0]>){
  const p=probe(input)
  const {eye=[0,0,0],temperature=-6,seed=[0,0,0,.5],speed=0,twilight=0,light=[0,0,0],coverage=1}=input
  const prior=renderer.getRenderTarget(),pixel=new Float32Array(8)
  const target=new T.WebGLRenderTarget(2,1,{type:T.FloatType,depthBuffer:false})
  const geometry=new T.PlaneGeometry(2,2)
  const material=new T.ShaderMaterial({
    uniforms:{irradiance:{value:new T.Vector3().fromArray(light)},data:{value:new T.Vector4(seed[3],Math.hypot(...p.wrapped),temperature,speed)},
      fade:{value:new T.Vector4(p.wrapped[1],eye[1],p.exposed?p.A*p.weight*coverage:0,twilight)}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:optics+contour+`
      uniform vec3 irradiance;
      uniform vec4 data,fade;
      void main(){
        float r=snowRadius(data.x,data.y,data.z,data.w);
        float f=snowFade(data.y,fade.x,fade.y);
        float a=fade.z*(.42+.42*data.x)*f*snowTap(vec2(0.),vec2(0.),0.);
        gl_FragColor=gl_FragCoord.x<1.?vec4(snowColour(fade.w,irradiance),a):vec4(r,f,0.,1.);
      }`
  })
  try{
    const mesh=new T.Mesh(geometry,material)
    mesh.frustumCulled=false
    renderer.setRenderTarget(target)
    renderer.render(mesh,new T.Camera())
    renderer.readRenderTargetPixels(target,0,0,2,1,pixel)
    return {...p,gpu:Array.from(pixel)}
  }finally{
    renderer.setRenderTarget(prior)
    material.dispose()
    geometry.dispose()
    target.dispose()
  }
}
