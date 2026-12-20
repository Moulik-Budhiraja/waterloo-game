import * as T from 'three'
import {tracked} from '../material-library/world.ts'
import {roles} from '../surface-weather-layer/shader.ts'

// Apply after finish, deposits and night lighting. Keep the old branches
// executable for secondary cameras, rollback and incomplete pages.
export function receivers(source:string,m:T.Material){
  const kind=tracked.get(m)?.kind,rail=roles.get(m)==='rail'
  const pane=kind==='pane'||kind==='door',env='envMap' in m&&!!m.envMap
  const city=source.includes('vec3 envLight='),weather=source.includes('vec4 swWater=')
  const fields=source.includes('vec4 groundMask=')
  const motor=source.includes('flat varying float typeID;')&&source.includes('samplerCube street')
  const film=weather?'swWater.x*(1.-swWater.z)*(1.-swWater.w)':city?'baseWet':'0.'
  const axis='reflect(-normalize(vViewPosition),normal)'
  const ray='inverseTransformDirection('+axis+',viewMatrix)'
  const rough=source.includes('Finish city=')?'city.rough':'.11'
  const glass=`probeIncident(aoPoint,aoFace,${ray},${rough})`
  const write=(body:string)=>{source=source.replace('#include <opaque_fragment>',body+'\n#include <opaque_fragment>')}
  if(city){
    // Replace only incident light. The owner's energy split, direct GGX
    // term, coating and substrate attenuation still run exactly once.
    const panel=fields?'false':'m==3.||m==12.'
    const steel=fields?'false':'m==14.||m==180.||m==191.'
    const area=fields?'paving>.1||street>.1':'m==43.||m==44.||m==45.||m==168.||m==171.'
    source=source.replace(/vec3 envLight=mix\(lowSky,[\s\S]*?\+vec3\(\.65,\.76,1\.\)\*flash;/,prior=>`
      vec3 envLight;
      if(ambientMode>0){
        probeFilm=${film};
        probeClass=(${panel})?1.:(${steel})?2.:(${area})?3.:0.;
        envLight=probeIncident(aoPoint,aoFace,ray,R);
        if(probeDisable>0&&probeDisable<3&&probeClass==float(probeDisable))envLight=vec3(0.);
      }else{
        ${prior.replace('vec3 envLight=','envLight=')}
      }`)
    // Replace the legacy glass/backing sky lobe and the small zinc glint.
    // Leave the printed frame, backing, windows, lamps and room tint intact.
    source=source.replace('vec3 glass=sky*','vec3 glass=(ambientMode>0?vec3(0.):sky)*')
      .replace('+=reflection(reflected)*(.045','+=(ambientMode>0?vec3(0.):reflection(reflected))*(.045')
    if(weather&&!fields){
      // Global water pins also reach underside fragments. Keep the
      // downward face of the soffit out of the standing water lobe.
      source=source.replace('float R=swRough(max(.08,city.rough),swWater);',
        'vec4 coatWeights=swWater; if(ambientMode>0)coatWeights.x*=smoothstep(-.3,0.,swUp); float R=swRough(max(.08,city.rough),coatWeights);')
        .replace('filmProbe,swReflect(swWater)','filmProbe,swReflect(coatWeights)')
        .replace('probeFilm=swWater.x','probeFilm=coatWeights.x')
    }
    if(weather)source=source.replace('vec3 filmProbe=envLight*','vec3 filmProbe=(probeDisable==3&&probeFilm>0.?vec3(0.):envLight)*')
    else source=source.replace('vec3 spec=envLight*F*(1.-.64*R);',`
      vec3 spec=envLight*F*(1.-.64*R);
      if(ambientMode>0&&baseWet>0.)spec=mix(spec,(probeDisable==3?vec3(0.):envLight)*(.02+.98*square*square*grazing),baseWet);`)
  }
  source=source.replace('vec3 mlSky=mix(', 'vec3 mlSky=ambientMode>0?probeIncident(aoPoint,aoFace,mlRay,mlR):mix(')
  if(rail||motor){
    const p=rail?'glassWorld':'wp'
    source=source.replace('vec3 reflection=textureCube(street,dir).rgb;',`
      vec3 reflection=ambientMode>0?probeIncident(${p},faceforward(n,-${rail?'view':'viewDir'},n),dir,${rail?'.11':'typeID==3.?.33:.18'}):textureCube(street,dir).rgb;`)
    if(rail)return source
  }
  if(pane){
    // Ordinary panes were transparent Phong. The special atrium and
    // storefront branches already supply their own Fresnel/tint factors.
    source=source.replace('vec3 sky=physicalSky>', 'vec3 sky=ambientMode>0?aoGlass:physicalSky>')
    const special=kind==='pane'?'abs(glassKind-44.)<.1||abs(glassKind-64.)<.1||abs(glassKind-165.)<1.1':'false'
    source=source.replace('#include <envmap_fragment>',`#include <envmap_fragment>
      vec3 aoGlass=vec3(0.);
      if(ambientMode>0){
        probeClass=1.;probeFilm=${film};
        aoGlass=${glass};
        if(probeDisable==1)aoGlass=vec3(0.);
        if(!(${special})){
          float g=1.-abs(dot(normalize(vViewPosition),normal));
          float fresnel=.04+.96*g*g*g*g*g;
          outgoingLight+=aoGlass*fresnel/max(diffuseColor.a,.04);
        }
      }
    `)
  }
  if(env&&!(m instanceof T.MeshStandardMaterial)){
    const chunk=T.ShaderChunk.envmap_fragment.replace('#ifdef ENVMAP_BLENDING_MULTIPLY',`
      if(ambientMode>0)envColor.rgb=probeIncident(aoPoint,aoFace,${ray},${m.transparent?'.11':'.33'});
      #ifdef ENVMAP_BLENDING_MULTIPLY`)
    source=source.replace('#include <envmap_fragment>',chunk)
  }
  if(m instanceof T.MeshStandardMaterial){
    // Inject before RE_IndirectSpecular so specularColor, clear coat and
    // the standard integrated BRDF are applied by Three.
    source=source.replace('#include <lights_fragment_end>',`
      if(ambientMode>0){
        probeClass=metalnessFactor>.15?2.:0.;
        probeFilm=${film};
        radiance=probeIncident(aoPoint,aoFace,${ray},material.roughness);
        if(probeDisable==2&&probeClass==2.)radiance=vec3(0.);
      }
      #include <lights_fragment_end>`)
  }
  if(weather&&!city&&!motor){
    // The pane lobe and its film have the same final normal and ray.
    // Reuse the incident sample at the pane's resolved roughness.
    const incident=pane?'aoGlass':'probeIncident(aoPoint,aoFace,swRay,.12)'
    source=source.replace('vec3 swLight=mix(swLow','vec3 swLight=ambientMode>0?'+incident+':mix(swLow')
    if(pane)source=source.replace('if(swLobe>0.)','if(swLobe>0.&&probeDisable!=1)')
  }
  if(!city&&!pane&&!env&&!motor&&m instanceof T.MeshPhongMaterial&&!m.transparent){
    write(`if(ambientMode>0){
      float r=pow(2./(shininess+2.),.25);
      vec3 indirect=probeIncident(aoPoint,aoFace,${ray},r);
      outgoingLight+=indirect*specular*specularStrength*(1.-.64*r);
    }`)
  }
  return source
}
