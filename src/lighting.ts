import * as T from 'three'
import {picture} from './connection.ts'
import type {Room} from './room.ts'

export const roomInputs=`
uniform sampler2D lightAtlas;
uniform vec4 roomBasis,roomExtents,roomSize;
vec2 roomUv(vec2 point) {
  vec2 t=point-roomBasis.xy;
  vec2 local=mat2(roomBasis.z,roomBasis.w,-roomBasis.w,roomBasis.z)*t;
  vec2 uv=(local-roomExtents.xy)*roomExtents.zw;
  return vec2(uv.x,1.-uv.y);
}`
export const roomShade=`
// The three channels are diffuse irradiance, low-level visibility and the
// distribution of emitters in ceiling space. Project the latter through the
// reflected view vector to retain parallax on polished floors.
vec2 uvRoom=roomUv(vPoint.xz);
vec3 probe=texture2D(lightAtlas,uvRoom).rgb;
float height=vPoint.y-roomSize.x;
float below=1.-smoothstep(.04,1.06,height);
float pool=clamp(probe.r*1.076,0.,1.);
#ifdef NIGHT_LIGHTS
// A map has no per-emitter channels. Once its room is bound the red channel
// is superseded in full. Green visibility and blue ceiling detail survive.
pool*=1.-roomSize.w;
#endif
float ao=probe.g*(.102+.723*below);
float up=max(0.,n.y);
float art=step(abs(m-15.),.1)+step(abs(m-24.),.1);
float lighting=step(abs(m-8.),.1);
float facing=clamp(.91+.13*n.y,.68,1.);
float retail=roomSize.z;
float daylight=smoothstep(.727,1.,1.-uvRoom.y)*retail*(1.-twilight);
vec3 localLamp=mix(vec3(.905,.898,.853),vec3(1.158,1.017,.842),retail);
vec3 bounce=(.19+pool*.514+twilight*(.172+.134*pool))*localLamp*facing*(1.-roomSize.w)+daylight*vec3(.037,.079,.172);
// Open sky tints whatever faces up. A satin basin indoors takes the colour
// of the room's lamps instead, so most of that tint is taken out.
if(m==180.)outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.299,.587,.114))),.85);
vec3 lit=diffuseColor.rgb*bounce+outgoingLight*(.516+pool*.328+daylight*.229);
lit*=1.-mix(.61,.792,up)*ao;
lit*=.925+.075*smoothstep(.075,.538,height);
float above=roomSize.y-height;
if(m!=8.&&n.y>.7&&above>.36){
  vec3 aim=vPoint+reflected*(above/max(.051,reflected.y));
  vec2 uv=roomUv(aim.xz);
  float valid=step(0.,min(uv.x,uv.y))*step(max(uv.x,uv.y),1.);
  float glossy=m==55.||m==56.?.771:m==41.?.562:m==27.||m==35.||m==14.||m==11.?1.:m==180.?.42:m==6.||m==38.||m==25.||m==26.||m==17.||m==78.?.32:.016;
  float softness=1.+(1.-glossy)*.71;
  vec3 ref=textureLod(lightAtlas,uv,softness).rgb;
  float shine=ref.b*ref.b*.83+.096*ref.r;
  #ifdef NIGHT_LIGHTS
  if(roomSize.w>.5)shine=ref.b*ref.b*.83*nightLens(aim,1,1.5).a;
  #endif
  lit+=localLamp*valid*shine*glossy*(.612+.694*fresnel);
}
if(m==14.||m==11.||m==35.||m==27.){
  float band=pow(.5+.5*cos(reflected.x*6.1+reflected.z*8.64),8.);
  lit+=(.032+.24*band)*vec3(1.,.91,.755)*pool;
}
if(m==180.){
  // Brushed sheet draws the lamps overhead into a streak across its grain.
  // The streak slides over the pressing as the viewer walks past.
  vec3 along=normalize(vAcross-n*dot(vAcross,n));
  vec3 half_=normalize(viewDir+vec3(0.,1.,0.));
  float off=dot(along,half_);
  float streak=pow(max(0.,1.-off*off),20.)*max(0.,dot(n,half_));
  lit+=(.03+.2*streak)*vec3(1.,.955,.875)*pool;
}
#ifdef NIGHT_LIGHTS
if(m==8.)lit+=faceLamp.rgb*.92;
#else
if(m==8.)lit+=diffuseColor.rgb*.92;
#endif
outgoingLight=mix(lit,outgoingLight,.25*art+.13*lighting);
`

// The room texture is immutable. Both the environment and fixture queries
// read its red channel. Request a CPU canvas for the first read to avoid
// stalling on queued draws, then share just those bytes for the image lifetime.
const roomMaps=new WeakMap<HTMLImageElement,{red:Uint8Array,width:number,height:number}>()
export function sampleRoomLight(image:HTMLImageElement,u:number,v:number){
  let pixels=roomMaps.get(image)
  if(!pixels){
    const {width,height}=image,canvas=document.createElement('canvas')
    canvas.width=width;canvas.height=height
    const ctx=canvas.getContext('2d',{willReadFrequently:true})!
    ctx.drawImage(image,0,0)
    const {data}=ctx.getImageData(0,0,width,height)
    const red=new Uint8Array(width*height)
    for(let i=0;i<red.length;i++)red[i]=data[4*i]
    pixels={red,width,height}
    roomMaps.set(image,pixels)
  }
  const x=Math.floor(u*pixels.width),y=Math.floor(v*pixels.height)
  return (pixels.red[y*pixels.width+x]??0)/255
}

const neutral=new T.DataTexture(new Uint8Array([91,10,1,255]),1,1)
neutral.needsUpdate=true
type RecordMap={used:number,refs:number,sampler:{value:T.Texture},ready:Promise<void>}
export const roomResponses=new WeakMap<Room,T.Vector4>()
export class LightPool {
  maps=new Map<string,RecordMap>()
  epoch=0
  loader=new T.TextureLoader()
  reserve(key:string){
    let entry=this.maps.get(key)
    if(!entry){
      const sampler={value:neutral as T.Texture}
      const ready=picture(this.loader,'/assets/lights/'+key+'.webp',true).then(tex=>{
        if(!this.maps.has(key)||this.maps.get(key)?.sampler!==sampler){tex.dispose();return}
        tex.colorSpace=T.NoColorSpace
        tex.anisotropy=2
        sampler.value=tex
      }).catch(e=>{
        if(this.maps.get(key)?.sampler===sampler)this.maps.delete(key)
        throw e
      })
      void ready.catch(()=>{})
      entry={used:0,refs:0,sampler,ready}
      this.maps.set(key,entry)
    }
    entry.used=++this.epoch;entry.refs++
    let held=true
    const release=()=>{
      if(!held)return
      held=false
      entry.refs--
      if(this.maps.size<=24)return
      const unused=[...this.maps].filter(([,m])=>!m.refs).sort((a,b)=>a[1].used-b[1].used)
      for(const [k,rec] of unused.slice(0,this.maps.size-24)){
        this.maps.delete(k)
        if(rec.sampler.value!==neutral)rec.sampler.value.dispose()
      }
    }
    return {sampler:entry.sampler,release,ready:entry.ready}
  }
  acquire(r:Room){
    const entry=this.reserve(r.l.b.id+'_'+r.level)
    const [x,z]=r.origin,[x0,z0,x1,z1]=r.bounds,angle=r.yaw
    const uniforms={
      lightAtlas:entry.sampler,
      roomBasis:{value:new T.Vector4(x,z,Math.cos(angle),Math.sin(angle))},
      roomExtents:{value:new T.Vector4(x0,z0,1/(x1-x0),1/(z1-z0))},
      roomSize:{value:new T.Vector4(r.y,r.h,+!!r.l.b.shop,0)}
    }
    roomResponses.set(r,uniforms.roomSize.value)
    return {uniforms,release:entry.release,ready:entry.ready}
  }
}
