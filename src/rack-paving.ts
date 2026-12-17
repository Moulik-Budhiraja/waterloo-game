import {lerp,type Pt} from './geo.ts'
import {earthLocal,earthWorld} from './eng-east-plan.ts'

// Grey pavers between the Needles Hall service lane and the lawn, with the
// rack on them: inventory 40, attachment 183, and the spring 2026 aerial.
// Measured along the mapped lane from its end of the stair landing, and
// outward from its centre line. The strip narrows to a point up the lane.
const start:Pt=[-69.2,22.7],lane:Pt=[-.381,-.9245]
const curb=2.8,cap=.17,reach=12.8
const edge:Pt[]=[[-1,6.3],[6,6.3],[8.8,5.9],[11,4.5],[reach,curb+cap]]
export function bayAt(x:number,z:number):Pt{
  const u=x-start[0],v=z-start[1]
  return [u*lane[0]+v*lane[1],u*lane[1]-v*lane[0]]
}
const width=(s:number)=>{
  for(let i=1;i<edge.length;i++)if(s<=edge[i][0]){
    const [a,w]=edge[i-1],[b,q]=edge[i]
    return lerp(w,q,Math.max(0,(s-a)/(b-a)))
  }
  return 0
}
export function onRackPavers(x:number,z:number){
  const [s,n]=bayAt(x,z)
  return s>-1&&s<reach&&n>curb&&n<width(s)+.08
}
// Pavers reach the Physics glass and the brick corner. The lawn begins 3.2 m
// out behind a narrow concrete edge, fitted to inventory 70, attachment 391.
const glass={a:-66,b:-38.5,near:202.9,far:206.4,edge:-42} as const
export function onGlassPavers(x:number,z:number){
  if(Math.abs(x-32)>22||Math.abs(z+57)>20)return false
  const [u,v]=earthLocal(x,z)
  return u>glass.a&&u<glass.b&&v>glass.near&&v<glass.far+.08
}
const f=(n:number)=>n.toFixed(4)
const limit=edge.slice(1).map(([b,q],i)=>{
  const [a,w]=edge[i]
  return `if(bay.x>=${f(a)})side=mix(${f(w)},${f(q)},clamp((bay.x-(${f(a)}))/${f(b-a)},0.,1.));`
}).join('\n  ')
const [ox,oz]=earthWorld(0,0),across=earthWorld(1,0).map((n,i)=>n-[ox,oz][i]),out=earthWorld(0,1).map((n,i)=>n-[ox,oz][i])
export const rackPaving=`
float rackCurb=0.;bool rackBay=false;
vec2 bay=vec2(dot(p-vec2(${start.map(f)}),vec2(${lane.map(f)})),dot(p-vec2(${start.map(f)}),vec2(${f(lane[1])},${f(-lane[0])})));
if(bay.x>-1.5&&bay.x<${f(reach)}&&bay.y>${f(curb-.7)}&&bay.y<7.){
  float side=0.;
  ${limit}
  side+=.11*(texture2D(stoneTex,p*.39).r-.5);
  float aa=max(.012,fwidth(p.x)+fwidth(p.y));
  // Leave the concrete landing to the mapped path, 2.25 m wide.
  float landing=abs(dot(p-vec2(-69.2,22.7),vec2(.3813,.9244)));
  float open=smoothstep(1.14-aa*.5,1.14+aa*.5,landing)*step(0.,bay.x)*(1.-step(${f(reach-.02)},bay.x));
  float asphalt=1.-smoothstep(${f(curb)}-aa*.5,${f(curb)}+aa*.5,bay.y);
  float set=(1.-asphalt)*(1.-smoothstep(side-aa,side+aa,bay.y));
  rackCurb=1.-smoothstep(${f(curb+cap)}-aa*.5,${f(curb+cap)}+aa*.5,bay.y);
  rackBay=open*set>.001;
  r=mix(r,asphalt,open);g=mix(g,set,open);b*=1.-open;
}
vec2 physics=p-vec2(${earthWorld(0,0).map(f)});
physics=vec2(dot(physics,vec2(${across.map(f)})),dot(physics,vec2(${out.map(f)})));
if(physics.x>${f(glass.a)}&&physics.x<${f(glass.b)}&&physics.y>${f(glass.near)}&&physics.y<${f(glass.far+.1)}){
  float aa=max(.012,fwidth(p.x)+fwidth(p.y));
  float inner=1.-smoothstep(${f(glass.far)}-aa*.5,${f(glass.far)}+aa*.5,physics.y);
  float border=step(${f(glass.edge)},physics.x)*smoothstep(${f(glass.far-.13)}-aa*.5,${f(glass.far-.13)}+aa*.5,physics.y);
  inner*=smoothstep(${f(glass.a)},${f(glass.a+.6)},physics.x);
  r*=1.-inner;g=mix(g,1.-border,inner);b=mix(b,border,inner);
}
// Photo 529 has pavers across the court, without a wedge of concrete slabs.
if(physics.x>-58.&&physics.x<-40.&&physics.y>=${f(glass.far)}&&physics.y<212.){
  // Both masks at once would read as water, so fold one into the other.
  g=mix(min(1.,g+b),g,r);b*=r;
}
`
export const rackCourses=`
if(rackBay){
  vec2 course=bay.yx/vec2(.232,.162);
  course.x+=.5*mod(floor(course.y),2.);
  vec2 gap=vec2(.116,.081)-abs(fract(course)-.5)*vec2(.232,.162);
  float soft=fwidth(p.x)+fwidth(p.y);
  float joint=1.-smoothstep(.0015,.005+soft,min(gap.x,gap.y));
  joint*=1.-smoothstep(.02,.09,soft)*.72;
  float tone=noise21(floor(course));
  float grit=texture2D(stoneTex,p*1.7).r;
  float moss=smoothstep(.5,.75,texture2D(stoneTex,p*.11).g);
  vec3 unit=vec3(.47,.447,.41)*(.82+.27*tone)*(.6+.66*grit);
  unit=mix(unit,mix(vec3(.17,.15,.12),vec3(.13,.165,.07),moss),joint*.85);
  float seam=1.-smoothstep(.004,.012+soft,abs(fract(bay.x/3.)-.5)*3.);
  vec3 concrete=vec3(.55,.53,.48)*(.64+.58*grit)*(1.-.45*seam);
  pavers=mix(unit,concrete,rackCurb);
}
`
