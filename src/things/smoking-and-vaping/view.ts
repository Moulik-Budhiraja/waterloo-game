import {BufferGeometry,Texture,Group,Mesh,MeshStandardMaterial,Object3D,PlaneGeometry,ShaderMaterial,SRGBColorSpace,Vector3 as V} from 'three'
import {plume,type Break} from './break.ts'

export function view(kit:Object3D,pod:boolean,ink:Texture){
  const group=new Group(),hand=new Group(),fire=new Group()
  const mesh=(name:string)=>kit.getObjectByName(name)! as Mesh<BufferGeometry,MeshStandardMaterial>
  const tip=mesh('tipping'),shell=mesh('wrapper'),coal=mesh('coal'),ash=mesh('ash'),led=mesh('led')
  const flame=['base','flame'].map(mesh),sparks=[0,1,2].map(i=>mesh('spark'+i))
  fire.add(...['tank','guard','wheel','valve'].map(mesh),...flame,...sparks)
  hand.add(...(pod?['battery','outlet','led']:['tipping','wrapper','coal','ash']).map(mesh))
  group.add(hand,fire)
  ink.flipY=false;ink.colorSpace=SRGBColorSpace
  tip.material=tip.material.clone();tip.material.map=ink
  led.material=led.material.clone()
  const shape=new PlaneGeometry(2,2)
  const clouds=Array.from({length:6},()=>{
    const material=new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{alpha:{value:0},phase:{value:0},pod:{value:pod}},
      vertexShader:`varying vec2 v;
      void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 v;
      uniform float alpha,phase;
      uniform bool pod;
      void main(){
        vec2 p=v+0.055*vec2(sin(11.*v.y+phase),cos(9.*v.x+phase));
        float w=1.-smoothstep(.14,.93,length(p));
        gl_FragColor=vec4(pod?vec3(.738,.784,.807):vec3(.521,.546,.558),alpha*w);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
    const plane=new Mesh(shape,material)
    plane.visible=false;group.add(plane)
    plane.onBeforeRender=(_r,_s,camera)=>{plane.quaternion.copy(camera.quaternion);plane.updateMatrixWorld()}
    return {plane,origin:new V(),direction:new V(),birth:-10}
  })
  let count=0
  function birth(t:number,origin:V,normal:V){
    const l=clouds[count++%6]
    l.birth=t;l.origin.copy(origin).addScaledVector(normal,.025);l.direction.copy(normal)
  }
  function update(b:Break,t:number){
    const draw=b.events.slice().reverse().find(e=>e.marker==='consumed')
    const age=draw?t-draw.time:100
    const length=b.length+(pod?0:(b.setup.short?11:14)*Math.max(0,1-age/.4))
    shell.scale.y=(length-27.5)/56.5;shell.position.y=.018*(1-shell.scale.y)
    coal.position.y=ash.position.y=(84-length)/1000
    const glow=b.released?Math.max(0,1-(t-b.end-.4)/.5):Number(b.lit)
    coal.material.emissive.set(age<.2?'#F48947':'#B04726').multiplyScalar(glow)
    coal.material.color.set(glow?'#B04726':'#77736F')
    led.material.emissive.set(age<.2?0xffffff:0)
    for(const o of sparks)o.visible=t>=.9&&t<.95
    for(const o of flame)o.visible=t>=.9&&t<1.08
    for(const [i,l] of clouds.entries()){
      const age=t-l.birth,{radius,forward,rise,alpha}=plume(age,pod,i)
      l.plane.visible=age>=0&&age<1.8-1e-8
      l.plane.position.copy(l.origin).addScaledVector(l.direction,forward);l.plane.position.y+=rise
      l.plane.scale.setScalar(radius)
      l.plane.material.uniforms.alpha.value=alpha
      l.plane.material.uniforms.phase.value=i+age
    }
  }
  return {hand,fire,group,update,birth,visible:()=>clouds.filter(l=>l.plane.visible).length,
    dispose(){group.removeFromParent();tip.material.dispose();led.material.dispose();shape.dispose()
      for(const l of clouds)l.plane.material.dispose()}}
}
