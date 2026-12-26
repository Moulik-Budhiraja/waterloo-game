import * as T from 'three'
import {bead,capacity,shape,type Queue,type Contact} from './contacts.ts'
import type {Atmosphere} from '../../atmosphere.ts'

export function returns(scene:T.Scene,drops:Atmosphere['drops']){
  let calls=0,triangles=0,bytes=0
  function make(ring:boolean){
    const geometry=new T.InstancedBufferGeometry()
    geometry.setAttribute('position',drops.geometry.attributes.position.clone())
    geometry.setIndex(drops.geometry.index!.clone())
    function attribute(name:string){
      const data=new Float32Array(4*capacity*(ring?1:3))
      bytes+=data.byteLength
      const attr=new T.InstancedBufferAttribute(data,4).setUsage(T.DynamicDrawUsage)
      geometry.setAttribute(name,attr)
      return attr
    }
    const centre=attribute('centre'),axis=ring?attribute('axis'):null,circle=ring?attribute('circle'):null
    const edges=Array.from({length:ring?8:0},(_,i)=>attribute('edge'+i))
    const material=new T.ShaderMaterial({
      uniforms:drops.material.uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      defines:ring?{RING:1}:{},
      vertexShader:`
        attribute vec4 centre;
        varying float alpha;
        varying vec2 st;
        #ifdef RING
        attribute vec4 axis,circle;
        varying vec4 pool;
        varying vec3 radial;
        ${edges.map((_,i)=>'attribute vec4 edge'+i+'; varying vec4 bank'+i+';').join('\n')}
        #endif
        void main(){
          st=position.xy;
          alpha=centre.w;
          #ifdef RING
          vec3 n=axis.xyz;
          vec3 u=normalize(vec3(1.,0.,0.)-n*n.x);
          // Leave room for the pixel footprint at grazing view angles.
          float extent=min(.182,axis.w+.002+distance(cameraPosition,centre.xyz)*.003);
          st*=extent;
          vec3 offset=u*st.x+cross(n,u)*st.y;
          radial=vec3(offset.xz,axis.w);
          pool=circle;
          ${edges.map((_,i)=>'bank'+i+'=edge'+i+';').join('\n')}
          vec3 p=mat3(viewMatrix)*((centre.xyz-cameraPosition)+offset+.002*n);
          gl_Position=projectionMatrix*vec4(p,1.);
          #else
          vec4 p=viewMatrix*vec4(centre.xyz,1.);
          p.xy+=st*.006;
          gl_Position=projectionMatrix*p;
          #endif
        }`,
      fragmentShader:`
        varying float alpha;
        varying vec2 st;
        uniform float flash,twilight;
        #ifdef RING
        varying vec4 pool;
        varying vec3 radial;
        ${edges.map((_,i)=>'varying vec4 bank'+i+';').join('\n')}
        float cross2(vec2 a,vec2 b){return a.x*b.y-a.y*b.x;}
        bool crosses(vec4 edge,vec2 p){
          vec2 a=edge.xy,b=edge.zw;
          return (cross2(p,a)>0.)!=(cross2(p,b)>0.) &&
            (cross2(b-a,-a)>0.)!=(cross2(b-a,p-a)>0.);
        }
        float arc(float d,float w){
          // A uniformly spaced sample pattern can completely miss a 4 mm
          // stroke. Integrate its feather as a stack of nested strips.
          vec4 r=.002*sqrt(.26+.74*vec4(.125,.375,.625,.875));
          vec4 coverage=clamp((r-d)/w+.5,0.,1.)-clamp((-r-d)/w+.5,0.,1.);
          return dot(coverage,vec4(.15625,.34375,.34375,.15625));
        }
        #endif
        void main(){
          vec3 tint=vec3(.834,.914,.977)*(1.-.38*twilight)*(1.+clamp(flash,0.,1.));
          #ifdef RING
          float d=length(st)-radial.z;
          float w=max(.00001,fwidth(d));
          if(pool.z>=0.&&distance(radial.xy,pool.xy)>pool.z)discard;
          bool outside=false;
          ${edges.map((_,i)=>'if(crosses(bank'+i+',radial.xy))outside=!outside;').join('\n')}
          if(outside)discard;
          float light=.24*arc(d,w),dark=.16*arc(d+.010,w);
          gl_FragColor=vec4(tint*(light+.2*dark)/max(.00001,light+dark),alpha*(light+dark));
          #else
          gl_FragColor=vec4(tint,.38*alpha*(1.-smoothstep(.26,1.,dot(st,st))));
          #endif
          #include <colorspace_fragment>
        }`
    })
    const mesh=new T.Mesh(geometry,material)
    mesh.name=ring?'Rain rings':'Rain beads'
    mesh.frustumCulled=mesh.visible=false
    mesh.renderOrder=6
    scene.add(mesh)
    let camera:T.Camera|undefined,n=0
    return {
      add(c:Contact,time:number,visibility:number){
        const age=Math.max(0,time-c.birth),{radius,alpha}=shape(c.kind,age)
        const opacity=visibility*alpha*c.strength
        if(opacity<=0)return
        if(axis&&circle){
          const {point:p,normal:v,boundary:b}=c
          if((b?.edges?.length??0)>edges.length)return
          const disk=b?.circle
          circle.setXYZW(n,disk?disk[0]-p.x:0,disk?disk[1]-p.z:0,disk?disk[2]:-1,0)
          for(const [i,edge] of edges.entries()){
            const e=b?.edges?.[i]
            if(e)edge.setXYZW(n,e[0]-p.x,e[1]-p.z,e[2]-p.x,e[3]-p.z)
            else edge.setXYZW(n,0,0,0,0)
          }
          axis.setXYZW(n,v.x,v.y,v.z,radius)
          centre.setXYZW(n++,p.x,p.y,p.z,opacity)
        }else for(let i=0;i<3;i++){
          if((c.blocked??0)&1<<i)continue
          const p=bead(c,i,age)
          centre.setXYZW(n++,p.x,p.y,p.z,opacity)
        }
      },
      display(cam:T.Camera){
        camera=cam
        mesh.visible=n>0
        geometry.instanceCount=n
        if(n)for(const a of [centre,axis,circle,...edges])if(a){
          a.clearUpdateRanges();a.addUpdateRange(0,n*4);a.needsUpdate=true
        }
        const count=n
        mesh.onBeforeRender=(_renderer,_scene,eye)=>{
          geometry.instanceCount=eye===camera?count:0
          if(geometry.instanceCount){calls++;triangles+=2*count}
        }
        n=0
      },
      dispose(){mesh.removeFromParent();geometry.dispose();material.dispose()}
    }
  }
  const rings=make(true),beads=make(false)
  const frustum=new T.Frustum(),matrix=new T.Matrix4()
  return {
    display(cam:T.Camera,q:Queue,claimed:(c:Contact)=>boolean){
      cam.updateMatrixWorld()
      frustum.setFromProjectionMatrix(matrix.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
      for(const c of q.active){
        const d=cam.position.distanceTo(c.point)
        if(d<=.8||d>=21||frustum.planes.some(p=>p.distanceToPoint(c.point)<-.183))continue
        if(c.kind==='liquid'&&claimed(c))continue
        const V=T.MathUtils.smoothstep(d,.8,2)*(1-T.MathUtils.smoothstep(d,14,21))
        ;(c.kind==='hard'?beads:rings).add(c,q.time,V)
      }
      rings.display(cam);beads.display(cam)
    },
    stats:()=>({calls,triangles,bytes}),
    dispose(){rings.dispose();beads.dispose()}
  }
}
