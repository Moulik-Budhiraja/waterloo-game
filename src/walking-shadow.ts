import {MathUtils,Matrix4,Vector3,type Camera,type DirectionalLight} from 'three'

// A 1536² walking map plus a 1016² solar column uses slightly more
// texels than a shared 1840² map. Keep the original 56 m footprint and
// texel spacing. The additional border can follow the chase camera.
const pitch=56/1536,border=152

export function walkingShadow(sun:DirectionalLight,mobile:boolean){
  const {shadow}=sun,light=shadow.camera
  const size=mobile?1536+2*border:3072
  const extent=mobile?size*pitch/2:42
  shadow.mapSize.setScalar(size)
  Object.assign(light,{left:-extent,right:extent,top:extent,bottom:-extent,near:.5,far:245})
  light.updateProjectionMatrix()
  // Offset by the shadow filter footprint so sloped pavement does not
  // self-shadow in repeating bands at grazing angles.
  shadow.bias=-.00017
  shadow.normalBias=3.7*extent/size

  const basis=new Matrix4(),delta=new Vector3(),axis=new Vector3()
  function shift(column:number){
    const pixels=axis.setFromMatrixColumn(basis,column).dot(delta)/pitch
    return MathUtils.clamp(Math.round(pixels),-border,border)*pitch
  }
  function centreShadow(camera:Camera){
    if(!mobile||!shadow.autoUpdate)return
    // The sun and its target are direct children of the scene. Match
    // Three's light axes without changing either position or the light.
    camera.getWorldPosition(delta).sub(sun.target.position)
    basis.lookAt(sun.position,sun.target.position,light.up)
    const x=shift(0),y=shift(1)
    if(light.left===x-extent&&light.top===y+extent)return
    Object.assign(light,{left:x-extent,right:x+extent,top:y+extent,bottom:y-extent})
    light.updateProjectionMatrix()
  }
  return {extent,centreShadow}
}
