// The ambient recorder expects an RGBA8 travel layer. The exposure owner
// now supplies linear RGBA16F. Resolve into a temporary sRGB byte image,
// keeping layer coverage in alpha and leaving the real composite untouched.
export function flightReadback(){
  const {renderer,lens}=walk,read=renderer.readRenderTargetPixels
  const {width,height}=lens.screen
  const target=new lens.screen.constructor(width,height,{depthBuffer:false})
  const convert=new lens.grade.constructor({
    uniforms:{film:{value:null},depth:{value:null}},
    vertexShader:lens.grade.vertexShader,depthTest:false,depthWrite:false,
    fragmentShader:`varying vec2 st;
      uniform sampler2D film,depth;
      void main(){
        vec3 linear=texture2D(film,st).rgb;
        gl_FragColor=vec4(sRGBTransferOETF(vec4(linear,1.)).rgb,texture2D(depth,st).r<1.?1.:0.);
      }`
  })
  renderer.readRenderTargetPixels=function(layer,...args){
    if(layer?.texture.name!=='Exposure/flight'||!(args[4] instanceof Uint8Array))
      return read.call(this,layer,...args)
    const before=this.getRenderTarget(),material=lens.pass.material
    try{
      convert.uniforms.film.value=layer.texture
      convert.uniforms.depth.value=layer.depthTexture
      lens.pass.material=convert
      this.setRenderTarget(target)
      this.render(lens.pass,lens.camera)
      return read.call(this,target,...args)
    }finally{
      this.setRenderTarget(before)
      lens.pass.material=material
    }
  }
  const pair=lightingPairs,dispose=pair.dispose
  pair.dispose=()=>{
    renderer.readRenderTargetPixels=read
    convert.dispose();target.dispose()
    dispose()
  }
}
