import {random,segments} from './geo.ts'
import {GLASS,ROOF,SLATS,STEEL,STONE,tint,type Batch} from './mesh.ts'
import {garageYaw,heightsCentre,heightsRoof,heightsShape,heightsTerrace,heightsYaw} from './west-heights-plan.ts'

const chalk=0xe4e0d5,shadow=0x9a998f,earth=0x63554b,sash=0xe9e6df,tin=0x78797b
const floor=(i:number)=>heightsTerrace+(heightsRoof-heightsTerrace)*i/8
const cream=0xd6d1c5,iron=0x515252
function number(m:Batch,x:number,y:number,d:number){
  // Dark metal numerals descend one at a time across the white end wall.
  m.frame(x,y,.158,0,()=>{
    const line=(a:number,b:number,c:number,d:number)=>{
      m.tube([a,b,0],[c,d,0],.073,.073,0x394244,7,STEEL,false)
    }
    if(d===1){line(-.173,.264,.078,.509);line(.078,.515,.078,-.497)}
    else if(d===7){line(-.337,.474,.314,.474);line(.314,.474,-.143,-.485)}
    else for(let i=0;i<14;i++){
      const a=i*Math.PI/7,b=a+Math.PI/7
      line(.314*Math.cos(a),.472*Math.sin(a),.314*Math.cos(b),.472*Math.sin(b))
    }
  })
}

function endWall(m:Batch,w:number,detail:number,address:boolean){
  const d=heightsRoof-heightsTerrace
  m.box(0,heightsTerrace+d*.5,-.183,w+.053,d,.224,earth,STONE)
  const side=w*.5
  for(const [x,width] of [[-side+.589,1.182],[-5.949,5.388],[-.12,3.474],[5.751,5.469],[side-.627,1.268]]){
    m.box(x,heightsTerrace+d*.5,-.075,width,d,.226,earth,STONE)
    m.box(x,(floor(2)+heightsRoof)/2,-.011,width,heightsRoof-floor(2),.271,chalk,SLATS)
    for(const i of [2,7])m.box(x,floor(i),.117,width+.034,.214,.221,sash,STEEL)
  }
  if(!detail)return
  for(const x of [-8.96,-2.564,2.311,8.923]){
    for(let j=0;j<8;j++){
      const y=floor(j)
      m.face(x,y+1.586,-.037,1.181,1.499,0x334852,GLASS)
      m.face(x,y+.525,-.041,1.181,.412,tin)
      if(detail===2){
        m.face(x,y+1.687,-.015,1.177,.062,sash,STEEL)
        m.face(x,y+1.532,-.013,.044,1.513,sash,STEEL)
        m.face(x,y+2.377,-.016,1.187,.071,sash,STEEL)
      }
    }
  }
  if(!address)return
  number(m,-6.948,13.451,1)
  number(m,-5.916,12.926,7)
  number(m,-4.828,12.438,0)
}
function apartments(m:Batch,w:number,n:number,id:number,detail:number){
  const near=detail===2,pitch=w/n
  const randomBay=random(9101+id*318)
  const wall=floor(2),height=heightsRoof-wall
  if(!detail){
    m.face(0,(heightsTerrace+heightsRoof)*.5,0,w+.136,heightsRoof-heightsTerrace,0x838785,SLATS)
    for(let i=2;i<8;i++)m.face(0,floor(i)+.368,.028,w,.854,cream)
    return
  }
  // Two-storey townhomes open onto the paved garden. Each upper suite
  // has a recessed balcony with a separate railing and divider.
  m.box(0,(heightsTerrace+wall)*.5,-1.018,w+.083,wall-heightsTerrace,.324,earth,STONE)
  m.box(0,wall+height*.5,-1.679,w+.121,height,.31,0xa59e8b,STONE)
  for(let j=0;j<=n;j++){
    const u=pitch*(j-n*.5)
    m.box(u,wall+height*.5,-.847,.168,height,1.636,chalk,STONE)
    if(near&&j>0&&j<n)m.box(u,wall-.857,-.405,.143,1.691,.923,earth,STEEL)
  }
  for(let j=0;j<n;j++){
    const x=(j-(n-1)*.5)*pitch,s=j%2?1:-1
    const door=x+s*pitch*.279
    m.face(x-s*pitch*.162,heightsTerrace+1.434,-.815,pitch*.459,1.362,0x485053,GLASS)
    m.face(x,floor(1)+1.849,-.806,pitch*.676,.886,0x415056,GLASS)
    m.face(door,heightsTerrace+1.085,-.812,1.082,2.169,sash,STEEL)
    m.face(door,heightsTerrace+1.529,-.8,.821,.932,0x454950,GLASS)
    if(near){
      m.box(x-s*pitch*.161,heightsTerrace+1.447,-.817,.044,1.351,.046,sash)
      m.box(door,heightsTerrace+2.276,-.652,1.215,.103,.556,earth,STEEL)
    }
  }
  for(let row=2;row<8;row++){
    const y=floor(row)
    m.box(0,y,-.78,w+.037,.19,1.716,cream,STONE)
    m.face(0,y+.57,.033,w,.941,0x969d99,GLASS)
    m.box(0,y+1.032,.048,w,.049,.062,sash,STEEL)
    for(let j=0;j<n;j++){
      const x=(j-(n-1)*.5)*pitch,s=j%2?1:-1
      const door=(j+id)%4<2
      const col=randomBay()>.32?0x38454a:0x71838b
      const glassWidth=pitch*(door?.687:.433)
      m.face(x,y+(door?1.127:1.56),-1.511,glassWidth,door?2.144:1.351,col,GLASS)
      const shade=randomBay()>.6?.52+randomBay()*.72:0
      if(shade)m.face(x,y+2.194-shade/2,-1.502,glassWidth,shade,0xaaa89c)
      if(!near)continue
      m.face(x,y+1.567,-1.494,.041,1.324,sash,STEEL)
      m.face(x,y+2.217,-1.492,glassWidth+.071,.056,sash,STEEL)
      for(const side of [-1,1]){
        m.face(x+side*glassWidth*.5,y+1.574,-1.489,.04,1.332,sash,STEEL)
        m.face(x+side*pitch*.493,y+.546,.061,.11,.957,sash,STEEL)
      }
      for(let k=-2;k<=2;k++)m.face(x+k*pitch/5,y+.521,.056,.023,.964,0xe3e0d6,STEEL)
      if(randomBay()>.657){
        const t=x+s*pitch*.274
        m.box(t,y+.268,-.416,.819,.331,.447,0x88583c,STONE)
        m.box(t,y+.503,-.417,.856,.293,.445,tint(0x567442,.875+randomBay()*.452))
        for(const k of [-1,1])m.face(t+k*.174,y+.611,-.178,.123,.124,randomBay()>.51?0xffdb9c:0xff9095)
      }else if(randomBay()>.45){
        m.box(x,y+.459,-.847,.64,.117,.709,0x655341)
        m.box(x,y+.693,-1.163,.64,.551,.092,0x655341)
      }
    }
  }
}
function services(m:Batch,detail:number){
  // The taller of the two plant boxes sits off centre above the lift,
  // just behind a continuous dark metal fascia.
  m.box(-1.922,25.857,-2.01,14.888,2.612,13.315,shadow,SLATS)
  m.box(-1.919,27.121,-2.011,15.232,.214,13.622,iron,STEEL)
  m.box(-3.641,29.549,-2.206,11.435,4.834,8.947,chalk,SLATS)
  m.box(-3.641,31.893,-2.205,11.813,.284,9.273,tin,STEEL)
  m.box(-3.641,31.978,-2.205,11.396,.141,8.906,0x9ca1a3,ROOF)
  if(!detail)return
  for(const side of [-1,1])for(let j=0;j<5;j++){
    const x=-8.164+3.117*j
    m.box(x,25.856,-2.01+side*6.659,1.377,1.742,.088,0x4b5151,SLATS)
    if(detail===2)for(let i=-3;i<=3;i++)m.box(x,25.86+i*.201,-2.01+side*6.727,1.395,.028,.071,shadow,STEEL)
  }
  m.box(-32.467,25.722,-5.823,3.562,2.303,3.184,chalk,STONE)
  m.box(-32.467,26.912,-5.823,3.792,.179,3.37,tin,STEEL)
  for(const [x,z] of [[-32.71,-.31],[-32.71,3.12],[-34.048,6.278],[-1.48,-32.082],[1.853,-32.079],[17.932,19.939],[17.255,20.607]]){
    m.box(x,24.876,z,1.031,.634,1.036,iron,STEEL)
    m.box(x,25.201,z,1.191,.077,1.182,shadow,STEEL)
  }
}
export function heightsApartments(m:Batch,detail:number){
  m.frame(heightsCentre[0],0,heightsCentre[1],heightsYaw,()=>{
    const p=heightsShape,h=heightsRoof
    m.slab(p,h,0xb8ada1,ROOF)
    if(detail)m.slab(p,h-.158,shadow,STONE,[],true)
    for(const [i,[a,b,w,angle]] of Array.from(segments(p,true)).entries()){
      m.frame((a[0]+b[0])*.5,0,(a[1]+b[1])*.5,angle,()=>{
        m.box(0,h-.069,0,w+.079,.237,.142,iron,STEEL)
        if(i===5||i===8||i===14)endWall(m,w,detail,i===14||i===8)
        else if(w>20)apartments(m,w,i===0||i===13?7:i===6||i===7?8:9,i,detail)
        else{
          const height=h-heightsTerrace
          m.box(0,heightsTerrace+height*.5,-.731,w+.124,height,1.451,chalk,STONE)
          if(detail)for(let j=0;j<8;j++){
            m.face(0,floor(j)+1.437,.01,w-.137,1.554,0x3c4e56,GLASS)
            m.face(0,floor(j)+1.323,.023,w-.128,.061,sash)
          }
        }
      })
    }
  })
  m.frame(heightsCentre[0],0,heightsCentre[1],garageYaw,()=>services(m,detail))
}
