import type {Material} from 'three'
import {type Budget,depth,hour,reduce,solar} from './index.ts'

// Keep recent forcing analytic. Older stock is sampled in catchment /
// solar gain space, never in screen space or across neighbouring floors.
const limit=12
const code=`
uniform vec2 scBase[45];
uniform vec4 scRows[${limit}];
uniform vec3 scSun[${limit}];
uniform int scCount;
uniform float scPin;
uniform bool scEmpty;
float scRoad=0.;
float scSouth=0.;
// Reuse the committed shelter atlas in the street lens. The overhead
// channel already includes crown transmission, so never multiply it twice.
float scLight(vec3 p,vec3 sun){
  if(sun.y<=0.)return 0.;
  for(int i=1;i<=16;i++){
    vec3 a=p+sun*(float(i)*float(i+3)*.125);
    if(max(abs(a.x-roofCentre.x),abs(a.z-roofCentre.y))>=48.)break;
    if(roofAt(a.xz)>a.y+.01)return 0.;
  }
  return 1.;
}
float scDepth(vec3 p,float B,float E){
  if(scPin>=0.)return scPin;
  if(scEmpty||B<=0.)return 0.;
  float gain=E*(1.+.5*(scSouth+scRoad));
  vec2 q=vec2(8.*B,2.*gain);
  ivec2 a=min(ivec2(q),ivec2(7,3));
  vec2 f=q-vec2(a);
  int j=a.x+9*a.y;
  vec2 mass=mix(mix(scBase[j],scBase[j+1],f.x),mix(scBase[j+9],scBase[j+10],f.x),f.y);
  for(int i=0;i<scCount;i++){
    vec4 r=scRows[i];
    mass.x+=min(r.x*B,max(0.,2000.-mass.x-.25*mass.y));
    float loss=r.y;
    if(r.z>0.&&mass.x+mass.y>0.)loss+=r.z*gain*scLight(p,scSun[i]);
    mass=max(vec2(0.),mass-vec2(loss,max(0.,loss-mass.x)));
    float settle=min(mass.x,r.w);
    mass+=vec2(-settle,settle);
  }
  return dot(mass,vec2(.01,.0025));
}
`
function extend(source:string){
  if(!source.includes('vec2 solid=swSolids(A,B);'))return source
  return source.replace('vec4 swLayer(',code+'\nvec4 swLayer(')
    .replace('vec2 solid=swSolids(A,B);',`vec2 solid=swSolids(A,B);
  if(scCount>=0)solid.x=scDepth(p,B,E);`)
    .replaceAll('if(swFrozenPins.y<0.)swRaw.w=', 'if(scCount<0&&swFrozenPins.y<0.)swRaw.w=')
    .replace('vec4 swRaw=swLayer(vPoint,swSlope','scRoad=float(vSurface==5.||vSurface==44.);\nvec4 swRaw=swLayer(vPoint,swSlope')
    .replace('vec4 swRaw=swLayer(vPoint,swUp','scRoad=float(m==5.||m==44.);\nvec4 swRaw=swLayer(vPoint,swUp')
    .replace('return sign(dot(area,outward))*area.y/max(1.e-18,length(area));',
      'vec3 face=sign(dot(area,outward))*area/max(1.e-18,length(area));scSouth=face.z;return face.y;')
}
export function field(){
  const scBase={value:new Float32Array(90)},scRows={value:new Float32Array(limit*4)}
  const scSun={value:new Float32Array(limit*3)}
  const scCount={value:-1},scPin={value:-1}
  const scEmpty={value:false}
  let full=false,base:object|undefined
  return {
    carrying:false,revision:0,
    detail(force:boolean){
      full=force
      scEmpty.value=!full&&!this.carrying
    },
    compile(shader:Parameters<Material['onBeforeCompile']>[0]){
      Object.assign(shader.uniforms,{scBase,scRows,scSun,scCount,scPin,scEmpty})
      shader.fragmentShader=extend(shader.fragmentShader)
      shader.vertexShader=extend(shader.vertexShader)
    },
    publish(b:Budget,on:boolean,pin:number|null){
      this.revision++
      scPin.value=pin??-1
      if(!on){scCount.value=-1;this.carrying=false;return}
      const rows=b.rows
      let start=Math.max(0,rows.length-limit,b.first)
      for(let i=start;i<rows.length;i++)if(rows[i].measurement)start=i+1
      const key=rows[start-1]??b.initial
      if(key!==base){
        base=key
        for(let y=0;y<=4;y++)for(let x=0;x<=8;x++){
          const B=x/8,f={B,V:y/4,z:1,road:true}
          let stock=b.first?{L:0,P:0}:{L:b.initial.L*B,P:b.initial.P*B}
          for(let i=b.first;i<start;i++)stock=reduce(stock,rows[i],f)
          scBase.value.set([stock.L,stock.P],2*(9*y+x))
        }
      }
      scCount.value=rows.length-start
      for(let i=start;i<rows.length;i++){
        const row=rows[i],h=(row.to-row.from)/hour,heat=Math.max(0,row.celsius)*h*.125
        scSun.value.set(row.sun,3*(i-start))
        scRows.value.set([row.fall,heat,heat*solar(row),.1*h],4*(i-start))
      }
      this.carrying=!!(pin||depth(b.maximum))
      scEmpty.value=!full&&!this.carrying
    }
  }
}
