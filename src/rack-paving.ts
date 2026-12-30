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
// Six inch square blocks in staggered courses, fitted to the hoops in photos 544
// and 375. At Physics they run along the building and out through the court as
// far as the aerials show one kind of paving: the thin red course by the lawn
// corner on one side, the corner of the building on the other.
export const block=.1524
const strip={a:-87.5,far:207.6} as const
const court:Pt[]=[[-38.5,202.9],[-70,202.9],[-70,207],[-67,223.6],[-62.6,227.6],[-57,231.7],[-50.2,234.4],[-42.4,232],[-38.5,232]]
// Distance outside each edge of the court, positive outside.
const bounds=court.map(([a,b],i)=>{
  const [c,d]=court[(i+1)%court.length],l=Math.hypot(c-a,d-b)
  return [(b-d)/l,(c-a)/l,(a*(d-b)-b*(c-a))/l].map(n=>-n)
})
export function onPhysicsBlocks(x:number,z:number){
  const [u,v]=earthLocal(x,z)
  return u>strip.a&&u<-38.5&&v>glass.near&&v<strip.far||bounds.every(([a,b,c])=>a*u+b*v+c>0)
}
const f=(n:number)=>n.toFixed(4)
const limit=edge.slice(1).map(([b,q],i)=>{
  const [a,w]=edge[i]
  return `if(bay.x>=${f(a)})side=mix(${f(w)},${f(q)},clamp((bay.x-(${f(a)}))/${f(b-a)},0.,1.));`
}).join('\n  ')
const [ox,oz]=earthWorld(0,0),across=earthWorld(1,0).map((n,i)=>n-[ox,oz][i]),out=earthWorld(0,1).map((n,i)=>n-[ox,oz][i])
export const rackPaving=`
// Where square blocks are laid, their own axes, and how much red is mixed in.
float squares=0.,squareRed=0.,redCourse=0.;vec2 squareAt=vec2(0.);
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
if(physics.x>${f(strip.a)}&&physics.x<-38.5&&physics.y>${f(glass.near)}&&physics.y<235.){
  float aa=max(.006,(fwidth(p.x)+fwidth(p.y))*.5),inside=9.;
  ${bounds.map(([a,b,c])=>`inside=min(inside,dot(physics,vec2(${f(a)},${f(b)}))+(${f(c)}));`).join('\n  ')}
  squareAt=physics;
  squares=max(step(physics.y,${f(strip.far)}),smoothstep(-aa,aa,inside));
  // The red course closes the court between the two lawn corners.
  float end=dot(physics,vec2(${f(bounds[3][0])},${f(bounds[3][1])}))+(${f(bounds[3][2])});
  redCourse=step(221.,physics.y)*step(physics.x,-60.)*(1.-smoothstep(.305-aa,.305+aa,abs(end)));
  // The photos and aerials have pavers across the court, without wedges of
  // concrete slabs. Both masks at once would read as water, so fold them.
  if(physics.y>=${f(glass.far)}&&inside>0.){g=mix(min(1.,g+b),g,r);b*=r;}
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
if(squares>.001){
  vec2 unit=squareAt/${f(block)};
  float row=floor(unit.y);
  unit.x+=.5*mod(row,2.)+.3*noise21(vec2(row,3.));
  vec2 gap=(.5-abs(fract(unit)-.5))*${f(block)};
  float soft=fwidth(p.x)+fwidth(p.y),far=smoothstep(.03,.16,soft);
  float joint=(1.-smoothstep(.0018,.0048+soft*.55,min(gap.x,gap.y)))*(1.-.82*smoothstep(.012,.07,soft));
  vec2 id=vec2(floor(unit.x),row);
  float tone=mix(noise21(id),.5,far),red=mix(smoothstep(.45,.95,noise21(id+17.3)),.25,far);
  float grit=mix(texture2D(stoneTex,p*1.7).r,.52,far);
  // Pale chips of exposed stone.
  float chip=step(.84,noise21(floor(squareAt*155.)))*(1.-smoothstep(.003,.012,soft));
  float moss=smoothstep(.5,.78,texture2D(stoneTex,p*.11).g);
  float worn=texture2D(stoneTex,p*.063+.31).r;
  vec3 body=mix(vec3(.485,.457,.408),vec3(.52,.42,.365),red*(.22+.6*squareRed));
  body*=(.84+.2*tone)*(.58+.6*grit)*(.86+.28*worn);
  body=mix(body,vec3(.6,.585,.55),chip*.5);
  body=mix(body,mix(vec3(.13,.118,.098),vec3(.12,.142,.07),moss),joint*.74);
  pavers=mix(pavers,body,squares);
}
// A soldier course of long red units, set across the end of the court.
if(redCourse>.001){
  vec2 q=vec2(dot(physics,vec2(${f(-bounds[3][1])},${f(bounds[3][0])})),dot(physics,vec2(${f(bounds[3][0])},${f(bounds[3][1])}))+(${f(bounds[3][2])})+.305);
  vec2 gap=vec2(.05,.1525)-abs(fract(q/vec2(.1,.305))-.5)*vec2(.1,.305);
  float soft=fwidth(p.x)+fwidth(p.y);
  float joint=(1.-smoothstep(.002,.005+soft,min(gap.x,gap.y)))*(1.-.8*smoothstep(.012,.07,soft));
  vec3 unit=vec3(.44,.29,.225)*(.86+.2*noise21(floor(q/vec2(.1,.305))))*(.62+.6*texture2D(stoneTex,p*1.7).r);
  pavers=mix(pavers,mix(unit,vec3(.14,.12,.1),joint*.75),redCourse);
}
`

// Survey inputs used by the ground compiler.
export const groundSurvey={edge,lane,start,curb,glass}
