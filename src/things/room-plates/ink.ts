import {Color,DataTexture,FloatType,RGBAFormat,Vector4,type Material} from 'three'
import type {atlas,Ink} from './print.ts'
import {caption,type Turn} from './layout.ts'
import type {Mark} from './floor.ts'
import type {panelFace} from './maps.ts'
type Atlas=Awaited<ReturnType<typeof atlas>>
type Face={art?:ReturnType<typeof panelFace>,ink:Ink[],icon:number}
const turns:Turn[]=['straight','right','u-right','u-left','left']
export function lettering(text:Atlas,m:Mark,turn:Turn='straight',code='DC',level=1):Face{
  const {kind}=m
  if(kind==='paper'||kind==='department'){
    const paper=kind==='paper',ink:Ink[]=[]
    const width=(s:string,size:number)=>[...s].reduce((w,c)=>w+(c===' '?8:text.glyph(c).width*size+2),-2)
    const {lines,cap}=caption(m.text,'DC',paper,width)
    for(const [i,line] of lines.entries()){
      let x=-width(line,cap)/2
      const y=paper?(lines.length===1?-52:-74+44*i):lines.length===1?0:-20+i*40
      for(const c of line){
        if(c===' '){x+=8;continue}
        const {width:w,height:h,tile}=text.glyph(c)
        ink.push({box:new Vector4(x,y-h*cap/2,w*cap,h*cap),tile})
        x+=w*cap+2
      }
    }
    if(paper&&m.face?.via){
      const cap=12
      let x=-width(m.face.via,cap)/2
      for(const c of m.face.via){
        if(c===' '){x+=8;continue}
        const {width:w,height:h,tile}=text.glyph(c)
        ink.push({box:new Vector4(x,86-h*cap/2,w*cap,h*cap),tile})
        x+=w*cap+2
      }
    }
    return {icon:paper?10+turns.indexOf(turn):0,ink}
  }
  const icon=kind==='stair'?1:kind==='lift'?3:kind!=='washroom'?0:
    m.text==='1934'||m.text==='1921'?4:m.text==='1935'||m.text==='1920'?5:2
  const header=m.face?(kind==='stair'?code+' LEVEL '+level:code):kind==='stair'?'DC LEVEL 1':icon===4?'DC MEN':icon===5?'DC WOMEN':m.text==='1925'||m.text==='1926'?'DC ALL-GENDER':kind==='washroom'?'DC WASHROOM':kind==='lift'?'DC LIFT':'DC'
  return {icon,ink:text.compose(header,m.text,!!icon)}
}

// Two RGBA texels per measured glyph. The instance selects a row, keeping
// every run independent without allocating a texture or program per sign.
export function table(faces:Face[]){
  const count=Math.max(1,...faces.map(f=>f.ink.length)),width=count*2+1
  const data=new Float32Array(width*faces.length*4)
  faces.forEach(({art,icon,ink},i)=>{
    const offset=i*width*4
    data.set([art?.page??-1,...(art?.disc??[0,0]),icon],offset)
    if(art?.elbow)data.set([...art.elbow,...art.rotation],offset+4)
    ink.forEach(({box,tile},j)=>{box.toArray(data,offset+4+j*8);tile.toArray(data,offset+8+j*8)})
  })
  const texture=new DataTexture(data,width,faces.length,RGBAFormat,FloatType)
  texture.needsUpdate=true
  return {texture,count}
}

const board=`
  vec4 route=texelFetch(dcFaces,ivec2(1,dcRow),0);
  vec2 mm=uvFace*vec2(900.,720.);
  vec2 source=uvFace;
  if(meta.x<4.&&mm.x>138.&&mm.x<755.&&mm.y<588.){
    vec2 d=mm-vec2(450.,300.);
    vec2 rotated=mat2(route.z,-route.w,route.w,route.z)*d;
    source+=(rotated-d)/vec2(900.,720.);
  }
  vec2 uv=clamp((4.+source*1016.)/1024.,vec2(.004),vec2(.996));
  vec4 mask=meta.x<4.||meta.x>=8.?texture(dcFloor,uv):texture(dcDirectory,uv);
  float ink=mask[int(mod(meta.x,4.))];
  bool campus=meta.x>=8.;
  bool plan=meta.x<4.||campus;
  vec3 pigment=ivory;
  if(plan){
    if(mm.y<260.&&mm.x<132.||mm.y>595.&&mod(mm.x-30.,290.)<48.||mm.x>743.&&mm.y<180.)
      pigment=gold;
    if(mm.y>590.&&mm.y<600.)pigment=gold;
    if(mm.y>430.&&mm.y<507.&&mm.x<134.)pigment=ivory;
  }else if(mm.y<90.||mod(mm.x-30.,430.)<28.)pigment=gold;
  diffuseColor.rgb=mix(diffuseColor.rgb,pigment,ink);
  if(plan){
    vec2 point=vec2(450.,300.)+meta.yz*vec2(1.,-1.);
    float d=length(mm-point);
    float leader=campus?seg(mm,vec2(191.,672.),vec2(226.,580.)):seg(mm,vec2(32.,511.),vec2(135.,511.));
    leader=min(leader,seg(mm,campus?vec2(226.,580.):vec2(135.,511.),route.xy));
    leader=min(leader,seg(mm,route.xy,point));
    float aa=max(.3,.5*length(fwidth(mm)));
    diffuseColor.rgb=mix(diffuseColor.rgb,ivory,1.-smoothstep(9.-aa,9.+aa,d));
    diffuseColor.rgb=mix(diffuseColor.rgb,red,1.-smoothstep(-aa,aa,min(d-6.,leader-1.)));
  }`

const symbols=`
  float stroke=1000.;
  vec2 q=mm+vec2(88.,0.);
  if(meta.w==1.){
    for(int i=0;i<4;i++){
      vec2 p=vec2(-16.,16.)+vec2(8.,-8.)*float(i);
      stroke=min(stroke,seg(q,p,p+vec2(8.,0.))-1.7);
      stroke=min(stroke,seg(q,p+vec2(8.,0.),p+vec2(8.,-8.))-1.7);
    }
  }
  if(meta.w==2.){
    for(int i=-1;i<=1;i+=2){
      vec2 p=q-vec2(9.*float(i),0.);
      stroke=min(stroke,length(p-vec2(0.,-15.))-3.6);
      stroke=min(stroke,seg(p,vec2(0.,-7.),vec2(0.,4.))-3.2);
      for(int j=-1;j<=1;j+=2){
        float side=float(j);
        stroke=min(stroke,seg(p,vec2(2.*side,-8.),vec2(6.*side,2.))-1.5);
        stroke=min(stroke,seg(p,vec2(2.*side,3.),vec2(3.*side,17.))-1.65);
      }
    }
  }
  if(meta.w==4.||meta.w==5.){
    stroke=min(stroke,length(q-vec2(0.,-15.))-3.8);
    stroke=min(stroke,seg(q,vec2(0.,-7.),vec2(0.,4.))-4.);
    if(meta.w==5.)stroke=min(stroke,max(abs(q.x)-6.-.35*q.y,abs(q.y)-7.));
    for(int j=-1;j<=1;j+=2){
      float side=float(j);
      stroke=min(stroke,seg(q,vec2(3.*side,-8.),vec2(10.*side,3.))-2.);
      stroke=min(stroke,seg(q,vec2(3.*side,3.),vec2(3.*side,17.))-2.);
    }
  }
  if(meta.w==3.){
    for(int i=-1;i<=1;i+=2){
      vec2 p=(q-vec2(9.*float(i),0.))*float(i);
      stroke=min(stroke,seg(p,vec2(0.,-14.),vec2(0.,14.))-1.75);
      stroke=min(stroke,seg(p,vec2(0.,-14.),vec2(6.,-6.))-1.75);
      stroke=min(stroke,seg(p,vec2(0.,-14.),vec2(-6.,-6.))-1.75);
    }
  }
  if(meta.w>=10.){
    vec2 p=mm-vec2(0.,50.);
    p.y+=sin(p.x*.18+0.731);
    if(meta.w==14.||meta.w==13.)p.x=-p.x;
    vec2 tip=vec2(60.,0.);
    if(meta.w==10.){
      p=vec2(-p.y,p.x);
      tip.x=40.;
      stroke=min(stroke,seg(p,vec2(-40.,0.),tip)-4.);
    }else if(meta.w==12.||meta.w==13.){
      stroke=min(stroke,seg(p,vec2(-32.,35.),vec2(-32.,-12.))-4.);
      stroke=min(stroke,seg(p,vec2(-32.,-12.),vec2(28.,-12.))-4.);
      p=vec2(p.y,p.x-28.);
      tip.x=35.;
      stroke=min(stroke,seg(p,vec2(-12.,0.),tip)-4.);
    }else stroke=min(stroke,seg(p,vec2(-60.,0.),tip)-4.);
    stroke=min(stroke,seg(p,tip-vec2(30.,18.),tip)-4.);
    stroke=min(stroke,seg(p,tip-vec2(30.,-18.),tip)-4.);
  }
  float aa=max(.25,.45*length(fwidth(mm)));
  coverage=max(coverage,1.-smoothstep(-aa,aa,stroke));`

export function printFace(m:Material,model:string,glyphs:DataTexture,data:ReturnType<typeof table>,images:DataTexture[],fg=0xfffaf0){
  const old=m.onBeforeCompile,key=m.customProgramCacheKey,large=model==='panel'
  const dimensions=model==='paper'?'279.,216.':model==='strip'?'600.,120.':'232.,114.'
  m.customProgramCacheKey=()=>key.call(m)+'-dc-'+model+'-'+data.count
  m.onBeforeCompile=(shader,renderer)=>{
    old.call(m,shader,renderer)
    Object.assign(shader.uniforms,{dcFloor:{value:images[0]},dcDirectory:{value:images[1]??images[0]},dcGlyphs:{value:glyphs},
      dcFaces:{value:data.texture},ivory:{value:new Color(model==='paper'?0x182126:fg)},
      gold:{value:new Color(0xffcc54)},red:{value:new Color(0xba272d)}})
    shader.vertexShader='varying vec2 uvFace; flat out int dcRow;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nuvFace=uv;dcRow=gl_InstanceID;')
    shader.fragmentShader=`varying vec2 uvFace; flat in int dcRow;
      uniform vec3 ivory,gold,red;
      uniform highp sampler2D dcFaces,dcFloor,dcDirectory,dcGlyphs;
      float seg(vec2 p,vec2 a,vec2 b){
        return length(p-a-(b-a)*clamp(dot(p-a,b-a)/dot(b-a,b-a),0.,1.));
      }
    `+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
      if(uvFace.x>=0.){
        vec4 meta=texelFetch(dcFaces,ivec2(0,dcRow),0);
        ${large?board:`
        vec2 mm=(uvFace-.5)*vec2(${dimensions});
        float coverage=0.;
        for(int i=0;i<${data.count};i++){
          vec4 box=texelFetch(dcFaces,ivec2(1+2*i,dcRow),0);
          if(box.z<=0.)break;
          vec4 tile=texelFetch(dcFaces,ivec2(2+2*i,dcRow),0);
          vec2 q=(mm-box.xy)/box.zw,st=tile.xy+q*tile.zw;
          float mip=clamp(log2(max(length(dFdx(st)),length(dFdy(st)))),0.,2.);
          if(all(greaterThanEqual(q,vec2(-.1)))&&all(lessThanEqual(q,vec2(1.1))))
            coverage=max(coverage,textureLod(dcGlyphs,st/512.,mip).r);
        }
        ${symbols}
        ${model==='paper'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.905,.871,.738),.76);':''}
        diffuseColor.rgb=mix(diffuseColor.rgb,ivory,coverage);`}
      }
      #include <roughnessmap_fragment>`)
  }
}
