import * as T from 'three'
import {aerosol,type RGB} from '../sky-and-atmosphere/optics.ts'
import {diffuseTable,size} from '../sky-and-atmosphere/diffuse.ts'
import {ambient,gain} from '../sky-and-atmosphere/transport.ts'
import {scatter,screenVertex} from '../sky-and-atmosphere/shader.ts'
import {incident,extendColumn} from '../sky-and-atmosphere/surface.ts'
import {bankInputs} from './column.ts'
import {k} from './field.ts'
import {section} from './section.ts'

// Two pixels are black and white patches. Translate the detached plane
// vertically so the production bank sees a one metre offset while the
// background column remains at optical datum.
export function compare(renderer:T.WebGLRenderer,sun:RGB,length:number,pool=true){
  const cpu=section(length,pool,0,sun)
  const m=aerosol(150),model={m,sun,cloud:1,table:diffuseTable(m)}
  const bank=bankInputs(),eye={x:1101,y:-5.267,z:421}
  bank.bind({strength:pool?k:0,grid:new Uint32Array(768).fill(255|(1436<<8)|(1436<<20))},model,eye)
  const field=new Float32Array(24)
  incident(model,0,field)
  const diffuse=new T.DataTexture(model.table,size,size,T.RGBAFormat,T.FloatType)
  diffuse.minFilter=diffuse.magFilter=T.LinearFilter
  diffuse.needsUpdate=true
  const uniforms={...bank.uniforms,columnSun:{value:sun},columnPlane:{value:-1e6},columnLight:{value:field},
    airGain:{value:gain(sun[1])},airFill:{value:ambient(model)},airHeight:{value:0},airM:{value:m},
    species:{value:[1,1]},airDiffuse:{value:diffuse},toSun:{value:sun},distanceM:{value:length}}
  const camera=new T.OrthographicCamera()
  camera.position.set(eye.x,eye.y,eye.z)
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3))
  const target=new T.WebGLRenderTarget(2,1,{type:T.FloatType,depthBuffer:false})
  const saved=renderer.getRenderTarget()
  function read(material:T.ShaderMaterial){
    const quad=new T.Mesh(geometry,material)
    quad.frustumCulled=false
    try{
      renderer.setRenderTarget(target)
      renderer.render(quad,camera)
      const values=new Float32Array(8)
      renderer.readRenderTargetPixels(target,0,0,2,1,values)
      const I=[...values.slice(0,3)],Tvalue=I.map((v,i)=>values[i+4]-v)
      return {T:Tvalue,I}
    }finally{renderer.setRenderTarget(saved);material.dispose()}
  }
  try{
    const patch=new T.ShaderMaterial({uniforms,vertexShader:screenVertex,
      fragmentShader:'void main(){gl_FragColor=vec4(vec3(step(1.,gl_FragCoord.x)),1.);}'})
    patch.onBeforeCompile=shader=>{
      extendColumn(shader,false)
      shader.vertexShader='uniform float distanceM;\n'+shader.vertexShader.replace('columnDelta=vec3(xy,-gl_Position.w)*mat3(viewMatrix);','columnDelta=vec3(distanceM,0.,0.);')
    }
    const material=read(patch)
    const analytic=read(new T.ShaderMaterial({uniforms,vertexShader:screenVertex,fragmentShader:`
      uniform float distanceM;
      uniform vec3 toSun;
      ${scatter}
      void main(){
        vec3 T,I;
        airColumn(vec3(1.,0.,0.),0.,distanceM,false,T,I);
        gl_FragColor=vec4(I+T*step(1.,gl_FragCoord.x),1.);
      }`}))
    return {cpu,material,analytic}
  }finally{target.dispose();geometry.dispose();diffuse.dispose()}
}
