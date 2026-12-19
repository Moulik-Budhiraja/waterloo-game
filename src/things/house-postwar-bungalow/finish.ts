import type {MeshStandardMaterial} from 'three'

// UVs in metres run continuously around the perimeter. Attenuate the joints
// once a pixel covers a course, without allocating textures per placement.
export function finish(material:MeshStandardMaterial,role:string){
  const masonry=role==='brick'||role==='ceiling',roof=role==='roof'
  if(!masonry&&!roof&&role!=='foundation')return
  material.customProgramCacheKey=()=>role
  material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 metre;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      metre=uv;
    `)
    shader.fragmentShader=`
      varying vec2 metre;
      float grain(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 size=${roof?'vec2(.32,.145)':'vec2(.20,.067)'};
      vec2 course=metre/size;
      course.x+=.5*mod(floor(course.y),2.);
      vec2 edge=(.5-abs(fract(course)-.5))*size;
      float aa=max(.0005,length(fwidth(metre))*.45);
      float joint=${roof?'.002':'.005'};
      float mask=1.-smoothstep(joint-aa,joint+aa,min(edge.x,edge.y));
      float fade=1.-smoothstep(.012,.06,aa);
      float variation=grain(floor(course))-.5;
      float rough=grain(floor(metre*180.))-.5;
      float relief=rough*.0007;
      ${role==='foundation'?'diffuseColor.rgb*=1.+rough*.22;':`
        diffuseColor.rgb*=1.+variation*${roof?'.32':'.54'}+rough*.14;
        diffuseColor.rgb=mix(diffuseColor.rgb,${roof?'diffuseColor.rgb*.35':'vec3(.48,.423,.337)'},mask*fade);
        relief-=mask*.002*fade;
        ${masonry?'diffuseColor.rgb*=.84+.16*smoothstep(0.,.30,metre.y);':''}
      `}
    `).replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(roughnessFactor+.12*rough,.55,1.);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 rx=cross(sy,normal),ry=cross(normal,sx);
      float det=dot(sx,rx);
      normal=normalize(max(abs(det),1.e-10)*normal-sign(det)*(dFdx(relief)*rx+dFdy(relief)*ry));
    `)
  }
}
