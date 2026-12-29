// UV units are one surveyed bay and one storey. The same wall appears in
// the street-level model and in the skyline batch. Fade subpixel detail to
// the mean window coverage instead of sparkling along the distant roofline.
export const BRICK_BAY=90,PRECAST_BAY=91,DARK_BAY=92,GLAZED_BAY=93,
  RIBBON_BAY=94,HOUSE_BAY=95,OFFICE_BAY=96,SMALL_BAY=97,PARKING_BAY=98
export const cityWindows=`
  vec2 bay=floor(p),unit=fract(p);
  bool brick=m==90.||m==94.||m==95.||m==97.;
  bool tall=m==92.||m==93.;
  bool park=m==98.;
  vec2 opening=m==90.?vec2(.536,.506):m==91.?vec2(.558,.495):
               m==92.?vec2(.803,.684):m==93.?vec2(.877,.765):
               m==94.?vec2(.958,.416):m==95.?vec2(.457,.473):
               m==96.?vec2(.952,.579):park?vec2(.928,.662):vec2(.43,.416);
  vec2 fw=max(vec2(.002),fwidth(p));
  vec2 pixel=min(vec2(.41),fw*.549);
  float centre=tall?.556:park?.523:.57;
  vec2 xy=unit-vec2(.5,centre),diff=abs(xy)-opening*.5;
  vec2 coverage=1.-smoothstep(-pixel,pixel,diff);
  vec2 edge=1.-smoothstep(-pixel,pixel,diff+vec2(.022,.023));
  float reveal=coverage.x*coverage.y;
  float glassMask=edge.x*edge.y;
  float faraway=smoothstep(.195,.684,max(fw.x,fw.y));
  float seed=noise21(bay),shade=noise21(bay.yx+vec2(172.,31.));
  vec2 metres=vec2(dot(vPoint.xz,vec2(n.z,-n.x)),vPoint.y);
  vec3 wall=tint;
  if(m==95.&&p.y<0.){
    float clapboard=fract(vPoint.y*7.14);
    wall*=.74+.24*smoothstep(.0,.125,clapboard)+.06*clapboard;
  }else if(brick){
    wall*=texture2D(brickTex,metres*.26).rgb*1.97;
  }else{
    float line=1.-smoothstep(-pixel.y,pixel.y,.017-min(unit.y,1.-unit.y));
    float seam=1.-smoothstep(-pixel.x,pixel.x,.008-min(unit.x,1.-unit.x));
    wall*=.721+.281*line*seam+.035*(seed-.5);
  }
  float rail=1.-smoothstep(-pixel.y,pixel.y,abs(xy.y+opening.y*.167)-.009);
  float bar=1.-smoothstep(-pixel.x,pixel.x,abs(xy.x-(tall?.097:0.))-.009);
  float dividers=park?0.:max(rail,bar);
  vec3 frame=(m==92.||m==94.)?vec3(.038,.043,.045):
             m==95.?vec3(.68,.633,.526):vec3(.332,.357,.36);
  vec3 sky=reflection(reflected+vec3((shade-.5)*.026,(seed-.5)*.017,0.));
  vec3 reflectionCol=sky*(.23+.315*fresnel)*vec3(.72,.916,1.)*(.78+.30*shade);
  float blind=step(.53,seed)*smoothstep(.3+.568*shade,.329+.568*shade,unit.y);
  float curtain=(1.-step(.167,seed))*step(.184+.139*seed,abs(xy.x));
  float fold=.798+.202*sin(unit.x*64.+shade);
  vec3 interior=mix(vec3(.022,.035,.046),vec3(.236,.211,.157),blind);
  interior=mix(interior,vec3(.224,.204,.179)*fold,curtain);
  if(park){
    interior=vec3(.016,.019,.021)+.016*seed;
    reflectionCol*=.071;
    frame=vec3(.16,.161,.15);
  }
  vec3 lamp=mix(vec3(1.,.54,.205),vec3(.957,.846,.643),shade);
  float occupied=park?.105:step(tall?.578:.653,seed)*(.223+.5*shade);
  float shades=(.54+.46*unit.y)*(1.-.68*blind)*(1.-.26*curtain);
  totalEmissiveRadiance+=nightWindow(faceLamp,occupied)*lamp*mix(glassMask*(1.-dividers)*shades,.54*opening.x*opening.y,faraway);
  vec3 windowCol=mix(interior,frame,dividers);
  vec3 fine=mix(mix(wall,frame,reveal),windowCol,glassMask);
  float share=opening.x*opening.y;
  vec3 average=mix(wall,park?vec3(.024):vec3(.081,.087,.092),share);
  diffuseColor.rgb=mix(fine,average,faraway);
  totalEmissiveRadiance+=reflectionCol*mix(glassMask*(1.-dividers),share*.9,faraway);
`
