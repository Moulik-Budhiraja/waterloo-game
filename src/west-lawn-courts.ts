import {PAINT,SOIL,STEEL,STONE,WOOD,type Batch,type V} from './mesh.ts'
import {fixture} from './park-kit.ts'
import type {CampusProps} from './site.ts'
import {lanes,shuffle as q,shuffleBase,shuffleTip,type LawnLane} from './west-lawn-plan.ts'

const white=0xf9f5ec,blue=0x347eb0,red=0xc64f48,green=0x729046
const marks:Record<string,string>={'0':'abcdef','1':'bc','7':'abc','8':'abcdefg',F:'aefg',O:'abcdef'}
function stencil(m:Batch,x:number,z:number,label:string,h=.298){
  const s=h*.092
  for(let j=0;j<label.length;j++){
    const u=x-(j-(label.length-1)*.5)*h*.703
    for(const glyph of marks[label[j]]){
      const k='agd'.indexOf(glyph)
      if(k>=0)m.horizontal(u,.012,z+(1-k)*h*.5,h*.484,s,white,PAINT)
      else m.horizontal(u+('bc'.includes(glyph)?-1:1)*.231*h,.012,z+('bf'.includes(glyph)?.25:-.25)*h,s,.476*h,white,PAINT)
    }
  }
}

function triangle(m:Batch){
  const a=shuffleBase,b=a+q.pitch,c=b+q.pitch,d=shuffleTip
  const edge=(x:number,z:number):V=>[x,.004,z]
  for(const s of [-1,1]){
    for(const [z,t,col] of [[a,b,s>0?blue:red],[b,c,s>0?red:blue]]){
      const u=s*q.half*(d-z)/(d-a),v=s*q.half*(d-t)/(d-a)
      const A=edge(0,z),B=edge(u,z),C=edge(v,t),D=edge(0,t)
      if(s>0)m.quad(D,C,B,A,col,PAINT)
      else m.quad(A,B,C,D,col,PAINT)
    }
    const dz=d-a,dx=q.half
    m.horizontal(s*dx*.5,.009,(d+a)*.5,q.line,Math.hypot(dx,dz),white,PAINT,-s*Math.atan2(dx,dz))
    stencil(m,s*.352,a+q.pitch*.51,'7')
    stencil(m,s*.207,b+q.pitch*.48,'8',.247)
  }
  m.tri(edge(-q.half/3,c),edge(0,d),edge(q.half/3,c),red,PAINT)
  m.horizontal(0,.004,a-q.off*.5,q.half*2,q.off,red,PAINT)
  for(const s of [-1,1])m.horizontal(s*q.half,.009,a-q.off*.5,q.line,q.off,white,PAINT)
  for(const v of [q.clear,a,b,c])m.horizontal(0,.009,v,2*q.half*Math.min(1,(d-v)/(d-a))+q.line,q.line,white,PAINT)
  m.horizontal(0,.009,(q.clear+c)*.5,q.line,c-q.clear,white,PAINT)
  stencil(m,0,c+.318,'10',.202)
  stencil(m,.39,a-q.off/2,'10',.228)
  stencil(m,-.39,a-q.off/2,'OFF',.228)
}

function paint(m:Batch,l:LawnLane){
  const {w,d}=l,bocce=l.kind==='bocce'
  m.box(0,-.098,0,w,.196,d,bocce?green:0xc1b9a7,bocce?SOIL:STONE)
  for(const s of [-1,1]){
    if(bocce){
      m.box(s*w*.5,.028,0,.068,.121,d+.095,0xe3c995,WOOD)
      m.box(0,.025,s*d*.5,w,.117,.062,0xe3c995,WOOD)
      m.horizontal(0,.009,s*(d*.5-1.47),w,.073,white,PAINT)
      m.horizontal(0,.009,s*d*.25,w,.038,0x829c4f,PAINT)
    }else{
      m.horizontal(0,.004,s*1.666,w,.051,white,PAINT)
      m.horizontal(s*(w*.5-.056),.004,0,.043,d-.091,white,PAINT)
      m.horizontal(0,.004,s*(d*.5-.053),w,.043,white,PAINT)
      m.frame(0,0,s*d*.5,s>0?Math.PI:0,()=>triangle(m))
    }
  }
  if(bocce)m.horizontal(0,.009,0,w,.082,white,PAINT)
}

function scoreboard(site:CampusProps,l:LawnLane){
  const p=l.point((l.w*.5+.96)*l.outside,.261)
  const y=fixture(site,p,l.a,m=>{
    m.post(0,-.143,0,1.439,.042,0x484a44,8,.042,STEEL)
    m.box(0,1.143,0,.993,.409,.086,0x35423c,WOOD)
    const name=l.kind==='bocce'?'Bocce':'Shuffleboard'
    for(const a of [0,Math.PI])m.frame(0,1.143,0,a,()=>{
      site.gfx.poster.sign(m,name+'  '+l.id,0,.048,.049,.934,.164,0,0x35423c,white)
      site.gfx.poster.sign(m,'Aim with camera',0,-.091,.051,.887,.103,0,0x35423c,0xf0d78c)
    })
  })
  site.physics.outdoor.circle(...p,.074,y-.11,1.457)
}

export function lawnCourts(site:CampusProps){
  for(const lane of lanes){
    fixture(site,[lane.x,lane.z],lane.a,m=>paint(m,lane),lane.y)
    scoreboard(site,lane)
  }
}
