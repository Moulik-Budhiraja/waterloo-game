import * as T from 'three'
import type {Finish,Wear} from './stock.ts'

// The asset pipeline gives each load its own material. Keep scratches in local
// metres so moving a device or changing the camera never moves its wear.
export function dress(shell:T.Mesh,finish:Finish,wear:Wear){
  const material=shell.material as T.MeshStandardMaterial
  material.color.set({graphite:0x27272b,white:0xe7e1d5,slate:0x485b67}[finish])
  shell.geometry.computeBoundingBox()
  const bounds=shell.geometry.boundingBox!
  const width=bounds.max.x-bounds.min.x
  const count={clean:0,used:2,worn:6}[wear]
  const marks=material.userData.scuffs??={value:count}
  marks.value=count
  material.onBeforeCompile=shader=>{
    shader.uniforms.edge={value:new T.Vector3(width,bounds.max.y,bounds.min.y)}
    shader.uniforms.marks=marks
    shader.vertexShader='varying vec3 casing;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n casing=position;')
    shader.fragmentShader='varying vec3 casing; uniform vec3 edge; uniform float marks;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float line=0.;
      for(int i=0;i<6;i++){
        if(float(i)>=marks) break;
        float dx=casing.x-edge.x*(fract(float(i)*.618+.173)-.5)*.79;
        float dy=casing.y-(mod(float(i),2.)==0.?edge.y-.002:edge.z+.002)+dx*.09;
        vec2 aa=max(fwidth(vec2(dx,dy)),vec2(.00001));
        vec2 d=abs(vec2(dx,dy))-vec2(.004,.00025);
        vec2 mask=clamp(.5-d/aa,0.,1.)*min(vec2(1.),vec2(.008,.0005)/aa);
        line=max(line,mask.x*mask.y);
      }
      if(casing.z>0.)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.29,.26),line);
    `)
  }
  material.customProgramCacheKey=()=>'housing-wear'
  material.needsUpdate=true
}
