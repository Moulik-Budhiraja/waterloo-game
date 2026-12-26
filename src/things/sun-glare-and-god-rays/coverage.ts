import * as T from 'three'

// Detached loopback fixture. Use actual depth tests and source-over blending,
// then give the production gather the resulting colour and depth attachments.
export type Opening='open'|'half'|'closed'|'panes'
export function plane(renderer:T.WebGLRenderer,eye:T.PerspectiveCamera,opening:Opening){
  const {x:w,y:h}=renderer.getDrawingBufferSize(new T.Vector2())
  const target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h)})
  const geometry=new T.PlaneGeometry(10,10)
  const solid=new T.MeshBasicMaterial()
  const glass=new T.MeshBasicMaterial({transparent:true,opacity:.5})
  const front=glass.clone()
  front.depthWrite=false
  const scene=new T.Scene()
  function panel(material:T.MeshBasicMaterial,z:number,x=0){
    const mesh=new T.Mesh(geometry,material)
    mesh.position.set(x,0,z).applyMatrix4(eye.matrixWorld)
    mesh.quaternion.copy(eye.quaternion)
    scene.add(mesh)
  }
  if(opening==='closed'||opening==='half')panel(solid,-2,opening==='half'?-5:0)
  if(opening==='panes'){panel(glass,-2);panel(front,-1.99)}
  const before=renderer.getRenderTarget(),colour=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha()
  const auto=renderer.autoClear
  try{
    renderer.setRenderTarget(target)
    renderer.autoClear=false
    renderer.setClearColor(0,0)
    renderer.clear()
    renderer.render(scene,eye)
    return target
  }catch(e){target.dispose();throw e}
  finally{
    renderer.autoClear=auto
    renderer.setClearColor(colour,alpha)
    renderer.setRenderTarget(before)
    solid.dispose();glass.dispose();front.dispose();geometry.dispose()
  }
}
