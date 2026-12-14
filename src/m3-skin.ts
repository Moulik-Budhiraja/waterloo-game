import {Batch,BRICK,GLASS,LIGHT,PAINT,ROOF,SLATS,STEEL,STONE,tint,type V} from './mesh.ts'
import {edgeFrame,type Layout} from './layout.ts'
import {half} from './furniture.ts'
import {linkX,pierZ,m3Origin,m3Yaw,m3Floor,m3Doors,m3Rim,m3Plant,m3Stops,m3Grade} from './m3-plan.ts'
import {along,distSq,segments,type Ring} from './geo.ts'
import type {Graphics} from './graphics.ts'

const brick=0xbc6245,silver=0xd6dad4,joint=0x7f9099,dark=0x385168,sage=0x7eb1ac
const curtain=[0x397087,0x28455d,0x314d66,0x9bcedb]
export const towerGlass=[1.524,15.706,22.445,-21.024]
// Width in each horizontal slice, reconstructed from the edges in the
// two west views. The banner stands a little proud of the brick.
export const tieProfile=[
  [6.78,.004],[8.16,1.637],[17.836,.577],[19.006,1.004]
]
export const tieAxis=19.544
function tie(m:Batch,near:boolean){
  m.frame(-22.359,0,tieAxis,-half,()=>{
    const N=near?38:6
    const vertex=(i:number,y:number,w:number):V=>{
      const t=i/N,u=2*t-1
      const fold=.009*Math.sin(i*1.39+y*.35)+.019*Math.cos(18*u+y)
      return [u*w,y,w*.034*(1-u*u)+fold]
    }
    for(let i=0;i<3;i++){
      const [b,w]=tieProfile[i],[h,v]=tieProfile[i+1]
      const bands=near&&i===1?9:1
      for(let j=0;j<N;j++){
        const p=(k:number,l:number)=>vertex(j+k,b+(h-b)*l/bands,w+(v-w)*l/bands)
        for(let s=0;s<bands;s++)m.quad(p(0,s),p(1,s),p(1,s+1),p(0,s+1),tint(i===2?0xffa9d5:0xfd90c4,.94+.048*Math.cos(j*.965)),PAINT)
      }
    }
    m.box(0,19.022,-.01,2.036,.039,.055,silver,STEEL)
  })
}
function glass(m:Batch,g:Batch,x:number,y:number,w:number,h:number,c:number,near:boolean){
  if(!near)m.face(x,y,.082,w,h,c,GLASS)
  else g.face(x,y,.027,w,h,c,0)
}
function ribbon(m:Batch,g:Batch,near:boolean,w:number,floor:number,H:number,green:boolean){
  const count=Math.max(1,Math.round(w/1.493))
  const d=w/count,c=green?sage:dark
  const base=m3Stops[floor-1],span=floor===2?1.448:1.371
  const light=floor===1?0:floor===2?1.02:.972
  const top=floor===1?3.664:light+span
  glass(m,g,0,base+(top+light)*.5,w,top-light,green?0x517b80:0x354c61,near)
  for(let j=0;j<count;j++){
    const u=(j-(count-1)*.5)*d
    const i=(j+floor)%count
    const toned=!green&&w>6&&floor!==4
    const opaque=toned?curtain[(j+floor*2+Math.floor(w))%4]:tint(c,.94+.037*(i%3))
    if(light>0)m.box(u,base+light*.5,-.006,d+.002,light,.147,green?0x91bbb4:i%4===0?0xb0d4e1:opaque,PAINT)
    if(H>top+.073){
      const mid=top+Math.min(.829,(H-top)*.5)
      m.box(u,base+(top+mid)*.5,-.006,d+.002,mid-top,.146,opaque,PAINT)
      const color=green?0x76a9a0:floor===4?0x2b465e:curtain[(j+2)%4]
      m.box(u,base+(mid+H)*.5,-.006,d+.002,H-mid,.146,color,PAINT)
    }
    if(near&&floor===1)m.face(u,base+3.223,.003,d-.084,.55,0x263f49,GLASS)
  }
  for(const v of floor===1?[.063,1.234,2.271,3.686,H]:[0,light,top,(top+H)*.5,H])
    m.box(0,v+base,.055,w+.03,.053,.122,silver,STEEL)
  for(let j=0;j<=count;j++)m.box(j*d-w/2,base+H*.5,.057,.051,H,.124,silver,STEEL)
  if(near&&floor>1&&w>5)for(let i=1;i<count;i+=2){
    const x=d*i-w/2
    m.box(x+.233,base+H*.5,.111,.039,H,.102,silver,STEEL)
    m.box(x,base+light+span+.143,.117,.096,.51,.075,joint,STEEL)
  }
}
function office(m:Batch,g:Batch,near:boolean,w:number,floor:number,H:number){
  const base=m3Stops[floor-1]
  const count=Math.max(1,Math.round(w/3.033))
  const pitch=w/count,slot=Math.min(1.715,pitch-.599),sill=floor===1?.555:.697
  const height=floor===1?2.119:2.221
  m.box(0,base+sill*.5,-.011,w+.031,sill,.237,brick,BRICK)
  m.box(0,base+(sill+height+H)*.5,-.011,w+.031,H-sill-height,.237,brick,BRICK)
  const y=base+sill+height*.5
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*pitch
    for(const s of [-1,1])m.box(x+s*(pitch+slot)*.25,y,-.011,(pitch-slot)*.5+.011,height+.016,.237,brick,BRICK)
    glass(m,g,x,y,slot,height,0x395167,near)
    m.box(x,y,.054,.068,height,.088,joint,STEEL)
    if(!near)continue
    m.box(x,y+.392,.054,slot,.044,.102,silver,STEEL)
    m.box(x,y-height/2,.053,slot+.212,.097,.261,silver,STONE)
    for(const a of [-1,1])m.box(x+a*slot/2,y,.051,.042,height+.031,.093,joint,STEEL)
  }
}
function tower(m:Batch,g:Batch,near:boolean,w:number,lo:number,high:number,sz:number){
  const [y,h]=towerGlass,bottom=Math.max(y,lo),top=Math.min(h,high)
  if(!sz||bottom>=top){
    m.box(0,(lo+high)*.5,-.021,w+.029,high-lo,.219,brick,BRICK)
    return
  }
  const side=Math.sign(sz),d=Math.abs(sz),mid=side*(w-d)*.5
  m.box(-side*d*.5,(lo+high)*.5,-.025,w-d+.021,high-lo,.211,brick,BRICK)
  if(bottom>lo)m.box(mid,(lo+bottom)*.5,-.025,d,bottom-lo,.211,brick,BRICK)
  if(top<high)m.box(mid,(top+high)*.5,-.025,d,high-top,.211,brick,BRICK)
  glass(m,g,mid,(bottom+top)*.5,d,top-bottom,0x234359,near)
  for(const s of [-1,1])m.box(mid+s*d*.5,(bottom+top)*.5,.065,.049,top-bottom,.09,silver,STEEL)
  for(let i=0;i<=15;i++){
    const k=y+i*(h-y)/15
    if(k>=bottom&&k<=top)m.box(mid,k,.068,d+.044,.054,.104,silver,STEEL)
  }
}
function facade(m:Batch,g:Batch,near:boolean,n:number){
  const start=m3Stops[n-1],end=n===4?m3Rim:m3Stops[n],H=end-start
  for(const e of edgeFrame(m3Floor(n))){
    const {x,z,yaw:a,length:w}=e
    const gates=n===1?m3Doors.filter(([u,v])=>distSq(u,v,e.a,e.b)<.0019).map(([u,v,d])=>[along(u,v,e.a,e.b)*w-w*.5,d]):[]
    m.frame(x,0,z,a,()=>g.frame(x,0,z,a,()=>{
      if(n===1)m.box(0,x>20?-1.751:-1.089,-.009,w+.082,x>20?3.502:2.178,.301,0x96968f,STONE)
      if(gates.length){
        const front=z>21.85&&x< -3&&x> -19,north=z< -21&&x< -16&&x> -19
        const cap=2.216
        if(front||north){
          glass(m,g,0,(cap+3.301)*.5,w,3.301-cap,0x476372,near)
          m.box(0,(H+3.301)*.5,-.012,w+.041,H-3.301,.209,0x98a5a2,STEEL)
          m.box(0,3.287,.051,w,.08,.185,silver,STEEL)
        }else m.box(0,(H+cap)*.5,-.027,w+.033,H-cap,.224,brick,BRICK)
        const part=(u:number,t:number)=>{
          const width=t-u
          if(width<.008)return
          if(!front&&!north)m.box((u+t)/2,cap*.5,-.027,width+.012,cap,.224,brick,BRICK)
          else{
            glass(m,g,(u+t)/2,cap*.5,width,cap,0x426373,near)
            for(let i=0;i<=Math.ceil(width/1.243);i++)
              m.box(u+width*i/Math.ceil(width/1.243),1.65,.033,.091,3.302,.103,silver,STEEL)
            m.box((u+t)*.5,1.102,.061,width,.043,.069,silver,STEEL)
          }
        }
        let u=-w*.5
        for(const [s,d] of gates){part(u,s-d/2);u=s+d/2}
        part(u,w*.5)
        // The wraparound corner window continues above the egress door.
        if(x< -22&&z>16) {
          const b=23.464-towerGlass[2]
          m.box((w-b)*.5,(towerGlass[0]+H)*.5,.089,b,H-towerGlass[0],.048,0x243e52,GLASS)
          for(let i=0;i<4;i++)m.box((w-b)*.5,towerGlass[0]+i*.946,.129,b+.05,.055,.042,silver)
        }
        return
      }
      const stairSide=x< -21.91&&z>16.951
      const stairEnd=x< -18.69&&z>23
      if(stairSide||stairEnd||Math.abs(z)>16.83&&(x< -18.62||x>17.26)||w<.41){
        const slot=stairSide?23.464-towerGlass[2]:stairEnd?-22.232-towerGlass[3]:0
        tower(m,g,near,w,start,end,slot)
      }else if(x< -19.9||z>21.89&&x< -6.5||x< -3.22&&z< -21.88&&w>4.622){
        ribbon(m,g,near,w,n,H,x< -22.24||z>21.829)
      }else if(w>2.291&&!(n===1&&x>20))office(m,g,near,w,n,H)
      else m.box(0,start+H*.5,-.031,w+.062,H,.236,brick,BRICK)
    }))
  }
}

export const plantDeck:Ring=[[-16.134,-22.017],[-16.134,16.583],[-5.967,16.583],[-5.967,-2.082],
  [-3.975,-2.082],[-3.975,-3.541],[15.238,-3.541],[15.238,-22.017]]
function rooftop(m:Batch,near:boolean){
  const roof=m3Floor(2)
  const plate=(ring:Ring,bottom:number,top:number,color:number,kind:number)=>{
    m.slab(ring,top,0x898983,ROOF)
    for(const [a,b,w,yaw]of segments(ring,true)){
      const x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5
      m.box(x,(bottom+top)/2,z,w+.111,top-bottom,.144,color,kind,yaw)
      m.box(x,top+.063,z,w+.147,.136,.221,0xb5b8ae,STEEL,yaw)
    }
  }
  m.slab(roof,18.264,0x8e8d87,ROOF)
  m.slab([[20.806,-17.44],[20.806,17.495],[23.672,17.495],[23.672,-17.44]],5.419,0x888681,ROOF)
  m.box(23.585,5.255,.026,.251,1.124,34.972,brick,BRICK)
  for(const s of [-1,1])m.box(22.225,5.25,.026+s*17.468,2.848,1.108,.241,brick,BRICK)
  for(const [a,b,w,yaw] of segments(roof,true))
    m.box((a[0]+b[0])*.5,m3Rim,(a[1]+b[1])*.5,w+.129,.162,.277,silver,STEEL,yaw)
  plate(plantDeck,18.234,m3Plant,0x9f9d90,SLATS)
  for(const left of [-22.232,14.99]){
    const right=left<0?-16.103:20.864
    plate([[left,-23.406],[left,-16.235],[right,-16.235],[right,-23.406]],18.24,23.075,brick,BRICK)
  }
  if(!near)return
  for(const z of [-1.336,.838]){
    m.box(-.714,18.913,z,5.02,1.332,1.755,0xb8b3a7,SLATS)
    for(let i=-1;i<=1;i++)m.post(i*1.49-.714,19.564,z,.188,.658,0x535358,12,.617,STEEL)
  }
  m.box(4.69,18.435,8.738,2.286,.368,21.197,0xa4a39f,STEEL)
  m.box(-18.991,18.532,-5.77,2.712,.551,3.782,0xa3a19c,STEEL)
}
function entry(m:Batch,g:Batch,gfx:Graphics,near:boolean){
  m.box(-11.24,-.393,23.125,9.691,.786,2.497,0xb3afa4,STONE)
  for(let i=0;i<3;i++)m.box(-11.239,-.243-.162*i,24.533+i*.339,9.692,.162,.362,0xc8c5b8,STONE)
  const x0=-6.399,rise=.339,x1=x0+5.52
  m.quad([x0,0,25.17],[x1,-rise,25.17],[x1,-rise,23.473],[x0,0,23.473],0xb5b1a8,STONE)
  m.quad([x0,-.882,25.17],[x1,-.882,25.17],[x1,-rise,25.17],[x0,0,25.17],0xa6a297,STONE)
  m.box(-11.236,4.559,22.715,9.548,.408,1.556,0xc2cbc6,STEEL)
  // The front canopy is visible from both the plaza and the bridge.
  m.box(-11.193,3.56,22.051,9.672,.162,.092,silver,STEEL)
  m.box(-11.193,3.528,24.959,9.667,.177,.114,silver,STEEL)
  g.horizontal(-11.193,3.557,23.5,9.587,2.897,0x648588,0)
  for(let i=0;i<=6;i++){
    const x=-15.878+i*1.562
    m.box(x,3.449,23.508,.092,.212,2.984,joint,STEEL)
    if(near)m.tube([x,3.328,22.021],[x,3.341,24.477],.034,.034,silver,6)
  }
  if(!near)return
  for(const x of [-15.967,-13.638,-11.235,-8.774,-6.521]){
    for(const [y,z]of [[0,23.936],[-.47,25.374]])m.post(x,y,z,.917,.029,silver,9,.03,STEEL)
    for(const h of [.547,.914]){
      m.tube([x,h,23.672],[x,h,24.155],.023,.023,silver,8)
      m.tube([x,h,24.155],[x,h-.468,25.366],.023,.023,silver,8)
      m.tube([x,h-.468,25.366],[x,h-.468,25.695],.023,.023,silver,8)
    }
  }
  for(const z of [23.526,25.109]){
    for(let j=0;j<=4;j++)m.post(x0+j*1.38,-rise*j/4,z,.936,.024,silver)
    for(const h of [.13,.57,.937])m.tube([x0,h,z],[x1,h-rise,z],.024,.024,silver,8)
  }
  for(const x of [-12.996,-10.402])m.box(x,3.217,23.361,.394,.043,.182,0xffedc9,LIGHT)
  gfx.poster.sign(m,'M3',-11.241,2.659,22.067,1.112,.339,0,0x394e54,0xf8f5e8)
}
export function linkRoof(z:number){return 16.847-.03935*(z-27.6)}
function walkway(m:Batch,near:boolean){
  // The M4 works interrupt the route. The surviving enclosure slopes down
  // from M3's third-floor landing as far as the temporary closure.
  const z0=23.464,z1=47.623,halfW=1.835
  const P=(x:number,y:number,z:number):V=>[linkX+x,linkRoof(z)-m3Grade+y,z]
  for(const h of [0,-4.476]){
    // Only the central strip of deck and roof continues into the slot
    // between the wings. Full-width panels would cut through both rooms.
    const left=-6.471-linkX,right=-3.745-linkX,slot=21.946
    const lining=0xadb3b3
    m.quad(P(left,h,z0),P(right,h,z0),P(right,h,slot),P(left,h,slot),lining,STEEL)
    m.quad(P(left,h,slot),P(right,h,slot),P(right,h,z0),P(left,h,z0),lining,STEEL)
    const d=h?-.28:-3.74
    m.quad(P(-halfW,h,z1),P(halfW,h,z1),P(halfW,h,z0),P(-halfW,h,z0),0x9a9e9e,STEEL)
    m.quad(P(-halfW,h,z0),P(halfW,h,z0),P(halfW,h,z1),P(-halfW,h,z1),0xa5abb1,STEEL)
    for(const s of [-1,1]){
      const x=s*halfW
      const y=h? -3.539:d+3.442
      m.quad(P(x,h,s>0?z1:z0),P(x,h,s>0?z0:z1),P(x,y,s>0?z0:z1),P(x,y,s>0?z1:z0),0xd2d4d2,STEEL)
    }
  }
  for(const s of [-1,1]){
    const x=s*(halfW-.079),N=16
    for(let i=0;i<N;i++){
      const z=z0+i*(z1-z0)/N,end=z+(z1-z0)/N
      const a=s<0?z:end,b=s<0?end:z
      m.quad(P(x,-3.598,a),P(x,-3.598,b),P(x,-.282,b),P(x,-.282,a),0x284e66,GLASS)
      m.box(...P(x,-1.91,z),.123,3.461,.079,silver,STEEL)
    }
    for(const h of [-3.542,-2.392,-.237,...(near?[-1.38]:[])])
      m.tube(P(x+.035*s,h,z0),P(x+.035*s,h,z1),.057,.057,silver,6,STEEL)
  }
  const foot=linkRoof(pierZ)-m3Grade-4.472
  m.post(linkX,-1.193,pierZ,foot+.859,.609,0xb4b0a7,19,.61,STONE)
  m.post(linkX,foot-.36,pierZ,.358,.739,0x817d74,17,.791,STEEL)
  m.box(linkX,foot-.061,pierZ,3.86,.277,.508,joint,STEEL)
}
export function mathThreeSkin(m:Batch,g:Batch,_l:Layout,gfx:Graphics,near:boolean){
  m.frame(m3Origin[0],m3Grade,m3Origin[1],m3Yaw,()=>g.frame(m3Origin[0],m3Grade,m3Origin[1],m3Yaw,()=>{
    for(let i=1;i<=4;i++)facade(m,g,near,i)
    tie(m,near)
    rooftop(m,near)
    entry(m,g,gfx,near)
    walkway(m,near)
  }))
}
