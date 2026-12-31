import * as T from 'three'
import type {Host} from '../exposure-and-tonemapping/binding.ts'

// Borrow only actual colour-pass submissions. These architectural sheets
// don't write scene depth. MIN locates the first crossing, while the alpha
// product preserves net transmission in either submission order.
export function panes({renderer,scene}:Host){
  const batch=new T.Scene(),camera=new T.PerspectiveCamera()
  camera.matrixAutoUpdate=false
  let target:T.WebGLRenderTarget|undefined
  const uniforms={terminal:{value:null as T.Texture|null},transmission:{value:1}}
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthTest:false,depthWrite:false,
    blending:T.CustomBlending,blendEquation:T.MinEquation,blendSrc:T.OneFactor,blendDst:T.OneFactor,
    blendEquationAlpha:T.AddEquation,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.SrcAlphaFactor,
    vertexShader:`varying vec3 delta;
      void main(){
        vec4 v=modelViewMatrix*vec4(position,1.);
        delta=v.xyz;
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform highp sampler2D terminal;
      uniform float transmission;
      varying vec3 delta;
      void main(){
        float d=length(delta);
        if(d>=32.||gl_FragCoord.z>=texelFetch(terminal,ivec2(gl_FragCoord.xy),0).r)discard;
        gl_FragColor=vec4(d/32.,0.,0.,transmission);
      }`
  })
  function draw(glass:T.Material[],depth:T.Texture,world:T.Matrix4,projection:T.Matrix4,worldScene=scene){
    const {width,height}=depth.image
    if(target&&(target.width!==width||target.height!==height)){target.dispose();target=undefined}
    const list=renderer.renderLists.get(worldScene,0)
    for(const {object,geometry,material:m,group} of list.transparent){
      if(!geometry||m.depthWrite||!glass.includes(m)||!(object instanceof T.Mesh))continue
      // A facade draws the whole pane once per side. Its transmission only
      // applies once. Partial material groups cannot stand for the full pane.
      if(group){
        const first=geometry.groups[0]
        if(!Object.is(group,first)||first.start!==0||first.count!==geometry.index?.count)continue
      }
      if(!geometry.boundingSphere)geometry.computeBoundingSphere()
      const sphere=geometry.boundingSphere!.clone().applyMatrix4(object.matrixWorld)
      if(sphere.distanceToPoint(new T.Vector3().setFromMatrixPosition(world))>=32)continue
      const sheet=new T.Mesh(geometry,material)
      sheet.matrixAutoUpdate=false
      sheet.matrix.copy(object.matrixWorld)
      sheet.frustumCulled=false
      sheet.onBeforeRender=()=>{
        uniforms.transmission.value=1-T.MathUtils.clamp(m.opacity,0,1)
        material.uniformsNeedUpdate=true
      }
      batch.add(sheet)
    }
    if(!batch.children.length)return null
    const before=renderer.getRenderTarget(),auto=renderer.autoClear
    const colour=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    try{
      target??=new T.WebGLRenderTarget(width,height,{type:T.UnsignedByteType,depthBuffer:false,
        minFilter:T.NearestFilter,magFilter:T.NearestFilter})
      target.texture.name='Solar panes'
      camera.matrix.copy(world)
      camera.projectionMatrix.copy(projection)
      uniforms.terminal.value=depth
      renderer.setRenderTarget(target)
      renderer.autoClear=false
      renderer.setClearColor(0xffffff,1)
      renderer.clear(true,false,false)
      renderer.render(batch,camera)
      return target.texture
    }finally{
      batch.clear()
      uniforms.terminal.value=null
      renderer.autoClear=auto
      renderer.setClearColor(colour,alpha)
      renderer.setRenderTarget(before)
    }
  }
  return {draw,material,dispose(){material.dispose();target?.dispose()},get bytes(){return target?4*target.width*target.height:0}}
}
