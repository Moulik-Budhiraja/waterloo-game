import {BufferGeometry,Texture,Group,Mesh,MeshStandardMaterial,Object3D,PlaneGeometry,ShaderMaterial,SRGBColorSpace,Vector3 as V} from 'three'
import type {Sweep} from '../held-props-and-grips/index.ts'
import type {EnvironmentState} from '../environment-state/index.ts'
import type {WindField} from '../wind-field/index.ts'
import {plume,lifetime,us,type Break} from './break.ts'

export function view(kit:Object3D,pod:boolean,ink:Texture,env:EnvironmentState,wind:WindField,sweep:Sweep,glass?:number){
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
    return {plane,origin:new V(),direction:new V(),birth:-10,last:0,life:0,drift:new V(),blocked:false}
  })
  let count=0,glassX:number|undefined
  function birth(t:number,origin:V,normal:V){
    const l=clouds[count++%6]
    l.birth=t;l.origin.copy(origin).addScaledVector(normal,.025);l.direction.copy(normal)
    if(glass!==undefined&&glassX===undefined)glassX=l.origin.x+glass
    l.last=t;l.life=lifetime(env.at(origin).celsius);l.drift.set(0,0,0);l.blocked=false
    l.plane.position.copy(l.origin)
  }
  function tick(t:number){
    for(const [i,l] of clouds.entries()){
      const age=t-l.birth
      if(!l.life||us(age)>=us(l.life)||t<=l.last)continue
      const prev=plume(l.last-l.birth,pod,i,l.life),next=plume(age,pod,i,l.life)
      const p=l.plane.position,dt=t-l.last
      const {wind:[east,south],speed}=wind.sample(p)
      const drift=new V(east,0,south).multiplyScalar(Math.min(.35,3/(speed||1))*dt)
      const delta=l.direction.clone().multiplyScalar(next.forward-prev.forward).add(drift)
      delta.y+=.12*dt;l.drift.add(drift);l.last=t
      // Slide along each unblocked axis. Account for growth even at zero velocity.
      for(const axis of ['x','y','z'] as const){
        const dest=p.clone();dest[axis]+=delta[axis]
        if(axis==='x'&&glassX!==undefined&&dest.x+next.radius>glassX){
          dest.x=glassX-next.radius;l.blocked=true
        }
        const hit=sweep(p,dest,next.radius,'cloud','0')
        if(!hit)p.copy(dest)
        else{
          l.blocked=true
          const retreat=p.clone()
          retreat[axis]-=Math.sign(delta[axis])*(next.radius-prev.radius)
          if(!sweep(retreat,retreat,next.radius,'cloud','0'))p.copy(retreat)
        }
      }
    }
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
    for(const o of sparks)o.visible=!b.closed&&us(t)<b.sparkUntil
    for(const o of flame)o.visible=b.flame
    for(const [i,l] of clouds.entries()){
      const age=t-l.birth,{radius,alpha}=plume(age,pod,i,l.life||1.8)
      l.plane.visible=age>=0&&us(age)<us(l.life)
      l.plane.scale.setScalar(radius)
      l.plane.material.uniforms.alpha.value=alpha
      l.plane.material.uniforms.phase.value=i+age
    }
  }
  return {hand,fire,group,update,birth,tick,clouds:()=>clouds.filter(l=>l.plane.visible).map(l=>({
      origin:l.origin.toArray(),direction:l.direction.toArray(),position:l.plane.position.toArray(),
      radius:l.plane.scale.x,glassX,drift:l.drift.toArray(),life:l.life,blocked:l.blocked})),visible:()=>clouds.filter(l=>l.plane.visible).length,
    dispose(){group.removeFromParent();tip.material.dispose();led.material.dispose();shape.dispose()
      for(const l of clouds)l.plane.material.dispose()}}
}
