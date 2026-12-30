import * as T from 'three'
import {cloudGrid,kernel} from './filter.ts'

// Keep the initial W depth and its 2x2 derivative quads. Each sweep then
// evaluates the identical world samples against the CURRENT light map.
export function survey(r:T.WebGLRenderer,c:T.PerspectiveCamera,sun:T.DirectionalLight,screen:T.WebGLRenderTarget){
  const {width,height}=screen,shadow=sun.shadow
  if(!screen.depthTexture||!shadow.map)throw Error('Missing receiver or light depth')
  const w=2*Math.ceil(width/8),h=2*Math.ceil(height/8)
  const target=()=>new T.WebGLRenderTarget(w,h,{depthBuffer:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
  const depth=target(),result=target(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1)
  const geometry=new T.PlaneGeometry(2,2)
  const make=(source:string)=>new T.ShaderMaterial({uniforms:{
    ...cloudGrid(),eyeDepth:{value:screen.depthTexture},held:{value:depth.texture},lightDepth:{value:shadow.map!.texture},
    unproject:{value:new T.Matrix4().multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse)},
    lightMatrix:{value:shadow.matrix},size:{value:shadow.mapSize},resolution:{value:new T.Vector2(width,height)},
    walkDisc:{value:new T.Vector3((shadow.camera.right-shadow.camera.left)/shadow.mapSize.x,768,1)}
  },vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
    #include <packing>
    uniform sampler2D eyeDepth,held,lightDepth;
    uniform mat4 unproject,lightMatrix;
    uniform vec2 resolution,size;
    vec2 sampleUV(){
      vec2 ij=floor(gl_FragCoord.xy);
      return (8.*floor(ij*.5)+mod(ij,2.)+.5)/resolution;
    }
    ${source}`})
  const save=make('void main(){gl_FragColor=packDepthToRGBA(texture2D(eyeDepth,sampleUV()).r);}')
  const visibility=make(`
    float getShadow(sampler2D s,vec2 v,float i,float b,float r,vec4 q){return 1.;}
    ${kernel}
    void main(){
      float z=unpackRGBAToDepth(texelFetch(held,ivec2(gl_FragCoord.xy),0));
      vec4 world=unproject*vec4(2.*vec3(sampleUV(),z)-1.,1.);
      vec4 p=lightMatrix*(world/world.w);
      float v=walkVisibility(lightDepth,size,1.,0.,1.,p);
      gl_FragColor=vec4(v,float(z<1.),0.,1.);
    }`)
  const quad=new T.Mesh(geometry,save),pixels=new Uint8Array(w*h*4)
  function paint(rt:T.WebGLRenderTarget,m:T.ShaderMaterial){
    const previous=r.getRenderTarget()
    try{quad.material=m;r.setRenderTarget(rt);r.render(quad,cam)}finally{r.setRenderTarget(previous)}
  }
  let initial:Uint8Array|undefined
  function release(){depth.dispose();result.dispose();geometry.dispose();save.dispose();visibility.dispose()}
  try{paint(depth,save)}catch(e){release();throw e}
  return {release,read(){
    paint(result,visibility);r.readRenderTargetPixels(result,0,0,w,h,pixels)
    initial??=pixels.slice()
    let max=0,partial=0,samples=0,changed=0
    for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
      const i=4*(y*w+x)
      if(!initial[i+1])continue
      samples++;if(initial[i]&&initial[i]<255)partial++
      const delta=Math.abs(initial[i]-pixels[i]);max=Math.max(delta,max);if(delta>1)changed++
    }
    return {samples,partial,max,changed}
  }}
}
