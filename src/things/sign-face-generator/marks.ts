import {Color} from 'three'
import {maxMarks,maxEdges,type Surface} from './condition.ts'

export function marks(){
  const paths=new Float32Array(4*maxMarks),inks=paths.slice(),edges=new Float32Array(4*maxEdges)
  const uniforms={sfPath:{value:paths},sfInk:{value:inks},sfEdges:{value:edges},sfMarks:{value:0}}
  function update({missing,stickers,inferred}:Surface){
    let cursor=0
    const list=[...missing,...stickers]
    for(const [i,p] of list.entries()){
      const x=p.contour.map(q=>q[0]),y=p.contour.map(q=>q[1])
      const cx=(Math.min(...x)+Math.max(...x))/2,cy=(Math.min(...y)+Math.max(...y))/2
      const c=Math.cos(p.rotation),s=Math.sin(p.rotation)
      const points=p.contour.map(([a,b])=>[cx+c*(a-cx)-s*(b-cy),cy+s*(a-cx)+c*(b-cy)])
      const sticker=stickers[i-missing.length]
      paths.set([cursor,points.length,p.side==='front'?1:-1,sticker?inferred?2:1:0],4*i)
      if(sticker)inks.set(new Color(sticker.ink).toArray(),4*i)
      for(const [j,a] of points.entries())edges.set([...a,...points[(j+1)%points.length]],4*cursor++)
    }
    uniforms.sfMarks.value=list.length
  }
  return {uniforms,update}
}

export const mask=`
uniform vec4 sfPath[${maxMarks}],sfInk[${maxMarks}],sfEdges[${maxEdges}];
uniform int sfMarks;
float sdContour(vec2 p,int first,int count){
  bool inside=false;
  float d=1.e12;
  for(int j=0;j<count;j++){
    vec4 edge=sfEdges[first+j];
    vec2 v=edge.zw-edge.xy,w=p-edge.xy;
    vec2 delta=w-v*clamp(dot(w,v)/max(dot(v,v),1.e-9),0.,1.);
    d=min(d,dot(delta,delta));
    if((edge.y>p.y)!=(edge.w>p.y)&&w.x<v.x*w.y/v.y)inside=!inside;
  }
  return sqrt(d)*(inside?-1.:1.);
}
// x = paper coverage, y = exposed core, z = apparent relief in millimetres.
vec3 surfaceMarks(vec2 p,float side,float pixel,out vec3 ink){
  vec3 mark=vec3(0.);
  ink=vec3(0.);
  for(int i=0;i<sfMarks;i++){
    vec4 path=sfPath[i];
    if(path.z!=side)continue;
    int start=int(path.x);
    float d,lift=0.;
    if(path.w==2.){
      vec2 q=p-sfEdges[start].xy-vec2(16.,9.);
      vec2 r=abs(q)-vec2(14.,7.);
      d=length(max(r,0.))+min(max(r.x,r.y),0.)-2.;
      lift=smoothstep(22.,25.,q.x+q.y);
    }else d=sdContour(p,start,int(path.y));
    float coverage=1.-smoothstep(-pixel*.5,pixel*.5,d);
    if(path.w==0.)mark.y=max(mark.y,coverage);
    else{
      ink=mix(ink,sfInk[i].rgb,coverage);
      mark.x=mix(mark.x,1.,coverage);
      mark.z=mix(mark.z,.12+.45*lift,coverage);
    }
  }
  return mark;
}`
