import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {STONE,PAINT,PLASTER,type Batch,type V} from './mesh.ts'
import {clamp,type Pt,type Ring} from './geo.ts'
import {alLocal,alWorld} from './arts-plan.ts'
import type {Grade} from './height.ts'
import type {CampusProps} from './site.ts'

// Three curved flights of three stone steps climb from the library walk to the
// north door of Arts Lecture Hall. One flight from tools/arts-steps.py stands
// three times. Positions are from the city's spring 2026 10 cm image and the
// count of risers from an April 2025 photograph. Heights are inferred.
// See tools/world/findings/sector-0_1-model/README.md.
export const stepsAsset='arts-steps.glb'
// Centre line of the west flight, read by the Blender script too.
export const bend:Pt[]=[[-8.827,97.5],[-9.07,98],[-9.312,98.5],[-9.554,99],[-9.796,99.5],[-10.035,100],[-10.271,100.5],[-10.503,101],[-10.73,101.5],[-10.942,102],[-11.137,102.5],[-11.316,103],[-11.48,103.5],[-11.615,104],[-11.705,104.5],[-11.742,105],[-11.726,105.5],[-11.667,106],[-11.576,106.5],[-11.466,107],[-11.339,107.5],[-11.184,108],[-10.994,108.5],[-10.784,109],[-10.572,109.5],[-10.363,110],[-10.151,110.5],[-9.935,111],[-9.717,111.5],[-9.497,112],[-9.274,112.5],[-9.05,113],[-8.825,113.5],[-8.6,114]]
export const flights=[0,2.47,5.04] as const // metres east of the west flight
export const foot=4.3,riser=.975/9,tread=.5,half=tread*1.5
const lift=riser*3
// The flights stop against a kerb at each end. The south one is the edge of the
// walk along the building, the north one meets the sloping paving of the quad.
export const north=98.6,south=-22.1,kerb={w:.42,proud:.012} as const
const ease=(t:number)=>{t=clamp(t,0,1);return t*t*(3-2*t)}

// The grade probes each segment at every grid sample and again on
// either side of it for the normal. Keep the same rounded hypot squared.
// Recheck the vector each time because the survey points are mutable.
const lengths:{u:number,v:number,squared:number}[]=[]
// Distance uphill of a flight's centre line.
export function across(x:number,z:number){
  let best=Infinity,out=0
  for(let i=1;i<bend.length;i++){
    const a=bend[i-1][0],b=bend[i-1][1],u=bend[i][0]-a,v=bend[i][1]-b
    let segment=lengths[i]
    if(!segment||segment.u!==u||segment.v!==v){
      const l=Math.hypot(u,v)
      segment=lengths[i]={u,v,squared:l*l}
    }
    let t=((x-a)*u+(z-b)*v)/segment.squared
    t=clamp(t,i===1?-Infinity:0,i===bend.length-1?Infinity:1)
    const e=x-a-u*t,f=z-b-v*t,q=e*e+f*f
    if(q<best){best=q;out=Math.sqrt(q)*Math.sign(e*v-f*u)}
  }
  return out
}
// Where the west flight's centre line crosses a northing.
export function stepLine(z:number){
  let i=1
  while(i<bend.length-1&&z>bend[i][1])i++
  const [a,b]=bend[i-1],[c,d]=bend[i]
  return a+(c-a)*(z-b)/(d-b)
}
const offsets=(x:number,z:number)=>flights.map(o=>across(x-o,z))
// Even slope underfoot, within half a riser of every tread.
const smooth=(t:number[])=>foot+lift*t.reduce((s,t)=>s+clamp((t+half+tread/2)/(tread*3),0,1),0)
// Level the paving is laid at, hidden below the stones where it climbs.
const bed=(t:number[])=>foot+lift*t.reduce((s,t)=>s+clamp((t+.35)/.95,0,1),0)
// Metres inside the two kerbs.
const within=(x:number,z:number)=>Math.min(z-north,alLocal(x,z)[0]*-1+south)
const limits:[number,number,number,number]=[-17,96,1.5,116.5]
const inBox=(x:number,z:number)=>x>limits[0]&&x<limits[2]&&z>limits[1]&&z<limits[3]
const west=-half-tread/2,blend=2.4
// Finished level of the tread, landing or kerb-side paving at a point.
export function stepTop(x:number,z:number){
  if(!inBox(x,z)||within(x,z)<0)return
  const t=offsets(x,z)
  if(t[0]<-half||t[2]>half)return
  return foot+riser*t.reduce((s,t)=>s+clamp(Math.floor((t+half)/tread)+1,0,3),0)
}
export function stepWalk(x:number,z:number){
  const d=within(x,z)
  if(!inBox(x,z)||d<-kerb.w/2)return
  const t=offsets(x,z)
  if(t[0]<west||t[2]>half)return
  // The outer half of a kerb is stone only as far as the kerb is drawn.
  if(d<0&&t[0]<-half-.2)return
  // The landing is level right up to the kerb, which is walked as a riser.
  const y=smooth(t),top=sideLevel(x,z,t,0),step=y+(top-y)*onKerb(d,top-y)
  // Outside the first and last risers the paving itself climbs to the kerb.
  const edge=clamp(Math.min(t[0]-west,half-t[2])/.25,0,1)
  return edge<1?step+(y+(sideLevel(x,z,t)-y)*beside(d)-step)*(1-edge):step
}
// A kerb is climbed over a run as long as its rise, centred on its inner face,
// so the feet are off the drawn stone only within half that run of the face.
export const kerbRun=(rise:number)=>Math.max(Math.abs(rise),.04)
const onKerb=(d:number,rise:number)=>{const run=kerbRun(rise);return clamp((kerb.w/2+run/2-d)/run,0,1)}
// Stones, landings and kerbs. Nothing grows here.
export function onArtsSteps(x:number,z:number,past=.12){
  if(!inBox(x,z)||within(x,z)<-kerb.w/2-past)return false
  const t=offsets(x,z)
  return t[0]>-half-past&&t[2]<half+past
}
export const stepGrade:Grade={
  box:limits,
  at(x,z,y){
    if(!inBox(x,z))return y
    const t=offsets(x,z),d=within(x,z)
    const out=Math.max((west-t[0])/blend,(t[2]-half)/blend,-d/(z<105?blend:1.9),0)
    if(out>=1)return y
    const w=1-ease(out)
    const level=d<0?sideLevel(x,z,t):bed(t)+(t[0]<west||t[2]>half?(sideLevel(x,z,t)-bed(t))*beside(d):0)
    return y+w*(level-y)
  },
  fine(x,z){
    const t=offsets(x,z)
    return within(x,z)>-1&&t[0]>-2&&t[2]<2?12:3
  }
}
// Outline of the stepped ground, just inside its outer risers.
export const landings:Ring=(()=>{
  const row=bend.filter(p=>p[1]>north-.3),side=(o:number,d:number)=>row.map(([x,z]):Pt=>[x+o+d,z]).filter(p=>within(...p)>-.35)
  return [...side(0,-.4),...side(flights[2],.4).reverse()]
})()
const ends=(from:number,to:number,point:(s:number)=>Pt)=>{
  // Trim the kerb to the stepped width.
  const on:number[]=[]
  for(let s=from;s<=to;s+=.05){const t=offsets(...point(s));if(t[0]>-half-.2&&t[2]<half+.2)on.push(s)}
  return [on[0],on.at(-1)!]
}
export const kerbs=[
  {at:(s:number,o:number):Pt=>[s,north+o]},
  {at:(s:number,o:number):Pt=>alWorld(south+o,-s)}
].map(({at},i)=>{
  const [a,b]=i?ends(-30,0,s=>at(s,0)):ends(-16,2,s=>at(s,0))
  // One even slope, just clear of the highest tread it passes.
  const line=(s:number)=>foot+lift*3*(s-a)/(b-a)
  let up=0
  for(let s=a;s<=b;s+=.02)for(const o of [-.3,0,.3]){
    const t=offsets(...at(s,o)),level=foot+riser*t.reduce((s,t)=>s+clamp(Math.floor((t+half)/tread)+1,0,3),0)
    if(t[0]>-half)up=Math.max(up,level+.026-line(s))
  }
  return {at,a,b,top:(s:number)=>line(clamp(s,a,b))+up}
})
// Paving on the far side of a kerb, flush with it.
function sideLevel(x:number,z:number,t:number[],proud:number=kerb.proud){
  const i=z<105?0:1,y=kerbs[i].top(i?-alLocal(x,z)[1]:x)-proud
  // Past the ends of the kerb it settles to the paving around the steps.
  return y+(smooth(t)-y)*clamp((Math.max(t[2],-t[0])-half-.25)/.8,0,1)
}
// Share of that level kept underfoot, from the kerb down onto the steps.
const beside=(d:number)=>1-clamp((d-.12)/.4,0,1)
function drawKerbs(m:Batch){
  for(const {at,a,b,top} of kerbs){
    const n=Math.round((b-a)/.3),w=kerb.w/2
    const v=(i:number,o:number,drop=0):V=>{
      const s=a+(b-a)*i/n,p=at(s,o);return [p[0],top(s)-drop,p[1]]
    }
    // Wind every face outward whichever way the kerb runs.
    const p=v(0,-w),q=v(1,-w),r=v(0,w),flip=(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2])<0
    const face=(a:V,b:V,c:V,d:V,colour:number,u=0,h=.42,kind=PLASTER)=>flip?m.quad(d,c,b,a,colour,kind,[u,0,u+.3,h]):m.quad(a,b,c,d,colour,kind,[u,0,u+.3,h])
    for(let i=0;i<n;i++){
      const tone=[0xc9c7c0,0xc2c0b9,0xcdcbc4][Math.floor(i/4)%3]
      face(v(i,-w+.015),v(i+1,-w+.015),v(i+1,w-.015),v(i,w-.015),tone,i*.3)
      for(const s of [-1,1]){
        const e=[v(i,s*w,.015),v(i+1,s*w,.015),v(i+1,s*(w-.015)),v(i,s*(w-.015))] as const
        const f=[v(i,s*w,.5),v(i+1,s*w,.5),v(i+1,s*w,.015),v(i,s*w,.015)] as const
        for(const [a,b,c,d] of [e,f])if(s<0)face(a,b,c,d,tone,i*.3);else face(d,c,b,a,tone,i*.3)
      }
      if(i&&i%4===0){
        const g=(o:number,k:number):V=>{const a=v(i,o),b=v(i+1,o),h=.007*k/.3;return [a[0]+(b[0]-a[0])*h,a[1]+.002+(b[1]-a[1])*h,a[2]+(b[2]-a[2])*h]}
        face(g(-w+.01,-1),g(-w+.01,1),g(w-.01,1),g(w-.01,-1),0x67645e,0,.4,PAINT)
      }
    }
    for(const [i,s] of [[0,1],[n,-1]]){
      const c=[v(i,-w,.5),v(i,-w,.015),v(i,w,.015),v(i,w,.5)] as const
      if(s>0)face(c[0],c[1],c[2],c[3],0xc2c0b9);else face(c[3],c[2],c[1],c[0],0xc2c0b9)
    }
  }
}
// Stones past either kerb belong to the paving beyond it.
export function trimFlight(source:T.BufferGeometry,k:number){
  const g=source.index?source.toNonIndexed():source.clone(),p=g.attributes.position,keep:number[]=[]
  for(let i=0;i<p.count;i+=3){
    let x=0,z=0
    for(let j=0;j<3;j++){x+=p.getX(i+j)/3;z+=p.getZ(i+j)/3}
    if(within(x+origin[0]+flights[k],z+origin[1])>-.02)keep.push(i,i+1,i+2)
  }
  return {g,keep}
}
export const origin:Pt=[-11.7,105]
export class ArtsSteps{
  group=new T.Group()
  private material:T.Material
  constructor(site:CampusProps,material:T.Material){
    this.material=material
    site.add(-8,105,m=>drawKerbs(m))
  }
  async load(url='/assets/'+stepsAsset){this.adopt((await new GLTFLoader().loadAsync(url)).scene)}
  adopt(scene:T.Object3D){
    this.group.clear()
    for(const name of ['Flight','FlightFar']){
      const source=(scene.getObjectByName(name) as T.Mesh|undefined)?.geometry
      if(!source)throw Error('Missing '+name)
      const out={position:[] as number[],normal:[] as number[],uv:[] as number[],color:[] as number[]}
      for(const k of flights.keys()){
        const {g,keep}=trimFlight(source,k)
        for(const i of keep){
          const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,c=g.attributes.color
          out.position.push(p.getX(i)+origin[0]+flights[k],p.getY(i)+foot+lift*k,p.getZ(i)+origin[1])
          out.normal.push(n.getX(i),n.getY(i),n.getZ(i));out.uv.push(u.getX(i)+k*.37,u.getY(i)+k*.61)
          out.color.push(c.getX(i),c.getY(i),c.getZ(i))
        }
      }
      const g=new T.BufferGeometry()
      for(const [key,v] of Object.entries(out))g.setAttribute(key,new T.Float32BufferAttribute(v,key==='uv'?2:3))
      g.setAttribute('surface',new T.BufferAttribute(new Uint8Array(out.position.length/3).fill(STONE),1))
      const mesh=new T.Mesh(g,this.material)
      mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;mesh.visible=false
      this.group.add(mesh)
    }
  }
  update(x:number,z:number){
    const d=Math.hypot(x+8,z-105)
    for(const m of this.group.children)m.visible=m.name==='Flight'?d<38:d>=38&&d<420
  }
}
