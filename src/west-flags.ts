import * as T from 'three'
import {inRing,type Pt,type Ring} from './geo.ts'
import type {CampusProps} from './site.ts'
import {bindCloth,type Mast} from './things/wind-field/cloth.ts'

const white=0xf4f2e9,red=0xd6242f,green=0x14623e
const spectrum=[0xcf2934,0xed792e,0xf2cf2e,0x149550,0x2956b6,0x6d397c]
const maple:Ring=[
  [0,.407],[.063,.281],[.135,.326],[.108,.108],[.222,.218],[.243,.159],[.351,.18],[.314,.056],[.367,.034],
  [.184,-.117],[.202,-.182],[.018,-.154],[.027,-.34],[-.027,-.34],[-.018,-.154],[-.202,-.182],
  [-.184,-.117],[-.367,.034],[-.314,.056],[-.351,.18],[-.243,.159],[-.222,.218],[-.108,.108],[-.135,.326],[-.063,.281]
]
function dye(pattern:number,u:number,v:number){
  const x=2*u-1,y=.5-v
  if(pattern===0){
    if(Math.abs(y)>.371)return green
    return inRing(x*1.676,y*1.676,maple)?red:white
  }
  if(pattern===1)return Math.abs(x)>.5||inRing(x,y,maple)?red:white
  if(pattern===2){
    if(Math.abs(y)>.397)return 0x489cc7
    if(y<-.28)return green
    return inRing(x*1.248,y*1.229,maple)?red:white
  }
  // Ontario ensign and the yellow municipal standard at the recreation
  // complex. The shields are simplified to remain legible at street scale.
  if(pattern===4){
    if(x<0&&y>0){
      const a=Math.abs(x+.5),b=Math.abs(y-.25)
      if(a<.057||b<.054)return red
      if(a<.091||b<.079)return white
      const diagonal=Math.abs(.5*a-b)
      if(diagonal<.018)return red
      return diagonal<.046?white:0x273e70
    }
    const d=Math.abs(x-.455)
    if(y>.197||y<-.244||d>.191||y<-.241+4*d*d)return red
    if(y>.046)return d<.031||Math.abs(y-.123)<.026?red:white
    if(y<-.035&&Math.abs(d-.093)<.033||d<.039&&y<-.075)return 0xe5b925
    return green
  }
  if(pattern===5){
    const a=Math.abs(x),ink=0x302e25,gold=0xf9ca21
    if(a>.359||Math.abs(y)>.361)return gold
    if(y>.201)return Math.abs(a-.112)<.078&&Math.abs(y-.274)<.058?ink:gold
    if(y<-.274)return Math.abs(y+.324-1.141*a*a)<.028?ink:gold
    if(a>.183)return a<.266+.046*Math.cos(47*y)&&y>-.218?ink:gold
    if(y<-.237+3.86*x*x)return gold
    if(a>.145||y>.157||y<-.201+3.84*x*x||Math.abs(y-.024)<.021)return ink
    if(y<0&&a<.037||y>.082&&Math.abs(a-.077)<.035)return ink
    return gold
  }
  if(pattern===6){
    // St. Jerome's standard, reduced to the field and shield at this scale.
    const d=Math.abs(x)
    if(d>.293||y>.351||y<-.366+3.77*x*x)return white
    if(y<-.307+3.71*x*x||d>.254||y>.312)return 0xf2bd34
    if(Math.abs(.123-.76*d-y)<.068)return white
    return green
  }
  const side=u+.5*Math.abs(y)
  if(side<.282)return white
  if(side<.339)return 0xffa8bd
  if(side<.396)return 0x54bedf
  if(side<.453)return 0x754534
  if(side<.51)return 0x24252a
  return spectrum[Math.floor(v*6)]
}
const patterns=7
let cloth:T.MeshStandardMaterial|undefined
function fabric(){
  if(cloth)return cloth
  const width=256,h=128,rows=h+4,bytes=new Uint8Array(width*rows*4*patterns)
  for(let i=0;i<patterns;i++)for(let z=0;z<rows;z++)for(let x=0;x<width;x++){
    const c=dye(i,(x+.5)/width,Math.min(h-.5,Math.max(.5,z-1.5))/h)
    const k=((i*rows+z)*width+x)*4
    bytes[k]=c>>16;bytes[k+1]=c>>8;bytes[k+2]=c;bytes[k+3]=255
  }
  const texture=new T.DataTexture(bytes,width,rows*patterns)
  texture.colorSpace=T.SRGBColorSpace
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipMapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  cloth=new T.MeshStandardMaterial({map:texture,side:T.DoubleSide,roughness:.947})
  return cloth
}

// Origin is the attachment at the top outer corner. A flag is pinned
// at its hoist. Integrate the tangent of each strip so the travelling
// folds take up cloth rather than stretching it through the mast.
export type Ensign={design:0|1|2|3|4|5|6,x:number,y:number,z:number,w:number,a:number}
const across=21,down=9
export function flags(site:CampusProps,[x,z]:Pt,y:number,yaw:number,list:Ensign[],masts:Mast[]=[]){
  const g=new T.BufferGeometry(),index:number[]=[],uv:number[]=[]
  const count=(across+1)*(down+1)
  const p=new T.BufferAttribute(new Float32Array(count*list.length*3),3).setUsage(T.DynamicDrawUsage)
  for(const [n,{design}] of list.entries())for(let j=0;j<=down;j++)for(let i=0;i<=across;i++){
    uv.push(i/across,(design+(2+128*j/down)/132)/patterns)
    if(!j||!i)continue
    const k=n*count+j*(across+1)+i
    index.push(k,k-1,k-across-1,k-across-1,k-1,k-across-2)
  }
  g.setIndex(index)
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('position',p)
  const m=new T.Mesh(g,fabric())
  m.name='Wind flags'
  m.position.set(x,y,z)
  m.rotation.y=yaw
  m.castShadow=true
  site.group.add(m)
  let time=0,last=-1
  const pose=()=>{
    const gust=.529+.226*Math.sin(time*1.462)+.128*Math.cos(time*2.161)
    for(const [n,flag] of list.entries())for(let j=0;j<=down;j++){
      const v=j/down,step=flag.w/across
      let u=flag.x,t=flag.z,h=flag.y-flag.w*.5*v
      for(let i=0;i<=across;i++){
        const f=i/across,k=n*count+j*(across+1)+i
        p.setXYZ(k,u,h,t)
        const phase=f*8.288+n*.83+.598*v-time*5.17
        const fall=.067+.365*(1-gust)*f+.102*f*Math.sin(phase+.389*v)
        const a=flag.a+.122*Math.cos(time*.752)+(.26+.462*f)*gust*Math.sin(phase)+.152*f*Math.cos(phase*1.667)
        const d=step*Math.cos(fall)
        u+=d*Math.cos(a);t-=d*Math.sin(a);h-=step*Math.sin(fall)
      }
    }
    p.needsUpdate=true
    g.computeVertexNormals()
  }
  pose()
  g.computeBoundingSphere()
  if(g.boundingSphere)g.boundingSphere.radius+=1.728
  const bound=bindCloth(site.gfx,m,p,list,masts,across,down,pose)
  site.animate((dt,walker)=>{
    time+=dt
    const d=(walker.x-x)**2+(walker.z-z)**2
    m.visible=d<308**2
    if(!m.visible||bound(time)||time-last<(d>100**2?.122:.025))return
    last=time
    pose()
  })
}
