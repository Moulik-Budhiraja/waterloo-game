import * as T from 'three'
import type {Air} from './horizon.ts'

// Projection along gravity, with the same direction and encoding in the
// particle shader, paving shader and the readback used by the survey tests.
export const rainHeight=`
uniform vec2 roofCentre;
uniform sampler2D roofs;
float roofAt(vec2 p){
  vec2 uv=(p-roofCentre)*vec2(1.,-1.)/96.+.5;
  vec2 v=texture2D(roofs,uv).rg;
  return (v.r*255.+v.g)*.75-36.;
}
`

// Use actual external geometry for precipitation. The glass over a bus
// stop, the gap between two wings and an elevated bridge can share a
// building outline but have completely different exposure to the sky.
export class Shelter {
  target:T.WebGLRenderTarget
  surface:T.WebGLRenderTarget
  filter:T.Mesh<T.PlaneGeometry,T.ShaderMaterial>
  screen=new T.Camera()
  centre:Air['roofCentre']
  camera=new T.OrthographicCamera(-48,48,48,-48,.1,208)
  material=new T.ShaderMaterial({
    side:T.DoubleSide,
    vertexShader:`
      varying float elevation;
      void main(){
        vec4 pos=vec4(position,1.);
        #ifdef USE_INSTANCING
          pos=instanceMatrix*pos;
        #endif
        elevation=(modelMatrix*pos).y;
        gl_Position=projectionMatrix*modelViewMatrix*pos;
      }`,
    fragmentShader:`
      varying float elevation;
      void main(){
        float code=clamp((elevation+36.)/.75,0.,255.);
        gl_FragColor=vec4(floor(code)/255.,fract(code),0.,1.);
      }`
  })
  scene:T.Scene
  groups:Set<T.Object3D>
  private dirty=true
  constructor(air:Air,scene:T.Scene,groups:T.Object3D[],mobile:boolean){
    this.scene=scene
    this.groups=new Set(groups)
    const w=mobile?288:448
    const nearest={magFilter:T.NearestFilter,minFilter:T.NearestFilter} as const
    this.surface=new T.WebGLRenderTarget(w,w,nearest)
    this.target=new T.WebGLRenderTarget(w,w,{...nearest,depthBuffer:false})
    // Require at least one continuous two-by-two patch: a single wire
    // can cross several pixels, but it cannot shelter the sidewalk below it.
    this.filter=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      uniforms:{heightMap:{value:this.surface.texture}},
      depthTest:false,depthWrite:false,
      vertexShader:`void main(){gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader:`
        uniform sampler2D heightMap;
        float level(int i,int j){
          ivec2 t=ivec2(gl_FragCoord.xy)+ivec2(i,j);
          vec2 c=texelFetch(heightMap,clamp(t,ivec2(0),textureSize(heightMap,0)-1),0).rg;
          return c.r*255.+c.g;
        }
        void main(){
          float w=level(-1,0),e=level(1,0),s=level(0,-1),n=level(0,1);
          float left=min(w,max(min(n,level(-1,1)),min(s,level(-1,-1))));
          float right=min(e,max(min(n,level(1,1)),min(s,level(1,-1))));
          float height=min(level(0,0),max(left,right));
          gl_FragColor=vec4(floor(height)/255.,fract(height),0.,1.);
        }`
    }))
    this.filter.frustumCulled=false
    this.camera.up.set(0,0,-1)
    this.centre=air.roofCentre
    air.roofs.value=this.target.texture
  }
  // Surface notifications can arrive after the roof pass. Keep its centre
  // paired with the last completed texture until we draw the replacement.
  invalidate(){this.dirty=true}
  update(renderer:T.WebGLRenderer,camera:T.Camera,force=false){
    const {x,z}=camera.position
    if(!force&&!this.dirty&&Math.max(Math.abs(x-this.centre.value.x),Math.abs(z-this.centre.value.y))<13)return
    const X=Math.round(x),Z=Math.round(z)
    const old=renderer.getRenderTarget(),scene=this.scene
    const hidden=scene.children.filter(o=>o.visible&&!this.groups.has(o))
    const color=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
    const shadow=renderer.shadowMap.enabled,background=scene.background,override=scene.overrideMaterial
    this.camera.position.set(X,160,Z)
    this.camera.lookAt(X,0,Z)
    this.dirty=false
    try{
      for(const obj of hidden)obj.visible=false
      renderer.shadowMap.enabled=false
      scene.overrideMaterial=this.material
      scene.background=null
      renderer.setClearColor(0,1)
      renderer.setRenderTarget(this.surface)
      renderer.clear()
      renderer.render(scene,this.camera)
      renderer.setRenderTarget(this.target)
      renderer.render(this.filter,this.screen)
      this.centre.value.set(X,Z)
    }catch(error){
      this.dirty=true
      throw error
    }finally{
      renderer.setRenderTarget(old)
      renderer.setClearColor(color,alpha)
      renderer.shadowMap.enabled=shadow
      scene.overrideMaterial=override
      scene.background=background
      for(const obj of hidden)obj.visible=true
    }
  }
}
