import type {Pt} from './geo.ts'

// The Two Row Path between the Dana Porter forecourt and Ring Road. It is laid
// in courses that follow the path round its bends: grey units with runs of two
// to six cream, ochre or darker ones, a plain grey margin and a pale border.
// The line was fitted to 52 edge points on the city's spring 2026 10 cm image.
// Colours and laying pattern come from the university's photographs.
// See tools/world/findings/fix-model-campus-table-1/README.md.
export const half=3.2,course=half*2/42,unit=.305,margin=3
// Start, heading from +x toward +z, length and curvature of each part
type Part={x:number,z:number,h:number,l:number,k:number}
export const line:Part[]=[]
{
  let x=28.044,z=18.349,h=.91886
  for(const [l,k] of [[140.197,0],[24.0754,-.055871],[6.8791,0],[14.7,.111953]]){
    line.push({x,z,h,l,k})
    if(k){
      const cx=x-Math.sin(h)/k,cz=z+Math.cos(h)/k
      h+=k*l;x=cx+Math.sin(h)/k;z=cz-Math.cos(h)/k
    }else{x+=Math.cos(h)*l;z+=Math.sin(h)*l}
  }
}
// Both ends are straight joints against plain grey pavers. [point, inward]
export const ends:[Pt,Pt][]=[[[21.3,5.1],[.3807,.9247]],[[150.3,129.8],[-.9005,-.4348]]]
const past=(x:number,z:number)=>ends.every(([p,n])=>(x-p[0])*n[0]+(z-p[1])*n[1]>0)
const centre=({x,z,h,k}:Part):Pt=>[x-Math.sin(h)/k,z+Math.cos(h)/k]
// Distance along the middle of the path and across it, positive to the south
// and west. Undefined off the path.
export function pathAt(x:number,z:number,wide=half):{s:number,t:number}|undefined{
  if(x<13||x>151||z<4||z>141||!past(x,z))return
  let s=0
  for(const [i,p] of line.entries()){
    let a:number,t:number
    if(p.k){
      const c=centre(p),r=1/p.k,q=Math.sign(r),u=(x-c[0])*q,v=(z-c[1])*q
      // The start of the arc lies on the axis of this frame.
      a=Math.atan2(u*Math.cos(p.h)+v*Math.sin(p.h),u*Math.sin(p.h)-v*Math.cos(p.h))*r
      t=r-q*Math.hypot(u,v)
    }else{
      const u=x-p.x,v=z-p.z
      a=u*Math.cos(p.h)+v*Math.sin(p.h);t=v*Math.cos(p.h)-u*Math.sin(p.h)
    }
    if(a<p.l||i===line.length-1)return Math.abs(t)<=wide?{s:s+a,t}:undefined
    s+=p.l
  }
}
// By the letters the city's spring 2026 image has the east edge 2.86 m from
// this line, not 3.2 m, so the walk is laid two courses narrower there. Summer
// 2025 sits 0.45 m the other way. The lamp piers were surveyed on spring 2026,
// so this stretch follows it. The step back to the full width is taken across
// the cross walk, where no lawn meets that edge.
// See tools/world/findings/fix-model-campus-lamp-1/README.md.
export const inset=2*course,insetEnds=[59,64.5]
export function eastInset(s:number){
  const f=Math.min(1,Math.max(0,(s-insetEnds[0])/(insetEnds[1]-insetEnds[0])))
  return inset*(1-f*f*(3-2*f))
}
// Whether courses are laid here, with a little slack.
export function laidAt(x:number,z:number,slack=0){
  const q=pathAt(x,z,half+slack)
  return !!q&&q.t>=eastInset(q.s)-half-slack
}
// A point at a distance along and across.
export function pathPoint(s:number,t:number):Pt{
  let i=0
  while(i<line.length-1&&s>line[i].l)s-=line[i++].l
  const p=line[i],h=p.h+p.k*s
  if(!p.k)return [p.x+Math.cos(h)*s-Math.sin(h)*t,p.z+Math.sin(h)*s+Math.cos(h)*t]
  const c=centre(p),r=1/p.k-t
  return [c[0]+Math.sin(h)*r,c[1]-Math.cos(h)*r]
}
// Brackets keep a minus sign from joining the one before it.
const f=(n:number)=>n<0?`(${n.toFixed(5)})`:n.toFixed(5)
// Each row keeps its own length round a bend, so units never stretch.
const parts=line.map((p,i)=>{
  const go=i<line.length-1?`if(rowLeft&&a<${f(p.l)})`:'if(rowLeft)',c=Math.cos(p.h),s=Math.sin(p.h)
  if(!p.k)return `{
    vec2 q=p-vec2(${f(p.x)},${f(p.z)});float a=dot(q,vec2(${f(c)},${f(s)}));
    ${go}{rowLeft=false;rowT=dot(q,vec2(${f(-s)},${f(c)}));rowAlong=vec2(a,0.);rowSide=vec2(${f(-s)},${f(c)});}
    else if(rowLeft)rowPast.x+=${f(p.l)};
  }`
  const m=centre(p),q=Math.sign(p.k),r=1/p.k
  return `{
    vec2 q=(p-vec2(${f(m[0])},${f(m[1])}))*${f(q)};
    float turn=atan(dot(q,vec2(${f(c)},${f(s)})),dot(q,vec2(${f(s)},${f(-c)}))),a=turn*${f(r)};
    ${go}{rowLeft=false;rowT=${f(r)}-${f(q)}*length(q);rowAlong=vec2(a,-turn);rowSide=normalize(q);}
    else if(rowLeft)rowPast+=vec2(${f(p.l)},${f(-p.l*p.k)});
  }`
}).join('\n  ')
// Both malls use the same units. Lay joints and colour in one frame.
export const mallShader=`
vec3 mallCourse(vec2 p,float along,float across,float rows,float width,float stretch){
    float row=floor(across);
    float inner=min(row,rows-1.-row);
    float piece=along/${f(unit)}+floor(noise21(vec2(row,3.))*4.)*.25,id=floor(piece);
    // One run in most ten unit stretches of a row
    float span=id+floor(noise21(vec2(row,11.))*10.),set=floor(span/10.),place=span-set*10.;
    vec4 luck=vec4(noise21(vec2(row,set)),noise21(vec2(row+53.,set)),noise21(vec2(row,set+71.)),noise21(vec2(row+29.,set+17.)));
    float count=2.+floor(luck.y*4.99),first=floor(luck.z*(10.-count));
    float coloured=step(first,place)*step(place,first+count-1.)*step(luck.x,.8)*step(${f(margin)},inner);
    float tone=noise21(vec2(id,row)),grit=mix(texture2D(stoneTex,p*1.7).r,.52,smoothstep(.02,.12,stretch));
    vec3 grey=vec3(.41,.378,.345),tint=luck.w<.46?vec3(.66,.56,.435):luck.w<.86?vec3(.565,.365,.245):vec3(.295,.268,.242);
    // Iron staining creeps over some of the cream units.
    float rust=smoothstep(.45,.75,texture2D(stoneTex,p*.31+vec2(luck.y)).g)*step(luck.w,.46)*step(.55,luck.x*1.25);
    tint=mix(tint,vec3(.58,.385,.24),rust*.55);
    float clear=1.-smoothstep(.45,1.1,width/${f(course)});
    clear*=1.-smoothstep(.5,2.5,stretch/${f(unit)});
    vec3 slab=mix(grey,tint,coloured);
    slab=mix(inner<${f(margin)}?grey:vec3(.452,.399,.343),slab,clear);
    if(inner<1.&&inner>-1.)slab=vec3(.475,.463,.445);
    slab*=mix(1.,.87+.26*tone,clear)*(.66+.55*grit);
    vec2 gap=vec2(.5-abs(fract(piece)-.5),.5-abs(fract(across)-.5))*vec2(${f(unit)},${f(course)});
    float jointA=(1.-smoothstep(.0012,.0045+width,gap.y))*(1.-.82*smoothstep(.01,.07,width));
    float jointB=(1.-smoothstep(.001,.004+stretch,gap.x))*(1.-.9*smoothstep(.01,.09,stretch))*.8;
    slab=mix(slab,vec3(.125,.112,.096),max(jointA,jointB)*.72);
    return slab;
}
`
export const pathPaving=`
vec2 rowX=dFdx(p),rowY=dFdy(p);
// Around South Campus Hall a blurred join between pavers and concrete or a bed
// is cut at its middle. Left alone, the two masks together read as blue water.
if(g>.02&&b>.02&&g+b<1.3&&p.x>96.&&p.x<160.&&p.y>96.&&p.y<148.){
  if(g>=.5){r=0.;g=1.;b=0.;}else{r=step(.25,r/(1.-g));g=0.;b=1.;}
}
// Tighten the filtered concrete, mulch and lawn edges at the garden fork
// to meet the surveyed edges on either side without a grey fringe.
if(p.x>111.&&p.x<120.&&p.y>146.&&p.y<151.25&&g<.01){
  r=smoothstep(.39,.61,r);
  b=smoothstep(.39,.61,b);
}
if(p.x>13.&&p.x<151.&&p.y>4.&&p.y<141.){
  bool rowLeft=true;float rowT=99.;vec2 rowAlong=vec2(0.),rowPast=vec2(0.),rowSide=vec2(1.,0.);
  ${parts}
  float ended=min(${ends.map(([a,n])=>`dot(p-vec2(${a.map(f)}),vec2(${n.map(f)}))`).join(',')});
  // The measured edge is sharper than the land map. Outside it, a blurred join
  // between pavers and concrete would otherwise read as water, and one beside
  // a lawn or a bed as a grey haze.
  float rowIn=${f(inset)}*(1.-smoothstep(${f(insetEnds[0])},${f(insetEnds[1])},rowPast.x+rowAlong.x));
  // Distance from the middle, counted from the narrower east edge by the letters
  float rowOut=rowT<0.?rowIn-rowT:rowT;
  if(ended>0.&&rowOut<${f(half+.4)}){
    float soft=max(.008,(abs(dot(rowSide,rowX))+abs(dot(rowSide,rowY)))*.5);
    float laid=1.-smoothstep(${f(half)}-soft,${f(half)}+soft,rowOut);
    if(g<.9){r=min(1.,r/(1.-g));b=min(1.,b/(1.-g));g=0.;}else{r=0.;b=0.;g=1.;}
    r*=1.-laid;g=mix(g,1.,laid);b*=1.-laid;
  }
  // The blocks stand on the courses, so these run on beneath them.
  if(g>.001&&ended>0.&&rowOut<(rowT<0.&&p.x>133.5?${f(half+.6)}:${f(half+.02)})){
    float rows=${f(half*2/course)}-rowIn/${f(course)};
    float across=(rowT+${f(half)}-rowIn)/${f(course)},row=floor(across);
    float mid=(row+.5)*${f(course)}-${f(half)}+rowIn;
    float along=dot(rowPast+rowAlong,vec2(1.,mid));
    vec2 rowDir=vec2(rowSide.y,-rowSide.x);
    float width=abs(dot(rowSide,rowX))+abs(dot(rowSide,rowY));
    float stretch=abs(dot(rowDir,rowX))+abs(dot(rowDir,rowY));
    vec3 slab=mallCourse(p,along,across,rows,width,stretch);
    pavers=mix(slab,vec3(.125,.112,.096),(1.-smoothstep(.004,.012+width,ended))*.5);
  }
}
`
