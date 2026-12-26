import {DataTexture,FloatType,RGBAFormat} from 'three'
import {clip,type XY} from './panes.ts'

export type Chart={x:number,y:number,z:number,amount:number,roof:number,mid:number,cuts:XY[][]}
// Sparse exceptions use the instance origin only to locate the current draw.
// The ledger above this projection is indexed by permanent part, never slot.
const width=256,height=256,buckets=4096
export function charts(){
  const texture=new DataTexture(new Float32Array(width*height*4),width,height,RGBAFormat,FloatType)
  texture.needsUpdate=true
  const uniforms={morningCharts:{value:texture},morningCount:{value:0}}
  function update(entries:Chart[]){
    if(!entries.length&&!uniforms.morningCount.value)return
    const data=new Float32Array(width*height*4)
    let offset=buckets
    for(const e of entries){
      const hash=(Math.floor(Math.fround(e.x)*2)*31+Math.floor(Math.fround(e.z)*2))&(buckets-1)
      const index=offset
      offset+=2
      for(const cut of e.cuts){
        const points=clip(cut)
        for(let i=1;i<points.length;i++){
          data.set([...points[i-1],...points[i]],4*offset++)
        }
      }
      data.set([e.x,e.y,e.z,data[4*hash],e.amount,e.roof,e.mid,offset],4*index)
      data[4*hash]=index
    }
    texture.image.data.set(data)
    uniforms.morningCount.value=entries.length
    texture.needsUpdate=true
  }
  return {uniforms,update,bytes:texture.image.data.byteLength,stop:()=>texture.dispose()}
}
const lookup=`
uniform sampler2D morningCharts;
flat varying int morningIndex;
vec4 morningFetch(int i){return texelFetch(morningCharts,ivec2(i%256,i/256),0);}
`
export const chartVertex=lookup+`
uniform int morningCount;
int morningLookup(vec3 origin){
  if(morningCount==0)return 0;
  ivec2 cell=ivec2(floor(origin.xz*2.));
  int link=int(morningFetch((cell.x*31+cell.y)&4095).x);
  for(int i=0;i<morningCount&&link>0;i++){
    vec4 row=morningFetch(link);
    if(all(lessThan(abs(origin-row.xyz),vec3(.01))))return link;
    link=int(row.w);
  }
  return 0;
}
`
export const chartFragment=lookup+`
float morningPane(float fallback,bool roof){
  if(morningIndex==0)return fallback;
  vec4 row=morningFetch(morningIndex+1);
  if(roof)return row.y;
  vec2 p=panelPos.xy-vec2(0.,row.z);
  bool cleared=false;
  for(int i=morningIndex+2;i<int(row.w);i++){
    vec4 edge=morningFetch(i);
    if((edge.y>p.y)!=(edge.w>p.y)&&p.x<edge.x+(edge.z-edge.x)*(p.y-edge.y)/(edge.w-edge.y))cleared=!cleared;
    if(i+1==int(row.w)||any(notEqual(edge.zw,morningFetch(i+1).xy))){
      if(cleared)return 0.;
    }
  }
  return row.x;
}
`
