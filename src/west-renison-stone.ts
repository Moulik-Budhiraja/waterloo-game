import {random,type Pt,type Ring} from './geo.ts'
import {BRICK,STEEL,STONE,tint,type Batch,type V} from './mesh.ts'
import type {Graphics} from './graphics.ts'
import {cream,iron,pi} from './west-shell.ts'
import {renBase} from './west-renison-plan.ts'

export const sandstone=0xb1997d,limestone=0xc0ab8b,alabaster=0xe5dfd4
export const marine=0x226650,celadon=0x5d9486
// Alternating narrow and tall courses of split limestone. Use the same
// module on the sign tower, the low walls, and the Institute entrance pier.
export function facing(m:Batch,width:number,lo:number,hi:number,c=limestone,seed=67){
  const rnd=random(seed),w=width/2
  for(let y=lo;y<hi-.025;){
    const h=Math.min(hi-y,rnd()>.48?.187:.112)
    for(let u=-w;u<w-.016;){
      const d=Math.min(.219+.529*rnd(),w-u)
      m.box(u+d*.5,y+h*.5,.016,d-.013,h-.016,.032+.042*rnd(),tint(c,.737+rnd()*.425),STONE)
      u+=d
    }
    y+=h
  }
}

const serif:Record<string,Ring[]>={
  R:[[[.11,0],[.11,1],[.58,1],[.751,.942],[.847,.839],[.847,.684],[.79,.573],[.59,.478],[.11,.478]],
    [[.458,.478],[.661,.232],[.853,.049],[.979,.016]],[[.016,0],[.336,0]],[[.012,1],[.21,1]]],
  E:[[[.882,.167],[.826,0],[.038,0]],[[.126,0],[.126,1]],[[.011,1],[.811,1],[.852,.862]],
    [[.121,.543],[.672,.543]],[[.671,.643],[.671,.437]]],
  N:[[[0,0],[.248,0]],[[.123,0],[.123,1],[.87,0],[.87,1]],[[.716,1],[1,1]]],
  I:[[[.282,0],[.718,0]],[[.5,0],[.5,1]],[[.282,1],[.718,1]]],
  S:[[[.076,.222],[.118,.07],[.303,.006],[.571,.006],[.716,.056],[.811,.186],[.809,.297],
    [.7,.416],[.216,.603],[.112,.727],[.123,.879],[.249,.982],[.512,1],[.692,.969],[.786,.876],[.786,.817]]],
  O:[Array.from({length:21},(_,k)=>[.5+.431*Math.cos(k*pi/10),.5+.5*Math.sin(k*pi/10)] as Pt)]
}
function lettering(m:Batch){
  for(const [i,ch] of [...'RENISON'].entries()){
    const y=16.477-1.189*i
    for(const line of serif[ch]){
      for(let k=1;k<line.length;k++){
        const p=([a,b]:Pt):V=>[-1.377+.754*a,y+.789*b,.117]
        m.tube(p(line[k-1]),p(line[k]),.055,.055,0xf4f0e9,6,STEEL)
      }
    }
  }
}

function shield(m:Batch,x:number,y:number,w:number){
  const shape:Ring=[[-.5,.49],[.5,.49],[.5,-.068],[.439,-.264],[.331,-.421],[.181,-.53],[0,-.615],
    [-.181,-.53],[-.331,-.421],[-.439,-.264],[-.5,-.068]]
  const p=(a:number,b:number,t=0):V=>[x+a*w,y+b*w,.133+t]
  const polygon=(points:Ring,c:number,d:number)=>{
    for(let j=2;j<points.length;j++)m.tri(p(...points[0],d),p(...points[j],d),p(...points[j-1],d),c)
  }
  polygon(shape,marine,0)
  for(let i=0;i<shape.length;i++)m.tube(p(...shape[i]),p(...shape[(i+1)%shape.length]),.025,.025,0xeee5c6,5,STEEL)
  polygon([[-.495,.489],[-.176,.489],[.459,-.209],[.335,-.414],[-.495,.293]],cream,.022)
  for(const [a,b] of [[.279,.277],[-.236,-.239]]){
    const s=.126
    m.tri(p(a-s,b+s,.035),p(a,b-s,.035),p(a+s,b+s,.035),0xe1d1a9)
  }
  for(let j=0;j<7;j++){
    const a=2*pi*j/7
    m.tri(p(.036,.067,.038),p(.036+.165*Math.cos(a),.067+.165*Math.sin(a),.038),
      p(.036+.135*Math.cos(a+.678),.067+.135*Math.sin(a+.678),.038),0xab242f)
  }
}

export function towerMark(m:Batch,gfx:Graphics,near:boolean){
  m.frame(-1.909,0,-28.041,pi,()=>{
    if(near)facing(m,3.941,renBase,19.02,sandstone,181)
    else m.box(0,12.829,0,4.033,12.514,.054,sandstone,BRICK)
    lettering(m)
    shield(m,.762,16.249,1.518)
  })
  m.frame(12.747,0,-19.416,pi,()=>{
    m.box(0,12.054,0,3.492,5.369,.084,alabaster,STONE)
    gfx.poster.sign(m,'Lusi Wong Library',0,13.416,.058,3.124,.406,0,alabaster,iron)
  })
}
