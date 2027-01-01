import {fieldMask} from './things/ground-surfaces/masks.ts'
import {pavingMasks} from './paving-rings.ts'
import {wetReceiver} from './things/wet-reflections-at-night/stage.ts'
import {fixturesOnly,roomFinishes} from './fixture-surfaces.ts'
import {surfaceLayers} from './surface-layers.ts'
import {loadSheet} from './texture-blocks.ts'
import {rigidSurface} from './things/level-of-detail/clip.ts'
import {Mask,maskHeader,maskFragment} from './things/camera-collision-indoors/mask.ts'
import {sampleSky} from './things/sky-and-atmosphere/shader.ts'
import {tileKey} from './things/campus-building-registry/presentation.ts'
import {clayfield} from './clayfield.ts'
import {larchMask,larchPanels} from './larch-entrance.ts'
import {oldPostMask,oldPostPanels} from './old-post-apron.ts'
import {graduateMask} from './graduate-steps.ts'
import {amosMask,amosPanels} from './amos-entrance.ts'
import {roslinMask} from './roslin-corner.ts'
import {pommelMask} from './pommel-corner.ts'
import {princessMask} from './albert-princess.ts'
import {dietzMask} from './dietz-corner.ts'
import {busway} from './rail-line.ts'
import {commonsTexture,commonsSample} from './commons-paving.ts'
import {rackPaving,rackCourses} from './rack-paving.ts'
import {patioPaving} from './languages-patio.ts'
import {pathPaving,mallShader} from './two-row-path.ts'
import {courtMask,courtPaving,courtConcrete} from './tatham-court.ts'
import {landing as lazaridisWalk,verge as lazaridisVerge} from './lazaridis-walk.ts'
import {brickerDrive,brickerPanels} from './bricker.ts'
import {lotMask,lotStuds} from './tatham-lot.ts'
import {driveMask} from './tatham-drive.ts'
import {receiver} from './things/night-light-rendering/material.ts'
import {Air,daylight,pools,firmament} from './horizon.ts'
import {cityWindows} from './city-windows.ts'
import * as T from 'three'
import {rainHeight} from './shelter.ts'
import type {Batch, Uv} from './mesh.ts'
import {LightPool,roomInputs,roomShade} from './lighting.ts'
import {POSTER} from './mesh.ts'
import {steadyImage} from './steady.ts'

export const URL_BASE='/assets/'
export class Signs {
  entries=new Map<string,Uv>()
  async load() {
    const response=await fetch(URL_BASE+'signs.json')
    if(!response.ok)throw Error('Unable to load campus lettering')
    const rects:Record<string,number[]>=await response.json()
    for(const [key,[x,y,w,h]] of Object.entries(rects)){
      this.entries.set(key,[x/4096,1-(y+h)/4096,(x+w)/4096,1-y/4096])
    }
  }
  tile(title:string,bg:number,fg:number,style='plain',sub='',place?:import('./things/campus-building-registry/index.ts').PlaceSummary,room?:string):Uv{
    const key=tileKey(title,bg,fg,style,sub,place,room)
    const coords=this.entries.get(key)
    if(coords)return coords
    console.warn('Missing sign',title)
    return [1,.0005,1,.0005]
  }
  sign(b:Batch,title:string,x:number,y:number,z:number,w:number,h:number,yaw=0,bg=0x182126,fg=0xfffcf3,style='plain',sub='',place?:import('./things/campus-building-registry/index.ts').PlaceSummary,room?:string){
    if(style==='civic'&&fg===0x17191c){
      b.face(x,y,z,w,h,fg,172,yaw,this.tile(title,0x282e30,0xfff7dd,style,sub,place,room))
      return
    }
    const powered=(style==='rail'&&bg===0x090d10)||title==='EXIT'
    const print=bg===0xf4f4ee&&(title==='Region of Waterloo'||title==='GRT'||/^\d{4,5}$/.test(title))
    const kind=style==='art'?24:style==='letters'?167:powered?169:print?170:POSTER
    b.face(x,y,z,w,h,style==='letters'?bg:0xffffff,kind,yaw,this.tile(title,bg,fg,style,sub,place,room))
  }
}

const vertexHeader=`
attribute float surface;
flat varying float followSpan;
varying vec3 vPoint;
varying vec3 vObjectNormal;
flat varying vec3 vAcross;
varying vec2 vMeter;
flat varying float vSurface;
`
const vertexMain=`
#ifdef USE_INSTANCING
vPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
vObjectNormal=mat3(modelMatrix)*mat3(instanceMatrix)*objectNormal;
vAcross=mat3(modelMatrix)*instanceMatrix[0].xyz;
#else
vPoint=(modelMatrix*vec4(transformed,1.)).xyz;
vObjectNormal=mat3(modelMatrix)*objectNormal;
vAcross=modelMatrix[0].xyz;
#endif
vMeter=uv; followSpan=step(256.,surface); vSurface=surface-256.*followSpan;
`
const shared=`
varying vec3 vPoint;
varying vec3 vObjectNormal;
varying vec2 vMeter;
flat varying float vSurface;
// The model's own width axis in the world, for finishes with a direction.
flat varying vec3 vAcross;
uniform sampler2D oakTex;
uniform highp sampler2DArray finishMaps;
vec4 clothAt(vec2 p){return texture(finishMaps,vec3(p,0.));}
vec4 counterAt(vec2 p){return texture(finishMaps,vec3(p,1.));}
vec4 terrazzoAt(vec2 p){return texture(finishMaps,vec3(p,2.));}
vec4 barkAt(vec2 p){return texture(finishMaps,vec3(p,3.));}
uniform sampler2D stoneTex,brickTex,streetTex,skyTex,labelsTex,artTex;
uniform float time;
#ifndef NIGHT_LIGHTS
uniform float junctionLens[198];
#endif
uniform float inside;
#define REFLECT_SKY
${sampleSky}
${daylight}
#ifndef NIGHT_LIGHTS
${pools}
vec4 surfaceLens(vec3 p,float m){return vec4(0.);}
float nightWindow(vec4 lens,float occupied){return twilight*occupied;}
#else
// Choose the emitter before the material branches. Some drivers inline
// both light-grid walks into each window, sign and lamp finish otherwise.
vec4 surfaceLens(vec3 p,float m){
  int tag;
  float radius;
  if(m==3.||m==12.||m==47.||(m>=29.&&m<=32.)||(m>=90.&&m<=98.)||(m>=158.&&m<=161.)){
    // A negative alpha marks distant windows outside the resident pages.
    if(any(lessThan(p.xz,nightArea.xy))||any(greaterThan(p.xz,nightArea.zw)))return vec4(0.,0.,0.,-1.);
    tag=2;radius=3.5;
  }else if(m==8.){tag=1;radius=3.5;}
  else if(m==175.||m==177.||m==145.){tag=0;radius=1.;}
  else if(m==167.||m==169.){tag=7;radius=5.;}
  else if(m==178.||m==23.){tag=7;radius=2.;}
  else if(m==144.){tag=3;radius=.18;}
  else return vec4(0.);
  vec3 head,marker;
  vec4 lamp=nightLenses(p,tag,radius,m==145.?.95:0.,head,marker);
  if(m==145.)lamp.rgb=max(max(head,marker),lamp.rgb);
  return lamp;
}
float nightWindow(vec4 lens,float occupied){
  if(lens.a<0.)return nightGate*occupied;
  return occupied>0.?lens.a:0.;
}
#endif
float noise21(vec2 p) {
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float concreteSlabs(vec2 p,float spacing) {
  vec2 panel=p/spacing;
  vec2 f=abs(fract(panel)-.5);
  float d=(.5-max(f.x,f.y))*spacing;
  float blur=max(.002,max(fwidth(p.x),fwidth(p.y))*.61);
  float seam=(1.-smoothstep(.004-blur,.004+blur,d))*min(1.,.012/blur);
  float stain=texture2D(streetTex,p*.118).r;
  // A tiny repeated brushed concrete tile produced interference bands
  // under shallow viewing angles. Cross-fade two larger, rotated samples.
  vec2 q=mat2(.8,.6,-.6,.8)*p;
  float chips=texture2D(streetTex,q*.457).r;
  float grain=texture2D(stoneTex,p*.311).r;
  float fine=texture2D(stoneTex,q*.781).r;
  float mixWeight=smoothstep(.24,.46,stain);
  float relief=mix(grain,fine,.24+.5*mixWeight);
  float base=(.953+.098*noise21(floor(panel)))*(.585+.55*relief+.215*chips+.219*stain);
  return base*(1.-.68*seam-.084*(1.-smoothstep(.002,.098,d)));
}
vec3 reflection(vec3 dir) {
  dir=normalize(dir);
  if(physicalSky>.5)return texture2D(skyTex,atmosphereUV(dir)).rgb;
  vec3 photo=texture2D(skyTex,skyUv(dir)).rgb;
  float cloud=smoothstep(.11,.46,cloudiness)*(1.-smoothstep(.51,.97,cloudiness));
  vec3 col=mix(horizon(dir),photo,cloud*(1.-twilight)*.67);
  return mix(vec3(.067,.102,.095)*(1.-twilight*.89),col,smoothstep(-.09,.19,dir.y));
}`
const surfaceSetup=`
vec2 p=vMeter;
float m=vSurface;
vec3 viewDir=normalize(cameraPosition-vPoint);
vec3 n=normalize(vObjectNormal);
float fresnel=pow(1.-abs(dot(viewDir,n)),3.);
vec3 reflected=reflect(-viewDir,n);
vec3 tint=diffuseColor.rgb;
`
const barkFinish='diffuseColor.rgb*=barkAt(p*vec2(.77,.42)).rgb*4.4;'
const faceSetup=surfaceSetup+`vec4 faceLamp=surfaceLens(vPoint,m);
`
// Keep the same finishes in both programs. Furniture and railings don't
// need the dozens of building facades compiled for each instance layout.
const fixtureFinishes=`if(m==7.){
  float grain=counterAt(p.yx*vec2(.97,.43)).g;
  diffuseColor.rgb*=.33+1.61*grain;
} else if(m==9.||m==22.) {
  diffuseColor.rgb*=clothAt(p*(m==9.?.76:1.72)).rgb*2.57;
  if(m==9.) {
    float plank=noise21(floor(p*2.));
    diffuseColor.rgb*=.83+.25*plank;
    diffuseColor.rgb*=mix(.884,1.035,smoothstep(.002,.013,fract(p.x*2.)));
  }
} else if(m==8.) {
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=faceLamp.rgb*1.12;
  #else
  totalEmissiveRadiance+=tint*1.12;
  #endif
} else if(m==10.) {
  vec2 uv=vPoint.xz*.21;
  float a=texture2D(streetTex,uv*vec2(.3,1.4)+vec2(0.,time*.02)).g;
  float b=texture2D(streetTex,uv*.67-vec2(.015,.022)*time).r;
  vec3 sky=reflection(reflected+vec3((a-.27)*.27,b-.28,(b-.28)*.3));
  diffuseColor.rgb*=.43;
  totalEmissiveRadiance+=sky*(.32+.47*fresnel)*vec3(.57,.9,.88);
} else if(m==11.||m==14.) {
  vec3 sky=reflection(reflected);
  totalEmissiveRadiance+=sky*(m==11.?.06+fresnel*.43:.17+fresnel*.41);
  diffuseColor.rgb*=.68+.32*max(n.y,0.);
} else if(m==180.) {
  // Satin stainless pressing, brushed along the model's width. Its surface
  // coordinates are the plan of the part in metres. Scratches are far longer
  // than wide, and each size fades out before it reaches one pixel.
  float grain=0.;
  for(int i=0;i<3;i++){
    vec2 q=p*(i==0?vec2(14.,2300.):i==1?vec2(31.,900.):vec2(6.,310.))+float(i)*17.3;
    vec2 c=floor(q),f=fract(q);
    float spread=max(fwidth(q.x),fwidth(q.y));
    f.x=f.x*f.x*(3.-2.*f.x);
    float line=mix(mix(noise21(c),noise21(c+vec2(1.,0.)),f.x),mix(noise21(c+vec2(0.,1.)),noise21(c+1.),f.x),f.y);
    grain+=(line-.5)*(i==0?.15:i==1?.17:.11)*(1.-smoothstep(.4,1.4,spread));
  }
  diffuseColor.rgb*=1.+grain;
  // The satin scatters its surroundings, so only a faint gray of the sky is
  // left, where polished steel mirrors it.
  vec3 sky=reflection(reflected);
  totalEmissiveRadiance+=mix(vec3(dot(sky,vec3(.299,.587,.114))),sky,.3)*(.04+.1*fresnel);
  diffuseColor.rgb*=.68+.32*max(n.y,0.);
} else if(m==191.) {
  // Hot-dip zinc: cloudy crystals a few centimetres across, with duller
  // runs down the uprights. The coat scatters most of the sky.
  vec2 q=vPoint.xz*.83+vec2(vPoint.y*.61,-vPoint.y*.47);
  float bloom=texture2D(stoneTex,q*1.9).g,grain=texture2D(streetTex,q*5.3+.37).g;
  float run=texture2D(stoneTex,vec2(q.x*4.7,vPoint.y*.31)).r;
  float coat=smoothstep(.25,.75,bloom)*.5+smoothstep(.1,.42,grain)*.32+run*.3;
  diffuseColor.rgb*=.6+.62*coat;
  totalEmissiveRadiance+=reflection(reflected)*(.045+.07*coat+fresnel*.2);
} else if(m==13.) {
  diffuseColor.rgb*=.58+.42*smoothstep(0.,.12,fract(p.y*6.));
} else if(m==15.) {
  diffuseColor.rgb=texture2D(labelsTex,p).rgb;
  // Printed matter follows local light. Only powered displays emit.
  diffuseColor.rgb*=.97+.05*texture2D(stoneTex,vPoint.xy*1.27).r;
} else if(m==175.) {
  // Lamp lens. Grey acrylic by day, lit only with the street lights.
  #ifdef NIGHT_LIGHTS
  vec3 lamp=faceLamp.rgb;
  totalEmissiveRadiance+=tint*lamp*1.16+reflection(reflected)*(.05+.21*fresnel)*(1.-clamp(max(lamp.r,max(lamp.g,lamp.b)),0.,1.));
  #else
  totalEmissiveRadiance+=tint*vec3(1.,.83,.56)*(1.16*twilight)+reflection(reflected)*(.05+.21*fresnel)*(1.-twilight);
  #endif
  diffuseColor.rgb*=.71;
} else if(m==177.) {
  // White reflector directly beside that lens.
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=tint*faceLamp.rgb*.79;
  #else
  totalEmissiveRadiance+=tint*vec3(1.,.82,.57)*(.79*twilight);
  #endif
}`
const tileFinish=`if(m==20.) {
  diffuseColor.rgb*=.68+.78*terrazzoAt(p*.41).rgb;
}`
const edgeStone=`if(m==2.) {
  diffuseColor.rgb*=texture2D(stoneTex,p*.4).rgb*1.76;
  diffuseColor.rgb*=.93+.16*texture2D(streetTex,p*.081).g;
}`
const wallPanels=`if(m==1.) {
  diffuseColor.rgb*=texture2D(brickTex,p*.26).rgb*1.90;
} else ${edgeStone} else if(m==73.) {
  // Cast walls show the horizontal shutter joints and a regular set
  // of recessed tie holes, even on the inclined stair stringers.
  vec2 wall=vec2(p.x,vPoint.y);
  vec2 st=wall/vec2(.61,.407);
  vec2 delta=(fract(st)-.5)*vec2(.61,.407);
  vec2 aa=max(.0012*vec2(1.),.7*fwidth(wall));
  float joint=1.-smoothstep(.0024-aa.y,.003+aa.y,.2035-abs(delta.y));
  float pit=length(delta);
  float catchLight=smoothstep(.012-aa.x,.018+aa.x,pit);
  float relief=.693+.535*texture2D(stoneTex,wall*.335).r;
  float pattern=noise21(vec2(floor(st.x*.25),floor(st.y)));
  diffuseColor.rgb*=relief*(.951+.098*pattern);
  diffuseColor.rgb*=1.-.59*joint*(1.-smoothstep(.002,.031,aa.y));
  diffuseColor.rgb*=1.-(.805-.16*step(.0,delta.y))*(1.-catchLight)*(1.-smoothstep(.008,.047,aa.x));
} else if(m==74.) {
  vec2 grit=p*125.;
  float chip=noise21(floor(grit));
  float fade=smoothstep(.18,1.56,max(fwidth(grit.x),fwidth(grit.y)));
  float aggregate=texture2D(stoneTex,p*1.62).r;
  diffuseColor.rgb*=(.541+.853*aggregate)*mix(.432+1.137*chip,1.,fade);
  totalEmissiveRadiance+=vec3(.048,.041,.033)*fresnel;
} else if(m==3.||m==12.) {
  float pane=noise21(floor(p*vec2(.62,.275)));
  vec2 unit=fract(p*vec2(.62,.275));
  float trim=smoothstep(.002,.021,min(min(1.-unit.x,unit.x),min(1.-unit.y,unit.y)));
  vec3 sky=reflection(reflected+vec3((pane-.5)*.023,.012*sin(p.x*1.7),0.));
  vec3 frame=vec3(.033,.051,.061);
  vec3 glass=sky*(.29+.4*fresnel)*vec3(.73,.91,1.);
  float shade=(.68+.32*pane)*(.86+.14*unit.y);
  float blind=step(.74,pane)*step(.6,unit.y);
  vec3 room=mix(tint*(.43+.31*pane),vec3(.43,.397,.32)*(.58+.42*step(.42,fract(50.*unit.y))),blind);
  float led=step(.95,pane)*step(.982,fract(unit.y*3.+viewDir.y))*.34;
  if(m==12.) {
    float paneW=abs(unit.x-.5);
    float bar=smoothstep(.265,.3,abs(unit.y-.5));
    float reveal=mix(1.-bar,0.,step(.47,paneW));
    glass=mix(tint*.84,glass+room*.49,reveal);
    trim=1.; room=mix(tint,room,reveal);
  }
  float corner=dot(vPoint.xz,vec2(n.z,-n.x))-p.x;
  float litBay=noise21(floor(p*vec2(.31,.275))+floor(vec2(.35*corner,.53*(vPoint.y-p.y))+.197));
  float litStrip=1.-smoothstep(.8,.98,unit.y);
  vec3 warm=mix(vec3(1.,.594,.254),vec3(.84,.872,.831),smoothstep(.41,.87,pane));
  #ifdef NIGHT_LIGHTS
  float glow=nightWindow(faceLamp,step(.52,litBay)*(.31+.42*litBay))*(1.-.72*blind)*(.43+.57*litStrip);
  #else
  float glow=twilight*step(.52,litBay)*(.31+.42*litBay)*(1.-.72*blind)*(.43+.57*litStrip);
  #endif
  glass+=warm*glow*trim*(.48+.52*unit.y);
  diffuseColor.rgb=room*shade*.55;
  totalEmissiveRadiance+=mix(frame,glass*shade+vec3(led,led*.88,led*.67),trim);
} else if(m==4.||m==16.) {
  diffuseColor.rgb*=texture2D(streetTex,p*(m==9.?.95:.19)).rgb*3.1;

} else if(m==5.) {
  ${barkFinish}
} else if(m==6.){
  vec2 s=fract(p*1.64);
  float dark=smoothstep(.0,.019,min(min(s.x,s.y),min(1.-s.x,1.-s.y)));
  diffuseColor.rgb*=terrazzoAt(p*.59).rgb*2.32*(.80+.20*dark)*(.92+.12*noise21(floor(p*1.64)));
  totalEmissiveRadiance+=.039*tint+.031*fresnel;
}`
const metalCladding=`if(m==179.) {
  // Granite powder coat. Soft gray flecks of two to five millimetres,
  // turned off the lattice and faded before they reach one pixel.
  for(int i=0;i<2;i++){
    vec2 q=mat2(.8,.6,-.6,.8)*p*(i==0?470.:205.);
    vec2 c=floor(q),f=fract(q);
    float spread=max(fwidth(q.x),fwidth(q.y));
    f=f*f*(3.-2.*f);
    float fleck=mix(mix(noise21(c),noise21(c+vec2(1.,0.)),f.x),mix(noise21(c+vec2(0.,1.)),noise21(c+1.),f.x),f.y);
    diffuseColor.rgb*=1.+(fleck-.5)*(i==0?.62:.4)*(1.-smoothstep(.45,1.9,spread));
  }
} else if(m==178.) {
  // Moulding washed by its own small lamp, with the strength in p.x.
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=faceLamp.rgb*p.x;
  #else
  totalEmissiveRadiance+=vec3(.79,.87,.9)*p.x;
  #endif
}`
const signFaces=`if(m==169.) {
  diffuseColor.rgb=texture2D(labelsTex,p).rgb;
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=diffuseColor.rgb*.42*faceLamp.a;
  #else
  totalEmissiveRadiance+=diffuseColor.rgb*.42;
  #endif
} else if(m==172.) {
  // Use the light strokes in the civic atlas as a cutout on pale fascias.
  if(texture2D(labelsTex,p).r<.35)discard;
} else if(m==170.) {
  // Dark print on painted panels. The surface continues between glyphs.
  vec3 ink=texture2D(labelsTex,p).rgb;
  if(min(ink.r,min(ink.g,ink.b))>.64)discard;
  diffuseColor.rgb=ink;
} else if(m==167.) {
  // Individually mounted red letters share their backing with the
  // plaster panel. Only the letters are illuminated after dark.
  vec3 decal=texture2D(labelsTex,p).rgb;
  float redInk=smoothstep(.049,.339,decal.r-decal.g);
  vec3 plaster=diffuseColor.rgb*(.624+.729*terrazzoAt(vPoint.xy*.39).rgb);
  vec3 letters=vec3(.457,.008,.017);
  diffuseColor.rgb=mix(plaster,letters,redInk);
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=letters*redInk*.916*faceLamp.a;
  #else
  totalEmissiveRadiance+=letters*redInk*(.067+.849*twilight);
  #endif
}`
const oakFinish=`if(m==17.) {
  diffuseColor.rgb*=texture2D(oakTex,p*vec2(.284,.46)).rgb*1.93;
  totalEmissiveRadiance+=fresnel*.066*tint;
}`
const woodFloor=`if(m==78.) {
  // Narrow wood-look planks laid along the room, four widths to a set, with
  // thin pale joints. Widen the joint to a pixel and fade it with distance.
  float set=floor(p.x/.52),u=p.x-set*.52;
  vec4 from=vec4(0.,.165,.26,.42),to=vec4(.165,.26,.42,.52);
  vec4 in4=step(from,vec4(u))*step(vec4(u),to-vec4(1e-5));
  float row=set*4.+dot(in4,vec4(0.,1.,2.,3.));
  float left=dot(in4,from),right=dot(in4,to);
  float run=p.y/1.22+noise21(vec2(row,7.))*3.,board=floor(run);
  vec2 aa=max(fwidth(p),vec2(.0004));
  vec2 gap=vec2(min(u-left,right-u),min(fract(run),1.-fract(run))*1.22);
  vec2 joint=(1.-smoothstep(vec2(.0016),vec2(.0016)+aa,gap))*min(vec2(1.),.0032/aa);
  float tone=noise21(vec2(row+.5,board+13.));
  float grain=texture2D(oakTex,vec2(p.y*.31+tone*3.,p.x*1.4+tone)).g;
  float cloud=texture2D(stoneTex,p*vec2(1.9,.7)).g;
  diffuseColor.rgb*=(.7+.46*tone)*(.62+.9*grain)*(.8+.4*cloud);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.37,.29),max(joint.x,joint.y)*.8);
} else if(m==77.) {
  // Painted 8 by 16 concrete masonry with staggered, slightly recessed
  // mortar joints. Compute the pixel footprint before staggering courses.
  vec2 unit=vec2(.4064,.2032);
  vec2 aa=clamp(.56*fwidth(p),vec2(.0005),vec2(.14));
  vec2 cell=p/unit;
  cell.x+=.5*mod(floor(cell.y),2.);
  vec2 d=(.5-abs(fract(cell)-.5))*unit;
  vec2 mortar=(1.-smoothstep(vec2(.0039)-aa,vec2(.0046)+aa,d))*
    min(vec2(1.),.005/aa);
  float pit=texture2D(stoneTex,p*1.63).g;
  float panel=noise21(floor(cell));
  diffuseColor.rgb*=(.967+.028*panel+.051*pit)*(1.-.173*max(mortar.x,mortar.y));
} else if(m==75.) {
  // The enamel catches a broad highlight from the ceiling. Keep the
  // low-contrast traces from a felt eraser on the writing face.
  float wipe=texture2D(stoneTex,p*vec2(.23,1.27)).g;
  float glow=smoothstep(.035,.39,reflected.y)*(1.-smoothstep(.51,.866,reflected.y));
  diffuseColor.rgb*=1.034+.039*(wipe-.49);
  totalEmissiveRadiance+=vec3(.052,.054,.061)+tint*(.136*glow+.172*fresnel);
} else if(m==76.) {
  // Chalk dust collects at the bottom and leaves overlapping wipe arcs.
  float grain=texture2D(stoneTex,p*vec2(1.451,1.87)).g;
  float smear=texture2D(stoneTex,vec2(.176*p.x,.82*p.y+.131*sin(p.x*5.62))).r;
  float chalk=smoothstep(.312,.738,smear)*(.29+.71*grain);
  float bed=1.-smoothstep(.013,.096,p.y);
  diffuseColor.rgb*=.737+.61*grain;
  totalEmissiveRadiance+=vec3(.033,.034,.038)*(chalk+.412*bed+.36*fresnel);
}`
const stockShelves=`if(m==18.||m==21.) {
  // A procedural bookcase or market shelf, with separate bindings and labels.
  bool books=m==18.;
  vec2 cell=p*vec2(books?24.:11.,books?3.33:3.91);
  float row=floor(cell.y);
  float bx=cell.x+.23*sin(cell.x*2.5+row);
  float key=noise21(vec2(floor(bx),row));
  float tone=noise21(vec2(floor(bx)+43.,row+11.));
  vec2 st=fract(vec2(bx,cell.y));
  vec3 paint=mix(vec3(.012,.049,.07),vec3(.036,.142,.159),key*1.7);
  paint=mix(paint,vec3(.36,.055,.023),step(.55,key));
  paint=mix(paint,vec3(.72,.46,.14),step(.77,key));
  paint=mix(paint,vec3(.42,.43,.38),step(.89,key));
  float label=books?step(abs(st.y-.18),.065)*step(.16,tone)*step(abs(st.x-.5),.37):step(abs(st.y-.5),.176);
  float text=step(.43,fract(st.x*12.))*step(.28,tone)*step(abs(st.y-.56),.087);
  if(books){
    // Foil titles, cloth bindings and individually printed call labels.
    // Filter away small marks when the shelf recedes down an aisle.
    float series=noise21(vec2(13.+floor(bx),row+3.77));
    float grain=noise21(floor(p*1260.));
    float detail=1.-smoothstep(.06,.32,fwidth(bx));
    float mid=abs(st.x-.5);
    float t=st.y-.68-.15*(tone-.46);
    float panel=step(.47,series)*step(abs(t),.096);
    float foil=step(abs(abs(t)-.089),.0045)*step(mid,.455)*step(.27,series);
    float line=floor(t*51.);
    float typeWidth=.158+.247*noise21(vec2(line,key));
    float printed=step(abs(t),.062)*step(mid,typeWidth)*step(.24,fract(t*51.));
    float title=printed*mix(.41,step(.33,noise21(vec2(floor(st.x*24.),line+tone))),detail);
    float mark=step(length((st-vec2(.5,.339+.088*series))*vec2(.125,1.)),.017)*step(.45,tone);
    float sticker=step(abs(st.y-.182-.019*(series-.5)),.058)*step(.061,key)*step(mid,.41);
    float lettering=step(mid,.321)*step(abs(st.y-.179),.044)*step(.45,fract(st.y*58.))*step(.32,noise21(vec2(floor(st.x*19.),floor(st.y*58.))));
    paint=mix(paint,paint.bgr,step(.71,series)*.63);
    paint*=.71+.372*(1.-4.*mid*mid)+detail*(grain-.5)*.21;
    paint=mix(paint,vec3(.031,.026,.019),panel*.79);
    paint=mix(paint,vec3(.88,.64,.294),.87*max(foil,max(title,mark)));
    paint=mix(paint,vec3(.781,.756,.67)*(1.-.79*detail*lettering),.97*sticker);
  }else{
    paint=mix(paint,paint.gbr,step(.6,tone))*(1.4+1.05*tone);
    paint=mix(paint,vec3(.77,.73,.55),.75*max(label,text));
  }
  paint*=smoothstep(0.,.08,st.x)*(1.-smoothstep(.93,1.,st.x))*(.53+tone);
  float emptySpace=step(.75+.23*tone,st.y);
  diffuseColor.rgb=mix(paint,vec3(.02,.014,.012),emptySpace)*(.64+st.y*.44);
}`
const wallTile=`if(m==19.) {
  vec2 unit=fract(p*vec2(.828,1.655));
  float edge=min(min(unit.x,1.-unit.x),min(unit.y,1.-unit.y));
  diffuseColor.rgb*=.5+.52*smoothstep(.0,.012,edge);
  diffuseColor.rgb*=terrazzoAt(p*.37).rgb*.72+.69;
}`
const printedPage=`if(m==23.) {
  vec2 u=fract(p);
  float text=step(.27,fract(u.y*22.))*step(.24,noise21(floor(u*vec2(72.,22.))))*step(.26,u.x)*step(u.x,.91);
  vec3 screen=mix(tint.rgb,vec3(.024,.053,.086),step(.21,u.x));
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=(screen+text*vec3(.24,.46,.41))*faceLamp.a;
  #else
  totalEmissiveRadiance+=screen+text*vec3(.24,.46,.41);
  #endif
  diffuseColor.rgb=screen;
}`
const posters=`if(m==24.) {
  vec4 art=texture2D(artTex,p);
  if(art.a<.42)discard;
  diffuseColor.rgb=art.rgb;
  totalEmissiveRadiance+=diffuseColor.rgb*.405;
} else if(m==25.) {
  float slat=floor(p.x*7.36);
  vec2 tile=vec2(p.x*7.36,p.y*1.049+noise21(vec2(slat,21.)));
  float sep=min(fract(tile.x),fract(tile.y)*5.9);
  float grain=texture2D(oakTex,p.yx*vec2(1.018,1.585)+.21*slat).g;
  diffuseColor.rgb*=mix(.76,1.34,noise21(floor(tile)))*(.65+.94*grain)*mix(.615,1.,smoothstep(.0,.014,sep));
  totalEmissiveRadiance+=tint*.28*fresnel;
} else if(m==26.) {
  float key=noise21(vec2(floor(p.x*52.),23.));
  float grain=counterAt(p.yx*vec2(.56,2.76)).g;
  diffuseColor.rgb*=mix(vec3(.086,.046,.023),vec3(.913,.753,.521),key*key)*(.714+.774*grain);
} else if(m==27.) {
  float speck=texture2D(streetTex,p*3.12).r;
  diffuseColor.rgb*=.36+speck*4.;
  totalEmissiveRadiance+=vec3(.018+fresnel*.292);
} else if(m==28.) {
  vec2 cell=p*vec2(2.218,6.322);
  cell.x+=mod(floor(cell.y),2.)*.52;
  float bright=.83+.31*noise21(floor(cell));
  vec2 uv=fract(cell);
  float groove=.46+.54*smoothstep(.0,.11,uv.y);
  float notch=.5+.5*smoothstep(.0,.023,uv.x);
  diffuseColor.rgb*=bright*groove*notch*(.37+2.77*texture2D(streetTex,p*1.03).r);
}`
const facades=`if(m>=29.&&m<=32.) {
  vec2 pane=fract(p);
  float u=abs(pane.x-.5);
  float mask=smoothstep(.486,.513,pane.y+u);
  float peak=smoothstep(.48,.517,pane.y-u);
  float tri=mix(.41,.81,mask)+.134*peak;
  vec2 grid=p*vec2(4.,1.);
  float key=noise21(floor(grid));
  tri*=.898+key*.159;
  tri*=1.-.125*step(.5,pane.x)*(1.-peak);
  float y=p.y;
  float window=m==31.?step(.754,p.x)*step(p.x,4.244)*max(step(3.25,y)*step(y,4.821),step(5.25,y)*step(y,6.828)):0.;

  if(m==30.)window=max(window,step(.82,key)*step(.5,mod(floor(y),2.)));
  vec3 sky=reflection(reflected+vec3((key-.5)*.022,0.,(key-.5)*.023));
  vec3 glass=vec3(.091,.155,.196)*(.87+.27*key);
  diffuseColor.rgb=mix(tint*tri*.872,glass,window);
  float ceilingLight=step(.89,fract(grid.x))*step(.90,fract(grid.y+grid.x*.084))*step(.31,key);
  totalEmissiveRadiance+=sky*mix(.098+.116*fresnel,.252+.31*fresnel,window)*vec3(.912,1.,1.04);
  totalEmissiveRadiance+=ceilingLight*nightWindow(faceLamp,1.)*vec3(.26,.236,.17)*(.167+.9*window);
  totalEmissiveRadiance+=mix(vec3(.096,.107,.114)*tri,vec3(.061,.094,.112),window);
  if(m==32.){
    float aa=clamp(fwidth(y)*.43,.014,.23);
    float tip=1.-smoothstep(.471-aa,.471+aa,pane.y+.96*u);
    float soft=1.-smoothstep(.45-aa,.45+aa,pane.y-u);
    float silver=.736+.068*key-.093*soft-.475*tip;
    float distanceToPane=length(cameraPosition-vPoint);
    float dots=length(fract(grid*vec2(128.,184.))-.5);
    float printDot=1.-smoothstep(.32,.41,dots);
    float close=1.-smoothstep(1.7,5.,distanceToPane);
    silver*=1.+close*(printDot-.41)*.27;
    float bay=noise21(vec2(floor(grid.x*.5),floor(y*.5)));
    float second=step(.5,mod(floor(y),2.));
    float occupied=smoothstep(.255,.58,bay+.193*key);
    float office=nightWindow(faceLamp,.058+.14*bay+occupied*.677);
    float lightBand=.065+.101*second+(.094+.578*second)*step(.496,pane.y);
    float columns=1.-smoothstep(.007,.029,min(fract(grid.x),1.-fract(grid.x)));
    float lamp=1.-smoothstep(.022,.051,abs(pane.y-.765));
    lamp*=smoothstep(.109,.17,fract(grid.x))*smoothstep(.1,.16,1.-fract(grid.x));
    // Silver ceramic dots and clear triangular tips transmit different
    // amounts of light. The clear tips reflect the darker landscape.
    float day=1.-twilight;
    float printed=1.-tip;
    float glint=smoothstep(-.049,.097,reflected.y+.028*(key-.46));
    float daylight=day*(.75+.25*glint)*(.906+.094*key);
    diffuseColor.rgb=tint*mix(vec3(.42,.71,.8),vec3(.92,.977,1.),printed)*silver*.845;
    totalEmissiveRadiance=(vec3(.063,.078,.098)*silver+sky*vec3(.202,.248,.281))*(.869+.109*key+.637*fresnel);
    totalEmissiveRadiance+=printed*daylight*(vec3(.131,.174,.216)*silver+sky*vec3(.223,.239,.251)*(.348+glint*.637));
    totalEmissiveRadiance+=tip*daylight*vec3(.003,.037,.042);
    totalEmissiveRadiance+=office*vec3(.71,.484,.255)*
      (lightBand+lamp*1.413*second)*(1.-.64*tip)*(1.-.5*columns);
    totalEmissiveRadiance+=vec3(.061,.082,.116)*twilight*silver;
  }
} else if(m==161.){
  // One unit per pane. At Westmount the broad dark stripe that moves
  // across the blue facade is Beacon Tower, across the parking lot.
  float key=noise21(floor(vec2(p.x,(p.y+.69)/4.876)));
  vec3 r=reflected+vec3(.006,.003,-.004)*(key-.5);
  vec3 sky=reflection(r);
  vec2 across=vec2(.63,.776595);
  vec2 normal=vec2(-across.y,across.x);
  float rayZ=dot(normal,r.xz);
  float t=(118.2-dot(vPoint.xz-vec2(376.316,1001.227),normal))/max(.01,rayZ);
  vec3 hit=vPoint+t*r;
  float x=dot(hit.xz-vec2(268.26,1079.34),across);
  float gap=min(14.75-abs(x),min(hit.y-6.44,56.03-hit.y));
  float tower=smoothstep(-.48,.48,gap)*step(.02,rayZ)*step(0.,t);
  float ledge=smoothstep(.894,.954,fract((hit.y-6.44)*.3832));
  float lit=twilight*step(.634,noise21(floor(vec2(x*.43,hit.y*.3832))));
  vec3 block=vec3(.019,.044,.066)*(.77+.36*key)+vec3(.171,.195,.191)*ledge;
  float stripe=fract((p.y+.737)/4.884);
  float pane=step(.286,stripe)*step(stripe,.987);
  float light=nightWindow(faceLamp,step(.66,key))*pane;
  float bars=1.-smoothstep(.012,.019+.25*fwidth(p.x),abs(fract(p.x)-.5)-.479);
  vec3 mirror=mix(sky*vec3(.112,.359,.488),block+lit*vec3(.23,.17,.127),tower);
  diffuseColor.rgb=tint*(.128+.174*key)*bars;
  totalEmissiveRadiance=mirror*(.861+.191*key+fresnel*.57)*(.79+.21*pane)*(.246+.754*bars);
  totalEmissiveRadiance+=vec3(.342,.296,.214)*light*bars*(.47+.53*step(.907,stripe));
} else if(m==159.||m==160.){
  float atrium=m==160.?1.:0.;
  vec2 cell=vec2(floor(p.x),floor((p.y-.89)*.233));
  float k=noise21(cell);
  vec3 sky=reflection(reflected+vec3((k-.5)*.014,.003*(k-.5),.005*(k-.5)));
  float pane=fract(p.x);
  float bay=fract((p.y-.42)/4.308);
  float slat=1.-smoothstep(.019,.044,abs(fract(p.y/4.308)-.083));
  float edge=1.-smoothstep(.002,.023,min(1.-pane,pane));
  vec3 insideLight=vec3(.78,.713,.513)*(.044+.441*slat+.172*step(.837,bay));
  float glow=nightWindow(faceLamp,smoothstep(.368,.534,k));
  diffuseColor.rgb=tint*(.197+.218*k)*(.88-.67*edge);
  totalEmissiveRadiance=sky*mix(vec3(.051,.129,.184),vec3(.345,.581,.626),atrium)*(.878+.212*k+.611*fresnel);
  totalEmissiveRadiance+=insideLight*glow*(1.-edge)*mix(.48,.724,atrium);
  totalEmissiveRadiance+=vec3(.01,.029,.039)*(.69+.27*k);
  if(m==160.){
    // Recessed balconies and the high row of skylights in the E7 atrium.
    vec3 r=normalize(vObjectNormal);
    float perp=max(.23,dot(r,viewDir));
    vec2 sight=vec2(dot(viewDir,vec3(r.z,0.,-r.x)),viewDir.y)/perp;
    vec2 inside=p*vec2(1.77,1.)-sight*6.73;
    float bridge=1.-smoothstep(.119,.16,abs(fract((inside.y-.3)/8.72)-.277));
    float spine=1.-smoothstep(.012,.025,abs(fract(inside.x/2.14)-.52));
    float topLight=smoothstep(23.,27.,inside.y)*smoothstep(1.2,2.2,inside.x)*smoothstep(1.18,2.14,12.43-inside.x);
    float rail=1.-smoothstep(.04,.067,abs(fract((inside.y-.25)/8.72)-.113));
    vec3 room=vec3(.211,.388,.548)*(.78+topLight*.44+.325*k);
    room+=vec3(.774,.689,.481)*(.542*bridge+1.042*topLight+.18*slat);
    room*=1.-max(spine*.388,rail*.382);
    totalEmissiveRadiance+=nightWindow(faceLamp,1.)*(1.-edge*.653)*room;
  }
} else if(m==158.){
  // Through the E5 west curtain wall, the edge-lit ceiling passes in
  // front of the red lecture theatre. Project at two separate depths.
  vec3 r=normalize(vObjectNormal);
  float perp=max(.25,dot(r,viewDir));
  vec2 look=vec2(dot(viewDir,vec3(r.z,0.,-r.x)),viewDir.y)/perp;
  vec2 inner=p-look*2.56;
  float red=step(7.8,inner.x)*step(inner.x,26.35)*step(4.45,inner.y)*step(inner.y,7.52);
  float joint=step(.954,fract((inner.x+1.41)/1.482));
  float ceiling=smoothstep(6.45,7.32,inner.y);
  float key=noise21(floor(p/vec2(1.45,4.4)));
  float az=fract(p.x/1.49);
  float soffit=step(p.y,4.492)+step(7.376,p.y);
  float light=0.;
  for(int j=0;j<3;j++){
    float stripe=abs(p.y-look.y*(.73+float(j)*.89)-(7.154-.121*float(j)));
    light=max(light,1.-smoothstep(.034,.071+fwidth(p.y)*.41,stripe));
  }
  float glass=1.-soffit;
  vec3 ground=vec3(.03,.053,.071)+ceiling*vec3(.273,.234,.145);
  vec3 wall=mix(ground,vec3(.651,.102,.042),red)*(.78+.34*key)*(1.-.731*joint);
  vec3 room=wall*(.081+nightWindow(faceLamp,1.)*.992)+vec3(.068,.776,1.)*light*(.12+nightWindow(faceLamp,1.)*.878)*step(.043,az);
  vec3 sky=reflection(reflected+vec3((key-.5)*.012,.005,0.));
  diffuseColor.rgb=tint*mix(.524,.103,glass);
  totalEmissiveRadiance=sky*vec3(.117,.159,.218)*(.967+.146*key+1.21*fresnel)+room*glass;
  totalEmissiveRadiance+=soffit*vec3(.036,.065,.093)*(.73+.26*key);
}`
const floorPatterns=`if(m==33.||m==34.){
  vec2 tiling=p*(m==34.?vec2(29.26,29.26):vec2(3.215,6.42));
  if(m==33.)tiling.x+=.5*mod(floor(tiling.y),2.);
  vec2 unit=fract(tiling);
  float gd=min(min(unit.x,1.-unit.x),min(unit.y,1.-unit.y));
  float grout=smoothstep(.013,m==34.?.123:.031,gd);
  float redBand=max(max(step(.301,p.y)*step(p.y,.373),step(.527,p.y)*step(p.y,.563)),step(.732,p.y)*step(p.y,.813));
  if(m==34.){
    vec2 leaf=vec2(mod(p.x+.423,.846)-.423,p.y-.268);
    float a=atan(abs(leaf.x),leaf.y);
    float leafEdge=.157-.021*abs(sin(3.*a))+.033*cos(a*6.)+.034*cos(12.*a);
    redBand=max(redBand,step(length(leaf),leafEdge)*step(a,2.53)*step(.485,abs(p.x)));
    diffuseColor.rgb=mix(tint,vec3(.538,.037,.035),redBand);
  }
  diffuseColor.rgb*=(.904+.176*noise21(floor(tiling)))*mix(m==34.?.23:.41,1.,grout);
  totalEmissiveRadiance+=vec3(fresnel*.153+.043*step(.986,fract(p.y*13.))*grout);
} else if(m==35.){
  vec2 uv=p*vec2(.724,1.01);
  float grain=texture2D(stoneTex,uv*1.02).g;
  float band=counterAt(uv*.314).r;
  diffuseColor.rgb*=.57+grain*.76+.67*band;
  totalEmissiveRadiance+=tint*fresnel*.276;
} else if(m==36.) {
  vec2 point=fract(p*vec2(8.7,2.77))-.5;
  float contour=length(point*vec2(.87,1.51));
  float design=abs(contour-.222-.088*cos(atan(point.y,point.x)*6.));
  float flower=1.-smoothstep(.023,.041,design);
  diffuseColor.rgb=mix(tint,vec3(.767,.355,.065),flower);
  diffuseColor.rgb*=clothAt(p*2.4).rgb*2.37*mix(.72,1.25,smoothstep(.0,.39,abs(point.x)));
} else if(m==37.) {
  vec2 uv=p*vec2(2.71,8.35);
  uv.x+=.5*mod(floor(uv.y),2.);
  vec2 unit=fract(uv);
  float grout=1.-smoothstep(.0,.061,min(unit.x*3.,unit.y));
  diffuseColor.rgb*=(.74+texture2D(stoneTex,p).g*.7)*(.82+.279*noise21(floor(uv)))*(1.-.32*grout);
} else if(m==38.) {
  vec2 cell=p*5.73;
  vec2 dotp=abs(fract(cell)-.5);
  float diamond=dotp.x+dotp.y;
  float blue=1.-smoothstep(.189,.218,diamond);
  blue*=smoothstep(.061,.082,max(dotp.x,dotp.y));
  diffuseColor.rgb=mix(tint,vec3(.047,.081,.123),blue);
  vec2 unit=fract(cell*10.);
  diffuseColor.rgb*=.82+.11*noise21(floor(cell*10.))+.14*smoothstep(.0,.106,min(unit.x,unit.y));
} else if(m==39.) {
  vec2 grid=p*19.;
  grid.x+=.5*mod(floor(grid.y),2.);
  float d=length(fract(grid)-.5);
  float fade=1.-smoothstep(.62,1.35,fwidth(grid.x)+fwidth(grid.y));
  diffuseColor.rgb*=mix(.845,.223+.96*smoothstep(.173,.319,d),fade);
  totalEmissiveRadiance+=vec3(.009,.011,.015)*fresnel;
} else if(m==55.||m==56.) {
  if(m==56.){
    vec3 print=texture2D(artTex,p).rgb;
    float key=smoothstep(.35,.70,(print.r+print.b)*.5-print.g);
    diffuseColor.rgb=mix(mix(print,tint,.174),tint,key);
  }
  vec2 plane=vPoint.xz;
  float cloudy=texture2D(stoneTex,plane*.235).r;
  float roughness=texture2D(streetTex,plane*1.188).g;
  float cuts=0.;
  vec2 foot=fract(plane*.0418)-.532;
  for(int i=0;i<4;i++){
    float line=length(foot-vec2(float(i)*.442-.59,.724-.155*float(i)))*112.;
    cuts+=smoothstep(.86,1.,fract(line))*(1.-smoothstep(.14,.57,fwidth(line)));
  }
  diffuseColor.rgb*=vec3(.831,.858,.862)+.283*cloudy+.276*roughness+.039*cuts;
  totalEmissiveRadiance+=vec3(.074,.082,.094)*fresnel;
} else if(m==57.) {
  // Looped yarn pattern in the SLC hall and multipurpose room.
  vec2 q=p*2.556;
  float grain=clothAt(p*1.61).g;
  float wave=.159*sin(6.283*q.y)+.071*sin(12.566*q.x);
  vec2 st=fract(q+vec2(wave,.188*cos(q.x*6.283)))-.5;
  float loop=abs(length(st)-.381);
  float aa=max(.011,.69*fwidth(loop));
  float floss=smoothstep(.032-aa,.032+aa,loop);
  diffuseColor.rgb*=mix(.559,1.008,floss)*(.541+1.022*grain);
} else if(m==69.||m==70.) {
  // Two curtain walls at the Quantum-Nano Centre. The IQC screens have
  // alternating frit strips. The suspended south block has mirrored panes.
  vec2 grid=p/vec2(1.499,4.826);
  float cell=noise21(floor(grid));
  vec2 t=fract(grid);
  vec2 edge=min(t,1.-t);
  vec2 width=fwidth(grid);
  vec2 rim=smoothstep(vec2(.005,.0019)-width,vec2(.012,.0049)+width,edge);
  vec3 dir=reflected+vec3(sin(t.x*3.142)*.012-.006,cos(t.y*3.1416)*.009,0.)+(cell-.48)*.018;
  vec3 sky=reflection(normalize(dir));
  float band=m==69.?mod(floor(p.x/1.499),2.):0.;
  float grain=sin(p.x*520.)*sin(p.y*495.)*(1.-smoothstep(.003,.012,fwidth(p.x)));
  float light=step(.823,cell)*smoothstep(.67,.839,t.y)*(1.-smoothstep(.927,.964,t.y));
  float rods=smoothstep(.16,.18,t.y)*(1.-smoothstep(.197,.21,t.y));
  vec3 film=mix(vec3(.212,.309,.355),vec3(.761,.879,.884),band);
  float day=.861+.127*cell;
  float shade=mix(.48,.97,band);
  vec3 coat=sky*day*(m==70.?vec3(.951,.967,.998):vec3(.562,.699,.763))*(.798+.21*fresnel);
  vec3 glint=mix(vec3(.032,.058,.071),coat+film*.181*shade+.045*grain,rim.x*rim.y);
  totalEmissiveRadiance+=glint+.085*rods*light;
  diffuseColor.rgb*=m==70.?.088:.041+band*.23;
} else if(m==71.) {
  // Slender limestone inserts in the dark podium.
  vec2 st=p/vec2(.936,.158);
  st.x+=mod(floor(st.y),4.)*.249;
  float tone=noise21(floor(st));
  float slit=step(.84,tone)*smoothstep(.389,.404,fract(st.y))*(1.-smoothstep(.68,.696,fract(st.y)));
  float wear=texture2D(stoneTex,p*.57).r;
  vec2 cell=fract(st);
  float joint=1.-smoothstep(.009,.033+fwidth(st.y),cell.y);
  diffuseColor.rgb*=.553+.59*wear+.284*tone-.36*joint+1.347*slit;
} else if(m==72.) {
  // Amber glass along the public path and inside the main gallery.
  vec2 g=fract(p/vec2(1.384,3.295));
  float band=step(.823,noise21(floor(p*vec2(2.092,.37))));
  float diff=noise21(floor(p*vec2(2.,.64)));
  float frame=1.-smoothstep(.002,.015+fwidth(g.x),min(g.x,1.-g.x));
  vec3 veil=vec3(.69,.059,.008)*(.81+.237*diff+.13*g.y-.33*band);
  totalEmissiveRadiance+=(veil+reflection(reflected)*(.063+.174*fresnel))*(1.-frame*.81);
  diffuseColor.rgb*=.246-.113*band;
} else if(m==67.) {
  // Rough-sawn formwork, lift joints and recessed tie holes.
  vec2 rows=vec2(p.x/1.224,p.y/1.217);
  vec2 norm=fract(rows);
  float board=floor(p.x*7.353);
  float timber=texture2D(stoneTex,p*vec2(1.78,.145)).r;
  float cement=texture2D(stoneTex,p*.279).g;
  float grain=1.-smoothstep(.03,.18,fwidth(p.x));
  float shadow=.16*(1.-smoothstep(.001,.007+fwidth(p.y),norm.y));
  shadow+=grain*.078*(1.-smoothstep(.003,.08+fwidth(p.x),fract(p.x*7.353)));
  float radial=length((fract(rows*2.)-.5)*1.24);
  shadow+=.36*grain*(1.-smoothstep(.018,.028+fwidth(p.x),radial));
  float plank=noise21(vec2(board,floor(rows.y)));
  diffuseColor.rgb*=(.624+.728*cement+.129*(timber-.41))*(1.-shadow+(.076*plank-.038)*grain);
} else if(m==68.) {
  vec3 gleam=reflection(reflected);
  float strip=1.-smoothstep(.03,.06+fwidth(p.y),fract(37.*p.y));
  diffuseColor.rgb*=.447+.12*strip;
  totalEmissiveRadiance+=tint*(.289+.21*gleam+.127*fresnel);
} else if(m==65.) {
  // Circular web openings in the Davis Centre's gallery girders.
  vec2 st=vec2(fract(p.x/.462)*.462-.231,p.y-.25);
  float edge=length(st);
  float f=max(.003,fwidth(edge)*.71);
  float inner=1.-smoothstep(.166-f,.166+f,edge);
  float lip=1.-smoothstep(.012,.017+f,abs(edge-.176));
  float inset=1.-smoothstep(.15-f,.15+f,length(st-vec2(.014,-.024)));
  diffuseColor.rgb*=1.-.41*inner-.41*inset+.326*lip*st.y*4.;
  totalEmissiveRadiance+=.017*fresnel;
} else if(m==63.) {
  float rib=p.y*17.244;
  float fluting=.081*sin(rib*6.2832)+.06*cos(rib*12.566);
  float hairline=smoothstep(.974,.994,fract(p.x/1.946));
  float wear=noise21(floor(vec2(p.x/1.946,p.y/1.5)));
  float detail=1.-smoothstep(.135,.713,fwidth(rib));
  float shine=pow(max(0.,dot(reflected,normalize(vec3(-.464,.798,.536)))),4.);
  diffuseColor.rgb*=.896+.089*wear+fluting*detail-.082*hairline;
  totalEmissiveRadiance+=(.038+.126*shine+.042*fresnel)*vec3(1.,.952,.876)*(.854+fluting*detail);
} else if(m==59.||m==61.) {
  // PAC's 25 yard tank and adjacent deep-water well. The lane marks
  // sit below the water and bend with the ripples.
  vec2 ripple=texture2D(streetTex,p*.166+vec2(.025,.010)*time).gr;
  ripple+=texture2D(stoneTex,p*.29+vec2(-.04,.017)*time).gb;
  ripple-=vec2(.65,.62);
  vec2 ray=mat2(.2871,.9579,-.9579,.2871)*viewDir.xz;
  vec2 q=p+vec2(-1.,1.)*ray*.537+.133*ripple;
  vec2 st=fract(q*7.86);
  float t=1.-step(.959,max(st.x,st.y));
  vec2 lane=abs(fract(q/vec2(1.,2.09))-.5)*vec2(1.,2.09);
  float wall=min(q.x,22.86-q.x);
  float stripe=m==59.?max((1.-smoothstep(.102,.123,lane.y))*step(1.53,wall),
    (1.-smoothstep(.058,.101,abs(wall-1.54)))*step(lane.y,.493)):0.;
  float glint=sin(dot(q,vec2(3.6,6.5))+time+4.*ripple.x)+sin(dot(q,vec2(-5.31,2.))-.823*time+3.*ripple.y);
  vec3 bed=mix(tint,vec3(.024,.113,.173),.856*stripe)*(.87+.113*t+.224*pow(abs(glint*.5),4.));
  vec2 ruv=p+vec2(1.,-1.)*(ray+ripple*.081)*8.524/max(viewDir.y,.35);
  float roof=.35+.18*smoothstep(.031,.097,abs(fract(ruv.x*.241)-.5));
  float spots=1.-smoothstep(.06,.162,length(fract(ruv*vec2(.241,.293))-vec2(.273,.5)));
  diffuseColor.rgb=bed*.743;
  totalEmissiveRadiance+=bed*.251+vec3(.863,.923,.963)*(roof+.837*spots)*(.139+.64*fresnel);
} else if(m==60.) {
  vec3 print=texture2D(artTex,p).rgb;
  float key=smoothstep(.35,.70,(print.r+print.b)*.5-print.g);
  diffuseColor.rgb=mix(print,tint,key)*(.651+.836*texture2D(oakTex,vPoint.xz*.204).r);
  totalEmissiveRadiance+=vec3(.079,.073,.051)*fresnel;
} else if(m==62.) {
  float y=p.y*11.;
  float run=noise21(vec2(floor(p.x*.641+fract(.736*floor(y))),floor(y)));
  vec3 carpet=mix(tint,vec3(.344,.227,.085),smoothstep(.935,.949,run));
  carpet=mix(carpet,vec3(.54,.512,.461),step(.93,fract(y)));
  diffuseColor.rgb=carpet*(.347+.914*run+.827*clothAt(p*1.936).r);
} else if(m==58.) {
  vec2 q=p*vec2(10.,9.);
  q.x+=.5*mod(floor(q.y),2.);
  float point=length(fract(q)-.5);
  float dotPrint=1.-smoothstep(.029,.103+fwidth(point),point);
  diffuseColor.rgb*=.477+clothAt(p*1.944).rgb*1.495;
  diffuseColor.rgb+=vec3(.059,.078,.085)*dotPrint*(1.-smoothstep(.29,.788,fwidth(point)));
} else if(m==53.) {
  vec2 lines=p*vec2(9.4,.17);
  float bell=.5+.5*sin(lines.x*6.283185);
  float stride=fwidth(lines.x);
  float dark=.93-.169*(1.-smoothstep(.036,.141,bell));
  float lift=.192*smoothstep(.763,.922,bell);
  float grad=sin(p.x*6.2831*.671+p.y*.173);
  float strip=noise21(vec2(floor(p.x*.668),1.));
  diffuseColor.rgb*=(.835+.183*strip+.04*grad)*mix(dark+lift,1.,smoothstep(.23,.92,stride));
  totalEmissiveRadiance+=vec3(.042,.047,.052)*fresnel;
} else if(m==54.) {
  vec2 panel=fract(p*vec2(.553,.295));
  float stripe=.762+.165*noise21(floor(p*vec2(2.23,.294)));
  vec3 sky=reflection(reflected);
  diffuseColor.rgb*=stripe*(1.-step(.975,panel.x)*.26);
  totalEmissiveRadiance+=tint*.238+sky*(.087+.12*fresnel);
} else if(m==50.||m==51.||m==52.) {
  vec2 turf=vPoint.xz;
  vec3 paint=tint;
  if(m>50.){
    vec3 art=m==51.?texture2D(artTex,p).rgb:texture2D(labelsTex,p).rgb;
    float mask=smoothstep(.38,.71,(art.r+art.b)*.5-art.g);
    paint=mix(art,tint,mask);
  }
  float wear=texture2D(streetTex,turf*.077).g;
  float blades=clothAt(turf*.231).r;
  float strands=texture2D(stoneTex,turf*.952).b;
  float brushed=.977+.081*step(.5,fract(dot(vec2(.899,-.439),turf)/9.141));
  diffuseColor.rgb=paint*brushed*(.464+.281*wear+.72*strands+.664*blades);
  totalEmissiveRadiance+=.083*fresnel*paint;
} else if(m==49.) {
  vec2 d=abs(p-.5);
  float shade=smoothstep(0.,1.,min((.5-d.x)*13.,(.5-d.y)*4.61));
  diffuseColor.rgb*=mix(.831,.095,shade);
} else if(m==48.) {
  float weave=sin(p.x*544.+p.y*21.);
  diffuseColor.rgb*=.614+.524*clothAt(p*3.).r+.164*weave;
  totalEmissiveRadiance+=tint*(.16+.17*weave);
} else if(m==47.) {
  diffuseColor.rgb*=.52;
  vec3 sky=reflection(reflected);
  float glint=pow(max(0.,dot(reflected,toSun)),320.)*(1.-twilight);
  float ceiling=smoothstep(.79,.967,fract(vPoint.y*.812));
  vec3 interior=vec3(.8,.845,.76)*(.084+.05*ceiling)*(1.-fresnel);
  totalEmissiveRadiance+=sky*vec3(.17,.231,.29)*(.7+.81*fresnel)+glint*.823+interior*nightWindow(faceLamp,1.);
} else if(m==46.) {
  float gravel=texture2D(streetTex,vPoint.xz*.633).g;
  diffuseColor.rgb*=(.131+gravel*4.1)*(.755+.625*texture2D(stoneTex,vPoint.xz*.117).r);
}`
const signals=`if(m==144.) {
  // The lit face already includes the controller's phase. Even an unused
  // lookup can reserve the entire legacy array at link time on Metal.
  #ifdef NIGHT_LIGHTS
  float lit=faceLamp.a;
  #else
  // Cached heads keep their legacy phase and a dedicated optional face slot.
  float tick=mod(time+p.x,66.);
  float lamp=tick<27.5?0.:tick<31.?1.:2.;
  float code=floor(p.y+.5);
  if(code>=4.) {
    float bound=junctionLens[int(floor(code*.25))-1];
    if(bound>=0.) lamp=bound;
  }
  float lit=1.-step(.4,abs(lamp-mod(code,4.)));
  #endif
  diffuseColor.rgb=mix(vec3(.042,.038,.035)+tint*.046,tint,lit);
  totalEmissiveRadiance+=lit*tint*(1.65+twilight*.94);
} else if(m==145.) {
  // Running lamps stay on while their vehicle is in service. The
  // neutral, lower-albedo street lamps come on gradually at dusk.
  float running=step(.925,tint.r);
  float on=smoothstep(.12,.65,twilight);
  float early=running*(.42+wetness*.21);
  #ifdef NIGHT_LIGHTS
  totalEmissiveRadiance+=faceLamp.rgb*2.53;
  #else
  totalEmissiveRadiance+=tint*mix(early,1.84+running*.69,on);
  #endif
}`
const pavedSurfaces=`if(m==44.) {
  vec2 road=vPoint.xz;
  float grain=texture2D(streetTex,road*1.032).r;
  float wear=texture2D(stoneTex,road*.273).g;
  float flake=smoothstep(.038,.145,grain+.162*wear);
  diffuseColor.rgb*=mix(.23,.672+.51*grain+.29*wear,flake);
  totalEmissiveRadiance+=tint*.034*fresnel;
} else if(m==45.) {
  // Tactile strips taper and turn. Preserve the spacing of the studs
  // regardless of where an individual triangle starts and ends.
  if(abs(vObjectNormal.y)>.85)p=vPoint.xz;
  ${lotStuds}
  vec2 pock=mod(p,.062)-.031;
  float len=length(pock);
  float aa=min(.019,.52*max(fwidth(p.x),fwidth(p.y)));
  float b=1.-smoothstep(.012-aa,.014+aa,len);
  float shade=mix(.82,1.22,smoothstep(-.013,.013,pock.x+pock.y));
  float fall=1.-smoothstep(.006,.026,max(fwidth(p.x),fwidth(p.y)));
  diffuseColor.rgb*=1.+fall*((shade-1.)*b-.191*(1.-smoothstep(.014,.019,len))*(1.-b));
  diffuseColor.rgb*=.755+texture2D(stoneTex,p*1.22).r*.444;
} else if(m==43.||m==168.||m==171.) {
  if(m==43.&&abs(vObjectNormal.y)>.85)p=vPoint.xz;
  // The crossing panels run parallel to the rails.
  if(m==171.)
    p=mat2(.565,-.825,.825,.565)*(vPoint.xz-vec2(33.165,-409.058));
  if(m==168.)p=mat2(${Math.cos(busway.a)},${Math.sin(busway.a)},${-Math.sin(busway.a)},${Math.cos(busway.a)})*(vPoint.xz-vec2(${busway.x},${busway.z}));
  diffuseColor.rgb*=concreteSlabs(p,m==171.?3.:2.388);
  totalEmissiveRadiance+=vec3(.034)*fresnel;
} else if(m==42.){
  vec2 panels=p*vec2(.988,.437);
  vec2 edge=abs(fract(panels)-.5);
  float seam=smoothstep(.492,.498,max(edge.x,edge.y));
  float swatch=noise21(floor(panels));
  diffuseColor.rgb*=mix(.814,1.14,swatch)*(1.-.684*seam);
  totalEmissiveRadiance+=tint*(.15+.37*fresnel);
} else if(m==41.) {
  vec2 tile=p*3.282;
  vec2 cell=floor(tile);
  vec2 part=mod(cell,11.);
  float light=step(.5,noise21(floor(cell/11.)));
  float thin=step(min(part.x,part.y),.5);
  float feature=step(max(part.x,part.y),.5);
  float block=mix(.417,.934,light);
  float contrast=mix(block,1.174-block*.761,thin)+feature*.354;
  float grout=smoothstep(.459,.503,max(abs(fract(tile)-.5).x,abs(fract(tile)-.5).y));
  diffuseColor.rgb*=contrast*terrazzoAt(p*.64).rgb*2.39*(.976+.095*noise21(cell))*(1.-.126*grout);
  totalEmissiveRadiance+=vec3(.032+.033*fresnel);
}`
const highWindows=`if(m>=90.&&m<=98.) {
${cityWindows}
}`
const porcelain=`if(m==40.) {
  vec2 tile=p*6.181;
  vec2 unit=abs(fract(tile)-.5);
  float grout=smoothstep(.447,.496,max(unit.x,unit.y));
  float accent=smoothstep(.802,.854,unit.x+unit.y);
  diffuseColor.rgb*=(1.-max(.413*grout,.916*accent))*(.81+texture2D(stoneTex,p*1.79).r*.33);
}`

// vSurface is flat across each triangle. Dispatch directly to one short
// group, preserving the original tests and texture derivatives inside it.
// The fixture program below is small enough to use its existing chain.
const finishCodes=new Map<string,number[]>([
  [wallPanels,[1,2,3,4,5,6,12,16,73,74]],
  [edgeStone,[2]],
  [fixtureFinishes,[7,8,9,10,11,13,14,15,22,175,177,180,191]],
  [metalCladding,[178,179]],
  [signFaces,[167,169,170,172]],
  [oakFinish,[17]],
  [woodFloor,[75,76,77,78]],
  [stockShelves,[18,21]],
  [wallTile,[19]],
  [tileFinish,[20]],
  [printedPage,[23]],
  [posters,[24,25,26,27,28]],
  [facades,[29,30,31,32,158,159,160,161]],
  [floorPatterns,[33,34,35,36,37,38,39,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,65,67,68,69,70,71,72]],
  [signals,[144,145]],
  [pavedSurfaces,[41,42,43,44,45,168,171]],
  [highWindows,[90,91,92,93,94,95,96,97,98]],
  [porcelain,[40]]
])
function finishes(...parts:string[]){
  const groups=parts.map(part=>{
    const labels=finishCodes.get(part)!.map(code=>'case '+code+':')
    return labels.join(' ')+'{\n'+part+'\nbreak; }'
  })
  return faceSetup+'switch(int(m)){\n'+groups.join('\n')+'\n}\n'
}
const fixtureShader=faceSetup+edgeStone+' else '+fixtureFinishes+' else '+tileFinish+'\n'
const furnitureShader=finishes(edgeStone,fixtureFinishes,oakFinish,stockShelves,tileFinish,printedPage)
const roomShader=finishes(wallPanels,fixtureFinishes,signFaces,oakFinish,woodFloor,stockShelves,wallTile,tileFinish,
  printedPage,posters,floorPatterns,pavedSurfaces,porcelain)
const surface=finishes(wallPanels,fixtureFinishes,metalCladding,signFaces,oakFinish,woodFloor,stockShelves,wallTile,tileFinish,
  printedPage,posters,facades,floorPatterns,signals,pavedSurfaces,highWindows,porcelain)
// The terrain and raised paving share sky exposure, puddles and street
// light streaks. Room materials do not include this shader or its sampler.
const precipitation=rainHeight+`
float coverWeight(vec3 point) {
  return 1.-smoothstep(36.,47.,max(abs(point.x-roofCentre.x),abs(point.z-roofCentre.y)));
}
float skyExposure(vec3 point) {
  float weight=coverWeight(point);
  if(weight<.001)return 1.;
  // Filter the four cover tests, not their encoded heights. Interpolating
  // heights would make a tall fascia cast an extra-wide dry band.
  vec2 cell=vec2(96.)/vec2(textureSize(roofs,0));
  vec2 f=fract((point.xz-roofCentre)/cell-.5);
  vec2 a=point.xz-cell*f,b=a+cell;
  vec4 heights=vec4(roofAt(a),roofAt(vec2(b.x,a.y)),roofAt(vec2(a.x,b.y)),roofAt(b));
  vec4 covered=smoothstep(.58,1.49,heights-point.y);
  vec2 rows=mix(covered.xz,covered.yw,f.x);
  return 1.-weight*mix(rows.x,rows.y,f.y);
}
vec3 glints(vec3 viewDir,vec3 surfaceNormal,float wave,float grain,float tone){
  vec3 dir=reflect(-viewDir,normalize(surfaceNormal+vec3((wave-.15)*.164,0.,(grain-.38)*.065)));
  float puddle=smoothstep(.23,.56,grain+.152*tone);
  float glancing=pow(1.-max(0.,viewDir.y),4.);
  float sunSpec=pow(max(0.,dot(dir,toSun)),48.);
  vec3 shine=(.168+.56*puddle)*((.048+.616*glancing)*reflection(dir)+.171*sunSpec*sunGlow);
  vec2 roadDir=normalize(viewDir.xz+vec2(.00001));
  #ifdef NIGHT_LIGHTS
  vec3 streak=nightIrradiance(vPoint-vec3(roadDir.x,0.,roadDir.y)*(3.+grain*7.),surfaceNormal);
  return shine+(.082+.48*glancing)*max(streak*.691,nightIrradiance(vPoint,surfaceNormal))*(.49+puddle);
  #else
  float streak=poolAt(vPoint-vec3(roadDir.x,0.,roadDir.y)*(3.+grain*7.));
  return shine+vec3(1.,.695,.392)*(.082+.48*glancing)*max(streak*.691,poolAt(vPoint))*(.49+puddle);
  #endif
}
`
const raisedPaving=`
if(max(wetness,snowpack)>.001&&n.y>.62){
  bool paving=(m>=43.&&m<=46.)||m==168.||m==171.;
  bool roof=m==4.||m==28.;
  bool stone=m==2.;
  if(paving||roof||stone){
    float exposure=skyExposure(vPoint)*smoothstep(.62,.95,n.y);
    // Beyond the rain atlas only known outdoor materials keep their
    // finish. Avoid coating a stone floor in a distant covered arcade.
    if(stone)exposure*=coverWeight(vPoint);
    float wet=exposure*wetness*(m==44.?.68:m==46.?.36:roof?.81:.76);
    vec3 mottling=texture2D(stoneTex,vPoint.xz*.044).rgb;
    if(wet>.005){
      float wave=texture2D(streetTex,vPoint.xz*.83).g;
      totalEmissiveRadiance+=wet*glints(viewDir,n,wave,mottling.r,tint.r);
    }
    float snow=snowpack*exposure*(roof?.76:m==44.?.28:.474);
    diffuseColor.rgb=mix(diffuseColor.rgb*(1.-.37*wet),vec3(.89,.92,.96),snow*(.805+.516*mottling.g));
  }
}
`
const pavingMaps=`
uniform sampler2D commonsTex,maskTex,grassTex,earthTex,wearTex;
uniform highp sampler2DArray pavingMaps;
vec4 asphaltAt(vec2 p){return texture(pavingMaps,vec3(p,0.));}
vec4 paversAt(vec2 p){return texture(pavingMaps,vec3(p,1.));}
vec4 walkAt(vec2 p){return texture(pavingMaps,vec3(p,2.));}
`
const surveys=pavingMasks(pavingArea=>{
  const vergeArea=pavingArea('p.x>1020.&&p.x<1041.&&p.y> -641.&&p.y< -615.')
  const clayfieldArea=pavingArea('p.x>1211.&&p.x<1274.&&p.y> -248.&&p.y< -164.')
  const curbArea=pavingArea('(p.x>390.&&p.x<408.&&p.y> -325.&&p.y< -311.)||(p.x>192.&&p.x<209.&&p.y> -817.&&p.y< -800.)')
  const brickerArea=pavingArea('p.x>1243.&&p.x<1254.&&p.y> -263.&&p.y< -252.')
  return `${courtMask(pavingArea)}
${lotMask(pavingArea)}
${driveMask(pavingArea)}
${dietzMask(pavingArea)}
${pommelMask(pavingArea)}
${larchMask(pavingArea)}
${oldPostMask(pavingArea)}
${amosMask(pavingArea)}
${roslinMask(pavingArea)}
${princessMask}
float lazaridis=0.;
if(${vergeArea.test}){
  vec2 lot=p;
  float soft=max(.012,(fwidth(p.x)+fwidth(p.y))*.5),verge=0.;
  ${vergeArea.paint(lazaridisVerge,'verge')}
  ${vergeArea.paint(lazaridisWalk,'lazaridis')}
  float keep=1.-max(verge,lazaridis);
  r*=keep;g*=keep;b=b*keep+lazaridis;
}
if(${clayfieldArea.test}){
  vec2 lot=p;
  float soft=.04,landing=0.,asphalt=0.;
  ${clayfield.map(c=>clayfieldArea.paint(c.road,'asphalt')+c.walks.map(w=>clayfieldArea.paint(w,'landing')).join('')).join('')}
  float keep=1.-max(landing,asphalt);
  r=r*keep+asphalt*(1.-landing);g*=keep;b=b*keep+landing;
}
// Continue the same road texture over the two lowered driveway aprons.
// The curb endpoints fix the opening, the uphill flares are inferred.
if(${curbArea.test}){
  vec2 lot=p;
  float soft=.045,apron=0.;
  ${curbArea.paint([[404.53,-322.49],[406.87,-318.15],[397,-313.4],[392,-316.5],[392,-322.5],[400,-322.5]],'apron')}
  ${curbArea.paint([[206.95,-805.71],[198.4,-801.61],[193.6,-811.5],[202.3,-815.5]],'apron')}
  r=mix(r,1.,apron);g*=1.-apron;b*=1.-apron;
}
float driveway=0.;
if(${brickerArea.test}){
  vec2 lot=p;
  float soft=.045;
  ${brickerArea.paint(brickerDrive,'driveway')}
  r*=1.-driveway;g*=1.-driveway;b=mix(b,1.,driveway);
}
`
})
const ground=`
vec2 p=vPoint.xz;
vec4 groundMask=texture2D(maskTex,(vMeter*1536.+2.)/1540.);
if(vSurface==0.&&groundMask.a<.483)discard;
vec3 weights=groundMask.rgb;
float r=weights.r,g=weights.g,b=weights.b;
${graduateMask}
// Use the same asphalt, coordinates, weather and lighting as the connecting
// street. Extend the road paint mask beneath the concrete aprons.
vec2 terminal=mat2(${Math.cos(busway.a)},${Math.sin(busway.a)},${-Math.sin(busway.a)},${Math.cos(busway.a)})*(p-vec2(${busway.x},${busway.z}));
float turn=clamp((terminal.x+7.294)/10.952,0.,1.);
float laneEdge=mix(14.602,18.994,turn)+.587*smoothstep(69.,101.,terminal.x);
float lane=smoothstep(-36.,-30.,terminal.x)*(1.-smoothstep(209.,218.,terminal.x))
  *smoothstep(3.48,3.69,terminal.y)*(1.-smoothstep(laneEdge-.04,laneEdge+.04,terminal.y));
r=mix(r,1.,lane);g*=1.-lane;b*=1.-lane;
// Continue the two concrete sidewalks all the way to the rail crossing.
// Use mutually exclusive coverages so the old land mask never shows
// through the carriageway or between a curb and its adjoining path.
float slabs=0.;
if(terminal.x<4. && terminal.x> -40. && terminal.y> -14. && terminal.y<21.){
  float u=terminal.x,v=terminal.y;
  float zone=smoothstep(-39.,-36.5,u)*(1.-smoothstep(-17.,-14.,u))
    *smoothstep(-14.,-10.,v)*(1.-smoothstep(8.3,9.8,v));
  vec2 lotCorner=max(vec2(-26.15-u,v+3.48),0.);
  float lot=(1.-smoothstep(.42,.5,length(lotCorner)))*
    smoothstep(-26.66,-26.56,u+smoothstep(7.7,9.18,-v)*(-2.85));
  float drive=smoothstep(7.94,8.02,v);
  float walkEdge=smoothstep(5.50,5.61,v);
  float verge=max(smoothstep(-24.1,-23.8,u)*smoothstep(-3.16,-3.,v),walkEdge);
  r=mix(r,max(lot,drive),zone);g*=1.-zone;b=mix(b,verge*(1.-drive),zone);
  float apron=smoothstep(-39.,-36.5,u)*(1.-smoothstep(-7.29,-3.2,u))
    *smoothstep(7.8,8.04,v)*(1.-smoothstep(18.6,20.,v));
  float path=smoothstep(14.54,14.62,v);
  float back=1.-smoothstep(18.34,18.47,v);
  r=mix(r,1.-path,apron);g*=1.-apron;b=mix(b,path*back,apron);
  slabs=max(zone*walkEdge*(1.-drive),apron*path*back);
}
// Keep the asphalt and both walks continuous between the ION panels.
if(terminal.x> -65.9 && terminal.x< -36. && terminal.y>1. && terminal.y<34.){
  float u=terminal.x,v=terminal.y;
  float taper=clamp((u+63.7)/8.7,0.,1.);
  float north=mix(6.42,8.01,taper);
  float south=mix(14.22,14.94,taper)-.338*smoothstep(-49.3,-39.,u);
  // Land the longer eastern slab on the station path. The rail chord
  // runs obliquely to the road, so a rectangular mask leaves turf wedges.
  float axis=u-.113*(v-11.);
  float island=smoothstep(-51.,-47.8,axis)*(1.-smoothstep(-37.,-35.,axis));
  float front=mix(3.95,4.38,taper)-.85*island;
  float back=18.75+1.64*island;
  float blend=smoothstep(-65.9,-65.1,u)*(1.-smoothstep(-37.5,-36.,u))
    *smoothstep(front-.06,front+.06,v)*(1.-smoothstep(back-.06,back+.06,v));
  float ramp=(1.-smoothstep(1.77,1.87,abs(axis+42.16)))*smoothstep(16.,17.,v)*(1.-smoothstep(32.,34.,v));
  blend=max(blend,ramp);
  float asphalt=smoothstep(north-.05,north+.05,v)*(1.-smoothstep(south-.05,south+.05,v));
  float sidewalk=1.-asphalt;
  r=mix(r,asphalt,blend);g*=1.-blend;b=mix(b,sidewalk,blend);
  slabs=max(slabs,blend*sidewalk);
}
// The loading bays narrow into the two-lane drive at the east exit.
if(terminal.x>198. && terminal.x<231. && terminal.y> -6. && terminal.y<29.){
  float u=terminal.x,v=terminal.y;
  float edge=mix(3.53,6.46,smoothstep(198.56,208.,u));
  float farEdge=mix(19.58,14.25,smoothstep(204.,219.,u));
  float zone=smoothstep(198.,198.56,u)*(1.-smoothstep(221.,231.,u))
    *smoothstep(-6.,-4.2,v)*(1.-smoothstep(27.,29.,v));
  float pad=smoothstep(edge-.08,edge+.08,v)*(1.-smoothstep(farEdge-.08,farEdge+.08,v));
  float asphalt=smoothstep(6.38,6.51,v)*(1.-smoothstep(14.19,14.32,v));
  float north=smoothstep(-4.1,-3.97,v)*(1.-smoothstep(-.16,.01,v));
  float south=smoothstep(21.,21.14,v)*(1.-smoothstep(25.2,25.36,v));
  float footway=max(max(north,south),pad*(1.-asphalt));
  r=mix(r,asphalt,zone);g*=1.-zone;b=mix(b,footway,zone);
  slabs=zone*footway;
}
// 308 Lester storefront apron and wider entrance walk.
vec2 lester=p-vec2(464.13,-689.85);
vec2 apron=vec2(dot(lester,vec2(.4544,.891)),dot(lester,vec2(-.891,.4544)));
if(abs(apron.x)<31.95&&apron.y>-.1&&apron.y<(abs(apron.x)<3.?5.9:2.32)){
  r=0.;g=0.;b=1.;
}
${rackPaving}
${patioPaving}
${surveys.body}
vec2 axis=mat2(.605,-.796,.796,.605)*p;
vec2 grassP=p*.247;
vec3 lawn=texture2D(grassTex,grassP).rgb;
vec3 macro=texture2D(grassTex,mat2(.72,.69,-.69,.72)*grassP*.14).rgb;
lawn*=(.69+macro*vec3(1.62,1.35,4.));
vec2 roadP=p*.216;
vec3 road=asphaltAt(roadP).rgb;
road*=.85+asphaltAt(roadP*.18).g*1.33;
road*=.387+.994*texture2D(wearTex,p*.0687).g;
road=road*vec3(1.2,1.159,1.091)+vec3(.018,.017,.016);
vec2 stones=axis*vec2(.213,.363);
vec3 pavers=paversAt(stones).rgb;
vec2 brick=stones*vec2(10.,20.);
float row=floor(brick.y);
float tileId=noise21(vec2(floor(brick.x+mod(row,2.)*.5),row));
float distanceRatio=1.-smoothstep(8.,39.,distance(cameraPosition,vPoint));
vec3 warmGray=mix(vec3(.922,.936,1.02),vec3(1.11,1.007,.931),noise21(vec2(row,21.)));
pavers*=mix(vec3(1.03),warmGray*(.796+.462*tileId),.38+.62*distanceRatio);
${rackCourses}
${courtPaving}
vec3 walk=walkAt(mat2(.89,-.45,.45,.89)*p*.413).rgb;
${commonsSample}
${pathPaving}
// A nonzero flat attribute selects the resolved terrain facet. The original
// metric paving shaders above still supply the joints and printed colour.
float wornSoil=-1.;
float substrate=vSurface;
if(substrate>=10.){
  substrate-=10.;
  vec2 q=p-vec2(28.044,18.349);
  vec2 axisRow=vec2(cos(.91886),sin(.91886));
  float d=dot(q,vec2(-axisRow.y,axisRow.x))+2.895238095;
  if(abs(dot(q,axisRow)-51.)<3.&&abs(d)<1.)wornSoil=smoothstep(-.12,.12,d);
}
if(substrate>0.){
  r=float(substrate==2.||substrate==5.);
  g=float(substrate==4.||substrate==6.||substrate==7.);
  b=float(substrate==2.||substrate==3.||substrate==6.||substrate==7.);
  if(substrate==7.)r=1.;
}
if(wornSoil>=0.){r=wornSoil;g=0.;b=0.;}
if(slabs>0.)walk=mix(walk,vec3(.578,.564,.527)*concreteSlabs(terminal,2.388),slabs);
if(lazaridis>0.){
  vec2 uv=mat2(.88666,.46242,-.46242,.88666)*(p-vec2(1035.6,-624.77));
  float slabsWeight=lazaridis*smoothstep(-16.,-13.,uv.y);
  walk=mix(walk,vec3(.578,.564,.527)*concreteSlabs(uv+vec2(1.65,.4),1.775),slabsWeight);
}
${larchPanels}
${oldPostPanels}
${amosPanels}
${brickerPanels}
${courtConcrete}
vec3 soil=texture2D(earthTex,grassP).rgb;
vec3 lake=vec3(.025,.112,.139);
vec3 ball=mix(vec3(.08,.285,.067)*clamp(.84+1.45*lawn,.72,1.23),lawn,.25);
ball*=.902+.098*smoothstep(.38,.61,fract(p.x*.084));
float wave=asphaltAt(p*vec2(.12,.46)+time*vec2(.008,.014)).g;
vec3 viewDir=normalize(cameraPosition-vPoint);
vec3 reflected=reflect(-viewDir,normalize(vec3((wave-.13)*1.45,1.,(wave-.13)*1.98)));
float water=(1.-r)*g*b;
if(water>.001) totalEmissiveRadiance+=water*reflection(reflected)*vec3(.22,.32,.39);
vec3 value=mix(mix(mix(lawn,road,r),mix(pavers,vec3(.056,.212,.16),r),g),
               mix(mix(walk,soil,r),mix(lake,ball,r),g),b);
// Trodden soil beside the South Campus Hall court is dry and pale in the 2025
// and 2026 aerials. Nothing else inside this box is painted as soil.
if(p.x>108.5&&p.x<124.6&&p.y>112.4&&p.y<131.6&&p.y<p.x+9.4){
  float grain=dot(soil,vec3(.333)),trodden=smoothstep(.04,.4,r)*(1.-g);
  value=mix(value,vec3(.36,.272,.182)*(.62+clamp(grain*5.,0.,.8)),trodden);
}
vec3 mottling=texture2D(stoneTex,p*.044).rgb;
float street=r*(1.-g)*(1.-b);
float paving=(1.-r)*(g+b-2.*g*b);
// At the Physics bench and Porter cross path the filtered channels are exclusive
// coverages. Their product would otherwise add both grass and green paint.
bool benchPath=p.x>24.5&&p.x<27.5&&p.y> -39.5&&p.y< -35.;
bool porterCross=p.x> -56.5&&p.x< -19.&&p.y> -28.&&p.y< -12.5;
if((benchPath||porterCross)&&b==0.&&r*g>0.){
  street=r;
  paving=g;
  value=road*street+pavers*paving+lawn*max(0.,1.-street-paving);
}
float outside=street+.76*paving;

float exposure=max(wetness,snowpack)>.001?skyExposure(vPoint):1.;
float baseWet=wetness*outside*exposure;
if(baseWet>.005){
  totalEmissiveRadiance+=baseWet*glints(viewDir,vObjectNormal,wave,mottling.r,road.r);
}
float dusting=clamp(1.-water-.867*street-.526*paving,0.,1.);
vec3 coat=mix(value*(1.-.37*baseWet),vec3(.89,.92,.96),snowpack*exposure*min(1.,dusting*(.805+.516*mottling.g)));
diffuseColor.rgb=coat*(.88+.19*mottling);
#ifndef NIGHT_LIGHTS
totalEmissiveRadiance+=(diffuseColor.rgb+.049)*poolAt(vPoint)*1.17*vec3(1.,.695,.392);
#endif
`
type Tex=Record<string,T.Texture>
import {SurfaceStage} from './things/surface-weather-layer/shader.ts'
import {TurfStage} from './things/lawn-grass-system/stage.ts'
import {WorldFinishes} from './things/material-library/world.ts'
export class Graphics {
  private paving=Object.assign(new T.UniformsGroup().setName('Paving'),{packedData:surveys.data})
  followMask=new Mask()
  finishes=new WorldFinishes()
  surfaceStage=new SurfaceStage()
  turfStage=new TurfStage()
  textures:Tex={}
  time={value:0}
  junctionLens={value:new Float32Array(198).fill(-1)}
  inside={value:0}
  air=new Air()
  lights=new LightPool()
  walls!:T.MeshLambertMaterial
  poster=new Signs()
  sky!:T.Mesh
  loader=new T.TextureLoader()
  async load(renderer?:T.WebGLRenderer){
    const names=['cement','wall','bark','gravel','sky','lawn','asphalt','walk','pavers','earth','canopy','oak','weave','counter','terrazzo','signs','wear','posters']
    await Promise.all([this.poster.load(),...names.map(async(name)=>{
      const t=await loadSheet(name,URL_BASE,renderer)??await steadyImage(URL_BASE+name+'.webp',url=>this.loader.loadAsync(url))
      t.colorSpace=T.SRGBColorSpace
      t.wrapS=t.wrapT=T.RepeatWrapping
      t.anisotropy=['pavers','walk','asphalt'].includes(name)?8:4
      this.textures[name]=t
    })])
    // Leave room for the lighting, frost and ice maps on 16-unit GPUs.
    const t=this.textures
    t.finishMaps=surfaceLayers(t.weave,t.counter,t.terrazzo,t.bark)
    t.pavingMaps=surfaceLayers(t.asphalt,t.pavers,t.walk)
    for(const name of ['weave','counter','terrazzo','bark','asphalt','pavers','walk'])delete t[name]
    this.textures.commons=commonsTexture()
    this.air.reflectionMap.value=this.textures.sky
    this.walls=Object.assign(this.material(),{fixturesOnly})
    this.sky=firmament(this.air,this.textures.sky,this.time)
  }
  material(finish?:T.Texture|'bark',interior?:ReturnType<LightPool['acquire']>){
    const control=finish==='bark'?undefined:finish
    const faces=finish==='bark'?surfaceSetup+barkFinish:surface
    const m=new T.MeshLambertMaterial({vertexColors:!control,side:T.FrontSide})
    if(control)Object.assign(m,{uniformsGroups:[this.paving]})
    if(interior)Object.assign(m,{roomFinishes})
    const mask=control&&fieldMask(m,control)
    const t=this.textures
    m.customProgramCacheKey=()=>control?'fields':interior?'rooms':'built'
    m.onBeforeCompile=s=>{
      const un:Tex={oakTex:t.oak,finishMaps:t.finishMaps,stoneTex:t.cement,brickTex:t.wall,streetTex:t.gravel,skyTex:t.sky,labelsTex:t.signs,artTex:t.posters}
      if(control)Object.assign(un,{commonsTex:t.commons,pavingMaps:t.pavingMaps,grassTex:t.lawn,earthTex:t.earth,wearTex:t.wear})
      for(const [k,v] of Object.entries(un))s.uniforms[k]={value:v}
      if(mask)s.uniforms.maskTex=mask
      s.uniforms.followLens=this.followMask.lens
      s.uniforms.followHead=this.followMask.subject
      s.uniforms.followPrevious=this.followMask.previous
      s.uniforms.followFootprint=this.followMask.footprint
      s.uniforms.skyTex=this.air.reflectionMap
      if(interior)Object.assign(s.uniforms,interior.uniforms)
      s.uniforms.junctionLens=this.junctionLens;s.uniforms.time=this.time;s.uniforms.inside=this.inside
      Object.assign(s.uniforms,this.air.uniforms)
      s.vertexShader=vertexHeader+s.vertexShader.replace('#include <project_vertex>',vertexMain+'\n#include <project_vertex>')
      // Preserve the low haze along streets while letting the upper storeys
      // of Waterloo's skyline drop out much more gradually with distance.
      if(!interior&&!control)s.vertexShader=s.vertexShader.replace('#include <fog_vertex>',`
        #include <fog_vertex>
        #ifdef USE_FOG
          float elevation=max(0.,vPoint.y-min(cameraPosition.y,8.));
          vFogDepth*=.445+.555/(1.+.068*elevation);
        #endif`)
      const exterior='fixturesOnly' in s&&s.fixturesOnly?fixtureShader:faces
      const room='roomFinishes' in s&&s.roomFinishes?('instancing' in s&&s.instancing?furnitureShader:roomShader):surface
      s.fragmentShader=maskHeader+shared+(interior?roomInputs:precipitation)+'\n'+(control?surveys.header+pavingMaps+mallShader:'')+s.fragmentShader
        .replace('#include <color_fragment>','#include <color_fragment>\n'+maskFragment+(control?ground:interior?room:exterior+raisedPaving))
        .replace('#include <opaque_fragment>',(interior?roomShade:control?'':`
          if(twilight>.001){
            #ifndef NIGHT_LIGHTS
            float outdoorLight=poolAt(vPoint);
            outgoingLight+=diffuseColor.rgb*outdoorLight*vec3(.758,.507,.308)*(.67+.33*n.y);
            #endif
            if(m==15.)outgoingLight+=diffuseColor.rgb*twilight*.425;
          }`)+'\n#include <opaque_fragment>')
    }
    this.finishes?.track(m,control?'fields':interior?'rooms':'built')
    this.surfaceStage?.track(m,interior?'rooms':!!control)
    if(this.air)receiver(this.air,m,'surface')
    if(control)wetReceiver(this,m)
    if(control)this.turfStage?.track(m)
    Object.assign(m,{cityFinish:control?'terrain':interior?'inside':finish==='bark'?'bark':'walls'})
    rigidSurface(m)
    if(finish==='bark'){
      const key=m.customProgramCacheKey
      m.customProgramCacheKey=()=>'bark-'+key()
    }
    m.shadowSide=control?T.FrontSide:T.DoubleSide
    return m
  }
}
